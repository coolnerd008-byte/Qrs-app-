export function safeGetStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

export function safeSetStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (e) {}
}

export function safeRemoveStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (e) {}
}
