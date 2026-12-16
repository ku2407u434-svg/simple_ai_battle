function WarliWomanDef() {
  return (
    <defs>
      <g id="warli-woman" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-26" r="4.5" fill="currentColor" />
        <circle cx="4.5" cy="-27" r="2" fill="currentColor" />
        <polygon points="-7,-19 7,-19 0,-9" fill="currentColor" />
        <polygon points="0,-9 -8,2 8,2" fill="currentColor" />
        <line x1="-3" y1="2" x2="-5" y2="12" />
        <line x1="3" y1="2" x2="5" y2="12" />
        <polyline points="-7,-17 -12,-11 -8,-6" />
        <polyline points="7,-17 12,-12 9,-7" />
      </g>
      <g id="warli-pot-woman" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-34" r="3.8" fill="none" />
        <circle cx="0" cy="-26" r="4.5" fill="currentColor" />
        <circle cx="4.5" cy="-27" r="2" fill="currentColor" />
        <polygon points="-7,-19 7,-19 0,-9" fill="currentColor" />
        <polygon points="0,-9 -8,2 8,2" fill="currentColor" />
        <line x1="-3" y1="2" x2="-5" y2="12" />
        <line x1="3" y1="2" x2="5" y2="12" />
        <polyline points="-7,-17 -10,-25 -4,-33" />
        <polyline points="7,-17 10,-25 4,-33" />
      </g>
    </defs>
  );
}

export function WarliVillageWalk({ label }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 560 120"
      width="560"
      height="120"
      className="warli-svg"
      fill="none"
    >
      <WarliWomanDef />
      <line x1="10" y1="106" x2="550" y2="106" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 4" />
      {/* Women walking with pots and tools */}
      <use href="#warli-pot-woman" x="44" y="92" className="warli-motif" />
      <use href="#warli-woman" x="92" y="92" className="warli-motif" />
      <use href="#warli-pot-woman" x="140" y="92" className="warli-motif" />
      <use href="#warli-woman" x="188" y="92" className="warli-motif" />
      <use href="#warli-woman" x="236" y="92" className="warli-motif" />
      {/* Sun */}
      <circle cx="310" cy="24" r="9" stroke="currentColor" strokeWidth="1.6" className="warli-motif" />
      <path d="M310 10V6 M310 42V38 M296 24H292 M328 24H324 M300 14L297 11 M323 37L320 34 M320 14L323 11 M297 37L300 34" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {/* Thatched Warli village hut */}
      <g className="warli-motif">
        <polygon points="354,60 398,28 442,60" stroke="currentColor" strokeWidth="1.8" />
        <line x1="376" y1="44" x2="368" y2="60" stroke="currentColor" strokeWidth="1.2" />
        <line x1="398" y1="28" x2="398" y2="60" stroke="currentColor" strokeWidth="1.2" />
        <line x1="420" y1="44" x2="428" y2="60" stroke="currentColor" strokeWidth="1.2" />
        <rect x="364" y="60" width="68" height="44" stroke="currentColor" strokeWidth="1.8" />
        <rect x="390" y="76" width="16" height="28" stroke="currentColor" strokeWidth="1.6" />
      </g>
      {/* Tree & foliage */}
      <g className="warli-motif">
        <line x1="500" y1="46" x2="500" y2="104" stroke="currentColor" strokeWidth="2" />
        <path d="M500 80 L482 64 M500 72 L518 56 M500 60 L486 46 M500 54 L514 40 M500 46 L500 32" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </g>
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
