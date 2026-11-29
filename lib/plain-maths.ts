/**
 * Formulas written as plain text where maths markup belongs ("computed from a = F_net / m"). Read-aloud reads such
 * text as words: the variable a is heard as the article, F_net with its underscore, ² and ⁻ only as typed characters.
 * Written as $a = F_{\text{net}}/m$ it is typeset, tap-to-explain works, and read-aloud reads it from TeX.
 *
 * Checked in the attributes that hold reader-facing text and accept inline maths (lib/mdx.tsx): captions of graphs
 * and diagrams, titles of worked examples, steps and callouts, and labels of formulas and answer boxes. Axis labels
 * (xLabel, yLabel) are drawn by the plotting library as SVG text and cannot hold maths, so they are not checked.
 */

import katex from "katex";

/** A symbol: one Latin or Greek letter with an optional subscript (_net, ₁) and prime. */
const SYMBOL = String.raw`(?:[A-Za-zα-ωΑ-Ω](?:_\{?[A-Za-z0-9]+\}?|[₀-₉]+)?'?)`;
/** A symbol on its own (not inside a word) followed by a relation and something it relates to: "a = g sin θ". */
const RELATION = new RegExp(String.raw`(?:^|[\s(\[,:;/])${SYMBOL}\s*(?:=|≈|≤|≥|<|>|∝|≠)\s*[^\s,.;:)]`);
/** TeX left as text: an underscore or caret on a letter or number (F_net, r^2). */
const SCRIPT = /[A-Za-z0-9)](?:_\{?[A-Za-z0-9]|\^\{?[A-Za-z0-9(-])/;

/** The attributes checked, by component. */
export const MATH_TEXT_ATTRIBUTES: Record<string, string[]> = {
  Plot: ["caption"],
  VectorDiagram: ["caption"],
  ExpansionDiagram: ["caption"],
  ParallaxDiagram: ["caption"],
  WorkedExample: ["title"],
  Step: ["title"],
  Callout: ["title"],
  Formula: ["label"],
  Answer: ["label"],
};

/** The first plain-text formula in a string (outside $…$), or null. */
export function plainFormula(text: string): string | null {
  const outside = text.replace(/\$[^$]*\$/g, " ");
  const m = RELATION.exec(outside) ?? SCRIPT.exec(outside);
  if (!m) return null;
  const at = m.index;
  return outside.slice(Math.max(0, at - 12), at + m[0].length + 18).replace(/\s+/g, " ").trim();
}

/** Every checked attribute in an MDX body: its component, name, line and value. */
export function mathTextAttributes(body: string): { component: string; attribute: string; line: number; value: string }[] {
  const out: { component: string; attribute: string; line: number; value: string }[] = [];
  // caption="…" or title={"…"}; its component is the nearest opening tag before it. Values may hold < and >, so the
  // tag is not matched as a whole. Labels inside JS objects (label: "…") are TeX already.
  for (const a of body.matchAll(/(?<=\s)(caption|title|label)=(?:"([^"]*)"|\{"([^"]*)"\})/g)) {
    const before = body.slice(0, a.index);
    const component = [...before.matchAll(/<([A-Z][A-Za-z]*)\b/g)].pop()?.[1] ?? "";
    if (MATH_TEXT_ATTRIBUTES[component]?.includes(a[1]))
      out.push({ component, attribute: a[1], line: before.split("\n").length, value: a[2] ?? a[3] ?? "" });
  }
  return out;
}

/** Inline maths in checked attributes that KaTeX cannot typeset (it would show red TeX): [where, tex, error]. */
export function mathTextErrors(body: string): { component: string; attribute: string; line: number; tex: string; error: string }[] {
  const out: { component: string; attribute: string; line: number; tex: string; error: string }[] = [];
  for (const a of mathTextAttributes(body))
    for (const m of a.value.matchAll(/\$([^$]+)\$/g)) {
      try {
        katex.renderToString(m[1], { throwOnError: true });
      } catch (e) {
        out.push({ component: a.component, attribute: a.attribute, line: a.line, tex: m[1], error: (e as Error).message.split("\n")[0] });
      }
    }
  return out;
}

/** Every checked attribute in an MDX body that holds a plain-text formula: [component, attribute, line, snippet]. */
export function plainFormulasInBody(body: string): { component: string; attribute: string; line: number; snippet: string }[] {
  const out: { component: string; attribute: string; line: number; snippet: string }[] = [];
  for (const a of mathTextAttributes(body)) {
    const snippet = plainFormula(a.value);
    if (snippet) out.push({ component: a.component, attribute: a.attribute, line: a.line, snippet });
  }
  return out;
}
