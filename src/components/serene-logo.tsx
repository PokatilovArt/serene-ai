export function SereneMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M32 4C32 4 60 24 60 40C60 55.464 47.464 60 32 60C16.536 60 4 55.464 4 40C4 24 32 4 32 4Z"
        fill="url(#serene-mark-grad)"
        opacity="0.9"
      />
      <path
        d="M32 16C32 16 20 32 20 40C20 46.627 25.373 52 32 52"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <circle cx="32" cy="26" r="3" fill="white" opacity="0.45" />
      <defs>
        <linearGradient
          id="serene-mark-grad"
          x1="4"
          y1="4"
          x2="60"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="50%" stopColor="#8B7CF6" />
          <stop offset="100%" stopColor="#7DA8F7" />
        </linearGradient>
      </defs>
    </svg>
  );
}
