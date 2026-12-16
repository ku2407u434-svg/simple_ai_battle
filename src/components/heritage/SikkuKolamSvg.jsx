export default function SikkuKolamSvg() {
  return (
    <svg
      width="60"
      height="60"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Outer scalloped Kolam ring */}
      <circle
        className="kolam-loop"
        cx="32"
        cy="32"
        r="24"
        pathLength="100"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Inner radiating spokes */}
      <g className="kolam-spokes" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="32" y1="16" x2="32" y2="22" />
        <line x1="32" y1="42" x2="32" y2="48" />
        <line x1="16" y1="32" x2="22" y2="32" />
        <line x1="42" y1="32" x2="48" y2="32" />
        <line x1="20.7" y1="20.7" x2="25" y2="25" />
        <line x1="39" y1="39" x2="43.3" y2="43.3" />
        <line x1="43.3" y1="20.7" x2="39" y2="25" />
        <line x1="25" y1="39" x2="20.7" y2="43.3" />
      </g>
    </svg>
  );
}
