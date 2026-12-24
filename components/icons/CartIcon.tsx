import type { SVGProps } from "react";

export default function CartIcon(
    props: SVGProps<SVGSVGElement>
) {
    return (
        <svg
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            {...props}
        >
            <path d="M2 4h4l4 17h15l4-12H8" />

            <circle cx="12" cy="26" r="1.5" />
            <circle cx="24" cy="26" r="1.5" />
        </svg>
    );
}