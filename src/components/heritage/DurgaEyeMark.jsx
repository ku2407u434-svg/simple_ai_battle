export default function DurgaEyeMark() {
  return (
    <svg
      width="38"
      height="26"
      viewBox="0 0 38 26"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Crown of Warli triangles & dots above the Durga eye */}
      <polygon points="8,11 10.5,6.5 13,11" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <polygon points="13.5,9.5 16,4.8 18.5,9.5" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <polygon points="19.5,9.5 22,4.8 24.5,9.5" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <polygon points="25,11 27.5,6.5 30,11" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <circle cx="10.5" cy="4.2" r="1" fill="var(--color-red)" />
      <circle cx="16" cy="2.5" r="1.1" fill="var(--color-red)" />
      <circle cx="22" cy="2.5" r="1.1" fill="var(--color-red)" />
      <circle cx="27.5" cy="4.2" r="1" fill="var(--color-red)" />
      {/* Almond eye & iris */}
      <path
        d="M4 17C9 10.5 29 10.5 34 17C29 22.5 9 22.5 4 17Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="16.5" r="3.2" fill="currentColor" />
    </svg>
  );
}
