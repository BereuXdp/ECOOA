// Passarinhos do ECOOA em vetor, com formatos de corpo diferentes (bola, ovo, pera, feijão, gota).
// Mesmo traço do desenho original: azul chapado com borda de carimbo, topete de folhas vazadas,
// pés com dedinhos, asa em "ω" e rosto branco. Os objetos e expressões vêm da versão anterior.
const [, , raiz, saidaDir] = process.argv;
const sharp = require(raiz + "/node_modules/sharp");
const fs = require("fs");

const AZ = "rgb(1,114,253)";
const BR = "#ffffff";
const T = 26;
const L = (d, cor = BR, w = T) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const coracao = (x, y, s, cor) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30 C-40 0 -40 -40 -12 -40 C0 -40 0 -30 0 -24 C0 -30 0 -40 12 -40 C40 -40 40 0 0 30Z" fill="${cor}"/>`;

// ---------- corpos (chão em y≈960; rosto sempre na região x 540–980, y 400–680) ----------
const CORPO = {
  bola: { d: "M655 235 A365 365 0 1 1 654.9 235Z", topo: [560, 262], esq: 290 },
  ovo: { d: "M670 150 C900 150 1000 360 1000 600 C1000 820 860 970 670 970 C480 970 340 820 340 600 C340 360 440 150 670 150Z", topo: [590, 168], esq: 340 },
  pera: { d: "M670 200 C840 200 930 340 960 520 C1000 760 900 970 660 970 C420 970 300 800 330 580 C355 380 480 200 670 200Z", topo: [585, 220], esq: 320 },
  feijao: { d: "M640 330 C900 320 1080 430 1080 640 C1080 850 900 965 650 965 C400 965 220 860 220 650 C220 450 400 340 640 330Z", topo: [520, 352], esq: 222 },
  gota: { d: "M640 170 C740 250 1010 400 1010 650 C1010 850 860 970 660 970 C460 970 300 850 300 650 C300 430 520 280 640 170Z", topo: [610, 190], esq: 300 },
  triangulo: { d: "M660 120 C700 120 730 150 760 200 L1040 820 C1090 920 1040 965 950 965 L370 965 C280 965 230 920 280 820 L560 200 C590 150 620 120 660 120Z", topo: [660, 150], esq: 330, rostoDy: 130 },
  bolao: { d: "M655 150 C900 150 1085 330 1085 560 C1085 800 900 970 655 970 C410 970 225 800 225 560 C225 330 410 150 655 150Z", topo: [540, 175], esq: 235 },
  mini: { d: "M655 440 A260 260 0 1 1 654.9 440Z", topo: [600, 462], esq: 400, rostoDy: 150, rostoEscala: 0.72 },
};

// folhas vazadas (contorno azul, miolo branco) saindo de um ponto, em vários ângulos
function folhas([x, y], angulos, dist = 105) {
  return angulos
    .map((a, i) => {
      const r = (a * Math.PI) / 180;
      const cx = x + Math.sin(r) * dist, cy = y - Math.cos(r) * dist;
      const meio = i === Math.floor(angulos.length / 2);
      return `<ellipse cx="${cx}" cy="${cy}" rx="${meio ? 46 : 42}" ry="${meio ? 112 : 96}" transform="rotate(${a} ${cx} ${cy})" fill="${BR}" stroke="${AZ}" stroke-width="34"/>`;
    })
    .join("");
}
// rabinho: penas saindo do lado esquerdo do corpo
const rabo = (esq) => folhas([esq + 40, 760], [-118, -92, -66], 100);

// topete: três folhas vazadas (contorno azul, miolo branco), saindo do alto do corpo
function topete([x, y]) {
  return [-58, -22, 14]
    .map((a, i) => {
      const r = (a * Math.PI) / 180;
      const cx = x + Math.sin(r) * 105, cy = y - Math.cos(r) * 105;
      return `<ellipse cx="${cx}" cy="${cy}" rx="${i === 1 ? 46 : 42}" ry="${i === 1 ? 112 : 96}" transform="rotate(${a} ${cx} ${cy})" fill="${BR}" stroke="${AZ}" stroke-width="34"/>`;
    })
    .join("");
}
// pés: dois blocos arredondados com dedinhos brancos
const pe = (x) => `<rect x="${x - 80}" y="930" width="160" height="114" rx="54" fill="${AZ}"/>` + L(`M${x - 24} 1000 L${x - 24} 1044 M${x + 24} 1000 L${x + 24} 1044`, BR, 14);
// asa em "ω" do lado esquerdo do corpo
const asa = (esq) => {
  const x = esq + 60;
  return L(`M${x} 660 C${x - 22} 770 ${x + 28} 810 ${x + 70} 800 C${x + 100} 790 ${x + 104} 750 ${x + 102} 708 C${x + 104} 770 ${x + 130} 810 ${x + 170} 800 C${x + 210} 790 ${x + 215} 710 ${x + 195} 660`);
};

// ---------- rostos (desenhados direto no azul) ----------
const bico = `<path d="M752 548 Q760 528 792 537 L955 580 Q978 592 955 603 L792 662 Q764 671 754 644 Z" fill="${BR}"/><circle cx="786" cy="570" r="14" fill="${AZ}"/>`;
const ROSTO = {
  // bravo: sobrancelha reta cortando o olho por cima
  bravo:
    `<ellipse cx="625" cy="505" rx="66" ry="50" fill="${BR}"/><ellipse cx="840" cy="482" rx="62" ry="48" fill="${BR}"/>` +
    `<path d="M520 300 L990 300 L990 418 L520 488 Z" fill="${AZ}"/>` +
    L("M548 478 L908 418", BR, 30) +
    `<circle cx="645" cy="515" r="22" fill="${AZ}"/><circle cx="858" cy="492" r="21" fill="${AZ}"/>` + bico,
  feliz: L("M572 500 Q616 444 660 500") + L("M782 488 Q826 432 870 488") + bico,
  surpreso: `<circle cx="620" cy="478" r="58" fill="${BR}"/><circle cx="836" cy="466" r="58" fill="${BR}"/><circle cx="634" cy="486" r="23" fill="${AZ}"/><circle cx="850" cy="474" r="23" fill="${AZ}"/>` + bico,
  dormindo: L("M574 486 Q616 516 658 486") + L("M784 474 Q826 504 868 474") + bico,
  piscando: L("M572 500 Q616 444 660 500") + `<circle cx="836" cy="466" r="56" fill="${BR}"/><circle cx="852" cy="472" r="22" fill="${AZ}"/>` + bico,
  apaixonado: coracao(616, 486, 1.45, BR) + coracao(830, 474, 1.45, BR) + bico,
};

// ---------- objetos (iguais aos da versão anterior; dx empurra para a direita nos corpos largos) ----------
const O = {
  carta: `<g transform="rotate(10 1090 640)"><rect x="958" y="560" width="270" height="180" rx="26" fill="${AZ}" stroke="${BR}" stroke-width="16"/>${L("M992 594 L1093 664 L1194 594")}</g>`,
  celular: `<g transform="rotate(8 1240 600)"><rect x="1110" y="380" width="250" height="440" rx="46" fill="${AZ}"/><rect x="1138" y="430" width="194" height="320" rx="16" fill="${BR}"/><rect x="1160" y="458" width="120" height="44" rx="22" fill="${AZ}"/><rect x="1190" y="522" width="122" height="44" rx="22" fill="${AZ}"/><rect x="1160" y="586" width="96" height="44" rx="22" fill="${AZ}"/>${L("M1212 784 L1258 784", BR, 14)}</g>${L("M1370 330 L1400 290", AZ)}${L("M1404 400 L1452 384", AZ)}${L("M1310 300 L1316 252", AZ)}`,
  planilha: `<g transform="rotate(6 1260 620)"><rect x="1090" y="400" width="340" height="430" rx="24" fill="${BR}" stroke="${AZ}" stroke-width="${T}"/><rect x="1090" y="400" width="340" height="92" rx="24" fill="${AZ}"/>${L("M1090 600 L1430 600 M1090 708 L1430 708 M1206 492 L1206 830 M1320 492 L1320 830", AZ, 18)}${L("M1236 548 L1288 548 M1132 656 L1170 656 M1350 762 L1396 762", AZ, 16)}</g>`,
  calendario: `<g transform="rotate(-6 1270 620)"><rect x="1090" y="430" width="370" height="380" rx="30" fill="${BR}" stroke="${AZ}" stroke-width="${T}"/><rect x="1090" y="430" width="370" height="110" rx="30" fill="${AZ}"/>${L("M1180 400 L1180 470 M1370 400 L1370 470", AZ, 30)}${[0, 1, 2, 3].map((c) => [0, 1, 2].map((r) => `<circle cx="${1150 + c * 84}" cy="${600 + r * 74}" r="14" fill="${AZ}"/>`).join("")).join("")}<circle cx="1318" cy="674" r="40" fill="none" stroke="${AZ}" stroke-width="16"/></g>`,
  escudo: `<g transform="rotate(8 1260 600)"><path d="M1260 380 L1440 450 Q1440 700 1260 830 Q1080 700 1080 450 Z" fill="${AZ}" stroke="${BR}" stroke-width="16" stroke-linejoin="round"/>${L("M1176 600 L1240 664 L1352 534", BR, 34)}</g>${L("M1470 420 L1510 392", AZ)}${L("M1486 520 L1536 520", AZ)}`,
  coracoes: coracao(1150, 330, 2.2, AZ) + coracao(1330, 450, 1.6, AZ) + coracao(1250, 220, 1.2, AZ) + L("M1420 330 L1450 300", AZ) + L("M1440 400 L1488 392", AZ),
  grafico: `<rect x="1090" y="640" width="90" height="190" rx="18" fill="${AZ}"/><rect x="1210" y="520" width="90" height="310" rx="18" fill="${AZ}"/><rect x="1330" y="390" width="90" height="440" rx="18" fill="${AZ}"/>${L("M1070 520 L1180 430 L1260 470 L1400 300", AZ, 24)}${L("M1340 296 L1404 296 L1404 360", AZ, 24)}${L("M1060 860 L1450 860", AZ, 22)}`,
  caixa: `<path d="M1080 560 L1420 560 L1400 860 L1100 860 Z" fill="${AZ}" stroke="${BR}" stroke-width="16" stroke-linejoin="round"/><path d="M1080 560 L1010 470 L1210 440 L1250 560 Z" fill="${BR}" stroke="${AZ}" stroke-width="${T}" stroke-linejoin="round"/><path d="M1420 560 L1490 470 L1300 440 L1250 560 Z" fill="${BR}" stroke="${AZ}" stroke-width="${T}" stroke-linejoin="round"/>${L("M1170 660 L1330 660", BR, 22)}${L("M1250 400 L1250 330", AZ)}${L("M1150 420 L1110 370", AZ)}${L("M1350 420 L1390 370", AZ)}`,
  zzz: L("M1080 300 L1150 300 L1080 370 L1150 370", AZ, 24) + L("M1190 200 L1240 200 L1190 250 L1240 250", AZ, 20) + L("M1270 120 L1306 120 L1270 156 L1306 156", AZ, 16),
  festa:
    L("M1100 300 L1140 250", AZ) + L("M1180 380 L1250 370", AZ) + L("M1120 200 L1110 140", AZ) +
    `<circle cx="1260" cy="250" r="20" fill="${AZ}"/><circle cx="1330" cy="420" r="14" fill="${AZ}"/><circle cx="1200" cy="120" r="14" fill="${AZ}"/><rect x="1300" y="160" width="40" height="40" rx="8" transform="rotate(25 1320 180)" fill="${AZ}"/><rect x="1380" y="300" width="34" height="34" rx="8" transform="rotate(-20 1397 317)" fill="${AZ}"/>` +
    L("M60 300 L20 250", AZ) + L("M40 420 L-30 410", AZ) + `<circle cx="80" cy="160" r="16" fill="${AZ}"/>`,
};

// ---------- variações ----------
const VAR = {
  "passaro": { corpo: "bola", rosto: "bravo" },
  "passaro-feliz": { corpo: "triangulo", rosto: "feliz", pulo: true },
  "passaro-carta": { corpo: "bola", rosto: "piscando", obj: "carta", espelho: true, rabo: true },
  "passaro-celular": { corpo: "triangulo", rosto: "surpreso", obj: "celular" },
  "passaro-planilha": { corpo: "bolao", rosto: "feliz", obj: "planilha", dx: 70 },
  "passaro-calendario": { corpo: "ovo", rosto: "piscando", obj: "calendario", gira: 5, rabo: true },
  "passaro-escudo": { corpo: "bolao", rosto: "feliz", obj: "escudo", espelho: true, dx: 70 },
  "passaro-coracao": { corpo: "mini", rosto: "apaixonado", obj: "coracoes", pulo: true },
  "passaro-grafico": { corpo: "triangulo", rosto: "surpreso", obj: "grafico", gira: -4 },
  "passaro-caixa": { corpo: "bola", rosto: "surpreso", obj: "caixa", rabo: true },
  "passaro-dormindo": { corpo: "bolao", rosto: "dormindo", obj: "zzz", gira: 5, dx: 70 },
  "passaro-festa": { corpo: "mini", rosto: "feliz", obj: "festa", pulo: true, espelho: true },
};

const filtro = `<filter id="carimbo" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>`;
const sombra = `<ellipse cx="655" cy="1120" rx="200" ry="26" fill="${AZ}" opacity=".16"/>`;

(async () => {
  fs.mkdirSync(saidaDir, { recursive: true });
  for (const [nome, v] of Object.entries(VAR)) {
    const c = CORPO[v.corpo];
    const sobe = v.pulo ? -80 : 0;
    const passaro = `<g transform="translate(0 ${sobe}) rotate(${v.gira ?? 0} 655 1040)">
        <g filter="url(#carimbo)">${v.rabo ? rabo(c.esq) : ""}${topete(c.topo)}${pe(560)}${pe(760)}<path d="${c.d}" fill="${AZ}"/></g>
        <g clip-path="url(#dentro)"><g transform="translate(0 ${c.rostoDy ?? 0}) translate(740 560) scale(${c.rostoEscala ?? 1}) translate(-740 -560)">${asa(c.esq)}${ROSTO[v.rosto]}</g></g>
      </g>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1500" viewBox="-200 -200 2000 1500"><defs>${filtro}<clipPath id="dentro"><path d="${c.d}"/><rect x="740" y="${520 + (c.rostoDy ?? 0)}" width="300" height="170"/></clipPath></defs>
      ${v.pulo ? sombra : ""}${passaro}
      ${v.obj ? `<g transform="translate(${v.dx ?? 0} 0)">${O[v.obj]}</g>` : ""}
    </svg>`;
    let buf = await sharp(Buffer.from(svg)).png().toBuffer();
    if (v.espelho) buf = await sharp(buf).flop().png().toBuffer();
    const cortado = await sharp(buf).trim({ threshold: 1 }).png().toBuffer();
    await sharp(cortado).resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true }).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(`${saidaDir}/${nome}.png`);
  }
  console.log("ok");
})();
