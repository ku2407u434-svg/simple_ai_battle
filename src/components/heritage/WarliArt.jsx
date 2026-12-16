function WarliWomanDef() {
  return (
    <defs>
      <g id="warli-woman" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-26" r="4.5" fill="currentColor" />
        <circle cx="4.5" cy="-27" r="2" fill="currentColor" />
        <polygon points="-7,-19 7,-19 0,-9" />
        <polygon points="0,-9 -8,2 8,2" />
        <line x1="-3" y1="2" x2="-5" y2="12" />
        <line x1="3" y1="2" x2="5" y2="12" />
        <polyline points="-7,-17 -12,-11 -8,-6" />
        <polyline points="7,-17 12,-12 9,-7" />
      </g>
    </defs>
  );
}

export function WarliVillageWalk({ label }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 420 110"
      width="420"
      height="110"
      className="warli-svg"
      fill="none"
    >
      <WarliWomanDef />
      <line x1="12" y1="96" x2="408" y2="96" stroke="currentColor" strokeWidth="1.4" strokeDasharray="6 4" />
      <use href="#warli-woman" x="48" y="82" />
      <use href="#warli-woman" x="92" y="82" />
      <use href="#warli-woman" x="136" y="82" />
      <use href="#warli-woman" x="180" y="82" />
      <polygon points="265,58 295,34 325,58" stroke="currentColor" strokeWidth="1.8" />
      <rect x="271" y="58" width="48" height="36" stroke="currentColor" strokeWidth="1.8" />
      <rect x="290" y="72" width="11" height="22" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="366" cy="24" r="9" stroke="currentColor" strokeWidth="1.6" />
      <line x1="366" y1="56" x2="366" y2="94" stroke="currentColor" strokeWidth="2" />
      <path d="M366 68 L352 54 M366 64 L380 50 M366 56 L366 42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function WarliGatheredCircle({ label }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 180 140"
      width="180"
      height="140"
      className="warli-svg warli-svg-sm"
      fill="none"
    >
      <WarliWomanDef />
      <circle cx="90" cy="70" r="54" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 4" />
      <circle cx="90" cy="70" r="14" stroke="currentColor" strokeWidth="1.5" />
      <use href="#warli-woman" x="90" y="34" />
      <use href="#warli-woman" x="124" y="70" />
      <use href="#warli-woman" x="90" y="106" />
      <use href="#warli-woman" x="56" y="70" />
    </svg>
  );
}

export function WarliEmptyHome({ label }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 180 100"
      width="180"
      height="100"
      className="warli-svg warli-svg-sm"
      fill="none"
    >
      <circle cx="142" cy="26" r="10" stroke="currentColor" strokeWidth="1.6" />
      <polygon points="48,50 82,24 116,50" stroke="currentColor" strokeWidth="1.8" />
      <rect x="56" y="50" width="52" height="36" stroke="currentColor" strokeWidth="1.8" />
      <rect x="76" y="64" width="12" height="22" stroke="currentColor" strokeWidth="1.6" />
      <line x1="16" y1="88" x2="164" y2="88" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4" />
    </svg>
  );
}

export function WarliContactFigure({ label }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 48 56"
      width="48"
      height="56"
      className="warli-svg-inline"
      fill="none"
    >
      <WarliWomanDef />
      <use href="#warli-woman" x="24" y="38" />
    </svg>
  );
}
