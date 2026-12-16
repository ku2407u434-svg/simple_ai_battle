export default function SikkuKolamSvg() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="18" r="2.5" fill="currentColor" />
      <circle cx="46" cy="32" r="2.5" fill="currentColor" />
      <circle cx="32" cy="46" r="2.5" fill="currentColor" />
      <circle cx="18" cy="32" r="2.5" fill="currentColor" />
      <path
        className="kolam-loop"
        pathLength="100"
        d="M32 10C40 10 42 22 54 32C42 42 40 54 32 54C24 54 22 42 10 32C22 22 24 10 32 10Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
