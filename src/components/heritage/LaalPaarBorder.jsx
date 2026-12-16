export default function LaalPaarBorder({ flip = false }) {
  const patternId = flip ? 'laal-paar-flip' : 'laal-paar-top';
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="100%"
      height="22"
      className="laal-paar-svg"
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <defs>
        <pattern id={patternId} width="24" height="22" patternUnits="userSpaceOnUse">
          <line x1="0" y1="2" x2="24" y2="2" stroke="currentColor" strokeWidth="1.5" />
          <line x1="0" y1="19" x2="24" y2="19" stroke="currentColor" strokeWidth="1.5" />
          <polygon points="0,19 6,9 12,19" fill="currentColor" />
          <polygon points="12,19 18,9 24,19" fill="currentColor" />
          <polygon points="12,3.5 15,6.5 12,9.5 9,6.5" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="22" fill={`url(#${patternId})`} />
    </svg>
  );
}

export function HeritageLeafDivider() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="160"
      height="22"
      viewBox="0 0 160 22"
      className="leaf-divider"
      fill="none"
    >
      <circle cx="80" cy="11" r="3" fill="currentColor" />
      <path d="M12 11 H70 M90 11 H148" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M52 11 C56 5, 62 5, 66 11 C62 17, 56 17, 52 11Z" fill="currentColor" opacity="0.85" />
      <path d="M32 11 C36 6, 41 6, 45 11 C41 16, 36 16, 32 11Z" fill="currentColor" opacity="0.65" />
      <path d="M94 11 C98 5, 104 5, 108 11 C104 17, 98 17, 94 11Z" fill="currentColor" opacity="0.85" />
      <path d="M115 11 C119 6, 124 6, 128 11 C124 16, 119 16, 115 11Z" fill="currentColor" opacity="0.65" />
    </svg>
  );
}
