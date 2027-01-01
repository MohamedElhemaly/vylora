export function HeroVisual() {
  return (
    <div
      className="relative w-full max-w-[580px] aspect-square mx-auto flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 600"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="heroWarmGlow" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#FBF4E7" />
            <stop offset="55%" stopColor="#F1E2C9" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F6EBD8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8E6A26" />
            <stop offset="42%" stopColor="#C9A24B" />
            <stop offset="68%" stopColor="#E7CC92" />
            <stop offset="100%" stopColor="#A97F32" />
          </linearGradient>
          <radialGradient id="heroFloorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#503810" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#503810" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroAmber" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3F2208" />
            <stop offset="25%" stopColor="#8A521A" />
            <stop offset="58%" stopColor="#693A10" />
            <stop offset="88%" stopColor="#3E2108" />
            <stop offset="100%" stopColor="#261304" />
          </linearGradient>
          <linearGradient id="heroCreamJar" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E3D2B4" />
            <stop offset="28%" stopColor="#FBF4E7" />
            <stop offset="68%" stopColor="#F0E2CA" />
            <stop offset="100%" stopColor="#D1BC98" />
          </linearGradient>
          <linearGradient id="heroGoldCap" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8E6A26" />
            <stop offset="50%" stopColor="#E7CC92" />
            <stop offset="100%" stopColor="#8E6A26" />
          </linearGradient>
        </defs>

        {/* Warm radial background */}
        <circle cx="300" cy="300" r="290" fill="url(#heroWarmGlow)" />

        {/* 540px gold ring (r=270 => d=540) */}
        <circle
          cx="300"
          cy="300"
          r="258"
          fill="none"
          stroke="url(#heroGoldRing)"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle
          cx="300"
          cy="300"
          r="242"
          fill="none"
          stroke="#C9A24B"
          strokeWidth="0.75"
          opacity="0.32"
        />

        {/* Two faint leaf line-art strokes at 40% opacity */}
        <g opacity="0.4" fill="none" stroke="#A97F32" strokeWidth="1.3">
          <path d="M98 205 C 74 148, 86 98, 134 76 C 154 128, 146 182, 98 205 Z" />
          <path d="M134 76 C 122 126, 112 168, 98 205" />
          <path d="M510 385 C 538 326, 524 274, 480 250 C 456 304, 466 356, 510 385 Z" />
          <path d="M480 250 C 490 302, 498 345, 510 385" />
        </g>

        {/* Soft elliptical floor shadow */}
        <ellipse cx="300" cy="462" rx="205" ry="26" fill="url(#heroFloorShadow)" />

        {/* LEFT: Amber capsule bottle (Supplements) */}
        <g transform="translate(0, 8)">
          <rect x="118" y="218" width="76" height="32" rx="3" fill="#1C1B18" />
          <rect x="118" y="244" width="76" height="6" fill="url(#heroGoldCap)" />
          <path
            d="M122 250 L190 250 Q216 264 216 296 L216 440 Q216 452 200 452 L112 452 Q96 452 96 440 L96 296 Q96 264 122 250 Z"
            fill="url(#heroAmber)"
          />
          <path d="M112 280 L112 436" stroke="#F4E4BE" strokeWidth="4" opacity="0.32" strokeLinecap="round" />
          <rect x="96" y="310" width="120" height="106" fill="#22352A" />
          <rect x="102" y="316" width="108" height="94" fill="none" stroke="#C9A24B" strokeWidth="0.9" />
          <text x="156" y="344" fontFamily="Georgia, serif" fontSize="11" letterSpacing="3.5" fill="#E7CC92" textAnchor="middle">VYLORA</text>
          <line x1="130" y1="352" x2="182" y2="352" stroke="#A97F32" strokeWidth="0.8" />
          <text x="156" y="376" fontFamily="sans-serif" fontSize="9.5" letterSpacing="1" fill="#FBF4E7" textAnchor="middle">VITAMIN D3</text>
          <text x="156" y="394" fontFamily="sans-serif" fontSize="7.5" fill="#E7CC92" textAnchor="middle" opacity="0.85">60 CAPSULES</text>
        </g>

        {/* CENTER: Tall amber serum with dark green label */}
        <g>
          <rect x="275" y="108" width="46" height="52" rx="6" fill="#1C1B18" />
          <rect x="266" y="154" width="64" height="19" rx="3" fill="#2A2721" />
          <rect x="262" y="170" width="72" height="12" rx="2" fill="url(#heroGoldCap)" />
          <path
            d="M265 182 L331 182 Q358 198 358 238 L358 450 Q358 466 340 466 L256 466 Q238 466 238 450 L238 238 Q238 198 265 182 Z"
            fill="url(#heroAmber)"
          />
          <path d="M256 218 L256 446" stroke="#F4E4BE" strokeWidth="5" opacity="0.38" strokeLinecap="round" />
          <rect x="238" y="274" width="120" height="148" fill="#22352A" />
          <rect x="245" y="281" width="106" height="134" fill="none" stroke="#C9A24B" strokeWidth="1" />
          <text x="298" y="316" fontFamily="Georgia, serif" fontSize="13" letterSpacing="4" fill="#E7CC92" textAnchor="middle">VYLORA</text>
          <line x1="270" y1="326" x2="326" y2="326" stroke="#A97F32" strokeWidth="0.9" />
          <text x="298" y="356" fontFamily="sans-serif" fontSize="10.5" letterSpacing="1.4" fill="#FBF4E7" textAnchor="middle">HYDRATING</text>
          <text x="298" y="373" fontFamily="sans-serif" fontSize="10.5" letterSpacing="1.4" fill="#FBF4E7" textAnchor="middle">SERUM</text>
          <text x="298" y="398" fontFamily="sans-serif" fontSize="8" fill="#E7CC92" textAnchor="middle" opacity="0.85">30 ML · PHARMA</text>
        </g>

        {/* RIGHT: Cream jar with dark green label */}
        <g transform="translate(0, 12)">
          <rect x="378" y="302" width="136" height="30" rx="3" fill="#1C1B18" />
          <rect x="378" y="328" width="136" height="6" fill="url(#heroGoldCap)" />
          <rect x="368" y="334" width="156" height="118" rx="12" fill="url(#heroCreamJar)" />
          <path d="M384 348 L384 438" stroke="#FFFDF8" strokeWidth="5" opacity="0.5" strokeLinecap="round" />
          <rect x="368" y="362" width="156" height="72" fill="#22352A" />
          <rect x="374" y="368" width="144" height="60" fill="none" stroke="#C9A24B" strokeWidth="0.9" />
          <text x="446" y="393" fontFamily="Georgia, serif" fontSize="12" letterSpacing="4" fill="#E7CC92" textAnchor="middle">VYLORA</text>
          <text x="446" y="414" fontFamily="sans-serif" fontSize="9" letterSpacing="1.2" fill="#FBF4E7" textAnchor="middle">NIGHT CREAM · 50 ML</text>
        </g>
      </svg>
    </div>
  );
}
