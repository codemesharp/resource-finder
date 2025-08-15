const KEY = "rm-favorites-v1";
const NOTES_KEY = "rm-notes-v1";

export function getFavorites(): Set<number> {
  try {
    const raw = localStorage.getItem(KEY);
    return new Set(raw ? (JSON.parse(raw) as number[]) : []);
  } catch {
    return new Set();
  }
}

export function toggleFavorite(id: number): Set<number> {
  const favs = getFavorites();
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  localStorage.setItem(KEY, JSON.stringify([...favs]));
  return favs;
}

export function isFavorite(id: number): boolean {
  return getFavorites().has(id);
}

type NotesMap = Record<string, string>;
export function getNote(id: number): string {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    const map: NotesMap = raw ? JSON.parse(raw) : {};
    return map[id] || "";
  } catch {
    return "";
  }
}
export function setNote(id: number, note: string) {
  const raw = localStorage.getItem(NOTES_KEY);
  const map: NotesMap = raw ? JSON.parse(raw) : {};
  map[id] = note;
  localStorage.setItem(NOTES_KEY, JSON.stringify(map));
}
