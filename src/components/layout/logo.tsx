export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#f2b33d" />
      <g stroke="#1c1303" strokeWidth="1.8" strokeLinecap="round" fill="#1c1303">
        <path d="M9 13.5v12M16 10v13M23 5.5v13" />
        <rect x="7" y="16.5" width="4" height="6" rx="1" stroke="none" />
        <rect x="14" y="12.5" width="4" height="7.5" rx="1" stroke="none" />
        <rect x="21" y="8" width="4" height="7.5" rx="1" stroke="none" />
      </g>
    </svg>
  );
}
