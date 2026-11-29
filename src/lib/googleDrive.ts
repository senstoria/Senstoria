/**
 * Foto produk via Google Drive (jalur admin).
 *
 * Dua tombol di form produk admin (AdminDashboardView):
 * - "Upload via Drive" (perintah founder 29 Nov 2026 14:45 WIB): pilih
 *   file gambar dari PC → upload multipart ke Drive → bagikan publik.
 * - "Pilih dari Drive" (perintah founder 29 Nov 2026 16:28 WIB): buka
 *   Google Picker API (jendela browser Drive asli) → pilih satu file
 *   gambar yang SUDAH ADA di Drive → bagikan publik → isi URL foto.
 * Client-side penuh, tanpa backend/Functions dan tanpa Blaze:
 * token diminta lewat Google Identity Services (GIS), lalu Drive API
 * dipakai langsung dari browser.
 *
 * Keamanan:
 * - Scope `drive.file` + `drive.readonly` (gabungan, satu token untuk
 *   kedua alur). `drive.file` saja hanya menampilkan file buatan aplikasi
 *   — picker tidak akan menemukan foto yang sudah ada di Drive; karena
 *   itu `drive.readonly` ditambahkan supaya picker menampilkan SEMUA foto
 *   di Drive admin. `drive.file` tetap dibutuhkan supaya aplikasi bisa
 *   membagikan file yang dipilih menjadi publik (permission anyone/reader).
 *   TIDAK ADA scope Drive penuh (`auth/drive`).
 * - TIDAK ADA secret di kode: yang dibaca dari env hanya OAuth Client ID
 *   (identifier publik), `VITE_GOOGLE_DRIVE_CLIENT_ID`, dan API key
 *   Google Picker (identifier publik, dibatasi di Cloud Console),
 *   `VITE_GOOGLE_DRIVE_API_KEY`. Tidak ada client secret di mana pun;
 *   alur ini tidak memakainya.
 * - Access token hanya hidup di memori selama sesi (tidak disimpan).
 *
 * Setup founder-only (belum dilakukan saat PR ini dibuat):
 * - Buat OAuth Client ID tipe "Web application" di Google Cloud Console,
 *   enable Google Drive API di project yang sama, isi env
 *   `VITE_GOOGLE_DRIVE_CLIENT_ID`. Tanpa itu kedua tombol tampil nonaktif.
 * - Untuk "Pilih dari Drive": tambahkan scope `drive.readonly` di OAuth
 *   consent screen (scope sensitif — layar "unverified app" muncul sampai
 *   verifikasi Google; untuk admin saja bisa dilewati via Advanced),
 *   enable Google Picker API, buat API key (dibatasi ke Google Picker API
 *   + HTTP referrers senstoria.app dan localhost:5173), isi env
 *   `VITE_GOOGLE_DRIVE_API_KEY`. Tanpa API key, tombol picker nonaktif.
 * - Alternatif: Client ID web yang dibuat otomatis untuk project
 *   Firebase yang sama juga bisa dipakai (satu project Google Cloud) —
 *   Drive API tetap harus di-enable dan scope ditambahkan di OAuth
 *   consent screen. Client ID itu tidak ada di config aplikasi
 *   (firebase.ts tidak menyimpannya), jadi founder tetap harus menyalinnya
 *   dari Cloud Console → Credentials.
 */

// Scope drive.file: file yang dibuat aplikasi ini (upload + permission).
export const DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

// Scope drive.readonly: picker harus bisa melihat SEMUA foto di Drive,
// bukan hanya file buatan aplikasi. Scope sensitif (lihat header).
export const DRIVE_READONLY_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';

// Satu token gabungan untuk kedua alur (upload dari PC + pilih dari Drive).
export const DRIVE_PICKER_SCOPES = `${DRIVE_READONLY_SCOPE} ${DRIVE_FILE_SCOPE}`;

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const PICKER_SCRIPT_URL = 'https://apis.google.com/js/api.js';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

export type DriveUploadErrorCode =
  | 'no_client_id'
  | 'no_api_key'
  | 'gis_load_failed'
  | 'picker_load_failed'
  | 'picker_cancelled'
  | 'popup_blocked'
  | 'popup_closed'
  | 'access_denied'
  | 'token_failed'
  | 'not_image'
  | 'upload_failed'
  | 'permission_failed';

/** Error ber-kode dari alur upload Drive; komponen memetakan kode ke teks i18n. */
export class DriveUploadError extends Error {
  code: DriveUploadErrorCode;
  constructor(code: DriveUploadErrorCode) {
    super(`Drive upload failed: ${code}`);
    this.name = 'DriveUploadError';
    this.code = code;
  }
}

export function isDriveUploadError(err: unknown): err is DriveUploadError {
  return err instanceof DriveUploadError;
}

/**
 * Client ID OAuth Google untuk Drive, dari env. Dibaca defensif seperti
 * firebase.ts: di bawah test runner (tsx) import.meta.env tidak ada dan
 * hasilnya null, bukan crash saat import.
 */
export function getDriveClientId(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const id = env.VITE_GOOGLE_DRIVE_CLIENT_ID?.trim();
  return id ? id : null;
}

/**
 * API key Google Picker untuk "Pilih dari Drive", dari env. Identifier
 * publik (bukan secret) — dibatasi di Cloud Console ke Google Picker API
 * + HTTP referrers. Pola defensif yang sama seperti getDriveClientId().
 */
export function getDriveApiKey(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const key = env.VITE_GOOGLE_DRIVE_API_KEY?.trim();
  return key ? key : null;
}
export function buildDriveThumbnailUrl(fileId: string): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1000`;
}

// ── Google Identity Services (GIS) ────────────────────────────────────────

interface GisTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GisTokenClient {
  requestAccessToken: () => void;
}

interface GisOAuth2 {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (resp: GisTokenResponse) => void;
    error_callback?: (err: { type?: string }) => void;
  }) => GisTokenClient;
}

function getGisOAuth2(): GisOAuth2 | null {
  if (typeof window === 'undefined') return null;
  const google = (window as unknown as { google?: { accounts?: { oauth2?: GisOAuth2 } } }).google;
  return google?.accounts?.oauth2 ?? null;
}

let gisScriptPromise: Promise<void> | null = null;

/** Muat script GIS secara dinamis; gagal bila tidak ada DOM atau script gagal dimuat. */
export function loadGisScript(): Promise<void> {
  if (getGisOAuth2()) return Promise.resolve();
  if (gisScriptPromise) return gisScriptPromise;
  if (typeof document === 'undefined') return Promise.reject(new DriveUploadError('gis_load_failed'));
  gisScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisScriptPromise = null;
      reject(new DriveUploadError('gis_load_failed'));
    };
    document.head.appendChild(script);
  });
  return gisScriptPromise;
}

function mapGisError(raw: string | undefined): DriveUploadErrorCode {
  const v = (raw ?? '').toLowerCase();
  if (v.includes('denied')) return 'access_denied';
  if (v.includes('closed')) return 'popup_closed';
  if (v.includes('blocked')) return 'popup_blocked';
  return 'token_failed';
}

/**
 * Minta access token Drive (scope gabungan drive.readonly + drive.file)
 * lewat GIS token client. Dipakai kedua alur (upload dari PC dan pilih
 * dari Drive) supaya satu token konsisten. Menampilkan popup consent
 * Google bila belum ada izin; bila admin sudah memberi izin sebelumnya,
 * GIS mengembalikan token tanpa popup.
 */
export async function requestDriveAccessToken(clientId: string): Promise<string> {
  if (!clientId.trim()) throw new DriveUploadError('no_client_id');
  await loadGisScript();
  const oauth2 = getGisOAuth2();
  if (!oauth2) throw new DriveUploadError('gis_load_failed');
  return new Promise<string>((resolve, reject) => {
    let settled = false;
    const fail = (code: DriveUploadErrorCode) => {
      if (settled) return;
      settled = true;
      reject(new DriveUploadError(code));
    };
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: DRIVE_PICKER_SCOPES,
      callback: (resp) => {
        if (settled) return;
        settled = true;
        if (resp.access_token) resolve(resp.access_token);
        else reject(new DriveUploadError(mapGisError(resp.error)));
      },
      error_callback: (err) => fail(mapGisError(err?.type)),
    });
    try {
      client.requestAccessToken();
    } catch {
      fail('popup_blocked');
    }
  });
}

// ── Upload ke Drive API ────────────────────────────────────────────────────

export interface DriveUploadResult {
  fileId: string;
  thumbnailUrl: string;
}

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

/**
 * Bagikan satu file Drive ke publik (anyone/reader) supaya thumbnail-nya
 * bisa dimuat situs. Dipakai upload dari PC dan pilih dari Drive.
 * fetchImpl bisa di-inject untuk tes — default fetch global. JANGAN
 * memanggil fungsi ini dengan fetch sungguhan di tes otomatis.
 */
export async function shareFilePublicly(
  fileId: string,
  accessToken: string,
  fetchImpl: FetchFn = fetch,
): Promise<void> {
  let permRes: Response;
  try {
    permRes = await fetchImpl(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}/permissions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'anyone', role: 'reader' }),
    });
  } catch {
    throw new DriveUploadError('permission_failed');
  }
  if (!permRes.ok) throw new DriveUploadError('permission_failed');
}

/**
 * Unggah satu file gambar ke Drive (multipart) lalu bagikan publik
 * (anyone/reader) supaya thumbnail-nya bisa dimuat situs.
 * fetchImpl bisa di-inject untuk tes — default fetch global. JANGAN
 * memanggil fungsi ini dengan fetch sungguhan di tes otomatis.
 */
export async function uploadImageToDrive(
  file: Blob,
  accessToken: string,
  fetchImpl: FetchFn = fetch,
): Promise<DriveUploadResult> {
  if (!file.type || !file.type.startsWith('image/')) throw new DriveUploadError('not_image');
  const name = (file as File).name?.trim() || `senstoria-foto-${Date.now()}.jpg`;
  const metadata = { name, mimeType: file.type };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  let uploadRes: Response;
  try {
    uploadRes = await fetchImpl(DRIVE_UPLOAD_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    });
  } catch {
    throw new DriveUploadError('upload_failed');
  }
  if (!uploadRes.ok) throw new DriveUploadError('upload_failed');
  const created = (await uploadRes.json()) as { id?: string };
  if (!created.id) throw new DriveUploadError('upload_failed');

  await shareFilePublicly(created.id, accessToken, fetchImpl);

  return { fileId: created.id, thumbnailUrl: buildDriveThumbnailUrl(created.id) };
}

// ── Pilih dari Drive (Google Picker API) ────────────────────────────────────

interface PickerDoc {
  id: string;
  name?: string;
  mimeType?: string;
}

interface PickerCallbackData {
  action: string;
  docs?: PickerDoc[];
}

interface PickerInstance {
  setVisible(visible: boolean): void;
}

interface PickerBuilderInstance {
  setOAuthToken(token: string): PickerBuilderInstance;
  setDeveloperKey(key: string): PickerBuilderInstance;
  addView(view: unknown): PickerBuilderInstance;
  setSelectFolderEnabled(enabled: boolean): PickerBuilderInstance;
  setCallback(cb: (data: PickerCallbackData) => void): PickerBuilderInstance;
  build(): PickerInstance;
}

interface DocsViewInstance {
  setMimeTypes(mimeTypes: string): DocsViewInstance;
}

interface PickerNamespace {
  ViewId: { DOCS: string };
  Response: { ACTION: string; PICKED: string; CANCEL: string; DOCUMENTS: string };
  DocsView: new (viewId?: string) => DocsViewInstance;
  PickerBuilder: new () => PickerBuilderInstance;
}

interface GapiNamespace {
  load(api: string, callback: () => void): void;
  picker?: PickerNamespace;
}

function getGapi(): GapiNamespace | null {
  if (typeof window === 'undefined') return null;
  const gapi = (window as unknown as { gapi?: GapiNamespace }).gapi;
  return gapi ?? null;
}

let pickerScriptPromise: Promise<void> | null = null;

/**
 * Muat Google Picker API secara dinamis (apis.google.com/js/api.js +
 * gapi.load('picker')), pola yang sama seperti loadGisScript.
 * Gagal bila tidak ada DOM atau script/CDN tidak bisa dimuat (mis. di
 * sandbox yang memblokir CDN Google) — pemanggil menampilkan error jujur.
 */
export function loadPickerScript(): Promise<void> {
  if (getGapi()?.picker) return Promise.resolve();
  if (pickerScriptPromise) return pickerScriptPromise;
  if (typeof document === 'undefined') return Promise.reject(new DriveUploadError('picker_load_failed'));
  pickerScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = PICKER_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const gapi = getGapi();
      if (!gapi) {
        pickerScriptPromise = null;
        reject(new DriveUploadError('picker_load_failed'));
        return;
      }
      try {
        gapi.load('picker', () => {
          if (getGapi()?.picker) resolve();
          else {
            pickerScriptPromise = null;
            reject(new DriveUploadError('picker_load_failed'));
          }
        });
      } catch {
        pickerScriptPromise = null;
        reject(new DriveUploadError('picker_load_failed'));
      }
    };
    script.onerror = () => {
      pickerScriptPromise = null;
      reject(new DriveUploadError('picker_load_failed'));
    };
    document.head.appendChild(script);
  });
  return pickerScriptPromise;
}

/**
 * Buka Google Picker (jendela browser Drive asli) dan kembalikan satu file
 * gambar yang dipilih admin. Alur: minta token GIS (scope gabungan) →
 * muat Picker API → tampilkan picker (hanya gambar, tanpa pilih folder,
 * tanpa multiselect) → file dipilih → bagikan publik → URL thumbnail.
 * Dibatalkan admin → DriveUploadError 'picker_cancelled' (komponen
 * mengembalikannya ke idle tanpa pesan error). Set permission gagal →
 * 'permission_failed' dan URL TIDAK diisi (pengunjung tidak akan bisa
 * membuka foto yang tidak publik).
 * GIS + Picker butuh DOM + popup Google, jadi tidak diuji unit di sini;
 * validasi input + permission diuji lewat shareFilePublicly.
 */
export async function pickImageFromDrive(
  clientId: string,
  apiKey: string,
  fetchImpl: FetchFn = fetch,
): Promise<DriveUploadResult> {
  if (!clientId.trim()) throw new DriveUploadError('no_client_id');
  if (!apiKey.trim()) throw new DriveUploadError('no_api_key');
  const token = await requestDriveAccessToken(clientId);
  await loadPickerScript();
  const picker = getGapi()?.picker;
  if (!picker) throw new DriveUploadError('picker_load_failed');

  const pickedId = await new Promise<string>((resolve, reject) => {
    let settled = false;
    const view = new picker.DocsView(picker.ViewId.DOCS);
    view.setMimeTypes('image/*');
    const builder = new picker.PickerBuilder()
      .setOAuthToken(token)
      .setDeveloperKey(apiKey)
      .addView(view)
      .setSelectFolderEnabled(false)
      .setCallback((data) => {
        if (settled) return;
        if (data.action === picker.Response.PICKED) {
          settled = true;
          const doc = data.docs?.[0];
          if (doc?.id) resolve(doc.id);
          else reject(new DriveUploadError('picker_load_failed'));
        } else if (data.action === picker.Response.CANCEL) {
          settled = true;
          reject(new DriveUploadError('picker_cancelled'));
        }
      });
    try {
      builder.build().setVisible(true);
    } catch {
      if (!settled) {
        settled = true;
        reject(new DriveUploadError('picker_load_failed'));
      }
    }
  });

  await shareFilePublicly(pickedId, token, fetchImpl);
  return { fileId: pickedId, thumbnailUrl: buildDriveThumbnailUrl(pickedId) };
}
