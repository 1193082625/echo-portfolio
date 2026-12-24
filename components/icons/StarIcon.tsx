import type { SVGProps } from "react";

export default function StarIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
            <path d="M45 10Q50 1 55 10L66 33 91 36Q101 38 94 45L75 63 80 88Q81 97 72 93L50 81 28 93Q19 97 20 88L25 63 6 45Q-1 38 9 36L34 33Z" />
        </svg>
    )
}