import { SavedAudioRecording } from '../types';

const DB_NAME = 'english_learning_recordings_db';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';

export function isRecordingStorageSupported(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isRecordingStorageSupported()) {
      reject(new Error('IndexedDB не поддерживается браузером.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Не удалось открыть IndexedDB.'));
  });
}

export async function saveLocalRecording(record: SavedAudioRecording): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Не удалось сохранить аудиозапись.'));
  });
  db.close();
}

export async function listLocalRecordings(): Promise<SavedAudioRecording[]> {
  if (!isRecordingStorageSupported()) return [];
  const db = await openDb();
  const items = await new Promise<SavedAudioRecording[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result as SavedAudioRecording[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('Не удалось загрузить аудиозаписи.'));
  });
  db.close();
  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function deleteLocalRecording(id: string): Promise<void> {
  if (!isRecordingStorageSupported()) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Не удалось удалить запись.'));
  });
  db.close();
}

export async function clearAllLocalRecordings(): Promise<void> {
  if (!isRecordingStorageSupported()) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Не удалось очистить записи.'));
  });
  db.close();
}
