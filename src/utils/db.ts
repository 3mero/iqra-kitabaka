// utils/db.ts
// IndexedDB persistence using Dexie.js for saving user preferences locally.
// This keeps the user's last selected sura, aya range, frame choice, and font settings
// across browser sessions — no backend required.
//
// Setup: npm install dexie

import Dexie, { type Table } from 'dexie';

export interface UserPrefs {
  id?: number;
  lastSuraIndex: number;
  lastFromAya: number;
  lastToAya: number;
  selectedFrame: number;
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
}

class QuranGalleryDB extends Dexie {
  prefs!: Table<UserPrefs>;

  constructor() {
    super('QuranGalleryDB');
    this.version(1).stores({
      prefs: '++id',
    });
  }
}

// Singleton instance
export const db = new QuranGalleryDB();

/** Save (replace) user preferences. Only one row is ever kept. */
export async function savePrefs(prefs: Omit<UserPrefs, 'id'>): Promise<void> {
  await db.prefs.clear();
  await db.prefs.add(prefs);
}

/** Load saved preferences, or null if none exist. */
export async function loadPrefs(): Promise<UserPrefs | null> {
  const all = await db.prefs.toArray();
  return all[0] ?? null;
}
