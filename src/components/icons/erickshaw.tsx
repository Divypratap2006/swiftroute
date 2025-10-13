import type { SVGProps } from "react";

export function ERickshawIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
        <path d="M7 19a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />
        <path d="M17 19a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />
        <path d="M3.42 14.97A2 2 0 0 0 5.3 16h2.8" />
        <path d="m7 16-2.5-2.8a2 2 0 0 1-1-1.6" />
        <path d="M10 8h4l2-3-2-3h-4v6Z" />
        <path d="M6 11h11" />
        <path d="M17 11v5" />
    </svg>
  );
}
