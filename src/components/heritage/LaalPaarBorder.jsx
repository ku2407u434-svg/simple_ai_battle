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
          {/* Top & bottom selvedge hairlines */}
          <line x1="0" y1="2" x2="24" y2="2" stroke="currentColor" strokeWidth="1.5" />
          <line x1="0" y1="19" x2="24" y2="19" stroke="currentColor" strokeWidth="1.5" />
          {/* Repeating Warli/Laal Paar triangles & diamonds */}
          <polygon points="0,19 6,9 12,19" fill="currentColor" />
          <polygon points="12,19 18,9 24,19" fill="currentColor" />
          <polygon points="12,3.5 15,6.5 12,9.5 9,6.5" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="22" fill={`url(#${patternId})`} />
    </svg>
  );
}
