"use client";

import type { StudioViewId } from "@/types/studio";

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

/** Shifts a hex color lighter (+amt) or darker (-amt) to preserve realistic folds & highlights. */
export function shadeHex(hex: string, amt: number): string {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;
  const num = parseInt(full, 16);
  const r = clamp(((num >> 16) & 255) + amt);
  const g = clamp(((num >> 8) & 255) + amt);
  const b = clamp((num & 255) + amt);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

/**
 * Generates an inline SVG string for any WYD customizable product & view,
 * dynamically tinted to `colorHex` with realistic creases, seams, hardware,
 * and fabric shading. Used both live behind the canvas AND during PNG export.
 */
export function buildMockupSvg(
  studioProductId: string,
  viewId: StudioViewId,
  colorHex: string,
): string {
  const isBack = viewId === "back";
  const dark = isDarkHex(colorHex);
  const shade = shadeHex(colorHex, dark ? -18 : -24);
  const deep = shadeHex(colorHex, dark ? -28 : -40);
  const stroke = shadeHex(colorHex, dark ? 28 : -42);
  const hi = dark ? "#FFFFFF" : "#FFFFFF";
  const hiOp = dark ? "0.08" : "0.22";
  const seamOp = dark ? "0.28" : "0.45";
  const hw = "#C5A068";

  const defs = `<defs>
    <filter id="ds" x="-16%" y="-16%" width="132%" height="136%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#22201E" flood-opacity="0.14"/>
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#22201E" flood-opacity="0.08"/>
    </filter>
    <linearGradient id="bodyShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${deep}" stop-opacity="0.28"/>
      <stop offset="18%" stop-color="${colorHex}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${hi}" stop-opacity="${hiOp}"/>
      <stop offset="82%" stop-color="${colorHex}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${deep}" stop-opacity="0.28"/>
    </linearGradient>
    <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 3H6M3 0V6" stroke="${dark ? "#FFFFFF" : "#22201E"}" stroke-width="0.4" stroke-opacity="${dark ? "0.045" : "0.04"}"/>
    </pattern>
  </defs>`;

  let content = "";

  if (studioProductId === "st-tshirt" || studioProductId === "st-oversized-tee") {
    const oversized = studioProductId === "st-oversized-tee";
    const scale = oversized ? "translate(-28,0) scale(1.07,1)" : "";
    content = `<g transform="${scale}">
      <path d="M292 212 C232 222 152 260 98 338 L184 404 L232 346 L232 798 C232 812 244 820 262 820 L538 820 C556 820 568 812 568 798 L568 346 L616 404 L702 338 C648 260 568 222 508 212 C482 238 446 250 400 250 C354 250 318 238 292 212 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2"/>
      <path d="M292 212 C232 222 152 260 98 338 L184 404 L232 346 L232 798 C232 812 244 820 262 820 L538 820 C556 820 568 812 568 798 L568 346 L616 404 L702 338 C648 260 568 222 508 212 C482 238 446 250 400 250 C354 250 318 238 292 212 Z" fill="url(#bodyShade)"/>
      <path d="M292 212 C232 222 152 260 98 338 L184 404 L232 346 L232 798 C232 812 244 820 262 820 L538 820 C556 820 568 812 568 798 L568 346 L616 404 L702 338 C648 260 568 222 508 212 C482 238 446 250 400 250 C354 250 318 238 292 212 Z" fill="url(#grain)"/>
      ${
        isBack
          ? `<path d="M292 212 C324 226 360 232 400 232 C440 232 476 226 508 212 C496 228 456 244 400 244 C344 244 304 228 292 212 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>`
          : `<path d="M292 212 C318 258 354 282 400 282 C446 282 482 258 508 212 C486 242 448 260 400 260 C352 260 314 242 292 212 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
             <path d="M306 218 C328 248 360 264 400 264 C440 264 472 248 494 218 C472 232 438 240 400 240 C362 240 328 232 306 218 Z" fill="${deep}" fill-opacity="0.55"/>
             <rect x="378" y="238" width="44" height="12" rx="2" fill="#F6F1E9" fill-opacity="0.72"/>`
      }
      <path d="M292 216 Q268 290 234 346" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
      <path d="M508 216 Q532 290 566 346" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
      <line x1="234" y1="796" x2="566" y2="796" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.2" stroke-dasharray="4 4"/>
    </g>`;
  } else if (studioProductId === "st-hoodie") {
    content = `
      <path d="M286 226 C288 122 332 94 400 94 C468 94 512 122 514 226 C480 256 444 268 400 268 C356 268 320 256 286 226 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2"/>
      <path d="M316 226 C322 152 356 128 400 128 C444 128 478 152 484 226 C456 250 432 258 400 258 C368 258 344 250 316 226 Z" fill="${isBack ? shade : deep}" fill-opacity="0.48"/>
      <path d="M286 226 C214 238 148 294 114 402 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 444 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 444 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 402 C652 294 586 238 514 226 C480 264 442 280 400 280 C358 280 320 264 286 226 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2"/>
      <path d="M286 226 C214 238 148 294 114 402 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 444 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 444 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 402 C652 294 586 238 514 226 C480 264 442 280 400 280 C358 280 320 264 286 226 Z" fill="url(#bodyShade)"/>
      <path d="M286 226 C214 238 148 294 114 402 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 444 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 444 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 402 C652 294 586 238 514 226 C480 264 442 280 400 280 C358 280 320 264 286 226 Z" fill="url(#grain)"/>
      <rect x="228" y="758" width="344" height="44" rx="8" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="92" y="654" width="96" height="40" rx="6" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="612" y="654" width="96" height="40" rx="6" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      ${
        !isBack
          ? `<circle cx="372" cy="264" r="5" fill="${hw}"/><circle cx="428" cy="264" r="5" fill="${hw}"/>
             <path d="M372 269 Q368 355 370 405" stroke="${hw}" stroke-width="4" stroke-linecap="round"/>
             <path d="M428 269 Q432 348 430 398" stroke="${hw}" stroke-width="4" stroke-linecap="round"/>
             <path d="M292 612 L508 612 L528 730 C528 742 518 750 504 750 L296 750 C282 750 272 742 272 730 Z" fill="${shade}" fill-opacity="0.35" stroke="${stroke}" stroke-width="1.6"/>`
          : `<path d="M286 244 Q400 288 514 244" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`
      }`;
  } else if (studioProductId === "st-sweatshirt") {
    content = `
      <path d="M294 218 C218 232 148 286 114 398 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 440 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 440 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 398 C652 286 582 232 506 218 C478 248 442 260 400 260 C358 260 322 248 294 218 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2"/>
      <path d="M294 218 C218 232 148 286 114 398 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 440 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 440 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 398 C652 286 582 232 506 218 C478 248 442 260 400 260 C358 260 322 248 294 218 Z" fill="url(#bodyShade)"/>
      <path d="M294 218 C218 232 148 286 114 398 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 440 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 440 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 398 C652 286 582 232 506 218 C478 248 442 260 400 260 C358 260 322 248 294 218 Z" fill="url(#grain)"/>
      <rect x="228" y="758" width="344" height="44" rx="8" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="92" y="654" width="96" height="40" rx="6" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="612" y="654" width="96" height="40" rx="6" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      ${
        !isBack
          ? `<path d="M294 218 C322 268 358 292 400 292 C442 292 478 268 506 218 C482 246 446 266 400 266 C354 266 318 246 294 218 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
             <path d="M376 292 L400 326 L424 292 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.2"/>`
          : `<path d="M294 218 C328 238 362 244 400 244 C438 244 472 238 506 218 C482 244 446 258 400 258 C354 258 318 244 294 218 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>`
      }`;
  } else if (studioProductId === "st-jacket") {
    content = `
      <path d="M288 212 C210 226 144 282 110 398 L82 682 C80 698 92 706 108 706 L172 706 C186 706 196 698 198 682 L224 440 L224 794 C224 810 238 820 258 820 L542 820 C562 820 576 810 576 794 L576 440 L602 682 C604 698 614 706 628 706 L692 706 C708 706 720 698 718 682 L690 398 C656 282 590 226 512 212 C480 242 444 252 400 252 C356 252 320 242 288 212 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2"/>
      <path d="M288 212 C210 226 144 282 110 398 L82 682 C80 698 92 706 108 706 L172 706 C186 706 196 698 198 682 L224 440 L224 794 C224 810 238 820 258 820 L542 820 C562 820 576 810 576 794 L576 440 L602 682 C604 698 614 706 628 706 L692 706 C708 706 720 698 718 682 L690 398 C656 282 590 226 512 212 C480 242 444 252 400 252 C356 252 320 242 288 212 Z" fill="url(#bodyShade)"/>
      <path d="M288 212 L340 168 L400 202 L460 168 L512 212 L470 264 L400 236 L330 264 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.8"/>
      ${
        !isBack
          ? `<rect x="386" y="236" width="28" height="584" fill="${shade}" fill-opacity="0.45" stroke="${stroke}" stroke-width="1.2"/>
             ${[295, 395, 495, 595, 695].map((y) => `<circle cx="400" cy="${y}" r="5.5" fill="${hw}"/>`).join("")}
             <rect x="272" y="370" width="90" height="84" rx="4" fill="${colorHex}" stroke="${stroke}" stroke-width="1.6"/>
             <path d="M270 370 H364 V398 L317 412 L270 398 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.4"/>
             <rect x="438" y="370" width="90" height="84" rx="4" fill="${colorHex}" stroke="${stroke}" stroke-width="1.6"/>
             <path d="M436 370 H530 V398 L483 412 L436 398 Z" fill="${shade}" stroke="${stroke}" stroke-width="1.4"/>`
          : `<path d="M224 344 Q400 378 576 344" stroke="${stroke}" stroke-width="1.8" fill="none"/>
             <line x1="312" y1="364" x2="312" y2="778" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.2" stroke-dasharray="4 4"/>
             <line x1="488" y1="364" x2="488" y2="778" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.2" stroke-dasharray="4 4"/>`
      }
      <rect x="224" y="778" width="352" height="42" rx="4" fill="${shade}" stroke="${stroke}" stroke-width="1.6"/>`;
  } else if (studioProductId === "st-handbag") {
    content = `
      <path d="M300 416 C300 228 500 228 500 416" stroke="${deep}" stroke-width="26" stroke-linecap="round" fill="none"/>
      <path d="M300 416 C300 228 500 228 500 416" stroke="${colorHex}" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M214 402 H586 L618 764 C620 792 600 812 572 812 H228 C200 812 180 792 182 764 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2.4"/>
      <path d="M214 402 H586 L618 764 C620 792 600 812 572 812 H228 C200 812 180 792 182 764 Z" fill="url(#bodyShade)"/>
      <path d="M234 422 H566 L594 762 C596 778 584 790 568 790 H232 C216 790 204 778 206 762 Z" stroke="${hw}" stroke-opacity="0.7" stroke-width="1.4" stroke-dasharray="6 4" fill="none"/>
      ${
        !isBack
          ? `<circle cx="300" cy="434" r="7" fill="${hw}"/><circle cx="500" cy="434" r="7" fill="${hw}"/>
             <rect x="378" y="424" width="44" height="12" rx="4" fill="${hw}"/>`
          : `<rect x="278" y="502" width="244" height="178" rx="6" stroke="${stroke}" stroke-width="2" fill="${shade}" fill-opacity="0.35"/>`
      }`;
  } else if (studioProductId === "st-belt") {
    content = `
      <ellipse cx="400" cy="500" rx="236" ry="152" stroke="${deep}" stroke-width="58" fill="none"/>
      <ellipse cx="400" cy="500" rx="236" ry="152" stroke="${colorHex}" stroke-width="46" fill="none"/>
      <ellipse cx="400" cy="500" rx="236" ry="152" stroke="${hw}" stroke-opacity="0.7" stroke-width="1.4" stroke-dasharray="7 5" fill="none"/>
      <rect x="132" y="458" width="96" height="84" rx="12" fill="none" stroke="${hw}" stroke-width="16"/>
      <line x1="176" y1="500" x2="226" y2="500" stroke="${hw}" stroke-width="10" stroke-linecap="round"/>`;
  } else if (studioProductId === "st-cap") {
    content = `
      <path d="M180 546 C180 338 278 258 400 258 C522 258 620 338 620 546 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="2"/>
      <path d="M180 546 C180 338 278 258 400 258 C522 258 620 338 620 546 Z" fill="url(#bodyShade)"/>
      <path d="M400 258 C340 318 320 426 320 546" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.5" fill="none"/>
      <path d="M400 258 C460 318 480 426 480 546" stroke="${stroke}" stroke-opacity="${seamOp}" stroke-width="1.5" fill="none"/>
      <circle cx="400" cy="258" r="14" fill="${shade}" stroke="${stroke}" stroke-width="1.5"/>
      ${
        !isBack
          ? `<path d="M168 542 C240 508 560 508 632 542 C666 560 660 626 574 636 C480 648 320 648 226 636 C140 626 134 560 168 542 Z" fill="${shade}" stroke="${stroke}" stroke-width="2"/>`
          : `<rect x="330" y="516" width="140" height="32" rx="16" fill="#F6F1E9" stroke="${stroke}" stroke-width="1.6"/>
             <rect x="348" y="525" width="104" height="14" rx="7" fill="${hw}"/>
             <rect x="404" y="521" width="18" height="22" rx="3" fill="${colorHex}" stroke="${stroke}" stroke-width="1.2"/>`
      }`;
  } else if (studioProductId === "st-wallet") {
    content = `
      <rect x="172" y="346" width="456" height="308" rx="24" fill="${colorHex}" stroke="${stroke}" stroke-width="2.4"/>
      <rect x="172" y="346" width="456" height="308" rx="24" fill="url(#bodyShade)"/>
      <rect x="196" y="370" width="408" height="260" rx="14" stroke="${hw}" stroke-opacity="0.7" stroke-width="1.5" stroke-dasharray="6 5" fill="none"/>
      ${
        isBack
          ? `<path d="M196 488 H604 V596 C604 614 590 626 572 626 H228 C210 626 196 614 196 596 Z" fill="${shade}" fill-opacity="0.55" stroke="${stroke}" stroke-width="1.4"/>`
          : `<rect x="400" y="346" width="4" height="308" fill="#000000" fill-opacity="0.22"/>
             <circle cx="562" cy="500" r="10" fill="${hw}"/>`
      }`;
  } else if (studioProductId === "st-ring") {
    content = `
      <ellipse cx="400" cy="548" rx="164" ry="188" stroke="${deep}" stroke-width="46" fill="none"/>
      <ellipse cx="400" cy="548" rx="164" ry="188" stroke="${colorHex}" stroke-width="24" fill="none"/>
      <ellipse cx="400" cy="364" rx="108" ry="68" fill="${shade}" stroke="${deep}" stroke-width="3"/>
      <ellipse cx="400" cy="358" rx="92" ry="54" fill="${colorHex}" stroke="${stroke}" stroke-width="1.5"/>
      <ellipse cx="372" cy="340" rx="28" ry="10" fill="#FFFFFF" fill-opacity="0.32" transform="rotate(-14 372 340)"/>`;
  } else if (studioProductId === "st-necklace") {
    content = `
      <path d="M220 120 C248 398 318 548 400 548 C482 548 552 398 580 120" stroke="${deep}" stroke-width="9" fill="none" stroke-dasharray="10 5"/>
      <path d="M250 120 C276 350 330 486 400 486 C470 486 524 350 550 120" stroke="${colorHex}" stroke-width="6" fill="none" stroke-dasharray="8 4"/>
      <circle cx="400" cy="634" r="78" fill="${shade}" stroke="${deep}" stroke-width="3"/>
      <circle cx="400" cy="634" r="60" fill="${colorHex}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="390" y="540" width="20" height="28" rx="8" fill="${colorHex}" stroke="${deep}" stroke-width="2"/>`;
  } else if (studioProductId === "st-bracelet") {
    content = `
      <ellipse cx="400" cy="500" rx="224" ry="136" stroke="${deep}" stroke-width="40" fill="none"/>
      <ellipse cx="400" cy="500" rx="224" ry="136" stroke="${colorHex}" stroke-width="22" fill="none"/>
      <circle cx="400" cy="636" r="28" fill="${colorHex}" stroke="${deep}" stroke-width="2.5"/>`;
  } else if (studioProductId === "st-pendant") {
    content = `
      <path d="M294 120 L400 518 L506 120" stroke="${colorHex}" stroke-width="7" fill="none" stroke-dasharray="9 4"/>
      <rect x="386" y="494" width="28" height="44" rx="10" fill="${shade}" stroke="${deep}" stroke-width="2.5"/>
      <path d="M400 528 C462 536 498 594 486 664 C472 732 422 764 388 748 C326 732 304 654 326 592 C340 552 366 530 400 528 Z" fill="${shade}" stroke="${deep}" stroke-width="3"/>
      <path d="M388 564 C432 572 456 618 446 668 C436 708 398 724 374 714 C338 698 334 640 352 598 C362 574 372 564 388 564 Z" fill="${colorHex}" fill-opacity="0.8"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" fill="none">
    ${defs}
    <g filter="url(#ds)">${content}</g>
  </svg>`;
}

export function buildMockupDataUrl(
  studioProductId: string,
  viewId: StudioViewId,
  colorHex: string,
): string {
  const svg = buildMockupSvg(studioProductId, viewId, colorHex);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
