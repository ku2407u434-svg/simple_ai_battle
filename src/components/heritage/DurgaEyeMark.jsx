export default function DurgaEyeMark({ size = 38 }) {
  const height = Math.round((size * 38) / 40);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 60"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Four crown triangles + crimson dots */}
      <circle cx="15" cy="8.5" r="2.1" fill="var(--color-red)" />
      <polygon points="10.5,20 15,12 19.5,20" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />

      <circle cx="26" cy="5.5" r="2.2" fill="var(--color-red)" />
      <polygon points="21,18.5 26,9.5 31,18.5" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />

      <circle cx="38" cy="5.5" r="2.2" fill="var(--color-red)" />
      <polygon points="33,18.5 38,9.5 43,18.5" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />

      <circle cx="49" cy="8.5" r="2.1" fill="var(--color-red)" />
      <polygon points="44.5,20 49,12 53.5,20" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />

      {/* Split arched brow + center crimson bindi */}
      <path d="M8 27.5 Q18 22.5 27.5 23.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="23.2" r="2.4" fill="var(--color-red)" />
      <path d="M36.5 23.2 Q46 22.5 56 27.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />

      {/* Almond eye with winged tail */}
      <path
        d="M12 36 C20 26.5 44 26.5 52 36 C44 45.5 20 45.5 12 36 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M51 35.5 Q55.5 35.5 57.5 32.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />

      {/* Iris ring + pupil with crescent highlight */}
      <circle cx="32" cy="36" r="6.8" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="32" cy="36" r="4" fill="currentColor" />
      <circle cx="30" cy="34.2" r="1.4" fill="var(--color-surface)" />

      {/* Three crimson lotus petals underneath */}
      <path d="M32 48.5 C30 51.5 30 55 32 57 C34 55 34 51.5 32 48.5 Z" fill="var(--color-red)" />
      <path d="M29.5 49 C26.5 50 24.5 52.5 24.5 55 C27 54.5 29 52 29.5 49 Z" fill="var(--color-red)" />
      <path d="M34.5 49 C37.5 50 39.5 52.5 39.5 55 C37 54.5 35 52 34.5 49 Z" fill="var(--color-red)" />
    </svg>
  );
}
