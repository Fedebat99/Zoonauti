// Durante la compilazione automatica (CI) firma l'APK sempre con la stessa chiave di debug.
// Senza questo, ogni compilazione usa una chiave nuova e Android rifiuta l'APK come aggiornamento.
// 1) copia la chiave fissa in ~/.android/debug.keystore (posto predefinito)
// 2) scrive uno script di Gradle (~/.gradle/init.d) che impone quella chiave alla firma di debug,
//    anche se Gradle cercasse la chiave altrove.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.CI) {
  const here = dirname(fileURLToPath(import.meta.url));
  const key = Buffer.from(readFileSync(join(here, 'debug.keystore.b64'), 'utf8').replace(/\s+/g, ''), 'base64');
  const dirs = new Set([join(homedir(), '.android'), join(homedir(), '.zoonauti')]);
  if (process.env.ANDROID_USER_HOME) dirs.add(process.env.ANDROID_USER_HOME);
  if (process.env.ANDROID_SDK_HOME) dirs.add(join(process.env.ANDROID_SDK_HOME, '.android'));
  for (const d of dirs) {
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, 'debug.keystore'), key);
    console.log('Chiave di firma installata in', d);
  }
  const ks = join(homedir(), '.zoonauti', 'debug.keystore').replace(/\\/g, '/');
  const init = `// scritto da scripts/keystore.mjs: firma di debug sempre uguale
gradle.beforeProject { p ->
  p.plugins.withId('com.android.application') {
    def sc = p.android.signingConfigs.getByName('debug')
    sc.storeFile = new File('${ks}')
    sc.storePassword = 'android'
    sc.keyAlias = 'androiddebugkey'
    sc.keyPassword = 'android'
    println "Zoonauti: firma di debug fissa (${ks})"
  }
}
`;
  const gradleHomes = new Set([join(homedir(), '.gradle')]);
  if (process.env.GRADLE_USER_HOME) gradleHomes.add(process.env.GRADLE_USER_HOME);
  for (const g of gradleHomes) {
    mkdirSync(join(g, 'init.d'), { recursive: true });
    writeFileSync(join(g, 'init.d', 'zoonauti-firma.gradle'), init);
    console.log('Script di firma per Gradle in', join(g, 'init.d'));
  }
}
