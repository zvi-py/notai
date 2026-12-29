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
      viewBox="0 0 120 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="NotAI Bunny Mascot"
    >
      {/* Bunny head & ears silhouette */}
      <path
        d="M35 58 C29 36 32 10 44 10 C53 10 55 34 53 53 Q60 51 67 53 C65 34 67 10 76 10 C88 10 91 36 85 58 C101 66 108 82 105 97 C102 114 84 121 60 121 C36 121 18 114 15 97 C12 82 19 66 35 58 Z"
        className="fill-[#141414] dark:fill-[#ececec]"
      />

      {/* Eyes group with subtle natural blink */}
      <g className={animate ? "animate-eye-blink" : undefined}>
        {/* Left eye white */}
        <path
          d="M36 76 C27 77 23 87 25 97 C27 105 39 107 46 102 C51 98 50 86 45 79 C42 76 39 75 36 76 Z"
          className="fill-white dark:fill-[#171717]"
        />
        {/* Right eye white */}
        <path
          d="M84 76 C93 77 97 87 95 97 C93 105 81 107 74 102 C69 98 70 86 75 79 C78 76 81 75 84 76 Z"
          className="fill-white dark:fill-[#171717]"
        />

        {/* Mischievous pupils with subtle glance */}
        <g className={animate ? "animate-eye-glance" : undefined}>
          <path
            d="M39 77 C35 80 34 86 37 89 C35 90 34 93 37 96 C40 99 46 97 47 90 C48 84 44 77 39 77 Z"
            className="fill-[#141414] dark:fill-[#ececec]"
          />
          <path
            d="M81 77 C85 80 86 86 83 89 C85 90 86 93 83 96 C80 99 74 97 73 90 C72 84 76 77 81 77 Z"
            className="fill-[#141414] dark:fill-[#ececec]"
          />
        </g>
      </g>

      {/* 4-point sparkle nose */}
      <path
        d="M60 92 L61.8 96.2 L66 98 L61.8 99.8 L60 104 L58.2 99.8 L54 98 L58.2 96.2 Z"
        className="fill-white dark:fill-[#171717]"
      />
    </svg>
  );
}
