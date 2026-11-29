// Upload foto produk via Google Drive (perintah founder 29 Nov 2026).
// Diuji: URL thumbnail, validasi gambar, alur upload multipart +
// permission publik (dengan fetch stub — TIDAK ADA panggilan ke Google
// sungguhan di tes ini). GIS (loadGisScript/requestDriveAccessToken)
// butuh DOM + popup Google, jadi tidak diuji unit di sini; tombolnya
// diverifikasi lewat probe visual (form admin, tanpa Client ID).
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDriveThumbnailUrl,
  getDriveClientId,
  uploadImageToDrive,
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

  it('form admin memakai alur Drive (GIS token + multipart + thumbnail), bukan Storage', () => {
    const admin = readSrc('../components/AdminDashboardView.tsx');
    assert.ok(admin.includes('admin.photoUploadDrive'), 'tombol memakai kunci i18n');
    assert.ok(admin.includes('requestDriveAccessToken'), 'minta token GIS');
    assert.ok(admin.includes('uploadImageToDrive'), 'upload multipart');
    assert.ok(admin.includes("image_source: 'Google Drive (upload admin)'"), 'sumber foto dicatat saat simpan');
    assert.ok(!admin.includes('getDownloadURL'), 'tidak ada Firebase Storage di form');
    assert.ok(!admin.includes('transition-all'), 'tanpa transition-all (aturan N11)');
  });

  it('googleDrive.ts: scope least-privilege drive.file saja, tanpa secret', () => {
    const src = readSrc('./googleDrive.ts');
    assert.ok(src.includes("DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file'"), 'scope drive.file');
    assert.ok(!src.includes("auth/drive'"), 'tidak ada scope Drive penuh');
    assert.ok(!src.toLowerCase().includes('client_secret'), 'tidak ada client secret');
    assert.ok(src.includes('VITE_GOOGLE_DRIVE_CLIENT_ID'), 'Client ID dari env');
    assert.ok(src.includes('https://accounts.google.com/gsi/client'), 'GIS, bukan gapi.auth2');
    assert.ok(!src.includes('gapi.auth2'), 'tidak memakai gapi.auth2 yang deprecated');
  });
});
