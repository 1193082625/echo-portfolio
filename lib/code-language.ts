const CODE_LANGUAGE_LABELS: Record<string, string> = {
    html: "HTML",
    css: "CSS",
    scss: "SCSS",
    less: "Less",

    js: "JavaScript",
    javascript: "JavaScript",

    ts: "TypeScript",
    typescript: "TypeScript",

    jsx: "JSX",
    tsx: "TSX",

    json: "JSON",
    yaml: "YAML",
    yml: "YAML",

    bash: "Bash",
    shell: "Shell",
    sh: "Shell",

    python: "Python",
    py: "Python",

    sql: "SQL",

    markdown: "Markdown",
    md: "Markdown",

    text: "纯文本",
    plaintext: "纯文本",
}

export function getCodeLanguageLabel(
    language?: string
): string {
    const normalized = language?.trim().toLowerCase();

    if (!normalized) {
        return "代码";
    }

    return Object.hasOwn(CODE_LANGUAGE_LABELS, normalized) ? CODE_LANGUAGE_LABELS[normalized] : normalized.toUpperCase();
}

export function extractCodeLanguage(
    className?: string
): string | undefined {
    const match = className?.match(/(?:^|\s)language-([^\s]+)/);
    return match?.[1]
}