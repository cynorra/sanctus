// Bundled seed plus the same Firestore updates the Android app pulls (public read, no SDK needed).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import seedPrayers from '@/assets/seed/prayers.json';
import seedSaints from '@/assets/seed/saints.json';
import calendarSeed from '@/assets/seed/calendar.json';
import { mergeContent, Prayer, prayerKey, Saint, saintKey } from './queries';
import type { CalendarEntry } from './calendar';

export const calendarEvents = calendarSeed as CalendarEntry[];

const BASE = 'https://firestore.googleapis.com/v1/projects/sanctus-b5259/databases/(default)/documents';

type Kind = 'prayers' | 'saints';
const file = (kind: Kind) => new File(Paths.document, `content-${kind}.json`);

function cached<T>(kind: Kind): T[] {
  try {
    const f = file(kind);
    return f.exists ? (JSON.parse(f.textSync()) as T[]) : [];
  } catch {
    return [];
  }
}

export function loadContent(): { prayers: Prayer[]; saints: Saint[] } {
  return {
    prayers: mergeContent(seedPrayers as Prayer[], cached<Prayer>('prayers'), prayerKey),
    saints: mergeContent(seedSaints as Saint[], cached<Saint>('saints'), saintKey),
  };
}

async function fetchAll(kind: Kind): Promise<Record<string, string>[]> {
  const rows: Record<string, string>[] = [];
  let token = '';
  do {
    const res = await fetch(`${BASE}/${kind}?pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`);
    if (!res.ok) throw new Error(`${kind} ${res.status}`);
    const body = await res.json();
    for (const doc of body.documents ?? []) {
      const row: Record<string, string> = {};
      for (const [k, v] of Object.entries<any>(doc.fields ?? {})) {
        if (typeof v.stringValue === 'string') row[k] = v.stringValue;
      }
      rows.push(row);
    }
    token = body.nextPageToken ?? '';
  } while (token);
  return rows;
}

/** Returns true when newer content was downloaded. Failures keep the current content. */
export async function syncContent(): Promise<boolean> {
  let changed = false;
  for (const kind of ['prayers', 'saints'] as Kind[]) {
    try {
      const meta = await fetch(`${BASE}/content_meta/${kind}`);
      if (!meta.ok) continue;
      const version: string | undefined = (await meta.json()).fields?.version?.stringValue;
      if (!version || version === (await AsyncStorage.getItem(`content_version_${kind}`))) continue;
      const rows = (await fetchAll(kind)).filter((r) => r.name && r.language && (kind === 'prayers' ? r.content : r.feastDate));
      file(kind).write(JSON.stringify(rows));
      await AsyncStorage.setItem(`content_version_${kind}`, version);
      changed = true;
    } catch {
      // Offline or unavailable: try again next launch.
    }
  }
  return changed;
}
