import { ProgressData } from '../types';

/**
 * Architecture contracts prepared for future user registration and cloud synchronization.
 * Currently operates strictly in local-only mode without simulated authentication.
 */

export type SyncMode = 'local_only' | 'cloud_connected';

export interface AuthUserIdentity {
  userId: string;
  email: string;
  displayName: string;
}

export interface AuthSessionProvider {
  getCurrentUser(): Promise<AuthUserIdentity | null>;
  getAccessToken(): Promise<string | null>;
}

export interface SyncEnvelope {
  schemaVersion: number;
  deviceId: string;
  clientUpdatedAt: string;
  payload: ProgressData;
}

export interface SyncResult {
  ok: boolean;
  mode: SyncMode;
  syncedAt?: string;
  mergedData?: ProgressData;
  message: string;
}

export interface CloudSyncAdapter {
  readonly mode: SyncMode;
  readonly providerName: string;
  push(envelope: SyncEnvelope): Promise<SyncResult>;
  pull(sinceIso?: string): Promise<SyncResult>;
}

const DEVICE_ID_KEY = 'english_learning_device_id_v1';

export function getOrCreateDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const generated = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return 'dev_local_session';
  }
}

export function createSyncEnvelope(data: ProgressData): SyncEnvelope {
  return {
    schemaVersion: data.schemaVersion,
    deviceId: getOrCreateDeviceId(),
    clientUpdatedAt: data.updatedAt,
    payload: data,
  };
}

class LocalOnlySyncAdapter implements CloudSyncAdapter {
  readonly mode: SyncMode = 'local_only';
  readonly providerName = 'Локальное хранилище браузера (LocalStorage + IndexedDB)';

  async push(_envelope: SyncEnvelope): Promise<SyncResult> {
    return {
      ok: true,
      mode: this.mode,
      syncedAt: new Date().toISOString(),
      message:
        'Данные сохранены локально в браузере. Облачный сервер не подключён — используйте экспорт JSON для переноса.',
    };
  }

  async pull(): Promise<SyncResult> {
    return {
      ok: false,
      mode: this.mode,
      message: 'Облачная синхронизация пока не подключена.',
    };
  }
}

export const syncAdapter: CloudSyncAdapter = new LocalOnlySyncAdapter();
