import React from "react";

interface NotAiLogoProps {
  size?: number;
  className?: string;
  animate?: boolean;
}

export function NotAiLogo({
  size = 28,
  className = "",
  animate = true,
}: NotAiLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="NotAI Logo"
    >
      {/* Cardboard-bot shell */}
      <rect
        x="3.5"
        y="6.5"
        width="29"
        height="25"
        rx="8.5"
        fill="#171717"
        stroke="currentColor"
        strokeOpacity="0.88"
        strokeWidth="1.9"
      />
      {/* Antenna signal */}
      <path
        d="M18 2.2V6.5"
        stroke="#10a37f"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="2.2" r="1.7" fill="#10a37f" />

      {/* Peeking human eyes inside the mask */}
      <g className={animate ? "animate-eye-blink" : undefined}>
        <ellipse cx="13" cy="17.5" rx="3.1" ry="3.7" fill="#ececec" />
        <ellipse cx="23" cy="17.5" rx="3.1" ry="3.7" fill="#ececec" />
        <g className={animate ? "animate-eye-glance" : undefined}>
          <circle cx="13.4" cy="17.7" r="1.5" fill="#141414" />
          <circle cx="23.4" cy="17.7" r="1.5" fill="#141414" />
        </g>
      </g>

      {/* Subtle crooked human smirk */}
      <path
        d="M13.5 24.5C15.8 26.2 20.8 26 22.8 23.8"
        stroke="#10a37f"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
