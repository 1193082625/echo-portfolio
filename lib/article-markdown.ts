import { fromMarkdown } from "mdast-util-from-markdown";
import type { Nodes } from "mdast";

const ARTICLE_COMPONENT_PATTERN =
  /^\s*<(?:PressButton(?:\s+label=(?:"[^"]*"|'[^']*'))?|[A-Z][A-Za-z0-9]*)\s*\/>\s*$/;

export function getMarkdownCodeLines(content: string): Set<number> {
  const tree = fromMarkdown(content);
  const codeLines = new Set<number>();

  function visit(node: Nodes) {
    if (node.type === "code" && node.position) {
      const start = node.position.start.line;
      const end = node.position.end.line;

      for(let line = start; line <= end; line++) {
        codeLines.add(line - 1);
      }

      return;
    }

    if ("children" in node) {
      node.children.forEach(visit);
    }
  }

  visit(tree);

  return codeLines;
}


/**
 * 在保存前整理文章结构，但绝不改写 fenced code block 内的内容，
 * 以免格式化 Markdown 时意外改变读者可复制的示例代码。
 */
export function normalizeArticleMarkdown(content: string): string {
  const normalized = content.replace(/\r\n?/g, "\n");

  const source = normalized.split("\n");
  const codeLines = getMarkdownCodeLines(normalized);

  const result: string[] = [];

  source.forEach((rawLine, index) => {
    // 保留代码区域的缩紧、空格及原始内容
    if (codeLines.has(index)) {
      result.push(rawLine);
      return
    }

    const line = rawLine.trimEnd();

    if (ARTICLE_COMPONENT_PATTERN.test(line)) {
      if (
          result.length > 0 &&
          result[result.length - 1] !== ""
      ) {
          result.push("");
      }

      result.push(line.trim());

      if (source[index + 1]?.trim()) {
          result.push("");
      }

      return;
    }

    result.push(line);
  });

  return result.join("\n");
}
