import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { PluggableList } from "unified";
import { getMarkdownCodeLines } from "./article-markdown";

export const articleRemarkPlugins: PluggableList = [
  remarkGfm,
  [remarkMath, { singleDollarTextMath: false }],
];
export const articleRehypePlugins: PluggableList = [rehypeKatex];

/** Accept LaTeX display delimiters in addition to Markdown's math fences. */
export function prepareArticleMath(content: string): string {
  const normalized = content.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  if (!lines.some((line) => /^ {0,3}\\\[/.test(line))) return normalized;

  const codeLines = getMarkdownCodeLines(normalized);
  let openingLine: number | undefined;
  const replacements = new Map<number, { end: number; value: string }>();

  lines.forEach((line, index) => {
    if (codeLines.has(index)) {
      openingLine = undefined;
      return;
    }

    if (/^ {0,3}\\\[/.test(line)) openingLine = index;
    if (openingLine === undefined || !/\\\][ \t]*$/.test(line)) return;

    const formula = lines.slice(openingLine, index + 1).join("\n")
      .replace(/^ {0,3}\\\[/, "")
      .replace(/\\\][ \t]*$/, "")
      .trim();

    if (formula) {
      replacements.set(openingLine, { end: index, value: "\n$$\n" + formula + "\n$$\n" });
    }
    openingLine = undefined;
  });

  const result: string[] = [];
  for (let index = 0; index < lines.length; index++) {
    const replacement = replacements.get(index);
    result.push(replacement?.value ?? lines[index]);
    if (replacement) index = replacement.end;
  }
  return result.join("\n");
}
