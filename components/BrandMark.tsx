export function BrandMark() {
  return (
    <div
      className="w-8 h-8 rounded-md bg-accent text-on-accent flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="5.5"
          y="8.5"
          width="21"
          height="18.5"
          rx="2.6"
          stroke="currentColor"
          strokeWidth="2.3"
        />
        <path
          d="M10.5 5.2V9.2M21.5 5.2V9.2M6.2 13.4H25.8M11.8 16.5V23.8"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M11.8 16.2L21.6 18.8L11.8 21.4V16.2Z" fill="currentColor" />
      </svg>
    </div>
  );
}
