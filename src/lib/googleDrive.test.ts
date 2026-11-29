// Upload foto produk via Google Drive + pilih foto yang sudah ada di Drive
// (perintah founder 29 Nov 2026).
// Diuji: URL thumbnail, validasi gambar, alur upload multipart +
// permission publik (dengan fetch stub — TIDAK ADA panggilan ke Google
// sungguhan di tes ini), helper permission yang dipakai ulang picker,
// dan validasi input picker. GIS + Picker (loadGisScript /
// requestDriveAccessToken / loadPickerScript / pickImageFromDrive)
// butuh DOM + popup Google, jadi tidak diuji unit di sini; tombolnya
// diverifikasi lewat probe visual (form admin, tanpa Client ID / API key).
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDriveThumbnailUrl,
  getDriveClientId,
  getDriveApiKey,
  shareFilePublicly,
  uploadImageToDrive,
  pickImageFromDrive,
  DriveUploadError,
} from './googleDrive.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');

function stubFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  return async (input: string, init?: RequestInit): Promise<Response> => handler(input, init);
}

const okJson = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('Google Drive upload (admin): URL + validasi + alur multipart', () => {
  it('buildDriveThumbnailUrl: URL thumbnail langsung dengan sz=w1000', () => {
    assert.strictEqual(
      buildDriveThumbnailUrl('abc123'),
      'https://drive.google.com/thumbnail?id=abc123&sz=w1000',
    );
    // ID dengan karakter khusus di-encode, bukan ditempel mentah.
    assert.strictEqual(
      buildDriveThumbnailUrl('a/b?c=d'),
      'https://drive.google.com/thumbnail?id=a%2Fb%3Fc%3Dd&sz=w1000',
    );
  });

  it('getDriveClientId: null bila env belum diset (test runner tanpa import.meta.env)', () => {
    assert.strictEqual(getDriveClientId(), null);
  });

  it('getDriveApiKey: null bila env belum diset (test runner tanpa import.meta.env)', () => {
    assert.strictEqual(getDriveApiKey(), null);
  });

  it('uploadImageToDrive: sukses — metadata + file terkirim, permission publik, URL thumbnail kembali', async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const fetchImpl = stubFetch((url, init) => {
      calls.push({ url, init });
      if (url.includes('/upload/drive/v3/files')) return okJson({ id: 'file_123' });
      if (url.includes('/drive/v3/files/file_123/permissions')) return okJson({});
      throw new Error(`URL tak terduga: ${url}`);
    });
    const file = new File(['isi-gambar'], 'foto.jpg', { type: 'image/jpeg' });
    const result = await uploadImageToDrive(file, 'token_abc', fetchImpl);
    assert.strictEqual(result.fileId, 'file_123');
    assert.strictEqual(result.thumbnailUrl, 'https://drive.google.com/thumbnail?id=file_123&sz=w1000');
    assert.strictEqual(calls.length, 2);
    // Upload memakai Authorization Bearer + multipart.
    assert.strictEqual(calls[0].init?.headers && (calls[0].init.headers as Record<string, string>).Authorization, 'Bearer token_abc');
    assert.ok(calls[0].url.includes('uploadType=multipart'), 'upload multipart');
    const form = calls[0].init?.body as FormData;
    const metadata = JSON.parse(await (form.get('metadata') as Blob).text()) as { name: string; mimeType: string };
    assert.strictEqual(metadata.name, 'foto.jpg');
    assert.strictEqual(metadata.mimeType, 'image/jpeg');
    assert.strictEqual((form.get('file') as File).name, 'foto.jpg');
    // Permission: anyone/reader.
    const permBody = JSON.parse(String(calls[1].init?.body)) as { type: string; role: string };
    assert.strictEqual(permBody.type, 'anyone');
    assert.strictEqual(permBody.role, 'reader');
  });

  it('uploadImageToDrive: menolak file bukan gambar sebelum memanggil Google', async () => {
    let called = false;
    const fetchImpl = stubFetch(() => {
      called = true;
      return okJson({ id: 'x' });
    });
    const file = new File(['isi'], 'dok.pdf', { type: 'application/pdf' });
    await assert.rejects(
      uploadImageToDrive(file, 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'not_image',
    );
    assert.strictEqual(called, false, 'fetch tidak boleh dipanggil untuk file bukan gambar');
  });

  it('uploadImageToDrive: upload gagal (HTTP 500) → upload_failed', async () => {
    const fetchImpl = stubFetch(() => new Response('err', { status: 500 }));
    const file = new File(['isi'], 'foto.png', { type: 'image/png' });
    await assert.rejects(
      uploadImageToDrive(file, 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'upload_failed',
    );
  });

  it('uploadImageToDrive: jaringan putus saat upload → upload_failed', async () => {
    const fetchImpl = stubFetch(() => {
      throw new Error('network down');
    });
    const file = new File(['isi'], 'foto.png', { type: 'image/png' });
    await assert.rejects(
      uploadImageToDrive(file, 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'upload_failed',
    );
  });

  it('uploadImageToDrive: upload tanpa id → upload_failed', async () => {
    const fetchImpl = stubFetch(() => okJson({}));
    const file = new File(['isi'], 'foto.png', { type: 'image/png' });
    await assert.rejects(
      uploadImageToDrive(file, 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'upload_failed',
    );
  });

  it('uploadImageToDrive: permission publik gagal (HTTP 403) → permission_failed', async () => {
    const fetchImpl = stubFetch((url) => {
      if (url.includes('/upload/drive/v3/files')) return okJson({ id: 'file_123' });
      return new Response('forbidden', { status: 403 });
    });
    const file = new File(['isi'], 'foto.png', { type: 'image/png' });
    await assert.rejects(
      uploadImageToDrive(file, 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'permission_failed',
    );
  });
});

describe('Google Drive picker (admin): permission dipakai ulang + validasi input', () => {
  it('shareFilePublicly: sukses — POST permissions anyone/reader ke file yang benar', async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const fetchImpl = stubFetch((url, init) => {
      calls.push({ url, init });
      return okJson({});
    });
    await shareFilePublicly('file_999', 'token_abc', fetchImpl);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, 'https://www.googleapis.com/drive/v3/files/file_999/permissions');
    assert.strictEqual(calls[0].init?.method, 'POST');
    assert.strictEqual(calls[0].init?.headers && (calls[0].init.headers as Record<string, string>).Authorization, 'Bearer token_abc');
    const permBody = JSON.parse(String(calls[0].init?.body)) as { type: string; role: string };
    assert.strictEqual(permBody.type, 'anyone');
    assert.strictEqual(permBody.role, 'reader');
  });

  it('shareFilePublicly: HTTP 403 → permission_failed', async () => {
    const fetchImpl = stubFetch(() => new Response('forbidden', { status: 403 }));
    await assert.rejects(
      shareFilePublicly('file_999', 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'permission_failed',
    );
  });

  it('shareFilePublicly: jaringan putus → permission_failed', async () => {
    const fetchImpl = stubFetch(() => {
      throw new Error('network down');
    });
    await assert.rejects(
      shareFilePublicly('file_999', 'token_abc', fetchImpl),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'permission_failed',
    );
  });

  it('pickImageFromDrive: tanpa Client ID → no_client_id (sebelum menyentuh DOM/Google)', async () => {
    await assert.rejects(
      pickImageFromDrive('', 'api_key_dummy'),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'no_client_id',
    );
  });

  it('pickImageFromDrive: tanpa API key → no_api_key (sebelum menyentuh DOM/Google)', async () => {
    await assert.rejects(
      pickImageFromDrive('client_id_dummy', '   '),
      (err: unknown) => err instanceof DriveUploadError && err.code === 'no_api_key',
    );
  });
});

describe('Google Drive upload (admin): i18n + wiring form', () => {
  it('kunci i18n upload Drive ada di tipe + ID + EN', () => {
    const src = readSrc('./i18n.ts');
    for (const key of [
      'photoUploadDrive',
      'photoUploadDriveNote',
      'photoUploadDriveSetupMissing',
      'photoUploadDriveUploading',
      'photoUploadDriveSuccess',
      'photoUploadDriveErrorNotImage',
      'photoUploadDriveErrorPopupBlocked',
      'photoUploadDriveErrorPopupClosed',
      'photoUploadDriveErrorAccessDenied',
      'photoUploadDriveErrorUpload',
      'photoUploadDriveErrorPermission',
      'photoUploadDriveErrorGis',
      'photoUploadDriveErrorToken',
    ]) {
      assert.ok(src.includes(`${key}: string;`), `tipe: ${key}`);
    }
    assert.ok(src.includes("photoUploadDrive: 'Upload via Drive',"), 'ID: label tombol');
    assert.ok(src.includes("photoUploadDriveSetupMissing: 'Upload Drive belum disiapkan"), 'ID: setup missing');
    assert.ok(src.includes("photoUploadDriveSetupMissing: 'Drive upload is not set up"), 'EN: setup missing');
  });

  it('kunci i18n "Pilih dari Drive" ada di tipe + ID + EN', () => {
    const src = readSrc('./i18n.ts');
    for (const key of [
      'photoPickDrive',
      'photoPickDriveSetupMissing',
      'photoPickDrivePicking',
      'photoPickDriveSuccess',
      'photoPickDriveErrorNoApiKey',
      'photoPickDriveErrorPickerLoad',
      'photoPickDriveErrorToken',
      'photoPickDriveErrorPermission',
      'photoPickDriveErrorFailed',
      'photoPickDriveCancelled',
    ]) {
      assert.ok(src.includes(`${key}: string;`), `tipe: ${key}`);
    }
    assert.ok(src.includes("photoPickDrive: 'Pilih dari Drive',"), 'ID: label tombol');
    assert.ok(src.includes("photoPickDriveSetupMissing: 'Pilih dari Drive belum disiapkan"), 'ID: setup missing');
    assert.ok(src.includes("photoPickDriveSetupMissing: 'Pick from Drive is not set up"), 'EN: setup missing');
    assert.ok(src.includes("photoPickDriveErrorNoApiKey: 'API key Drive belum disiapkan"), 'ID: API key kosong');
    assert.ok(src.includes("photoPickDriveErrorPickerLoad: 'Gagal memuat pemilih Drive Google"), 'ID: picker gagal dimuat');
    assert.ok(src.includes("photoPickDriveErrorPickerLoad: 'Failed to load the Google Drive picker"), 'EN: picker gagal dimuat');
    assert.ok(src.includes("photoPickDriveCancelled: 'Pemilihan dari Drive dibatalkan.'"), 'ID: dibatalkan');
  });

  it('form admin memakai alur Drive (GIS token + multipart + thumbnail), bukan Storage', () => {
    const admin = readSrc('../components/AdminDashboardView.tsx');
    assert.ok(admin.includes('admin.photoUploadDrive'), 'tombol memakai kunci i18n');
    assert.ok(admin.includes('requestDriveAccessToken'), 'minta token GIS');
    assert.ok(admin.includes('uploadImageToDrive'), 'upload multipart');
    assert.ok(admin.includes("image_source: 'Google Drive (upload admin)'"), 'sumber foto dicatat saat simpan');
    assert.ok(!admin.includes('getDownloadURL'), 'tidak ada Firebase Storage di form');
    assert.ok(!admin.includes('transition-all'), 'tanpa transition-all (aturan N11)');
  });

  it('form admin memakai "Pilih dari Drive" (Picker + API key + sumber pilihan)', () => {
    const admin = readSrc('../components/AdminDashboardView.tsx');
    assert.ok(admin.includes('admin.photoPickDrive'), 'tombol picker memakai kunci i18n');
    assert.ok(admin.includes('pickImageFromDrive'), 'buka Google Picker');
    assert.ok(admin.includes('getDriveApiKey'), 'API key dibaca dari env');
    assert.ok(admin.includes("image_source: 'Google Drive (pilih dari Drive)'"), 'sumber pilihan dicatat saat simpan');
    assert.ok(admin.includes('picker_cancelled'), 'batal memilih kembali idle tanpa error');
  });

  it('googleDrive.ts: scope gabungan readonly + file untuk token, tanpa scope Drive penuh, tanpa secret', () => {
    const src = readSrc('./googleDrive.ts');
    assert.ok(src.includes("DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file'"), 'scope drive.file');
    assert.ok(src.includes("DRIVE_READONLY_SCOPE = 'https://www.googleapis.com/auth/drive.readonly'"), 'scope drive.readonly');
    assert.ok(src.includes('DRIVE_PICKER_SCOPES'), 'token memakai scope gabungan');
    assert.ok(src.includes('scope: DRIVE_PICKER_SCOPES'), 'requestDriveAccessToken memakai scope gabungan');
    assert.ok(!src.includes("auth/drive'"), 'tidak ada scope Drive penuh');
    assert.ok(!src.toLowerCase().includes('client_secret'), 'tidak ada client secret');
    assert.ok(!src.includes('AIza'), 'tidak ada nilai API key di kode');
    assert.ok(src.includes('VITE_GOOGLE_DRIVE_CLIENT_ID'), 'Client ID dari env');
    assert.ok(src.includes('VITE_GOOGLE_DRIVE_API_KEY'), 'API key dari env');
    assert.ok(src.includes('https://accounts.google.com/gsi/client'), 'GIS, bukan gapi.auth2');
    assert.ok(!src.includes('gapi.auth2'), 'tidak memakai gapi.auth2 yang deprecated');
  });

  it('googleDrive.ts: Picker dimuat dinamis, hanya gambar, tanpa folder/multiselect', () => {
    const src = readSrc('./googleDrive.ts');
    assert.ok(src.includes('https://apis.google.com/js/api.js'), 'script Picker API');
    assert.ok(src.includes("gapi.load('picker'"), 'modul picker dimuat');
    assert.ok(src.includes("setMimeTypes('image/*')"), 'hanya file gambar');
    assert.ok(src.includes('setSelectFolderEnabled(false)'), 'tanpa pilih folder');
    assert.ok(!src.includes('MULTISELECT_ENABLED'), 'tanpa multiselect');
    assert.ok(src.includes('shareFilePublicly'), 'permission dipakai ulang picker + upload');
  });
});
