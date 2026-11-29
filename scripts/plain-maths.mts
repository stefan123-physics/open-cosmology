// Lists captions, titles and labels that hold a formula as plain text (lib/plain-maths.ts), and shows how read-aloud
// says every $…$ in them, so a rewrite can be checked without a full build.
//   npx tsx scripts/plain-maths.mts                    every lesson
//   npx tsx scripts/plain-maths.mts content/…/a.mdx …   only these files
//   npx tsx scripts/plain-maths.mts --say file.mdx      also print the spoken words of each caption, title and label
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import katex from "katex";
import { plainFormulasInBody, MATH_TEXT_ATTRIBUTES } from "../lib/plain-maths";
import { texToSpeech } from "../lib/speech";

const args = process.argv.slice(2);
const say = args.includes("--say");
let files = args.filter((a) => !a.startsWith("--"));
if (!files.length) {
  files = [];
  (function walk(d: string) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".mdx")) files.push(p);
    }
  })("content");
}
let found = 0;
let broken = 0;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const body = text.slice(text.indexOf("\n---", 4) + 4);
  const rel = relative(process.cwd(), file).replace(/\\/g, "/");
  for (const f of plainFormulasInBody(body)) {
    found++;
    console.log(`${rel}  <${f.component} ${f.attribute}>  plain formula: "${f.snippet}"`);
  }
  // Every $…$ in a checked attribute must be valid TeX.
  for (const a of body.matchAll(/(?<=\s)(caption|title|label)=(?:"([^"]*)"|\{"([^"]*)"\})/g)) {
    const component = [...body.slice(0, a.index).matchAll(/<([A-Z][A-Za-z]*)\b/g)].pop()?.[1] ?? "";
    if (!MATH_TEXT_ATTRIBUTES[component]?.includes(a[1])) continue;
    const value = a[2] ?? a[3] ?? "";
    for (const m of value.matchAll(/\$([^$]+)\$/g)) {
      try {
        katex.renderToString(m[1], { throwOnError: true });
      } catch (e) {
        broken++;
        console.log(`${rel}  <${component} ${a[1]}>  TeX error in $${m[1]}$: ${(e as Error).message.slice(0, 80)}`);
      }
    }
    if (say && value.includes("$"))
      console.log(`${rel}  <${component} ${a[1]}>  says: ${value.replace(/\$([^$]+)\$/g, (_, t: string) => `[${texToSpeech(t, { engine: true })}]`)}`);
  }
}
console.log(`${found} plain-text formula(s), ${broken} TeX error(s) in ${files.length} file(s)`);
process.exit(found || broken ? 1 : 0);
