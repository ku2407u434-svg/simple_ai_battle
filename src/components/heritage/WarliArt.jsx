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
      {/* ASHA worker speaking on phone */}
      <g id="warli-asha-phone" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-26" r="4.5" fill="currentColor" />
        <circle cx="-4.5" cy="-27" r="2" fill="currentColor" />
        <polygon points="-7,-19 7,-19 0,-9" fill="currentColor" />
        <polygon points="0,-9 -8,2 8,2" fill="currentColor" />
        <line x1="-3" y1="2" x2="-5" y2="12" />
        <line x1="3" y1="2" x2="5" y2="12" />
        <polyline points="-7,-17 -12,-11 -9,-5" />
        <polyline points="7,-17 12,-21 9,-26" />
        <rect x="8" y="-30" width="4" height="6" rx="1" fill="currentColor" stroke="none" />
      </g>
      {/* ASHA worker with medical kit */}
      <g id="warli-asha-kit" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-26" r="4.5" fill="currentColor" />
        <circle cx="4.5" cy="-27" r="2" fill="currentColor" />
        <polygon points="-7,-19 7,-19 0,-9" fill="currentColor" />
        <polygon points="0,-9 -8,2 8,2" fill="currentColor" />
        <line x1="-3" y1="2" x2="-5" y2="12" />
        <line x1="3" y1="2" x2="5" y2="12" />
        <polyline points="-7,-17 -12,-10 -12,-5" />
        <rect x="-17" y="-6" width="9" height="7" rx="1" fill="currentColor" />
        <line x1="-12.5" y1="-4" x2="-12.5" y2="-1" stroke="var(--color-surface)" strokeWidth="1.2" />
        <line x1="-14" y1="-2.5" x2="-11" y2="-2.5" stroke="var(--color-surface)" strokeWidth="1.2" />
        <polyline points="7,-17 12,-11 10,-5" />
      </g>
      {/* Mother holding baby */}
      <g id="warli-mother-baby" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-26" r="4.5" fill="currentColor" />
        <circle cx="-4.5" cy="-27" r="2" fill="currentColor" />
        <polygon points="-7,-19 7,-19 0,-9" fill="currentColor" />
        <polygon points="0,-9 -8,2 8,2" fill="currentColor" />
        <line x1="-3" y1="2" x2="-4" y2="12" />
        <line x1="3" y1="2" x2="4" y2="12" />
        <polyline points="-7,-17 -2,-11 6,-13" />
        <circle cx="8" cy="-16" r="2.8" fill="currentColor" />
        <ellipse cx="4" cy="-12" rx="4" ry="2.2" fill="currentColor" />
      </g>
      {/* Woman carrying water pot */}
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
      <use href="#warli-asha-phone" x="44" y="92" className="warli-motif" />
      <use href="#warli-asha-kit" x="98" y="92" className="warli-motif" />
      <use href="#warli-mother-baby" x="152" y="92" className="warli-motif" />
      <use href="#warli-pot-woman" x="206" y="92" className="warli-motif" />
      <use href="#warli-woman" x="256" y="92" className="warli-motif" />
      {/* Sun */}
      <circle cx="318" cy="24" r="9" stroke="currentColor" strokeWidth="1.6" className="warli-motif" />
      <path d="M318 10V6 M318 42V38 M304 24H300 M336 24H332 M308 14L305 11 M331 37L328 34 M328 14L331 11 M305 37L308 34" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {/* Thatched Warli village hut */}
      <g className="warli-motif">
        <polygon points="358,60 402,28 446,60" stroke="currentColor" strokeWidth="1.8" />
        <line x1="380" y1="44" x2="372" y2="60" stroke="currentColor" strokeWidth="1.2" />
        <line x1="402" y1="28" x2="402" y2="60" stroke="currentColor" strokeWidth="1.2" />
        <line x1="424" y1="44" x2="432" y2="60" stroke="currentColor" strokeWidth="1.2" />
        <rect x="368" y="60" width="68" height="44" stroke="currentColor" strokeWidth="1.8" />
        <rect x="394" y="76" width="16" height="28" stroke="currentColor" strokeWidth="1.6" />
      </g>
      {/* Tree & foliage */}
      <g className="warli-motif">
        <line x1="504" y1="46" x2="504" y2="104" stroke="currentColor" strokeWidth="2" />
        <path d="M504 80 L486 64 M504 72 L522 56 M504 60 L490 46 M504 54 L518 40 M504 46 L504 32" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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
      <use href="#warli-asha-phone" x="90" y="34" />
      <use href="#warli-asha-kit" x="124" y="70" />
      <use href="#warli-mother-baby" x="90" y="106" />
      <use href="#warli-pot-woman" x="56" y="70" />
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
      <use href="#warli-asha-phone" x="24" y="38" />
    </svg>
  );
}
