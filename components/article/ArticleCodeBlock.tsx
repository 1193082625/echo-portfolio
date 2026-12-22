import {Children, isValidElement, type ReactNode} from "react";
import CopyableCode from "./CopyableCode";
import { extractCodeLanguage } from "@/lib/code-language";

interface ArticleCodeBlockProps {
    children?: ReactNode
}

interface CodeElementProps {
    className?: string;
    children?: ReactNode;
}

export default function ArticleCodeBlock({
    children
}: ArticleCodeBlockProps) {
    // Children.toArray 能够将这些内容统一转换为适合遍历的数组，并忽略空节点
    const elements = Children.toArray(children);

    const codeElement = elements[0];

    if (elements.length !== 1 || !isValidElement<CodeElementProps>(codeElement) || codeElement.type !== "code") {
        return <pre>{children}</pre>
    }

    const {className, children: codeChildren} = codeElement.props;

    if (
        codeChildren != null &&
        typeof codeChildren !== "string"
    ) {
        return <pre>{children}</pre>;
    }

    const language = extractCodeLanguage(className);
    const code = (codeChildren ?? "").replace(/\r?\n$/, "");

    return (
        <CopyableCode code={code} language={language} variant="article" />
    );
}