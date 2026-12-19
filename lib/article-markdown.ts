const CODE_FENCE_PATTERN = /^\s*(`{3,}|~{3,})/;
const ARTICLE_COMPONENT_PATTERN =
  /^\s*<(?:PressButton(?:\s+label=(?:"[^"]*"|'[^']*'))?|ButtonFeedbackDemo)\s*\/>\s*$/;

/**
 * 在保存前整理文章结构，但绝不改写 fenced code block 内的内容，
 * 以免格式化 Markdown 时意外改变读者可复制的示例代码。
 */
export function normalizeArticleMarkdown(content: string): string {
  const source = content.replace(/\r\n?/g, "\n").split("\n");
  const result: string[] = [];
  let inCodeFence = false;

  source.forEach((rawLine, index) => {
    if (CODE_FENCE_PATTERN.test(rawLine)) {
      inCodeFence = !inCodeFence;
      result.push(rawLine.trimEnd());
      return;
    }

    if (inCodeFence) {
      result.push(rawLine);
      return;
    }

    const line = rawLine.trimEnd();
    if (ARTICLE_COMPONENT_PATTERN.test(line)) {
      if (result.length > 0 && result[result.length - 1] !== "") result.push("");
      result.push(line.trim());
      if (source[index + 1]?.trim()) result.push("");
      return;
    }

    result.push(line);
  });

  return result.join("\n").trim();
}
