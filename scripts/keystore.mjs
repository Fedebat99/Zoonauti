// Durante la compilazione automatica (CI) firma l'APK sempre con la stessa chiave di debug.
// Senza questo, ogni compilazione usa una chiave nuova e Android rifiuta l'APK come aggiornamento.
// 1) copia la chiave fissa in ~/.android/debug.keystore (posto predefinito)
// 2) scrive uno script di Gradle (~/.gradle/init.d) che impone quella chiave alla firma di debug,
//    anche se Gradle cercasse la chiave altrove.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// genera le icone Android da www/art/icona_app.png (copiata negli asset da "cap sync")
const ICON_GRADLE = [
  "    def zooIcona = p.tasks.register('zoonautiIcona') {",
  "      doLast {",
  "        try {",
  "          def src = new File(p.projectDir, 'src/main/assets/public/art/icona_app.png')",
  "          if (!src.exists()) { println 'Zoonauti: icona_app.png non trovata, resta l icona standard'; return }",
  "          def img = javax.imageio.ImageIO.read(src)",
  "          def res = new File(p.projectDir, 'src/main/res')",
  "          def write = { f, sz, sc, round ->",
  "            int size = sz as int",
  "            double scale = sc as double",
  "            def out = new java.awt.image.BufferedImage(size, size, java.awt.image.BufferedImage.TYPE_INT_ARGB)",
  "            def g = out.createGraphics()",
  "            g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION, java.awt.RenderingHints.VALUE_INTERPOLATION_BICUBIC)",
  "            g.setRenderingHint(java.awt.RenderingHints.KEY_RENDERING, java.awt.RenderingHints.VALUE_RENDER_QUALITY)",
  "            g.setRenderingHint(java.awt.RenderingHints.KEY_ANTIALIASING, java.awt.RenderingHints.VALUE_ANTIALIAS_ON)",
  "            if (round) g.setClip(new java.awt.geom.Ellipse2D.Double(0, 0, size, size))",
  "            g.setColor(new java.awt.Color(11, 10, 44))",
  "            g.fillRect(0, 0, size, size)",
  "            int d = (int) Math.round(size * scale)",
  "            int o = (int) ((size - d) / 2)",
  "            def half = img",
  "            while (half.width > d * 2) {",
  "              int w2 = (int) (half.width / 2)",
  "              def tmp = new java.awt.image.BufferedImage(w2, w2, java.awt.image.BufferedImage.TYPE_INT_ARGB)",
  "              def g2 = tmp.createGraphics()",
  "              g2.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION, java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR)",
  "              g2.drawImage(half, 0, 0, w2, w2, null)",
  "              g2.dispose()",
  "              half = tmp",
  "            }",
  "            g.drawImage(half, o, o, d, d, null)",
  "            g.dispose()",
  "            f.parentFile.mkdirs()",
  "            javax.imageio.ImageIO.write(out, 'png', f)",
  "          }",
  "          ['mdpi': 1.0, 'hdpi': 1.5, 'xhdpi': 2.0, 'xxhdpi': 3.0, 'xxxhdpi': 4.0].each { k, m ->",
  "            def dir = new File(res, 'mipmap-' + k)",
  "            ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground'].each { n -> new File(dir, n + '.webp').delete() }",
  "            write(new File(dir, 'ic_launcher.png'), (int) Math.round(48 * (m as double)), 1.0, false)",
  "            write(new File(dir, 'ic_launcher_round.png'), (int) Math.round(48 * (m as double)), 1.0, true)",
  "            write(new File(dir, 'ic_launcher_foreground.png'), (int) Math.round(108 * (m as double)), 0.80, false)",
  "          }",
  "          println 'Zoonauti: icona dell app generata da icona_app.png'",
  "        } catch (Throwable e) { println 'Zoonauti: icona non generata: ' + e }",
  "      }",
  "    }",
  "    p.tasks.matching { it.name == 'preBuild' }.configureEach { it.dependsOn zooIcona }",
].join('\n');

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
${process.env.ZOO_ICON === "1" ? ICON_GRADLE : ""}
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
