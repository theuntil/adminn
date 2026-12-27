/* Şablonlardaki <Dc …> etiketlerinde aynı adlı iki öznitelik olmamalı (50) — tsx src/lib/test-dc-oznitelik.ts
 *
 * <Dc ad="Bilesen" … ad={…}> yazılırsa sonuncusu kazanır: Dc bileşeni bulamaz ve HİÇBİR ŞEY çizmez
 * (Medya sayfasında dosya önizlemeleri bu yüzden boş kalmıştı). Tipli bileşenlerin kendi `ad` özniteliği olmaz.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

let gecti = 0;
let kaldi = 0;
const kok = join(process.cwd(), "src", "prototip", "sablon");
for (const dosya of readdirSync(kok).filter((f) => f.endsWith(".tsx"))) {
  const metin = readFileSync(join(kok, dosya), "utf8");
  for (const m of metin.matchAll(/<Dc\s([\s\S]*?)\/?>/g)) {
    /* yalnız üst düzey öznitelik adları: {…} içindeki ifadeler atlanır */
    let govde = m[1] ?? "";
    for (let i = 0; i < 4; i++) govde = govde.replace(/\{[^{}]*\}/g, "{}");
    const adlar = [...govde.matchAll(/(?:^|\s)([A-Za-z_][\w-]*)=/g)].map((x) => x[1]);
    const cift = adlar.filter((a, i) => adlar.indexOf(a) !== i);
    if (cift.length) {
      kaldi++;
      console.log(`  ✗ ${dosya}: <Dc> etiketinde yinelenen öznitelik ${[...new Set(cift)].join(", ")} — ${m[0].slice(0, 140)}`);
    } else gecti++;
  }
}
console.log(`Dc öznitelikleri: ${gecti} geçti, ${kaldi} kaldı`);
if (kaldi || gecti === 0) process.exit(1);
