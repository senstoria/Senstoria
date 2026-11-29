/**
 * Upload foto produk ke Google Drive (jalur admin).
 *
 * Dipakai tombol "Upload via Drive" di form produk admin
 * (AdminDashboardView, perintah founder 29 Nov 2026 14:45 WIB).
 * Client-side penuh, tanpa backend/Functions dan tanpa Blaze:
 * token diminta lewat Google Identity Services (GIS), file diunggah
 * multipart ke Drive API, lalu dibagikan publik agar URL-nya bisa
 * dimuat katalog/Home.
 *
 * Keamanan:
 * - Scope LEAST-PRIVILEGE `drive.file` — aplikasi hanya bisa melihat
 *   file yang dibuatnya sendiri, bukan seluruh Drive admin.
 * - TIDAK ADA secret di kode: yang dibaca dari env hanya OAuth Client ID
 *   (identifier publik), `VITE_GOOGLE_DRIVE_CLIENT_ID`. Tidak ada
 *   client secret di mana pun; alur ini tidak memakainya.
 * - Access token hanya hidup di memori selama sesi (tidak disimpan).
 *
 * Setup founder-only (belum dilakukan saat PR ini dibuat):
 * - Buat OAuth Client ID tipe "Web application" di Google Cloud Console,
 *   enable Google Drive API di project yang sama, isi env
 *   `VITE_GOOGLE_DRIVE_CLIENT_ID`. Tanpa itu tombol tampil nonaktif.
 * - Alternatif: Client ID web yang dibuat otomatis untuk project
 *   Firebase yang sama juga bisa dipakai (satu project Google Cloud) —
 *   Drive API tetap harus di-enable dan scope `drive.file` ditambahkan
 *   di OAuth consent screen. Client ID itu tidak ada di config aplikasi
 *   (firebase.ts tidak menyimpannya), jadi founder tetap harus menyalinnya
 *   dari Cloud Console → Credentials.
 */

// Scope least-privilege: hanya file yang dibuat aplikasi ini.
export const DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

export type DriveUploadErrorCode =
  | 'no_client_id'
  | 'gis_load_failed'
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

/** URL langsung foto Drive (thumbnail) untuk dipakai sebagai photo_url. */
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
 * Minta access token Drive (scope drive.file) lewat GIS token client.
 * Menampilkan popup consent Google bila belum ada izin; bila admin sudah
 * memberi izin sebelumnya, GIS mengembalikan token tanpa popup.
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
      scope: DRIVE_FILE_SCOPE,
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

  let permRes: Response;
  try {
    permRes = await fetchImpl(`${DRIVE_FILES_URL}/${encodeURIComponent(created.id)}/permissions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'anyone', role: 'reader' }),
    });
  } catch {
    throw new DriveUploadError('permission_failed');
  }
  if (!permRes.ok) throw new DriveUploadError('permission_failed');

  return { fileId: created.id, thumbnailUrl: buildDriveThumbnailUrl(created.id) };
}
