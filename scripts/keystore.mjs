// Durante la compilazione automatica (CI) installa sempre la stessa chiave di firma di debug.
// Senza questo, ogni compilazione crea una chiave nuova e Android rifiuta l'APK come aggiornamento.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.CI) {
  const here = dirname(fileURLToPath(import.meta.url));
  const key = Buffer.from(readFileSync(join(here, 'debug.keystore.b64'), 'utf8').replace(/\s+/g, ''), 'base64');
  const dirs = new Set([join(homedir(), '.android')]);
  if (process.env.ANDROID_USER_HOME) dirs.add(process.env.ANDROID_USER_HOME);
  if (process.env.ANDROID_SDK_HOME) dirs.add(join(process.env.ANDROID_SDK_HOME, '.android'));
  for (const d of dirs) {
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, 'debug.keystore'), key);
    console.log('Chiave di firma installata in', d);
  }
}
