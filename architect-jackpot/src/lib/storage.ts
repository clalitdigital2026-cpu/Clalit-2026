/** Safe local persistence: small JSON in localStorage, images (data URLs) in IndexedDB. */
const PREFIX = 'architect-jackpot.v1.';

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full / blocked: the game keeps running in memory */
  }
}

export function removeJSON(key: string) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

/* ---------------- IndexedDB image store ---------------- */
const DB_NAME = 'architect-jackpot';
const STORE = 'images';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const s = t.objectStore(STORE);
    const r = fn(s);
    t.oncomplete = () => resolve(r ? (r as IDBRequest<T>).result : undefined);
    t.onerror = () => reject(t.error);
  });
}

export async function putImage(key: string, dataUrl: string) {
  await tx('readwrite', (s) => s.put(dataUrl, key));
}

export async function deleteImage(key: string) {
  await tx('readwrite', (s) => s.delete(key));
}

export async function clearImages() {
  await tx('readwrite', (s) => s.clear());
}

export async function loadAllImages(): Promise<Record<string, string>> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const out: Record<string, string> = {};
      const t = db.transaction(STORE, 'readonly');
      const req = t.objectStore(STORE).openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (c) {
          out[String(c.key)] = String(c.value);
          c.continue();
        }
      };
      t.oncomplete = () => resolve(out);
      t.onerror = () => resolve(out);
    });
  } catch {
    return {};
  }
}

/** Read an uploaded file, downscale it (keeps transparency) and return a PNG/WebP data URL. */
export function fileToDataUrl(file: File, maxSide = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('קובץ התמונה לא נטען'));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, w, h);
        let url = c.toDataURL('image/webp', 0.9);
        if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
        resolve(url);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
