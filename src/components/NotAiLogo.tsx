import React from "react";

interface NotAiLogoProps {
  size?: number;
  className?: string;
}

export function NotAiLogo({ size = 28, className = "" }: NotAiLogoProps) {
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
      {/* Rounded bot-chip frame */}
      <rect
        x="3"
        y="5"
        width="30"
        height="26"
        rx="9"
        fill="#2f2f2f"
        stroke="#ececec"
        strokeWidth="2"
      />
      {/* Antenna / sparkle on top */}
      <path
        d="M18 1.5V5"
        stroke="#10a37f"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="1.8" r="1.6" fill="#10a37f" />
      {/* Peeking human eyes pretending to be a bot */}
      <ellipse cx="12.5" cy="16.5" rx="3.2" ry="3.8" fill="#ececec" />
      <ellipse cx="23.5" cy="16.5" rx="3.2" ry="3.8" fill="#ececec" />
      <circle cx="13.4" cy="16.8" r="1.5" fill="#171717" />
      <circle cx="24.4" cy="16.8" r="1.5" fill="#171717" />
      {/* Smirk / human mouth */}
      <path
        d="M13 23.5C15 25.5 21 25.5 23 23"
        stroke="#10a37f"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
