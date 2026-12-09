export function AppGlyph({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill="var(--ac)" />
      <path d="M20 10.5a3.2 3.2 0 1 1 3.2 3.2c-1.6 0-3.2 1.2-3.2 2.8v1.3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 17.8 7.6 26.4c-1.5 1-.8 3.1 1 3.1h22.8c1.8 0 2.5-2.1 1-3.1L20 17.8Z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}
