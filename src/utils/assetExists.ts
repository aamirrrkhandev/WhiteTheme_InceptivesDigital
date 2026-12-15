import fs from 'node:fs';
import path from 'node:path';

export function assetExists(src?: string): boolean {
  if (!src || !src.startsWith('/')) return false;
  try {
    const cleanPath = src.split('?')[0].split('#')[0];
    return fs.existsSync(path.join(process.cwd(), 'public', cleanPath.slice(1)));
  } catch {
    return false;
  }
}
