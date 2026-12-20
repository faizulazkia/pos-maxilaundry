import { cache } from 'react';
import { all } from '@/lib/db';

export type Settings = Record<string, string | null>;

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const rows = await all<{ setting_key: string; setting_value: string | null }>(
      'SELECT setting_key, setting_value FROM settings',
    );
    const result: Settings = {};
    for (const row of rows) result[row.setting_key] = row.setting_value;
    return result;
  } catch {
    return {};
  }
});

export async function setting(key: string, fallback = ''): Promise<string> {
  const values = await getSettings();
  return values[key] ?? fallback;
}
