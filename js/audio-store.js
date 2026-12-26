/**
 * Armazenamento local de áudio usando IndexedDB (100% no navegador).
 * Possui fallback automático em memória quando IndexedDB não está disponível
 * (ex.: Node.js ou contexto de navegação com armazenamento bloqueado).
 */

const DB_NAME = 'catalogo_voz_audio_db';
const STORE_NAME = 'audios';
const DB_VERSION = 1;

/** @type {Map<string, { id: string, blob: Blob, mimeType: string, size: number, savedAt: string, [key: string]: any }>} */
const memoryStore = new Map();

/** @type {Promise<IDBDatabase | null> | null} */
let dbPromise = null;

function hasIndexedDB() {
  try {
    return typeof globalThis !== 'undefined' && typeof globalThis.indexedDB !== 'undefined' && globalThis.indexedDB !== null;
  } catch {
    return false;
  }
}

/**
 * Abre (ou reaproveita) a conexão com o IndexedDB.
 * Retorna `null` se não houver suporte ou se a abertura falhar.
 * @returns {Promise<IDBDatabase | null>}
 */
function openAudioDb() {
  if (!hasIndexedDB()) {
    return Promise.resolve(null);
  }
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = globalThis.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = (event) => {
        const db = event.target.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };

      request.onblocked = () => {
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

/**
 * Monta o registro normalizado de áudio.
 * @param {string} entryId
 * @param {Blob} blob
 * @param {Record<string, any>} [meta={}]
 */
function buildAudioRecord(entryId, blob, meta = {}) {
  const mimeType = meta.mimeType || (blob && typeof blob.type === 'string' && blob.type) || 'application/octet-stream';
  const size = meta.size ?? (blob && Number.isFinite(blob.size) ? blob.size : 0);
  const savedAt = meta.savedAt || new Date().toISOString();

  return {
    ...meta,
    id: String(entryId),
    blob,
    mimeType,
    size,
    savedAt,
  };
}

/**
 * Salva o blob de áudio associado a um registro do catálogo.
 * @param {string} entryId
 * @param {Blob} blob
 * @param {Record<string, any>} [meta={}]
 * @returns {Promise<boolean>}
 */
export async function saveEntryAudio(entryId, blob, meta = {}) {
  if (!entryId || !blob) {
    return false;
  }

  const record = buildAudioRecord(entryId, blob, meta);
  const db = await openAudioDb();
  if (!db) {
    memoryStore.set(record.id, record);
    return true;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);

      req.onerror = () => {
        memoryStore.set(record.id, record);
        resolve(false);
      };

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = () => {
        memoryStore.set(record.id, record);
        resolve(false);
      };

      tx.onabort = () => {
        resolve(false);
      };
    } catch {
      memoryStore.set(record.id, record);
      resolve(true);
    }
  });
}

/**
 * Recupera o registro de áudio de um item do catálogo.
 * @param {string} entryId
 * @returns {Promise<{ id: string, blob: Blob, mimeType: string, size: number, savedAt: string, [key: string]: any } | null>}
 */
export async function getEntryAudio(entryId) {
  if (!entryId) {
    return null;
  }

  const id = String(entryId);
  const db = await openAudioDb();
  if (!db) {
    return memoryStore.get(id) ?? null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);

      req.onsuccess = () => {
        resolve(req.result ?? memoryStore.get(id) ?? null);
      };

      req.onerror = () => {
        resolve(memoryStore.get(id) ?? null);
      };
    } catch {
      resolve(memoryStore.get(id) ?? null);
    }
  });
}

/**
 * Remove o áudio salvo de um item específico do catálogo.
 * @param {string} entryId
 * @returns {Promise<boolean>}
 */
export async function deleteEntryAudio(entryId) {
  if (!entryId) {
    return false;
  }

  const id = String(entryId);
  memoryStore.delete(id);

  const db = await openAudioDb();
  if (!db) {
    return true;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);

      req.onerror = () => {
        resolve(false);
      };

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = () => {
        resolve(false);
      };

      tx.onabort = () => {
        resolve(false);
      };
    } catch {
      resolve(false);
    }
  });
}

/**
 * Remove todos os áudios salvos localmente.
 * @returns {Promise<boolean>}
 */
export async function clearAllEntryAudio() {
  memoryStore.clear();

  const db = await openAudioDb();
  if (!db) {
    return true;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();

      req.onerror = () => {
        resolve(false);
      };

      tx.oncomplete = () => {
        resolve(true);
      };

      tx.onerror = () => {
        resolve(false);
      };

      tx.onabort = () => {
        resolve(false);
      };
    } catch {
      resolve(false);
    }
  });
}

/**
 * Lista os IDs de registros que possuem áudio disponível localmente.
 * @returns {Promise<Set<string>>}
 */
export async function getAvailableAudioIds() {
  const ids = new Set(memoryStore.keys());
  const db = await openAudioDb();
  if (!db) {
    return ids;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);

      if (typeof store.getAllKeys === 'function') {
        const req = store.getAllKeys();
        req.onsuccess = () => {
          const keys = req.result || [];
          for (const key of keys) {
            ids.add(String(key));
          }
          resolve(ids);
        };
        req.onerror = () => {
          resolve(ids);
        };
        return;
      }

      const cursorReq = store.openKeyCursor();
      cursorReq.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          ids.add(String(cursor.key));
          cursor.continue();
        } else {
          resolve(ids);
        }
      };
      cursorReq.onerror = () => {
        resolve(ids);
      };
    } catch {
      resolve(ids);
    }
  });
}
