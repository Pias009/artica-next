/**
 * The three steps as real things, no plates behind them: an envelope that opens on its letter, one of our boots coming
 * out of its box, and an order being stacked. They take turns on one shared loop (contact.css, .st-*), left to right, and
 * rest in between; without motion each shows its finished moment.
 */
export type StepKind = "letter" | "boot" | "boxes";

const SVG = { viewBox: "0 0 132 122", "aria-hidden": true, className: "lq-art" } as const;
const Ground = ({ rx = 46 }: { rx?: number }) => <ellipse cx="66" cy="115" rx={rx} ry="5" fill="url(#st-ground)" />;
const Carton = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="1" y="6" width="56" height="26" rx="1.500" fill="url(#st-carton)" />
    <rect width="58" height="10" rx="1.800" fill="#8f3657" />
    <path d="M1 1h56" stroke="#c0718f" />
    <path d="M1 10.500h56" stroke="#3b0f22" strokeOpacity=".5" />
    <text x="29" y="24" textAnchor="middle" fill="#dcb878" fontSize="5.500" letterSpacing=".9" className="font-headline">
      CHIME LONG
    </text>
  </g>
);

export function StepArt({ kind }: { kind: StepKind }) {
  if (kind === "boxes")
    return (
      <svg {...SVG}>
        <defs>
          <linearGradient id="st-carton" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#87304f" />
            <stop offset="1" stopColor="#581a33" />
          </linearGradient>
        </defs>
        <Ground rx={62} />
        <Carton x={7} y={82} />
        <Carton x={67} y={82} />
        <g className="st-top">
          <Carton x={37} y={50} />
        </g>
        <image className="st-crown" href="/images/contact-step-boot.webp" x="36" y="1" width="62" height="50" />
      </svg>
    );

  if (kind === "letter")
    return (
      <svg {...SVG}>
        <defs>
          <radialGradient id="st-ground">
            <stop offset="0" stopColor="#3c1230" stopOpacity=".34" />
            <stop offset="1" stopColor="#3c1230" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="st-paper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffdf9" />
            <stop offset="1" stopColor="#eee2d6" />
          </linearGradient>
          <linearGradient id="st-fold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e8dc" />
            <stop offset="1" stopColor="#fffaf3" />
          </linearGradient>
          <linearGradient id="st-lining" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b45c9b" />
            <stop offset="1" stopColor="#7c3068" />
          </linearGradient>
          {/* the letter never shows below the envelope */}
          <clipPath id="st-inside">
            <path d="M0-40h132v150H0z" />
          </clipPath>
        </defs>
        <Ground rx={54} />
        {/* the back of the envelope, its lining and the opened flap */}
        <path className="st-flap-open" d="M12 52L61 13q5-4 10 0l49 39z" fill="url(#st-lining)" stroke="#ddc9bb" strokeWidth="2" strokeLinejoin="round" />
        <rect x="11" y="50" width="110" height="63" rx="5" fill="#7c3068" />
        <g clipPath="url(#st-inside)">
        <g className="st-letter">
          <rect x="22" y="20" width="88" height="76" rx="3" fill="#fff" stroke="#e5dbe3" strokeWidth=".8" />
          <image href="/images/chime-long-logo.png" x="31" y="25" width="32" height="14" />
          <path d="M32 47h68M32 54h60M32 61h66" stroke="#cbbfca" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        </g>
        {/* the pocket: two side folds, then the lower one over them */}
        <path d="M11 54q0-4 4-1l46 34-46 26q-4-1-4-5zM121 54q0-4-4-1L71 87l46 26q4-1 4-5z" fill="#f1e5d9" />
        <path d="M13 111l47-35q6-4 12 0l47 35q-2 2-5 2H18q-3 0-5-2z" fill="url(#st-paper)" stroke="#dccbbb" strokeWidth=".8" />
        <g className="st-flap-shut">
          <path d="M12 51h108q1 3-2 5L71 91q-5 4-10 0L14 56q-3-2-2-5z" fill="url(#st-fold)" stroke="#d8c6b5" strokeWidth=".8" />
          <circle cx="66" cy="84" r="9" fill="#984080" />
          <path d="M66 79v10M61.7 81.500l8.6 5M61.7 86.500l8.6-5" stroke="#e7bfdb" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </svg>
    );

  return (
    <svg {...SVG}>
      <defs>
        <linearGradient id="st-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#87304f" />
          <stop offset="1" stopColor="#581a33" />
        </linearGradient>
        <linearGradient id="st-tissue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#dccfc4" />
        </linearGradient>
        <clipPath id="st-inbox">
          <path d="M-20-40h172v152H-20z" />
        </clipPath>
      </defs>
      <Ground rx={60} />
      <path d="M20 63h92l9 12H11z" fill="#3b0f22" />
      <path d="M17 77C18 66 25 69 30 63c5 4 10-3 17 1 6-5 12 1 19-2 7 4 12-3 19 1 6-3 10 3 16 1 6 1 12 4 14 13z" fill="url(#st-tissue)" />
      <g clipPath="url(#st-inbox)">
        <image className="st-boot" href="/images/contact-step-boot.webp" x="19" y="3" width="96" height="78" />
      </g>
      <path d="M11 80C13 70 21 75 27 71c7 5 12 0 19 3 7-4 14 1 21-1 7 3 13-2 20 1 6-3 11 2 17-1 8 0 15 1 17 8z" fill="url(#st-tissue)" />
      <rect x="9" y="76" width="114" height="38" rx="2.5" fill="url(#st-box)" />
      <path d="M10 77.200h112" stroke="#c0718f" strokeWidth="1.2" />
      <text x="66" y="99" textAnchor="middle" fill="#dcb878" fontSize="9.5" letterSpacing="1.6" className="font-headline">
        CHIME LONG
      </text>
    </svg>
  );
}
