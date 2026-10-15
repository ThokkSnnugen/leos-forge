import { create } from 'zustand';
import type { StateStorage } from 'zustand/middleware';

export function isStorageAvailable(): boolean {
  try {
    const key = '__gurps_teste__';
    globalThis.localStorage.setItem(key, '1');
    globalThis.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

interface StorageStatus {
  failed: boolean;
  rejected: number;
  corrupted: boolean;
  markFailed(): void;
  setRejected(count: number): void;
  markCorrupted(): void;
}

export const useStorageStatus = create<StorageStatus>()((set) => ({
  failed: !isStorageAvailable(),
  rejected: 0,
  corrupted: false,
  markFailed: () => set({ failed: true }),
  setRejected: (rejected) => set({ rejected }),
  markCorrupted: () => set({ corrupted: true }),
}));

export function safeGet(key: string): string | null {
  try {
    return globalThis.localStorage.getItem(key);
  } catch {
    useStorageStatus.getState().markFailed();
    return null;
  }
}

export function safeSet(key: string, value: string): void {
  try {
    globalThis.localStorage.setItem(key, value);
  } catch {
    useStorageStatus.getState().markFailed();
  }
}

export function safeRemove(key: string): void {
  try {
    globalThis.localStorage.removeItem(key);
  } catch {
    useStorageStatus.getState().markFailed();
  }
}

/** localStorage que nunca lança exceção: marca a falha para a faixa de aviso. */
export const safeLocalStorage: StateStorage = { getItem: safeGet, setItem: safeSet, removeItem: safeRemove };
