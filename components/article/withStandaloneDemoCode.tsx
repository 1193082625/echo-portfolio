import type { ComponentType } from "react";
import CopyableCode from "./CopyableCode";

export default function withStandaloneDemoCode(Demo: ComponentType, html: string) {
    return function DemoWithStandaloneCode() {
        return (
            <>
                <Demo />
                <details>
                    <summary>查看及复制可运行的 HTML</summary>
                    <CopyableCode
                        code={html}
                        language="html"
                        title="可独立运行的 HTML"
                        variant="article"
                    />
                </details>
            </>
        );
    };
}
