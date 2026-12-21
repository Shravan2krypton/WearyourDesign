import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_IMAGES = join(__dirname, "..", "public", "images");

function save(relPath, content) {
  const full = join(PUBLIC_IMAGES, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content.trim() + "\n", "utf8");
}

/* Shared editorial backdrop & studio shadow defs for product photography flats */
function productFrame({
  id,
  bgStart = "#F7F3EC",
  bgEnd = "#EAE1D3",
  body,
  transparent = false,
  viewBox = "0 0 800 1000",
}) {
  const bg = transparent
    ? ""
    : `
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
    <radialGradient id="spot-${id}" cx="35%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <filter id="sh-${id}" x="-20%" y="-20%" width="140%" height="145%">
      <feDropShadow dx="0" dy="26" stdDeviation="24" flood-color="#22201E" flood-opacity="0.11"/>
      <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#22201E" flood-opacity="0.06"/>
    </filter>
    <pattern id="weave-${id}" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 3H6M3 0V6" stroke="#22201E" stroke-width="0.4" stroke-opacity="0.045"/>
    </pattern>
  </defs>
  <rect width="800" height="1000" fill="url(#bg-${id})"/>
  <rect width="800" height="1000" fill="url(#spot-${id})"/>
  <rect width="800" height="1000" fill="url(#weave-${id})"/>`;

  const filterDefs = transparent
    ? `<defs>
    <filter id="sh-${id}" x="-20%" y="-20%" width="140%" height="145%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#22201E" flood-opacity="0.10"/>
    </filter>
  </defs>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">
  ${transparent ? filterDefs : bg}
  <g filter="url(#sh-${id})">
    ${body}
  </g>
</svg>`;
}

/* --------------------- GARMENT FLAT GENERATORS --------------------- */
function teeSvg({ id, base = "#EFE9DF", shadow = "#DCD2C2", stroke = "#CFC3B1", back = false, oversized = false }) {
  const sx = oversized ? 1.07 : 1;
  const tx = oversized ? -28 : 0;
  const body = `
  <g transform="translate(${tx}, 0) scale(${sx}, 1)">
    <!-- Sleeve shadows & main garment silhouette -->
    <path d="M292 212 C232 222 152 260 98 338 L184 404 L232 346 L232 798 C232 812 244 820 262 820 L538 820 C556 820 568 812 568 798 L568 346 L616 404 L702 338 C648 260 568 222 508 212 C482 238 446 250 400 250 C354 250 318 238 292 212 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
    <!-- Left/right drape shading -->
    <path d="M232 346 L232 798 C232 812 244 820 262 820 L292 820 L292 315 Z" fill="${shadow}" fill-opacity="0.34"/>
    <path d="M568 346 L568 798 C568 812 556 820 538 820 L508 820 L508 315 Z" fill="${shadow}" fill-opacity="0.22"/>
    <!-- Subtle chest/fold highlights -->
    <path d="M275 430 Q360 400 440 432 Q500 455 538 422 L538 780 Q400 806 262 780 Z" fill="#FFFFFF" fill-opacity="0.13"/>
    <!-- Collar rib -->
    ${
      back
        ? `<path d="M292 212 C324 226 360 232 400 232 C440 232 476 226 508 212 C496 228 456 244 400 244 C344 244 304 228 292 212 Z" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
           <line x1="305" y1="226" x2="495" y2="226" stroke="${stroke}" stroke-width="1" stroke-dasharray="4 4"/>`
        : `<path d="M292 212 C318 258 354 282 400 282 C446 282 482 258 508 212 C486 242 448 260 400 260 C352 260 314 242 292 212 Z" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
           <path d="M306 218 C328 248 360 264 400 264 C440 264 472 248 494 218 C472 232 438 240 400 240 C362 240 328 232 306 218 Z" fill="#C4B6A1" fill-opacity="0.55"/>
           <rect x="376" y="236" width="48" height="14" rx="2" fill="#FFFFFF" fill-opacity="0.45"/>`
    }
    <!-- Sleeve & shoulder seams -->
    <path d="M292 216 Q268 290 234 346" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
    <path d="M508 216 Q532 290 566 346" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
    <line x1="110" y1="330" x2="192" y2="392" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <line x1="690" y1="330" x2="608" y2="392" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <line x1="234" y1="796" x2="566" y2="796" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4 4"/>
    ${oversized ? `<path d="M250 385 Q245 480 262 560" stroke="${shadow}" stroke-width="10" stroke-linecap="round" opacity="0.25" fill="none"/>` : ""}
  </g>`;
  return productFrame({ id, body });
}

function hoodieSvg({ id, base = "#E5DDD0", shadow = "#CFC3B1", stroke = "#BEB09C", back = false }) {
  const body = `
  <!-- Hood -->
  <path d="M286 226 C288 122 332 94 400 94 C468 94 512 122 514 226 C480 256 444 268 400 268 C356 268 320 256 286 226 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
  ${
    back
      ? `<path d="M286 226 C322 254 358 264 400 264 C442 264 478 254 514 226 C490 156 452 118 400 118 C348 118 310 156 286 226 Z" fill="${shadow}" fill-opacity="0.32"/>
         <line x1="400" y1="100" x2="400" y2="255" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 4"/>`
      : `<path d="M316 226 C322 152 356 128 400 128 C444 128 478 152 484 226 C456 250 432 258 400 258 C368 258 344 250 316 226 Z" fill="#BEB09D" fill-opacity="0.5"/>`
  }
  <!-- Body & sleeves -->
  <path d="M286 226 C214 238 148 294 114 402 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 444 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 444 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 402 C652 294 586 238 514 226 C480 264 442 280 400 280 C358 280 320 264 286 226 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
  <!-- Side drape shading -->
  <path d="M222 444 L222 758 L280 758 L280 340 Z" fill="${shadow}" fill-opacity="0.3"/>
  <path d="M578 444 L578 758 L520 758 L520 340 Z" fill="${shadow}" fill-opacity="0.22"/>
  <!-- Ribbed hem & cuffs -->
  <rect x="228" y="758" width="344" height="44" rx="8" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
  <rect x="92" y="654" width="96" height="40" rx="6" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
  <rect x="612" y="654" width="96" height="40" rx="6" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
  ${
    !back
      ? `<!-- Drawstrings -->
         <circle cx="372" cy="264" r="5" fill="#756F68"/>
         <circle cx="428" cy="264" r="5" fill="#756F68"/>
         <path d="M372 269 Q368 355 370 405" stroke="#B58B62" stroke-width="4" stroke-linecap="round"/>
         <path d="M428 269 Q432 348 430 398" stroke="#B58B62" stroke-width="4" stroke-linecap="round"/>
         <!-- Kangaroo pocket -->
         <path d="M292 612 L508 612 L528 730 C528 742 518 750 504 750 L296 750 C282 750 272 742 272 730 Z" fill="${base}" stroke="${stroke}" stroke-width="1.8"/>
         <path d="M292 612 L272 730 L306 730 L322 612 Z" fill="${shadow}" fill-opacity="0.3"/>
         <path d="M508 612 L528 730 L494 730 L478 612 Z" fill="${shadow}" fill-opacity="0.22"/>`
      : `<path d="M286 244 Q400 288 514 244" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>`
  }`;
  return productFrame({ id, body });
}

function sweatshirtSvg({ id, base = "#ECE5DA", shadow = "#D8CEBE", stroke = "#C5B8A4", back = false }) {
  const body = `
  <path d="M294 218 C218 232 148 286 114 398 L86 672 C84 688 94 696 110 696 L168 696 C182 696 190 688 192 672 L222 440 L222 770 C222 790 236 802 258 802 L542 802 C564 802 578 790 578 770 L578 440 L608 672 C610 688 618 696 632 696 L690 696 C706 696 716 688 714 672 L686 398 C652 286 582 232 506 218 C478 248 442 260 400 260 C358 260 322 248 294 218 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
  <path d="M222 440 L222 758 L276 758 L276 340 Z" fill="${shadow}" fill-opacity="0.28"/>
  <path d="M578 440 L578 758 L524 758 L524 340 Z" fill="${shadow}" fill-opacity="0.2"/>
  <rect x="228" y="758" width="344" height="44" rx="8" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
  <rect x="92" y="654" width="96" height="40" rx="6" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
  <rect x="612" y="654" width="96" height="40" rx="6" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
  ${
    back
      ? `<path d="M294 218 C328 238 362 244 400 244 C438 244 472 238 506 218 C482 244 446 258 400 258 C354 258 318 244 294 218 Z" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>`
      : `<path d="M294 218 C322 268 358 292 400 292 C442 292 478 268 506 218 C482 246 446 266 400 266 C354 266 318 246 294 218 Z" fill="${shadow}" stroke="${stroke}" stroke-width="1.5"/>
         <path d="M376 292 L400 326 L424 292 Z" fill="${shadow}" stroke="${stroke}" stroke-width="1.2"/>`
  }
  <!-- Raglan seams -->
  <path d="M294 218 Q266 316 222 440" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>
  <path d="M506 218 Q534 316 578 440" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>`;
  return productFrame({ id, body });
}

function jacketSvg({ id, base = "#C8B8A2", shadow = "#AD9A82", stroke = "#8E7B64", back = false, denim = false }) {
  const b = denim ? "#5B6D7E" : base;
  const s = denim ? "#475666" : shadow;
  const st = denim ? "#374350" : stroke;
  const hw = denim ? "#B58B62" : "#B58B62";
  const body = `
  <path d="M288 212 C210 226 144 282 110 398 L82 682 C80 698 92 706 108 706 L172 706 C186 706 196 698 198 682 L224 440 L224 794 C224 810 238 820 258 820 L542 820 C562 820 576 810 576 794 L576 440 L602 682 C604 698 614 706 628 706 L692 706 C708 706 720 698 718 682 L690 398 C656 282 590 226 512 212 C480 242 444 252 400 252 C356 252 320 242 288 212 Z" fill="${b}" stroke="${st}" stroke-width="2"/>
  <path d="M224 440 L224 816 L268 816 L268 350 Z" fill="${s}" fill-opacity="0.32"/>
  <path d="M576 440 L576 816 L532 816 L532 350 Z" fill="${s}" fill-opacity="0.24"/>
  <!-- Structured collar -->
  <path d="M288 212 L340 168 L400 202 L460 168 L512 212 L470 264 L400 236 L330 264 Z" fill="${s}" stroke="${st}" stroke-width="1.8"/>
  ${
    !back
      ? `<!-- Center placket & brass snaps -->
         <rect x="386" y="236" width="28" height="584" fill="${s}" fill-opacity="0.45" stroke="${st}" stroke-width="1.2"/>
         ${[295, 395, 495, 595, 695].map((y) => `<circle cx="400" cy="${y}" r="5.5" fill="${hw}"/>`).join("")}
         <!-- Chest pockets -->
         <rect x="272" y="370" width="90" height="84" rx="4" fill="${b}" stroke="${st}" stroke-width="1.6"/>
         <path d="M270 370 H364 V398 L317 412 L270 398 Z" fill="${s}" stroke="${st}" stroke-width="1.4"/>
         <circle cx="317" cy="396" r="4" fill="${hw}"/>
         <rect x="438" y="370" width="90" height="84" rx="4" fill="${b}" stroke="${st}" stroke-width="1.6"/>
         <path d="M436 370 H530 V398 L483 412 L436 398 Z" fill="${s}" stroke="${st}" stroke-width="1.4"/>
         <circle cx="483" cy="396" r="4" fill="${hw}"/>
         <!-- Lower welt pockets -->
         <line x1="274" y1="620" x2="322" y2="704" stroke="${st}" stroke-width="2"/>
         <line x1="526" y1="620" x2="478" y2="704" stroke="${st}" stroke-width="2"/>`
      : `<!-- Back yoke seam -->
         <path d="M224 344 Q400 378 576 344" stroke="${st}" stroke-width="1.8" fill="none"/>
         <line x1="312" y1="364" x2="312" y2="778" stroke="${st}" stroke-width="1.2" stroke-dasharray="4 4"/>
         <line x1="488" y1="364" x2="488" y2="778" stroke="${st}" stroke-width="1.2" stroke-dasharray="4 4"/>`
  }
  <!-- Waistband -->
  <rect x="224" y="778" width="352" height="42" rx="4" fill="${s}" stroke="${st}" stroke-width="1.6"/>`;
  return productFrame({ id, body });
}

function shirtSvg({ id, base = "#F3EFE8", shadow = "#E0D8CB", stroke = "#CFC5B6" }) {
  const body = `
  <path d="M290 214 C216 226 150 278 118 396 L92 678 L178 690 L220 444 L220 806 C248 824 316 836 400 836 C484 836 552 824 580 806 L580 444 L622 690 L708 678 L682 396 C650 278 584 226 510 214 L400 248 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
  <path d="M220 444 L220 806 L278 824 L278 340 Z" fill="${shadow}" fill-opacity="0.3"/>
  <path d="M290 214 L344 170 L400 218 L456 170 L510 214 L468 274 L400 228 L332 274 Z" fill="${base}" stroke="${stroke}" stroke-width="1.8"/>
  <rect x="389" y="226" width="22" height="608" fill="${shadow}" fill-opacity="0.35" stroke="${stroke}" stroke-width="1"/>
  ${[278, 348, 418, 488, 558, 628, 698, 768].map((y) => `<circle cx="400" cy="${y}" r="4.5" fill="#C9BFA9" stroke="${stroke}" stroke-width="0.8"/>`).join("")}
  <rect x="278" y="378" width="84" height="92" rx="3" fill="${base}" stroke="${stroke}" stroke-width="1.4"/>
  <line x1="95" y1="654" x2="180" y2="664" stroke="${stroke}" stroke-width="1.5"/>
  <line x1="705" y1="654" x2="620" y2="664" stroke="${stroke}" stroke-width="1.5"/>`;
  return productFrame({ id, body });
}

function trousersSvg({ id, base = "#8F8577", shadow = "#766D61", stroke = "#5E564C", jeans = false }) {
  const b = jeans ? "#5A6E82" : base;
  const s = jeans ? "#445566" : shadow;
  const st = jeans ? "#32404E" : stroke;
  const body = `
  <path d="M254 170 H546 L582 868 C582 882 572 888 558 888 H446 C432 888 424 880 422 864 L400 418 L378 864 C376 880 368 888 354 888 H242 C228 888 218 882 218 868 Z" fill="${b}" stroke="${st}" stroke-width="2"/>
  <rect x="252" y="160" width="296" height="46" rx="4" fill="${s}" stroke="${st}" stroke-width="1.8"/>
  <circle cx="400" cy="183" r="6" fill="#B58B62"/>
  <path d="M400 206 V362" stroke="${st}" stroke-width="1.8"/>
  <path d="M254 216 Q296 276 246 310" stroke="${st}" stroke-width="1.6" fill="none"/>
  <path d="M546 216 Q504 276 554 310" stroke="${st}" stroke-width="1.6" fill="none"/>
  <line x1="316" y1="228" x2="294" y2="854" stroke="#FFFFFF" stroke-width="1.4" stroke-opacity="0.16"/>
  <line x1="484" y1="228" x2="506" y2="854" stroke="#FFFFFF" stroke-width="1.4" stroke-opacity="0.16"/>
  ${
    !jeans
      ? `<rect x="218" y="458" width="44" height="122" rx="4" fill="${s}" fill-opacity="0.7" stroke="${st}" stroke-width="1.4"/>
         <rect x="538" y="458" width="44" height="122" rx="4" fill="${s}" fill-opacity="0.7" stroke="${st}" stroke-width="1.4"/>`
      : `<path d="M256 266 Q300 270 318 228" stroke="#C59C6D" stroke-width="1.6" fill="none"/>
         <path d="M544 266 Q500 270 482 228" stroke="#C59C6D" stroke-width="1.6" fill="none"/>
         <line x1="220" y1="864" x2="374" y2="864" stroke="#C59C6D" stroke-width="1.6" stroke-dasharray="5 3"/>
         <line x1="426" y1="864" x2="580" y2="864" stroke="#C59C6D" stroke-width="1.6" stroke-dasharray="5 3"/>`
  }`;
  return productFrame({ id, body });
}

function wrapDressSvg({ id }) {
  const body = `
  <path d="M312 178 C306 238 292 276 254 328 L294 374 L322 332 L308 430 L176 854 C252 882 548 882 624 854 L492 430 L478 332 L506 374 L546 328 C508 276 494 238 488 178 C462 192 436 270 400 326 C364 270 338 192 312 178 Z" fill="#EFE8DC" stroke="#CEC2AF" stroke-width="2"/>
  <path d="M312 178 L428 432 L308 432 Z" fill="#E3D9C9" fill-opacity="0.65"/>
  <path d="M276 432 Q400 462 524 432 L592 854 Q400 880 208 854 Z" fill="#FFFFFF" fill-opacity="0.16"/>
  <path d="M332 422 Q400 444 468 422" stroke="#B58B62" stroke-width="10" stroke-linecap="round" fill="none"/>
  <path d="M400 434 Q428 536 458 618" stroke="#B58B62" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  return productFrame({ id, body });
}

function cardiganSvg({ id }) {
  const body = `
  <path d="M292 204 C216 220 148 282 114 402 L86 686 C86 704 96 712 112 712 H174 C188 712 198 702 200 684 L224 440 V806 C224 824 238 836 260 836 H540 C562 836 576 824 576 806 V440 L600 684 C602 702 612 712 626 712 H688 C704 712 714 704 714 686 L686 402 C652 282 584 220 508 204 L400 398 Z" fill="#DFD5C5" stroke="#BDB09B" stroke-width="2"/>
  <path d="M292 204 L400 398 V836 H386 V406 L278 214 Z" fill="#CEC2AD"/>
  <path d="M508 204 L400 398 V836 H414 V406 L522 214 Z" fill="#CEC2AD"/>
  ${[456, 540, 624, 708].map((y) => `<circle cx="400" cy="${y}" r="8" fill="#5D4B3A"/>`).join("")}
  <rect x="256" y="618" width="96" height="118" rx="6" fill="#D4C7B3" stroke="#BDB09B" stroke-width="1.6"/>
  <rect x="448" y="618" width="96" height="118" rx="6" fill="#D4C7B3" stroke="#BDB09B" stroke-width="1.6"/>
  <rect x="224" y="794" width="352" height="42" rx="4" fill="#CEC2AD" stroke="#BDB09B" stroke-width="1.4"/>`;
  return productFrame({ id, body });
}

/* --------------------- ACCESSORIES --------------------- */
function handbagSvg({ id, back = false }) {
  const body = `
  <!-- Top handles -->
  <path d="M300 416 C300 228 500 228 500 416" stroke="#8C6440" stroke-width="26" stroke-linecap="round" fill="none"/>
  <path d="M300 416 C300 228 500 228 500 416" stroke="#B2845A" stroke-width="14" stroke-linecap="round" fill="none"/>
  <!-- Tote body -->
  <path d="M214 402 H586 L618 764 C620 792 600 812 572 812 H228 C200 812 180 792 182 764 Z" fill="#A97B50" stroke="#7A5635" stroke-width="2.5"/>
  <path d="M214 402 L182 764 C180 792 200 812 228 812 H276 L262 402 Z" fill="#8C623C" fill-opacity="0.45"/>
  <path d="M586 402 L618 764 C620 792 600 812 572 812 H524 L538 402 Z" fill="#6F4C2D" fill-opacity="0.32"/>
  <path d="M216 402 H584 V442 H216 Z" fill="#8D6440" fill-opacity="0.4"/>
  <!-- Stitching & hardware -->
  <path d="M234 422 H566 L594 762 C596 778 584 790 568 790 H232 C216 790 204 778 206 762 Z" stroke="#DFC09C" stroke-width="1.4" stroke-dasharray="6 4" fill="none"/>
  ${
    !back
      ? `<circle cx="300" cy="434" r="7" fill="#D5AE7E"/><circle cx="500" cy="434" r="7" fill="#D5AE7E"/>
         <rect x="378" y="424" width="44" height="12" rx="4" fill="#D5AE7E"/>`
      : `<rect x="278" y="502" width="244" height="178" rx="6" stroke="#7A5635" stroke-width="2" fill="#9D7147" fill-opacity="0.4"/>`
  }`;
  return productFrame({ id, body });
}

function capSvg({ id, back = false }) {
  const body = `
  <path d="M180 546 C180 338 278 258 400 258 C522 258 620 338 620 546 Z" fill="#DFD5C5" stroke="#BDB09B" stroke-width="2"/>
  <path d="M400 258 C340 318 320 426 320 546" stroke="#BDB09B" stroke-width="1.6" fill="none"/>
  <path d="M400 258 C460 318 480 426 480 546" stroke="#BDB09B" stroke-width="1.6" fill="none"/>
  <circle cx="400" cy="258" r="14" fill="#CEC2AD" stroke="#BDB09B" stroke-width="1.5"/>
  ${
    !back
      ? `<path d="M168 542 C240 508 560 508 632 542 C666 560 660 626 574 636 C480 648 320 648 226 636 C140 626 134 560 168 542 Z" fill="#CEC2AD" stroke="#B5A68E" stroke-width="2"/>
         <path d="M188 564 C280 538 520 538 612 564" stroke="#B5A68E" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>`
      : `<rect x="330" y="516" width="140" height="32" rx="16" fill="#F6F1E9" stroke="#BDB09B" stroke-width="1.6"/>
         <rect x="348" y="525" width="104" height="14" rx="7" fill="#B58B62"/>
         <rect x="404" y="521" width="18" height="22" rx="3" fill="#D5AE7E" stroke="#7A5635" stroke-width="1.2"/>`
  }`;
  return productFrame({ id, body });
}

function beltSvg({ id }) {
  const body = `
  <ellipse cx="400" cy="500" rx="236" ry="152" stroke="#7A5433" stroke-width="58" fill="none"/>
  <ellipse cx="400" cy="500" rx="236" ry="152" stroke="#9C6F47" stroke-width="46" fill="none"/>
  <ellipse cx="400" cy="500" rx="236" ry="152" stroke="#DFC09C" stroke-width="1.4" stroke-dasharray="7 5" fill="none"/>
  <rect x="132" y="458" width="96" height="84" rx="12" fill="none" stroke="#C59D65" stroke-width="16"/>
  <line x1="176" y1="500" x2="226" y2="500" stroke="#C59D65" stroke-width="10" stroke-linecap="round"/>`;
  return productFrame({ id, body });
}

function walletSvg({ id, back = false }) {
  const body = `
  <rect x="172" y="346" width="456" height="308" rx="24" fill="#3B332C" stroke="#221D19" stroke-width="2.5"/>
  <rect x="196" y="370" width="408" height="260" rx="14" stroke="#B58B62" stroke-width="1.6" stroke-dasharray="6 5" fill="none"/>
  ${
    back
      ? `<path d="M196 488 H604 V596 C604 614 590 626 572 626 H228 C210 626 196 614 196 596 Z" fill="#4B4138" stroke="#221D19" stroke-width="1.5"/>`
      : `<rect x="400" y="346" width="4" height="308" fill="#221D19" fill-opacity="0.45"/>
         <circle cx="562" cy="500" r="10" fill="#B58B62"/>`
  }`;
  return productFrame({ id, body });
}

function sunglassesSvg({ id }) {
  const body = `
  <path d="M132 456 Q400 416 668 456 L652 486 Q576 476 544 504 Q514 598 446 594 Q404 592 400 520 Q396 592 354 594 Q286 598 256 504 Q224 476 148 486 Z" fill="#3A2D22" stroke="#221A14" stroke-width="2.5"/>
  <path d="M180 478 Q272 466 364 490 Q356 574 282 578 Q206 576 180 478 Z" fill="#6F5943" fill-opacity="0.72"/>
  <path d="M620 478 Q528 466 436 490 Q444 574 518 578 Q594 576 620 478 Z" fill="#6F5943" fill-opacity="0.72"/>
  <path d="M210 492 L248 560" stroke="#FFFFFF" stroke-width="10" stroke-opacity="0.2" stroke-linecap="round"/>
  <path d="M466 492 L504 560" stroke="#FFFFFF" stroke-width="10" stroke-opacity="0.2" stroke-linecap="round"/>
  <circle cx="152" cy="466" r="4" fill="#C9A26B"/><circle cx="648" cy="466" r="4" fill="#C9A26B"/>`;
  return productFrame({ id, body });
}

function watchSvg({ id }) {
  const body = `
  <rect x="336" y="140" width="128" height="236" rx="16" fill="#8C623C" stroke="#5E4025" stroke-width="2"/>
  <rect x="336" y="624" width="128" height="236" rx="16" fill="#8C623C" stroke="#5E4025" stroke-width="2"/>
  <rect x="352" y="158" width="96" height="202" rx="8" stroke="#DFC09C" stroke-width="1.4" stroke-dasharray="5 4" fill="none"/>
  <rect x="352" y="640" width="96" height="202" rx="8" stroke="#DFC09C" stroke-width="1.4" stroke-dasharray="5 4" fill="none"/>
  <circle cx="400" cy="500" r="154" fill="#C7A26A" stroke="#8C6D3F" stroke-width="4"/>
  <circle cx="400" cy="500" r="134" fill="#F6F1E9" stroke="#D8CCB8" stroke-width="2"/>
  <rect x="550" y="484" width="22" height="32" rx="6" fill="#B58B62"/>
  ${Array.from({ length: 12 })
    .map((_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      const x1 = 400 + Math.sin(a) * 108;
      const y1 = 500 - Math.cos(a) * 108;
      const x2 = 400 + Math.sin(a) * 122;
      const y2 = 500 - Math.cos(a) * 122;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#22201E" stroke-width="${i % 3 === 0 ? 3 : 1.5}"/>`;
    })
    .join("")}
  <line x1="400" y1="500" x2="400" y2="412" stroke="#22201E" stroke-width="5" stroke-linecap="round"/>
  <line x1="400" y1="500" x2="468" y2="466" stroke="#22201E" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="400" cy="500" r="7" fill="#B58B62"/>`;
  return productFrame({ id, body });
}

function scarfSvg({ id }) {
  const body = `
  <path d="M180 230 C300 200 500 260 620 230 L640 720 C510 770 290 690 160 750 Z" fill="#E9DFD0" stroke="#CBBCA4" stroke-width="2"/>
  <path d="M210 262 C310 236 490 292 590 262 L606 692 C498 738 302 664 194 716 Z" stroke="#B58B62" stroke-width="6" fill="none" stroke-opacity="0.7"/>
  <path d="M242 292 C332 270 468 320 558 292 L572 662 C476 704 324 636 228 684 Z" stroke="#22201E" stroke-width="1.5" fill="none" stroke-opacity="0.35"/>
  <circle cx="400" cy="492" r="96" stroke="#B58B62" stroke-width="2" fill="#DFCEB4" fill-opacity="0.5"/>
  <circle cx="400" cy="492" r="56" stroke="#22201E" stroke-width="1.2" fill="none" stroke-opacity="0.35"/>`;
  return productFrame({ id, body });
}

/* --------------------- JEWELLERY --------------------- */
function ringSvg({ id }) {
  const body = `
  <ellipse cx="400" cy="548" rx="164" ry="188" stroke="#A67E44" stroke-width="46" fill="none"/>
  <ellipse cx="400" cy="548" rx="164" ry="188" stroke="#DFC086" stroke-width="24" fill="none"/>
  <ellipse cx="400" cy="364" rx="108" ry="68" fill="#C9A25E" stroke="#8C6A32" stroke-width="3"/>
  <ellipse cx="400" cy="358" rx="92" ry="54" fill="#E3C78F" stroke="#B48C4B" stroke-width="1.5"/>
  <ellipse cx="372" cy="340" rx="28" ry="10" fill="#FFFFFF" fill-opacity="0.35" transform="rotate(-14 372 340)"/>`;
  return productFrame({ id, body });
}

function necklaceSvg({ id }) {
  const body = `
  <path d="M220 120 C248 398 318 548 400 548 C482 548 552 398 580 120" stroke="#B89050" stroke-width="9" fill="none" stroke-dasharray="10 5"/>
  <path d="M250 120 C276 350 330 486 400 486 C470 486 524 350 550 120" stroke="#D7B578" stroke-width="6" fill="none" stroke-dasharray="8 4"/>
  <circle cx="400" cy="634" r="78" fill="#C9A25E" stroke="#8D6933" stroke-width="3"/>
  <circle cx="400" cy="634" r="60" fill="#E2C488" stroke="#A88242" stroke-width="1.5"/>
  <circle cx="378" cy="608" r="18" fill="#FFFFFF" fill-opacity="0.32"/>
  <rect x="390" y="540" width="20" height="28" rx="8" fill="#D5AE7E" stroke="#8D6933" stroke-width="2"/>`;
  return productFrame({ id, body });
}

function pendantSvg({ id }) {
  const body = `
  <path d="M294 120 L400 518 L506 120" stroke="#C59D5D" stroke-width="7" fill="none" stroke-dasharray="9 4"/>
  <rect x="386" y="494" width="28" height="44" rx="10" fill="#C9A25E" stroke="#8D6933" stroke-width="2.5"/>
  <path d="M400 528 C462 536 498 594 486 664 C472 732 422 764 388 748 C326 732 304 654 326 592 C340 552 366 530 400 528 Z" fill="#C9A25E" stroke="#8C6830" stroke-width="3"/>
  <path d="M388 564 C432 572 456 618 446 668 C436 708 398 724 374 714 C338 698 334 640 352 598 C362 574 372 564 388 564 Z" fill="#E5CA94" fill-opacity="0.65"/>`;
  return productFrame({ id, body });
}

function earringsSvg({ id }) {
  const body = `
  <ellipse cx="298" cy="500" rx="104" ry="132" stroke="#9B773E" stroke-width="38" fill="none"/>
  <ellipse cx="298" cy="500" rx="104" ry="132" stroke="#DFC086" stroke-width="18" fill="none"/>
  <ellipse cx="502" cy="500" rx="104" ry="132" stroke="#9B773E" stroke-width="38" fill="none"/>
  <ellipse cx="502" cy="500" rx="104" ry="132" stroke="#DFC086" stroke-width="18" fill="none"/>
  <rect x="284" y="362" width="28" height="16" rx="4" fill="#F6F1E9"/>
  <rect x="488" y="362" width="28" height="16" rx="4" fill="#F6F1E9"/>`;
  return productFrame({ id, body });
}

function braceletSvg({ id }) {
  const body = `
  <ellipse cx="400" cy="500" rx="224" ry="136" stroke="#9B773E" stroke-width="40" fill="none"/>
  <ellipse cx="400" cy="500" rx="224" ry="136" stroke="#E0C38A" stroke-width="22" fill="none"/>
  <ellipse cx="400" cy="500" rx="224" ry="136" stroke="#FFFFFF" stroke-width="4" stroke-opacity="0.3" stroke-dasharray="60 320" fill="none"/>
  <circle cx="400" cy="636" r="24" fill="#C9A25E" stroke="#8C6830" stroke-width="2.5"/>`;
  return productFrame({ id, body });
}

/* --------------------- EDITORIAL ILLUSTRATIONS --------------------- */
function editorialIllustration(title, pathContent) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 320" fill="none" role="img" aria-label="${title}">
  <rect width="420" height="320" rx="16" fill="#F6F1E9"/>
  <circle cx="210" cy="160" r="108" fill="#E9DFD0" fill-opacity="0.72"/>
  <circle cx="210" cy="160" r="108" stroke="#D7C9B4" stroke-width="1.2" stroke-dasharray="5 5"/>
  ${pathContent}
</svg>`;
}

/* --------------------- STUDIO TEXTURES & PATTERNS --------------------- */
save(
  "studio/textures/cotton-linen.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#F3ECE1"/>
  <g stroke="#22201E" stroke-opacity="0.06" stroke-width="1">
    ${Array.from({ length: 20 }, (_, i) => `<line x1="0" y1="${i * 6}" x2="120" y2="${i * 6}"/><line x1="${i * 6}" y1="0" x2="${i * 6}" y2="120"/>`).join("")}
  </g>
</svg>`,
);

save(
  "studio/patterns/botanical-pattern.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" fill="#F4EEE3"/>
  <g stroke="#5F6D59" stroke-width="2" fill="#8C9984" fill-opacity="0.4">
    <path d="M60 110 C40 70 40 30 60 14 C80 30 80 70 60 110 Z"/>
    <path d="M60 90 C32 82 14 64 12 44 C34 44 50 62 60 90 Z"/>
    <path d="M60 90 C88 82 106 64 108 44 C86 44 70 62 60 90 Z"/>
    <path d="M180 226 C160 186 160 146 180 130 C200 146 200 186 180 226 Z"/>
    <path d="M180 206 C152 198 134 180 132 160 C154 160 170 178 180 206 Z"/>
    <path d="M180 206 C208 198 226 180 228 160 C206 160 190 178 180 206 Z"/>
    <circle cx="180" cy="60" r="10" fill="#B58B62" stroke="#B58B62"/>
    <circle cx="60" cy="180" r="8" fill="#B58B62" stroke="#B58B62"/>
  </g>
</svg>`,
);

save(
  "studio/patterns/geometric-pattern.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="#F6F1E9"/>
  <g stroke="#B58B62" stroke-width="1.6" fill="none">
    <path d="M0 100 L100 0 L200 100 L100 200 Z"/>
    <path d="M24 100 L100 24 L176 100 L100 176 Z" stroke="#22201E" stroke-opacity="0.3"/>
    <circle cx="100" cy="100" r="24" fill="#E9DFD0"/>
    <circle cx="100" cy="100" r="6" fill="#B58B62"/>
  </g>
</svg>`,
);

save(
  "studio/backgrounds/editorial-studio-bg.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7F3EC"/>
      <stop offset="100%" stop-color="#E6DCCB"/>
    </linearGradient>
    <radialGradient id="sun" cx="25%" cy="15%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#wall)"/>
  <rect width="1200" height="900" fill="url(#sun)"/>
  <path d="M180 900 V280 C180 140 300 40 440 40 C580 40 700 140 700 280 V900" stroke="#D7CABA" stroke-width="2" fill="none"/>
</svg>`,
);

/* --------------------- PRODUCT & MOCKUP ASSETS --------------------- */
save("products/clothing/tshirt-front.svg", teeSvg({ id: "tf", back: false }));
save("products/clothing/tshirt-back.svg", teeSvg({ id: "tb", back: true }));
save("products/clothing/tshirt-detail.svg", teeSvg({ id: "td", base: "#F1ECE3", back: false }));
save("products/clothing/oversized-tshirt-front.svg", teeSvg({ id: "otf", base: "#E9DFD0", oversized: true }));
save("products/clothing/oversized-tshirt-back.svg", teeSvg({ id: "otb", base: "#E9DFD0", oversized: true, back: true }));
save("products/clothing/hoodie-front.svg", hoodieSvg({ id: "hf", back: false }));
save("products/clothing/hoodie-back.svg", hoodieSvg({ id: "hb", back: true }));
save("products/clothing/sweatshirt-front.svg", sweatshirtSvg({ id: "sf", back: false }));
save("products/clothing/sweatshirt-back.svg", sweatshirtSvg({ id: "sb", back: true }));
save("products/clothing/jacket-front.svg", jacketSvg({ id: "jf", back: false, denim: true }));
save("products/clothing/jacket-back.svg", jacketSvg({ id: "jb", back: true, denim: true }));
save("products/clothing/overshirt.svg", jacketSvg({ id: "os", base: "#C9B396", shadow: "#AE977A", stroke: "#8F785D" }));
save("products/clothing/shirt.svg", shirtSvg({ id: "sh" }));
save("products/clothing/wrap-dress.svg", wrapDressSvg({ id: "wd" }));
save("products/clothing/cardigan.svg", cardiganSvg({ id: "cd" }));
save("products/clothing/jeans.svg", trousersSvg({ id: "jn", jeans: true }));
save("products/clothing/trousers.svg", trousersSvg({ id: "tr", jeans: false }));

save("products/accessories/handbag.svg", handbagSvg({ id: "hb1", back: false }));
save("products/accessories/handbag-back.svg", handbagSvg({ id: "hb2", back: true }));
save("products/accessories/belt.svg", beltSvg({ id: "blt" }));
save("products/accessories/scarf.svg", scarfSvg({ id: "scf" }));
save("products/accessories/sunglasses.svg", sunglassesSvg({ id: "sg" }));
save("products/accessories/bracelet.svg", braceletSvg({ id: "abrc" }));
save("products/accessories/watch.svg", watchSvg({ id: "wtch" }));
save("products/accessories/cap.svg", capSvg({ id: "cp1", back: false }));
save("products/accessories/cap-back.svg", capSvg({ id: "cp2", back: true }));
save("products/accessories/wallet.svg", walletSvg({ id: "wl1", back: false }));
save("products/accessories/wallet-back.svg", walletSvg({ id: "wl2", back: true }));

save("products/jewellery/ring.svg", ringSvg({ id: "rng" }));
save("products/jewellery/necklace.svg", necklaceSvg({ id: "nck" }));
save("products/jewellery/earrings.svg", earringsSvg({ id: "err" }));
save("products/jewellery/pendant.svg", pendantSvg({ id: "pnd" }));
save("products/jewellery/bracelet.svg", braceletSvg({ id: "jbrc" }));

/* Category & Brand Story polished vector artwork (while preserving all 6 photorealistic JPGs!) */
save("categories/clothing.svg", jacketSvg({ id: "catc", base: "#DACAB3", shadow: "#BFA98B", stroke: "#998267" }));
save(
  "branding/atelier-story.svg",
  productFrame({
    id: "ast",
    bgStart: "#F1E8DB",
    bgEnd: "#DFD1BC",
    body: `
    <path d="M240 860 C240 540 280 420 340 310 L460 310 C520 420 560 540 560 860 Z" fill="#EFE8DC" stroke="#BFB09B" stroke-width="2"/>
    <path d="M292 260 C340 220 460 220 508 260 L480 490 Q400 540 320 490 Z" fill="#B58B62" fill-opacity="0.28" stroke="#9B774E" stroke-width="2"/>
    <line x1="400" y1="160" x2="400" y2="860" stroke="#756F68" stroke-width="1.5" stroke-dasharray="6 5"/>
    <rect x="372" y="138" width="56" height="24" rx="12" fill="#8C623C"/>
    <path d="M262 560 Q400 620 548 540" stroke="#B58B62" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  }),
);

/* --------------------- ILLUSTRATIONS --------------------- */
save(
  "illustrations/empty-cart.svg",
  editorialIllustration(
    "Empty shopping bag",
    `<path d="M154 126 H266 L282 240 C282 248 275 254 266 254 H154 C145 254 138 248 138 240 Z" fill="#FFFFFF" stroke="#22201E" stroke-width="2.2"/>
     <path d="M178 126 C178 90 242 90 242 126" stroke="#22201E" stroke-width="2.2" stroke-linecap="round"/>
     <circle cx="210" cy="186" r="14" stroke="#B58B62" stroke-width="2" stroke-dasharray="3 3"/>`,
  ),
);
save(
  "illustrations/empty-wishlist.svg",
  editorialIllustration(
    "Empty wishlist",
    `<path d="M210 232 C210 232 142 192 142 142 C142 118 160 100 182 100 C196 100 205 108 210 118 C215 108 224 100 238 100 C260 100 278 118 278 142 C278 192 210 232 210 232 Z" fill="#FFFFFF" stroke="#22201E" stroke-width="2.2"/>
     <path d="M210 128 L210 128" stroke="#B58B62" stroke-width="4" stroke-linecap="round"/>
     <circle cx="268" cy="108" r="7" fill="#B58B62"/>`,
  ),
);
save(
  "illustrations/empty-orders.svg",
  editorialIllustration(
    "No orders yet",
    `<rect x="148" y="102" width="124" height="128" rx="8" fill="#FFFFFF" stroke="#22201E" stroke-width="2.2"/>
     <line x1="170" y1="138" x2="250" y2="138" stroke="#B58B62" stroke-width="3" stroke-linecap="round"/>
     <line x1="170" y1="166" x2="236" y2="166" stroke="#D7C9B4" stroke-width="2.5" stroke-linecap="round"/>
     <line x1="170" y1="190" x2="220" y2="190" stroke="#D7C9B4" stroke-width="2.5" stroke-linecap="round"/>`,
  ),
);
save(
  "illustrations/studio-onboarding.svg",
  editorialIllustration(
    "Design Studio onboarding",
    `<rect x="128" y="96" width="164" height="128" rx="10" fill="#FFFFFF" stroke="#22201E" stroke-width="2.2"/>
     <rect x="150" y="120" width="58" height="72" rx="4" fill="#E9DFD0" stroke="#B58B62" stroke-width="1.6"/>
     <line x1="224" y1="134" x2="270" y2="134" stroke="#22201E" stroke-width="2.5" stroke-linecap="round"/>
     <line x1="224" y1="156" x2="262" y2="156" stroke="#B58B62" stroke-width="2.5" stroke-linecap="round"/>
     <circle cx="242" cy="182" r="10" fill="#282725"/>`,
  ),
);
save(
  "illustrations/customization-feature.svg",
  editorialIllustration(
    "Garment customization",
    `<path d="M168 106 L252 106 L278 142 L252 158 L236 142 V226 H184 V142 L168 158 L142 142 Z" fill="#FFFFFF" stroke="#22201E" stroke-width="2.2"/>
     <rect x="192" y="150" width="36" height="44" rx="2" stroke="#B58B62" stroke-width="1.8" stroke-dasharray="3 3"/>
     <circle cx="210" cy="172" r="8" fill="#B58B62"/>`,
  ),
);

/* --------------------- UPGRADED COMMUNITY DESIGNS --------------------- */
const communityArt = [
  {
    id: "d-001",
    bg: "#EDE5D6",
    art: `<path d="M260 220 C210 232 162 272 132 346 L204 388 L234 342 V738 H566 V342 L596 388 L668 346 C638 272 590 232 540 220 C512 248 456 260 400 260 C344 260 288 248 260 220 Z" fill="#F8F5EF" stroke="#C8B9A3" stroke-width="2"/>
      <g transform="translate(320,380) scale(1.3)" stroke="#4E5D47" stroke-width="3" fill="#7D8C72" fill-opacity="0.65">
        <path d="M60 150C58 112 62 72 60 18" fill="none"/><path d="M60 118C38 112 24 98 20 82C40 82 54 94 60 118Z"/><path d="M60 98C82 92 96 78 100 62C80 62 66 74 60 98Z"/><path d="M60 72C40 66 28 52 24 38C42 38 55 50 60 72Z"/>
      </g>`,
  },
  {
    id: "d-002",
    bg: "#EFE7D9",
    art: `<path d="M220 120 C250 420 320 560 400 560 C480 560 550 420 580 120" stroke="#B58B62" stroke-width="10" fill="none" stroke-dasharray="14 6"/>
      <rect x="330" y="546" width="140" height="140" rx="18" transform="rotate(45 400 616)" fill="#C9A25E" stroke="#8C6830" stroke-width="3"/>
      <rect x="358" y="574" width="84" height="84" rx="10" transform="rotate(45 400 616)" fill="#EFE7D9"/>`,
  },
  {
    id: "d-003",
    bg: "#ECE2D0",
    art: `<rect x="160" y="190" width="480" height="620" rx="8" fill="#E3D2B6" stroke="#B58B62" stroke-width="3"/>
      <rect x="160" y="300" width="480" height="58" fill="#B58B62" fill-opacity="0.72"/>
      <rect x="160" y="420" width="480" height="28" fill="#22201E" fill-opacity="0.78"/>
      <rect x="160" y="540" width="480" height="84" fill="#9A7149" fill-opacity="0.58"/>
      <rect x="160" y="680" width="480" height="22" fill="#22201E" fill-opacity="0.5"/>`,
  },
  {
    id: "d-004",
    bg: "#282725",
    art: `<path d="M260 220 C210 232 162 272 132 346 L204 388 L234 342 V738 H566 V342 L596 388 L668 346 C638 272 590 232 540 220 C512 248 456 260 400 260 C344 260 288 248 260 220 Z" fill="#35322F" stroke="#534E48" stroke-width="2"/>
      <circle cx="400" cy="460" r="96" stroke="#B58B62" stroke-width="3" fill="none"/>
      <path d="M332 460 H468" stroke="#F6F1E9" stroke-width="3"/>
      <circle cx="400" cy="460" r="22" fill="#B58B62"/>`,
  },
  {
    id: "d-005",
    bg: "#E9DFD0",
    art: `<ellipse cx="400" cy="548" rx="164" ry="188" stroke="#8F5C3B" stroke-width="46" fill="none"/>
      <ellipse cx="400" cy="548" rx="164" ry="188" stroke="#C6875D" stroke-width="22" fill="none"/>
      <ellipse cx="400" cy="364" rx="108" ry="68" fill="#A96C45" stroke="#6E442A" stroke-width="3"/>
      <path d="M358 358 L400 326 L442 358 L400 390 Z" fill="#E9DFD0" fill-opacity="0.7"/>`,
  },
  {
    id: "d-006",
    bg: "#E6DDCE",
    art: `<path d="M300 416 C300 228 500 228 500 416" stroke="#8C6440" stroke-width="24" fill="none"/>
      <path d="M214 402 H586 L618 764 C620 792 600 812 572 812 H228 C200 812 180 792 182 764 Z" fill="#A97B50" stroke="#7A5635" stroke-width="2.5"/>
      <rect x="292" y="492" width="110" height="140" fill="#F6F1E9" fill-opacity="0.88"/>
      <rect x="380" y="546" width="128" height="148" fill="#282725" fill-opacity="0.86"/>
      <circle cx="444" cy="620" r="34" fill="#B58B62"/>`,
  },
];

for (const c of communityArt) {
  save(
    `community/${c.id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" fill="none">
  <rect width="800" height="1000" fill="${c.bg}"/>
  ${c.art}
</svg>`,
  );
}

console.log("Generated all WYD visual studio mockups, patterns, textures, illustrations, and community graphics.");
