/**
 * A caption, title or label that may hold inline maths between dollar signs ("computed from $a = F_\text{net}/m$").
 * The HTML is rendered on the server (lib/mdx.tsx, renderInlineTex), so read-aloud and screen readers get KaTeX's
 * TeX source and MathML; without maths markup the plain text is shown as is.
 */
export function MathText({ text, html }: { text?: string; html?: string }) {
  if (html) return <span className="math-text" dangerouslySetInnerHTML={{ __html: html }} />;
  return <>{text}</>;
}
