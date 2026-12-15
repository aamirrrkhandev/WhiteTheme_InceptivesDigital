import fs from 'node:fs';
import path from 'node:path';

export function assetExists(src?: string): boolean {
  if (!src || !src.startsWith('/')) return false;
  try {
    return fs.existsSync(path.join(process.cwd(), 'public', src.slice(1)));
  } catch {
    return false;
  }
}
