import sharp from "sharp";

export type BottleStyle =
  | "serum"
  | "jar"
  | "capsule"
  | "cleanser"
  | "drops"
  | "cream_tube"
  | "rx";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildProductSvg(
  style: BottleStyle,
  rawTitle: string,
  rawSubtitle: string,
  variant: number = 0
): string {
  const title = escapeXml(rawTitle);
  const subtitle = escapeXml(rawSubtitle);
  const accentBg =
    variant % 2 === 0
      ? `<stop offset="0%" stop-color="#FBF4E7"/><stop offset="55%" stop-color="#F1E2C9"/><stop offset="100%" stop-color="#E8D3B2"/>`
      : `<stop offset="0%" stop-color="#F6EBD8"/><stop offset="60%" stop-color="#EAD8BA"/><stop offset="100%" stop-color="#DFC7A0"/>`;

  const goldLeaf = `
    <g opacity="0.32" fill="none" stroke="#A97F32" stroke-width="1.4">
      <path d="M520 80 C 490 140, 495 210, 540 265 C 575 215, 580 140, 520 80 Z"/>
      <path d="M520 80 C 522 155, 530 215, 540 265"/>
      <path d="M88 530 C 125 470, 145 415, 118 360 C 78 405, 62 465, 88 530 Z"/>
      <path d="M118 360 C 110 420, 100 470, 88 530"/>
    </g>`;

  let vessel = "";

  if (style === "serum" || style === "drops") {
    vessel = `
      <!-- Dropper cap -->
      <rect x="275" y="102" width="50" height="58" rx="6" fill="#1C1B18"/>
      <rect x="266" y="152" width="68" height="22" rx="3" fill="#2A2721"/>
      <rect x="262" y="170" width="76" height="14" rx="2" fill="url(#goldCap)"/>
      <!-- Bottle shoulder & body -->
      <path d="M265 184 L335 184 Q365 202 365 245 L365 480 Q365 498 345 498 L255 498 Q235 498 235 480 L235 245 Q235 202 265 184 Z" fill="url(#amberGlass)"/>
      <!-- Specular glass highlight -->
      <path d="M255 215 Q249 235 249 258 L249 472" stroke="#F4E4BE" stroke-width="5" stroke-linecap="round" opacity="0.38" fill="none"/>
      <path d="M348 235 L348 470" stroke="#4D2C0A" stroke-width="3" opacity="0.25" fill="none"/>
      <!-- Dark green label -->
      <rect x="235" y="295" width="130" height="150" fill="#22352A"/>
      <rect x="242" y="302" width="116" height="136" fill="none" stroke="#C9A24B" stroke-width="1"/>
      <text x="300" y="338" font-family="Georgia, serif" font-size="13" letter-spacing="4" fill="#E7CC92" text-anchor="middle">VYLORA</text>
      <line x1="274" y1="348" x2="326" y2="348" stroke="#A97F32" stroke-width="0.9"/>
      <text x="300" y="378" font-family="sans-serif" font-size="11" letter-spacing="1.5" fill="#FBF4E7" text-anchor="middle">${title}</text>
      <text x="300" y="400" font-family="sans-serif" font-size="9.5" fill="#E7CC92" text-anchor="middle" opacity="0.85">${subtitle}</text>
      <text x="300" y="426" font-family="sans-serif" font-size="8" letter-spacing="2" fill="#C9A24B" text-anchor="middle">PHARMA</text>
    `;
  } else if (style === "jar") {
    vessel = `
      <!-- Gold-rimmed dark lid -->
      <rect x="195" y="242" width="210" height="46" rx="4" fill="#1C1B18"/>
      <rect x="195" y="280" width="210" height="8" fill="url(#goldCap)"/>
      <!-- Cream apothecary jar -->
      <rect x="182" y="288" width="236" height="205" rx="16" fill="url(#creamJar)"/>
      <path d="M202 308 L202 475" stroke="#FFFDF8" stroke-width="7" opacity="0.45" stroke-linecap="round"/>
      <!-- Dark green label band -->
      <rect x="182" y="338" width="236" height="114" fill="#22352A"/>
      <rect x="192" y="346" width="216" height="98" fill="none" stroke="#C9A24B" stroke-width="1"/>
      <text x="300" y="378" font-family="Georgia, serif" font-size="15" letter-spacing="5" fill="#E7CC92" text-anchor="middle">VYLORA</text>
      <line x1="252" y1="388" x2="348" y2="388" stroke="#A97F32" stroke-width="0.9"/>
      <text x="300" y="413" font-family="sans-serif" font-size="11.5" letter-spacing="1.6" fill="#FBF4E7" text-anchor="middle">${title}</text>
      <text x="300" y="432" font-family="sans-serif" font-size="9.5" fill="#E7CC92" text-anchor="middle" opacity="0.88">${subtitle}</text>
    `;
  } else if (style === "capsule") {
    vessel = `
      <!-- Ribbed cap -->
      <rect x="242" y="160" width="116" height="44" rx="4" fill="#1C1B18"/>
      <rect x="242" y="196" width="116" height="8" fill="url(#goldCap)"/>
      <!-- Amber bottle -->
      <path d="M248 204 L352 204 Q388 222 388 268 L388 478 Q388 498 364 498 L236 498 Q212 498 212 478 L212 268 Q212 222 248 204 Z" fill="url(#amberGlass)"/>
      <path d="M234 242 Q228 260 228 282 L228 470" stroke="#F4E4BE" stroke-width="6" opacity="0.34" stroke-linecap="round" fill="none"/>
      <!-- Dark green label -->
      <rect x="212" y="294" width="176" height="156" fill="#22352A"/>
      <rect x="220" y="302" width="160" height="140" fill="none" stroke="#C9A24B" stroke-width="1"/>
      <text x="300" y="336" font-family="Georgia, serif" font-size="14" letter-spacing="4.5" fill="#E7CC92" text-anchor="middle">VYLORA</text>
      <line x1="258" y1="346" x2="342" y2="346" stroke="#A97F32" stroke-width="0.9"/>
      <text x="300" y="378" font-family="sans-serif" font-size="11.5" letter-spacing="1.4" fill="#FBF4E7" text-anchor="middle">${title}</text>
      <text x="300" y="401" font-family="sans-serif" font-size="9.5" fill="#E7CC92" text-anchor="middle" opacity="0.88">${subtitle}</text>
      <text x="300" y="428" font-family="sans-serif" font-size="8" letter-spacing="2" fill="#C9A24B" text-anchor="middle">SUPPLEMENT</text>
    `;
  } else if (style === "cleanser" || style === "cream_tube") {
    vessel = `
      <!-- Pump top -->
      <rect x="282" y="106" width="36" height="24" rx="2" fill="#1C1B18"/>
      <rect x="294" y="128" width="12" height="32" fill="#2A2721"/>
      <rect x="280" y="106" width="66" height="12" rx="4" fill="#1C1B18"/>
      <rect x="266" y="156" width="68" height="22" rx="3" fill="url(#goldCap)"/>
      <!-- Tall cylinder -->
      <rect x="228" y="178" width="144" height="320" rx="14" fill="url(#creamJar)"/>
      <path d="M248 200 L248 478" stroke="#FFFDF8" stroke-width="6" opacity="0.45" stroke-linecap="round"/>
      <!-- Dark green label -->
      <rect x="228" y="254" width="144" height="184" fill="#22352A"/>
      <rect x="236" y="262" width="128" height="168" fill="none" stroke="#C9A24B" stroke-width="1"/>
      <text x="300" y="302" font-family="Georgia, serif" font-size="14" letter-spacing="4" fill="#E7CC92" text-anchor="middle">VYLORA</text>
      <line x1="264" y1="314" x2="336" y2="314" stroke="#A97F32" stroke-width="0.9"/>
      <text x="300" y="348" font-family="sans-serif" font-size="11.5" letter-spacing="1.4" fill="#FBF4E7" text-anchor="middle">${title}</text>
      <text x="300" y="370" font-family="sans-serif" font-size="9.5" fill="#E7CC92" text-anchor="middle" opacity="0.88">${subtitle}</text>
      <text x="300" y="410" font-family="sans-serif" font-size="8" letter-spacing="2" fill="#C9A24B" text-anchor="middle">DERMO CARE</text>
    `;
  } else {
    // Rx prescription reference card
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="rxBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22352A"/>
          <stop offset="100%" stop-color="#17241D"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#rxBg)"/>
      <rect x="36" y="36" width="528" height="528" fill="none" stroke="#C9A24B" stroke-width="1.2" opacity="0.45"/>
      <circle cx="300" cy="240" r="108" fill="none" stroke="#C9A24B" stroke-width="1.2" opacity="0.5"/>
      <text x="300" y="275" font-family="Georgia, serif" font-size="120" fill="#E7CC92" text-anchor="middle">Rx</text>
      <line x1="220" y1="396" x2="380" y2="396" stroke="#C9A24B" stroke-width="1" opacity="0.65"/>
      <text x="300" y="438" font-family="sans-serif" font-size="16" letter-spacing="3" fill="#FBF4E7" text-anchor="middle">${title}</text>
      <text x="300" y="468" font-family="sans-serif" font-size="12" letter-spacing="2" fill="#E7CC92" text-anchor="middle" opacity="0.85">${subtitle}</text>
      <text x="300" y="518" font-family="sans-serif" font-size="10" letter-spacing="3.5" fill="#C9A24B" text-anchor="middle">HCP REFERENCE ONLY</text>
    </svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="65%">
        ${accentBg}
      </radialGradient>
      <linearGradient id="amberGlass" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#4A2B0D"/>
        <stop offset="22%" stop-color="#8B531B"/>
        <stop offset="55%" stop-color="#6B3C12"/>
        <stop offset="85%" stop-color="#3E2209"/>
        <stop offset="100%" stop-color="#291505"/>
      </linearGradient>
      <linearGradient id="creamJar" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#E5D5B9"/>
        <stop offset="28%" stop-color="#FBF4E7"/>
        <stop offset="68%" stop-color="#F1E4CD"/>
        <stop offset="100%" stop-color="#D4C09E"/>
      </linearGradient>
      <linearGradient id="goldCap" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#8E6A26"/>
        <stop offset="45%" stop-color="#E7CC92"/>
        <stop offset="100%" stop-color="#8E6A26"/>
      </linearGradient>
      <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#503810" stop-opacity="0.30"/>
        <stop offset="100%" stop-color="#503810" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#bg)"/>
    <circle cx="300" cy="295" r="210" fill="none" stroke="#C9A24B" stroke-width="1" opacity="0.32"/>
    ${goldLeaf}
    <ellipse cx="300" cy="504" rx="138" ry="20" fill="url(#shadow)"/>
    ${vessel}
  </svg>`;
}

export async function renderSvgToWebp(svg: string): Promise<{
  buffer: Buffer;
  width: number;
  height: number;
}> {
  const result = await sharp(Buffer.from(svg))
    .webp({ quality: 86, effort: 4 })
    .toBuffer({ resolveWithObject: true });
  return {
    buffer: result.data,
    width: result.info.width,
    height: result.info.height,
  };
}

export function buildJournalSvg(accent: "botanical" | "amber" | "lab", label: string): string {
  const grad =
    accent === "lab"
      ? `<stop offset="0%" stop-color="#22352A"/><stop offset="100%" stop-color="#17241D"/>`
      : accent === "amber"
      ? `<stop offset="0%" stop-color="#EAD8BA"/><stop offset="100%" stop-color="#D4BC93"/>`
      : `<stop offset="0%" stop-color="#F1E2C9"/><stop offset="100%" stop-color="#DFC8A2"/>`;
  const fg = accent === "lab" ? "#E7CC92" : "#22352A";
  const line = accent === "lab" ? "#C9A24B" : "#A97F32";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="jbg" x1="0%" y1="0%" x2="100%" y2="100%">${grad}</linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#jbg)"/>
    <rect x="28" y="28" width="744" height="444" fill="none" stroke="${line}" stroke-width="1" opacity="0.45"/>
    <circle cx="400" cy="235" r="100" fill="none" stroke="${line}" stroke-width="1.2" opacity="0.45"/>
    <path d="M400 160 C362 210, 368 270, 400 310 C432 270, 438 210, 400 160 Z" fill="none" stroke="${fg}" stroke-width="1.8" opacity="0.68"/>
    <path d="M400 160 L400 310" stroke="${fg}" stroke-width="1.2" opacity="0.55"/>
    <text x="400" y="395" font-family="Georgia, serif" font-size="18" letter-spacing="6" fill="${fg}" text-anchor="middle">${label}</text>
  </svg>`;
}

export function buildLabSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="680" viewBox="0 0 900 680">
    <defs>
      <linearGradient id="lbg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#3A3124"/>
        <stop offset="55%" stop-color="#27241E"/>
        <stop offset="100%" stop-color="#1C1B18"/>
      </linearGradient>
      <linearGradient id="glass" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#C9A24B" stop-opacity="0.22"/>
        <stop offset="40%" stop-color="#FBF4E7" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#8E6A26" stop-opacity="0.18"/>
      </linearGradient>
    </defs>
    <rect width="900" height="680" fill="url(#lbg)"/>
    <rect x="34" y="34" width="832" height="612" fill="none" stroke="#C9A24B" stroke-width="1" opacity="0.38"/>
    <!-- Architectural grid lines -->
    <line x1="120" y1="510" x2="780" y2="510" stroke="#E7CC92" stroke-width="1.5" opacity="0.45"/>
    <!-- Lab flask 1 -->
    <path d="M270 250 L292 250 L292 330 L348 498 L214 498 L270 330 Z" fill="url(#glass)" stroke="#E7CC92" stroke-width="1.6" opacity="0.8"/>
    <path d="M236 432 L326 432 L344 495 L218 495 Z" fill="#C9A24B" opacity="0.28"/>
    <!-- Beaker center -->
    <rect x="415" y="310" width="130" height="188" rx="4" fill="url(#glass)" stroke="#E7CC92" stroke-width="1.6" opacity="0.85"/>
    <rect x="418" y="392" width="124" height="103" fill="#22352A" opacity="0.72"/>
    <line x1="435" y1="350" x2="455" y2="350" stroke="#E7CC92" stroke-width="1" opacity="0.6"/>
    <line x1="435" y1="380" x2="462" y2="380" stroke="#E7CC92" stroke-width="1" opacity="0.6"/>
    <line x1="435" y1="410" x2="455" y2="410" stroke="#E7CC92" stroke-width="1" opacity="0.6"/>
    <!-- Tall cylinder -->
    <rect x="615" y="210" width="54" height="288" rx="3" fill="url(#glass)" stroke="#E7CC92" stroke-width="1.6" opacity="0.8"/>
    <rect x="618" y="325" width="48" height="170" fill="#A97F32" opacity="0.3"/>
    <!-- Molecular accent -->
    <g stroke="#C9A24B" stroke-width="1" opacity="0.35" fill="none">
      <polygon points="520,130 555,150 555,190 520,210 485,190 485,150"/>
      <polygon points="555,150 590,130 625,150 625,190 590,210 555,190"/>
      <circle cx="520" cy="130" r="3" fill="#E7CC92"/>
      <circle cx="590" cy="130" r="3" fill="#E7CC92"/>
      <circle cx="485" cy="190" r="3" fill="#E7CC92"/>
    </g>
    <text x="450" y="575" font-family="Georgia, serif" font-size="16" letter-spacing="6" fill="#E7CC92" text-anchor="middle" opacity="0.8">FORMULATION LAB · NEW CAIRO</text>
  </svg>`;
}
