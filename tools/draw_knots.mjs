/*
 * ノットとロープワークの手順の図を描き、image_inbox/<カテゴリ>/<記事のファイル名>/ へPNGで書き出す。
 * 使い方: node tools/draw_knots.mjs [記事のファイル名]   続けて tools\convert_images.cmd でWebPにする。
 *
 * 線は中心の通り道を [x, y, z] の点で表す(yは下向き、zは手前向き)。線の上下の重なりはzだけで決まる。
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const WIDTH = 1000;
const SCALE = 1.2;

const MAIN = { core: "#1d4ed8", edge: "#0b1f5c", text: "#1d4ed8" };
const LEADER = { core: "#6fd3f7", edge: "#1b6f94", text: "#1b6f94" };
const METAL = { core: "#c3c9d1", edge: "#5b6470", text: "#5b6470" };
const ARROW = "#f97316";

const CORE = 20;
const EDGE = 26;
// 重ね順の段の境目。巻きの奥・奥側の線・手前側の線・巻きの手前・巻きの上に乗る線、の5段に分ける
const BANDS = [-20, 0, 20, 55];

// ---- 線の描画 ----

// 点の間隔が不ぞろいでも角や行き過ぎが出ないよう、間隔に応じて重みを変える(centripetal Catmull-Rom)
function smooth(points) {
  const gap = (a, b) => Math.max(Math.hypot(...a.map((v, j) => b[j] - v)) ** 0.5, 1e-3);
  const mix = (a, b, ta, tb, t) => a.map((v, j) => (v * (tb - t) + b[j] * (t - ta)) / (tb - ta));
  const mirror = (a, b) => a.map((v, j) => 2 * v - b[j]);
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i], c = points[i + 1];
    const a = points[i - 1] ?? mirror(b, c), d = points[i + 2] ?? mirror(c, b);
    const tb = gap(a, b), tc = tb + gap(b, c), td = tc + gap(c, d);
    const steps = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1])));
    for (let k = 0; k < steps; k++) {
      const t = tb + ((tc - tb) * k) / steps;
      const ab = mix(a, b, 0, tb, t), bc = mix(b, c, tb, tc, t), cd = mix(c, d, tc, td, t);
      out.push(mix(mix(ab, bc, 0, tc, t), mix(bc, cd, tb, td, t), tb, tc, t));
    }
  }
  out.push(points.at(-1));
  return out;
}

const bandOf = (z) => BANDS.filter((level) => z >= level).length;
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const polyline = (points, color, width) =>
  `<polyline points="${points.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ")}" `
  + `fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;

function trimEnd(points, length) {
  const out = [...points];
  let rest = length;
  while (out.length > 2 && distance(out.at(-1), out.at(-2)) <= rest) rest -= distance(out.pop(), out.at(-1));
  const [a, b] = out.slice(-2), t = 1 - rest / distance(a, b);
  out[out.length - 1] = a.map((v, j) => v + (b[j] - v) * t);
  return out;
}

function chunksOf({ points, color, core: coreWidth = CORE }) {
  const path = smooth(points);
  const chunks = [];
  let start = 0;
  for (let i = 1; i < path.length; i++) {
    const last = i === path.length - 1;
    if (!last && bandOf(path[i][2]) === bandOf(path[start][2])) continue;
    // 区間の継ぎ目が見えないよう隣へはみ出させる。本体を縁取りより長くし、継ぎ目に縁の色を残さない
    const extend = (length) => {
      let from = start, to = i;
      while (from > 0 && distance(path[from], path[start]) < length) from--;
      while (to < path.length - 1 && distance(path[to], path[i]) < length) to++;
      return path.slice(from, to + 1);
    };
    const edge = extend(1.5);
    const core = last ? trimEnd(extend(4), 3) : extend(4);
    const band = bandOf(path[start][2]);
    const z = edge.reduce((sum, p) => sum + p[2], 0) / edge.length;
    chunks.push({ band, z, svg: polyline(edge, color.edge, coreWidth + EDGE - CORE) + polyline(core, color.core, coreWidth) });
    start = i;
  }
  return chunks;
}

/** 線ではない部品を、線と同じ重ね順で描く */
const part = (svg, z) => ({ svg, z, band: bandOf(z) });

const ropes = (...list) => list.flatMap((item) => (item.svg ? [item] : chunksOf(item)))
  .sort((a, b) => a.band - b.band || a.z - b.z).map((chunk) => chunk.svg).join("");

const label = (x, y, text, color) =>
  `<text x="${x}" y="${y}" fill="${color.text}" font-size="36" font-weight="700" text-anchor="middle">${text}</text>`;

const arrow = (d) =>
  `<path d="${d}" fill="none" stroke="${ARROW}" stroke-width="8" marker-end="url(#head)"/>`;

// ---- 結び目の部品 ----
// 左から来た線が右端で折り返す向きで定義する。反対側の線の結び目は、これを180度回して使う

const GAP = 14;
const place = (points, cx, cy) => points.map(([x, y, z]) => [x + cx, y + cy, z]);
const turned = (points) => points.map(([x, y, z]) => [-x, -y, z]);

function coil(half, turns, from, to, radiusY, radiusZ) {
  const out = [], pitch = (2 * half) / turns, step = Math.PI / 8;
  for (let i = 0; i <= Math.round((to - from) / step); i++) {
    const angle = from + i * step;
    out.push([-half + (pitch * i * step) / (2 * Math.PI), radiusY * Math.sin(angle), radiusZ * Math.cos(angle)]);
  }
  return out;
}

/** 締め込む前のユニノット */
function looseUni(turns) {
  const half = turns * 24;
  return [
    [-half - 40, -GAP, 0], [0, -GAP, 0], [half + 30, -GAP, 0],
    [half + 78, -GAP - 14, 0], [half + 100, -GAP - 58, 0], [half + 72, -GAP - 102, 0],
    [half - 20, -GAP - 122, 0], [-half + 20, -GAP - 122, 0], [-half - 42, -GAP - 100, 10],
    [-half - 46, -GAP - 52, 30],
    ...coil(half, turns, 0, turns * 2 * Math.PI, 46, 40),
    [half + 14, 50, 38], [half + 34, 96, 34], [half + 66, 136, 30],
  ];
}

const TIGHT_PITCH = EDGE - 1;

/** 締め込んだユニノット。折り返しの線が、巻きの手前に斜めに乗る */
function tightUni(turns, tag) {
  const half = (turns * TIGHT_PITCH) / 2;
  const wraps = coil(half, turns, Math.PI / 2, turns * 2 * Math.PI + Math.PI, 29, 40);
  const [x] = wraps.at(-1);
  return [
    [-half - 70, -GAP, 0], [-half - 26, -5, 12], [0, -3, 12], [half + 6, -4, 14],
    [half + 34, -6, 24], [half + 46, -20, 42], [half + 28, -32, 60], [half - 10, -24, 70],
    [0, -2, 72], [-half + 14, 17, 66], [-half - 6, 25, 36],
    ...wraps,
    [x + 8, -32, -36], [x + 8 + tag * 0.4, -32 - tag, -30],
  ];
}

/** 締め込んだユニノットの中を通る、相手の線 */
const throughTight = (turns) => {
  const half = (turns * TIGHT_PITCH) / 2;
  return [[-half - 70, GAP, 0], [-half - 26, 5, -12], [0, 3, -12], [half + 26, 5, -12], [half + 80, GAP, 0]];
};

/** 環。線が輪の手前から入って奥へ抜けるよう、zを線の手前側と奥側の間に置く */
const EYE = { x: 112, radius: 54 };
function eye(y) {
  const points = [];
  for (let i = 0; i <= 16; i++) {
    const angle = Math.PI + (i * Math.PI) / 8;
    points.push([EYE.x + EYE.radius * Math.cos(angle), y + EYE.radius * Math.sin(angle), -10]);
  }
  return { points, color: METAL, core: 12 };
}
const eyeShank = (y) =>
  `<rect x="-10" y="${y - 24}" width="76" height="48" rx="12" fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3"/>`;

/** 右から来た線が環を通り、上側へ折り返して右へ戻る部分 */
const throughEye = (y) => [
  [230, GAP, 5], [166, GAP, 5], [132, GAP - 2, 2], [110, 0, -12], [132, -GAP + 2, -28], [166, -GAP, -30], [186, -GAP, -26],
].map(([x, dy, z]) => [x, y + dy, z]);

/** 2本そろえた線。中心の通り道から、平行な2本を作る */
function pair(center) {
  const path = smooth(center).filter((p, i, all) => i % 8 === 0 || i === all.length - 1);
  const side = (sign) => path.map((p, i) => {
    const a = path[Math.max(i - 1, 0)], b = path[Math.min(i + 1, path.length - 1)], length = distance(a, b) || 1;
    return [p[0] - (sign * 9 * (b[1] - a[1])) / length, p[1] + (sign * 9 * (b[0] - a[0])) / length, p[2]];
  });
  return [side(-1), side(1)];
}

/** 2つ折りにした線。平行な2本を、先端の輪でつなぐ */
function doubled(center, bight, tagX) {
  const [standing, tag] = pair(center);
  return [...standing, ...bight, ...tag.reverse().filter((p) => p[0] < tagX)];
}

// ---- 記事ごとの図 ----

/** 両側から来た2本の端を重ねた図 */
function overlap() {
  const y = 110;
  return { height: 230, body: ropes(
    { points: [[-60, y - GAP, 0], [400, y - GAP, 0], [760, y - GAP, 0]], color: MAIN },
    { points: [[WIDTH + 60, y + GAP, 0], [600, y + GAP, 0], [240, y + GAP, 0]], color: LEADER },
  ) + label(130, y - 46, "メインライン", MAIN) + label(900, y + 76, "リーダー", LEADER) };
}

function densha() {
  const turns = 5, OUT = 60;
  const left = (y) => [-OUT, y - GAP, 0], right = (y) => [WIDTH + OUT, y + GAP, 0];
  const names = (y) => label(130, y - 46, "メインライン", MAIN) + label(900, y + 76, "リーダー", LEADER);

  const wrapMain = () => {
    const y = 220, cx = 480;
    return { height: 430, body: ropes(
      { points: [left(y), ...place(looseUni(turns), cx, y)], color: MAIN },
      { points: [right(y), [600, y + GAP, 0], [180, y + GAP, 0]], color: LEADER },
    ) + names(y) + arrow(`M ${cx - 130} ${y + 100} Q ${cx - 10} ${y + 140} ${cx + 90} ${y + 112}`) };
  };

  const tightenMain = () => {
    const y = 170, cx = 520;
    return { height: 280, body: ropes(
      { points: [left(y), ...place(tightUni(turns, 90), cx, y)], color: MAIN },
      { points: [right(y), ...place(throughTight(turns), cx, y).reverse(), [180, y + GAP, 0]], color: LEADER },
    ) + names(y) + arrow(`M ${cx + 144} ${y - 58} L ${cx + 170} ${y - 116}`) };
  };

  const wrapLeader = () => {
    const y = 200, loose = 330, tight = 790;
    return { height: 430, body: ropes(
      { points: [left(y), [400, y - GAP, 0], ...place(tightUni(turns, 70), tight, y)], color: MAIN },
      { points: [right(y), ...place(throughTight(turns), tight, y).reverse(),
        ...place(turned(looseUni(turns)), loose, y)], color: LEADER },
    ) + label(585, y - 46, "メインライン", MAIN) + label(900, y + 96, "リーダー", LEADER)
      + arrow(`M ${loose + 130} ${y - 100} Q ${loose + 10} ${y - 140} ${loose - 90} ${y - 112}`) };
  };

  const finish = () => {
    const y = 130, shift = (turns * TIGHT_PITCH) / 2 + 7;
    const passing = throughTight(turns);
    const own = tightUni(turns, 38);
    return { height: 250, body: ropes(
      { points: [left(y), ...place(turned(passing), 500 - shift, y).reverse().slice(0, 4),
        ...place(own.slice(2), 500 + shift, y)], color: MAIN },
      { points: [right(y), ...place(passing, 500 + shift, y).reverse().slice(0, 4),
        ...place(turned(own.slice(2)), 500 - shift, y)], color: LEADER },
    ) + names(y) + arrow(`M 230 ${y + 62} L 110 ${y + 62}`) + arrow(`M 770 ${y - 62} L 890 ${y - 62}`) };
  };

  return { "01": overlap(), "02": wrapMain(), "03": tightenMain(), "04": wrapLeader(), "05": finish() };
}

function uni() {
  const turns = 5;
  const right = (y) => [WIDTH + 60, y + GAP, 0];
  const draw = (height, y, points, extra) => ({
    height, body: ropes(eye(y), { points, color: MAIN }) + eyeShank(y) + extra,
  });

  const fold = () => {
    const y = 120;
    return draw(250, y, [right(y), [600, y + GAP, 0], ...throughEye(y), [400, y - GAP, 0], [700, y - GAP, 0]],
      label(900, y + 76, "本線", MAIN) + label(650, y - 46, "端糸", MAIN) + arrow(`M 400 ${y - 58} L 510 ${y - 58}`));
  };

  const loop = () => {
    const y = 210;
    return draw(370, y, [right(y), [600, y + GAP, 0], ...throughEye(y), [400, y - GAP, 0], [600, y - GAP, 0],
      [672, y - GAP - 16, 0], [698, y - GAP - 62, 0], [664, y - GAP - 108, 0], [560, y - GAP - 124, 0], [420, y - GAP - 120, 0],
      [356, y - GAP - 92, 12], [346, y - GAP - 40, 32], [366, y + 24, 40], [400, y + 84, 36], [440, y + 126, 30]],
      label(900, y + 76, "本線", MAIN) + label(520, y + 126, "端糸", MAIN)
      + arrow(`M 748 ${y - 40} C 770 ${y - 150} 690 ${y - 180} 570 ${y - 180}`));
  };

  const wrap = () => {
    const y = 190, cx = 480;
    return draw(370, y, [right(y), [700, y + GAP, 0], ...throughEye(y), ...place(looseUni(turns), cx, y)],
      label(900, y + 76, "本線", MAIN) + label(cx + 250, y + 142, "端糸", MAIN)
      + arrow(`M ${cx - 130} ${y + 100} Q ${cx - 10} ${y + 140} ${cx + 90} ${y + 112}`));
  };

  const tighten = () => {
    const y = 160, cx = 560;
    return draw(290, y, [right(y), ...place(throughTight(turns), cx, y).reverse(), ...throughEye(y), ...place(tightUni(turns, 90), cx, y)],
      label(900, y + 76, "本線", MAIN) + label(cx + 34, y - 74, "端糸", MAIN) + arrow(`M ${cx + 144} ${y - 58} L ${cx + 170} ${y - 116}`));
  };

  const slide = () => {
    const y = 130, cx = 308;
    return draw(260, y, [right(y), ...place(throughTight(turns), cx, y).reverse().slice(0, 4), ...throughEye(y).slice(1),
      ...place(tightUni(turns, 38).slice(1), cx, y)],
      label(900, y + 76, "本線", MAIN) + arrow(`M 560 ${y - 36} L 700 ${y - 36}`));
  };

  return { "01": fold(), "02": loop(), "03": wrap(), "04": tighten(), "05": slide() };
}

/** 上から入って上へ抜ける巻き。radiusZが正なら手前側を下へ、負なら奥側を下へ向かう */
function wrapsFromTop(turns, from, to, cy, radiusY, radiusZ) {
  const out = [], count = turns * 16;
  // 真上の点では線が横を向いて前後の線との間に角ができるため、両端を省く
  for (let i = 3; i <= count - 3; i++) {
    const angle = (i * Math.PI) / 8;
    out.push([from + ((to - from) * i) / count, cy - radiusY * Math.cos(angle), radiusZ * Math.sin(angle)]);
  }
  return out;
}

const eyeFigure = (height, y, points, extra) => ({
  height, body: ropes(eye(y), { points, color: MAIN }) + eyeShank(y) + extra,
});

function foldAtEye() {
  const y = 120;
  return eyeFigure(250, y,
    [[WIDTH + 60, y + GAP, 0], [600, y + GAP, 0], ...throughEye(y), [400, y - GAP, 0], [700, y - GAP, 0]],
    label(900, y + 76, "本線", MAIN) + label(650, y - 46, "端糸", MAIN) + arrow(`M 400 ${y - 58} L 510 ${y - 58}`));
}

function clinch() {
  const turns = 4;
  const start = (y) => [[WIDTH + 60, y + GAP, 0], [700, y + GAP, 0], ...throughEye(y).slice(0, -1),
    ...place([[236, -44, -10], [296, -86, 0], [364, -72, 0], ...wrapsFromTop(turns, 412, 620, GAP, 38, 34)], 0, y)];
  const back = (y) => place([[634, -80, 0], [606, -136, 0], [520, -166, 0], [400, -170, 0], [308, -154, 12],
    [278, -112, 34], [270, -60, 34]], 0, y);
  const main = (y) => label(900, y + 80, "本線", MAIN);

  // ダブルクリンチノット。環の右の縁に、ラインを同じ向きで2周巻き付ける。2周を離して描くため、環を大きくする
  const foldTwice = () => {
    const y = 150, ring = { x: 148, radius: 90 };
    const bigEye = Array.from({ length: 33 }, (_, i) => {
      const angle = Math.PI + (i * Math.PI) / 16;
      return [ring.x + ring.radius * Math.cos(angle), y + ring.radius * Math.sin(angle), -10];
    });
    return { height: 300, body: ropes({ points: bigEye, color: METAL, core: 12 }, { points: [[WIDTH + 60, y + GAP, 0], ...place([[600, GAP, 0],
      [320, 56, 4], [230, 60, 4], [180, 56, 2], [146, 40, -12], [190, 22, -28], [250, 18, -30], [320, 16, -24],
      [380, -6, -8], [372, -50, 8], [330, -64, 8], [250, -64, 6], [200, -58, 4], [146, -40, -12], [190, -24, -28], [250, -22, -30], [320, -20, -24],
      [420, -GAP, -6], [500, -GAP, 0], [760, -GAP, 0]], 0, y)], color: MAIN }) + eyeShank(y)
      + main(y) + label(700, y - 46, "端糸", MAIN) + arrow(`M 480 ${y - 58} L 590 ${y - 58}`) };
  };

  const wrap = () => {
    const y = 180;
    return eyeFigure(310, y, [...start(y), ...place([[650, -70, 10], [700, -110, 10]], 0, y)],
      main(y) + label(760, y - 100, "端糸", MAIN) + arrow(`M 410 ${y + 96} L 590 ${y + 96}`));
  };
  const small = () => {
    const y = 230;
    return eyeFigure(400, y, [...start(y), ...back(y), ...place([[272, -24, 0], [280, 16, -32], [292, 70, -32], [316, 116, -30]], 0, y)],
      main(y) + label(390, y + 126, "端糸", MAIN) + arrow(`M 590 ${y - 204} L 420 ${y - 204}`));
  };
  const big = () => {
    const y = 280;
    return eyeFigure(410, y, [...start(y), ...back(y), ...place([[282, -30, 10], [308, -24, -14], [328, -50, -32], [338, -90, -36],
      [346, -130, -10], [354, -170, 34], [370, -232, 34]], 0, y)],
      main(y) + label(440, y - 214, "端糸", MAIN) + arrow(`M 304 ${y - 196} L 320 ${y - 254}`));
  };
  const finish = () => {
    const y = 180;
    return eyeFigure(310, y, place([[WIDTH + 60, GAP, -5], [470, GAP, -5], [410, 6, -12], [320, 6, -12], [270, GAP + 5, -10], [214, GAP + 3, -6], [190, GAP, 4],
      ...throughEye(0).slice(1, -1), [204, -GAP - 1, -8], [232, -28, 8], [264, -38, 12], [294, -28, 12], ...wrapsFromTop(turns, 312, 412, 6, 28, 32),
      [430, -54, 0], [404, -84, 0], [330, -88, 0], [268, -84, 14], [236, -62, 36], [230, -26, 36],
      [240, 0, 28], [260, -2, 6], [271, -24, -12], [277, -56, -14], [283, -88, 34], [294, -138, 34]], 0, y),
      main(y) + label(358, y - 112, "端糸", MAIN) + arrow(`M 580 ${y - 36} L 720 ${y - 36}`));
  };
  return { "01": foldAtEye(), "02": foldTwice(), "03": wrap(), "04": small(), "05": big(), "06": finish() };
}

function hangman() {
  const turns = 4;
  const start = (y) => [[WIDTH + 60, y + GAP, 0], [600, y + GAP, 0], ...throughEye(y),
    ...place([[400, -GAP, 0], [700, -GAP, 0], [776, -30, 0], [800, -78, 0], [766, -128, 0], [706, -136, 0], [664, -106, 0]], 0, y)];
  const main = (y) => label(900, y + 80, "本線", MAIN);

  const fold = () => {
    const y = 200;
    return eyeFigure(330, y, [...start(y), ...place([[630, -50, -10], [604, 4, -34], [570, 60, -34], [530, 100, -30]], 0, y)],
      main(y) + label(450, y + 108, "端糸", MAIN) + arrow(`M 846 ${y - 60} C 850 ${y - 150} 790 ${y - 176} 700 ${y - 172}`));
  };
  const wrap = () => {
    const y = 200;
    return eyeFigure(330, y, [...start(y), ...place([...wrapsFromTop(turns, 636, 430, 0, 46, -40), [414, -90, 10], [380, -132, 10]], 0, y)],
      main(y) + label(310, y - 124, "端糸", MAIN) + arrow(`M 630 ${y + 88} L 450 ${y + 88}`));
  };
  const pass = () => {
    const y = 230;
    return eyeFigure(360, y, [...start(y), ...place([...wrapsFromTop(turns, 636, 430, 0, 46, -40), [400, -92, 0], [410, -140, 0], [470, -164, 0],
      [560, -154, -10], [640, -112, -32], [700, -80, -14], [740, -74, 14], [800, -76, 34], [880, -90, 34]], 0, y)],
      main(y) + label(926, y - 110, "端糸", MAIN) + arrow(`M 470 ${y - 200} L 620 ${y - 196}`));
  };
  const finish = () => {
    const y = 160;
    return eyeFigure(290, y, place([[WIDTH + 60, GAP, -5], [520, GAP, -5], [420, 6, -12], [276, 6, -12], [222, GAP, 2],
      ...throughEye(0).slice(1), [206, -GAP, -8], [222, -GAP + 1, 6], [262, -6, 12], [300, -5, 12], [372, -6, 12], [410, -14, 8], [426, -46, 0], [408, -80, 0], [378, -86, 0],
      ...wrapsFromTop(turns, 352, 252, 0, 30, -40), [238, -48, 0], [256, -58, 0], [310, -58, -4], [360, -60, -24], [396, -60, 8], [426, -62, 34], [480, -84, 34]], 0, y),
      main(y) + label(540, y - 84, "端糸", MAIN) + arrow(`M 600 ${y - 36} L 740 ${y - 36}`));
  };
  return { "01": foldAtEye(), "02": fold(), "03": wrap(), "04": pass(), "05": finish() };
}

function palomar() {
  const STRAND = 12, x = 300, radius = 72;
  // 輪にサルカンをくぐらせるため、反対側の端まで描く
  const swivel = (y) => [
    { points: Array.from({ length: 17 }, (_, i) => [x - radius * Math.cos((i * Math.PI) / 8), y + radius * Math.sin((i * Math.PI) / 8), -10]), color: METAL, core: 12 },
    { points: Array.from({ length: 17 }, (_, i) => [92 + 30 * Math.cos((i * Math.PI) / 8), y + 30 * Math.sin((i * Math.PI) / 8), -10]), color: METAL, core: 10 },
    part(`<rect x="124" y="${y - 25}" width="112" height="50" rx="14" fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3"/>`, -9),
  ];
  const draw = (height, y, center, bight, extra) => ({
    height,
    body: ropes(...swivel(y), { points: doubled(place(center, 0, y), place(bight, 0, y), 860), color: MAIN, core: STRAND })
      + extra,
  });
  const standing = [[WIDTH + 60, 18, 5], [700, 18, 5], [440, 18, 5], [372, 18, 5], [330, 18, 2], [317, 12.7, -5], [312, 0, -12], [317, -12.7, -20], [330, -18, -28], [372, -18, -30]];
  const knot = [...standing, [412, -26, -26], [474, -70, 0], [560, -126, 0], [650, -126, 0], [710, -76, 14], [716, -10, 40], [696, 50, 36],
    [650, 80, 0], [604, 52, -34], [580, 0, -40], [558, -56, -20], [532, -110, 30], [500, -160, 34]];
  const names = (y) => label(800, y - 18, "端糸", MAIN) + label(930, y + 76, "本線", MAIN);

  const through = () => {
    const y = 130;
    return draw(270, y, [...standing, [412, -20, -26], [470, -24, 0], [590, -32, 0]],
      [[626, -58, 0], [664, -60, 0], [684, -38, 0], [664, -18, 0], [626, -20, 0]],
      names(y) + label(640, y - 84, "先端の輪", MAIN) + arrow(`M 410 ${y - 72} L 500 ${y - 72}`));
  };
  const tie = () => {
    const y = 290;
    return draw(445, y, knot, [[462, -186, 34], [426, -206, 34], [404, -240, 34], [426, -262, 34], [462, -240, 34], [486, -204, 34]],
      names(y) + label(290, y - 226, "先端の輪", MAIN) + arrow(`M 776 ${y + 52} C 770 ${y + 96} 730 ${y + 122} 660 ${y + 122}`));
  };
  const over = () => {
    const y = 260;
    return draw(430, y, knot, [[430, -182, 34], [320, -178, 36], [238, -130, 40], [208, -60, 40], [208, 20, 40], [204, 96, 34], [186, 126, 0],
      [168, 104, -20], [158, 40, -40], [158, -40, -40], [172, -130, -34], [220, -200, 0], [330, -230, 30], [440, -222, 34]],
      names(y) + label(92, y - 150, "先端の輪", MAIN) + arrow(`M 236 ${y + 142} L 400 ${y + 142}`));
  };
  const finish = () => {
    const y = 130;
    return draw(280, y, [...standing, [412, -26, -26], [452, -50, 0], [504, -60, 10], [548, -36, 40], [554, 16, 46], [536, 56, 20], [502, 62, -20],
      [474, 22, -44], [462, -14, -20], [460, -46, 36], [470, -84, 44], [496, -102, 44]],
      [[560, -100, 44], [606, -54, 48], [616, 10, 50], [610, 54, 20], [598, 64, 0], [588, 50, -24], [588, 14, -44], [582, -30, -40], [556, -66, 0]],
      names(y) + arrow(`M 650 ${y + 64} L 780 ${y + 64}`));
  };
  return { "01": through(), "02": tie(), "03": over(), "04": finish() };
}

function blood() {
  const turns = 4;
  const flip = (points) => points.map(([x, y, z]) => [WIDTH - x, -y, z]);
  const own = [[-60, 0, 5], [400, 0, 5], [440, -14, 5], [500, -38, 5], [560, -48, 8], ...wrapsFromTop(turns, 590, 774, 0, 40, 34)];
  const figure = (height, y, main, leader, extra) => ({ height, body: ropes(
    { points: place(main, 0, y), color: MAIN }, { points: place(leader, 0, y), color: LEADER },
  ) + extra });
  const names = (y) => label(118, y - 56, "メインライン", MAIN) + label(900, y + 60, "リーダー", LEADER);
  const free = [[796, -70, 0], [846, -126, 0]];

  const wrapMain = () => {
    const y = 170;
    return figure(290, y, [...own, ...free], [[WIDTH + 60, 0, 5], [600, 0, 5], [560, 14, 5], [500, 38, 5], [440, 44, 5], [230, 44, 5]],
      names(y) + label(920, y - 106, "端糸", MAIN) + arrow(`M 600 ${y + 84} L 760 ${y + 84}`));
  };
  const wrapLeader = () => {
    const y = 170;
    return figure(340, y, [...own, ...free], flip([...own, ...free]),
      names(y) + label(920, y - 106, "端糸", MAIN) + label(80, y + 130, "端糸", LEADER) + arrow(`M 440 ${y - 84} L 290 ${y - 84}`));
  };
  const tuck = () => {
    const y = 210;
    return figure(420, y,
      [...own, [798, -64, 0], [802, -112, 0], [740, -148, 0], [640, -148, 10], [566, -124, 28], [532, -76, 34], [525, -34, 34], [522, 4, 0], [520, 42, -34], [518, 96, -34], [516, 156, -30]],
      [...flip(own), [202, 64, 0], [198, 112, 0], [260, 148, 0], [360, 148, -10], [434, 124, -28], [468, 76, -34], [475, 34, -34], [478, -4, 0], [480, -42, 34], [482, -96, 34], [484, -156, 30]],
      names(y) + label(580, y + 160, "端糸", MAIN) + label(418, y - 130, "端糸", LEADER)
      + arrow(`M 740 ${y - 180} L 600 ${y - 180}`) + arrow(`M 260 ${y + 180} L 400 ${y + 180}`));
  };
  const finish = () => {
    const y = 160;
    const tight = [[-60, 0, 5], [430, 0, 5], [462, -10, 5], [496, -26, 5], [530, -34, 10], ...wrapsFromTop(turns, 552, 660, 0, 31, 34)];
    return figure(320, y,
      [...tight, [674, -44, 0], [660, -68, 10], [610, -74, 30], [556, -66, 34], [526, -48, 34], [518, -24, 34], [516, 0, 0], [516, 24, -34], [516, 60, -34], [516, 112, -30]],
      [...flip(tight), [326, 44, 0], [340, 68, -10], [390, 74, -30], [444, 66, -34], [474, 48, -34], [482, 24, -34], [484, 0, 0], [484, -24, 34], [484, -60, 34], [484, -112, 30]],
      names(y) + arrow(`M 250 ${y + 46} L 110 ${y + 46}`) + arrow(`M 750 ${y - 46} L 890 ${y - 46}`));
  };
  return { "01": overlap(), "02": wrapMain(), "03": wrapLeader(), "04": tuck(), "05": finish() };
}

function surgeon() {
  const core = 14;
  const loop = [[-60, 0, 0], [300, 0, 0], [600, 0, 0], [730, -12, 0], [796, -70, 0], [786, -150, 0], [700, -200, 0], [530, -212, 0],
    [370, -198, 0], [286, -144, 0], [272, -78, 20]];
  const bundle = (height, y, center, extra) => {
    const [main, leader] = pair(place(center, 0, y));
    return { height, body: ropes(
      { points: main.filter((p) => p[0] < 890), color: MAIN, core }, { points: leader.filter((p) => p[0] > 90), color: LEADER, core },
    ) + extra };
  };

  const circle = () => {
    const y = 280;
    return bundle(460, y, [...loop, [290, -10, 36], [340, 54, 34], [430, 88, 30], [600, 96, 30], [WIDTH + 60, 96, 30]],
      label(130, y - 34, "メインライン", MAIN) + label(910, y + 156, "リーダー", LEADER) + label(800, y + 64, "端糸", MAIN)
      + arrow(`M 850 ${y - 90} C 850 ${y - 200} 800 ${y - 250} 700 ${y - 250}`));
  };
  const pass = () => {
    const y = 240;
    return bundle(370, y, [...loop, ...wrapsFromTop(2, 284, 640, 0, 41, 36), [662, -58, 10], [710, -74, 34], [790, -70, 34], [880, -62, 30], [WIDTH + 60, -60, 30]],
      label(130, y - 34, "メインライン", MAIN) + label(910, y + 12, "リーダー", LEADER) + arrow(`M 350 ${y + 92} L 570 ${y + 92}`));
  };
  const finish = () => {
    const y = 130;
    // 細かい巻きでは2本を平行にずらすと線がつぶれるため、1本ずつ巻きの位置をずらして描く
    const strand = (side, shift) => place([[side < 0 ? -60 : 220, side, -5], [380, side, -5], [560, side, -5], [606 + shift, side - 8, -5], [626 + shift, -34, -2], [606 + shift, -62 - shift, 0],
      [540, -72 - shift, 0], [450, -72 - shift, 0], [404 - shift, -62 - shift, 10], [392 - shift, -40, 24], ...wrapsFromTop(2, 410 - shift * 1.6, 546 - shift * 1.6, 0, 38, 34)], 0, y);
    return { height: 250, body: ropes(
      { points: [...strand(-9, 0), ...place([[566, -40, 10], [610, -36, 34], [680, -20, 30], [800, -12, 30]], 0, y)], color: MAIN, core },
      { points: [...strand(9, 20), ...place([[540, -34, 24], [610, -10, 34], [680, 6, 30], [800, 10, 30], [WIDTH + 60, 10, 30]], 0, y)], color: LEADER, core },
    ) + label(130, y - 40, "メインライン", MAIN) + label(900, y + 66, "リーダー", LEADER)
      + arrow(`M 250 ${y + 60} L 110 ${y + 60}`) + arrow(`M 740 ${y - 50} L 880 ${y - 50}`) };
  };
  return { "01": overlap(), "02": circle(), "03": pass(), "04": finish() };
}

// 8の字結びとチチワ結びで同じ図を使う
const LOOP_STRAND = 12;
const EIGHT = {
  twist: [[WIDTH + 60, 40, 0], [800, 40, 0], [620, 42, 0], [470, 54, 0], [340, 62, 0], [246, 42, 0], [204, -20, 0], [236, -88, 0], [326, -112, 0],
    [420, -74, 10], [500, 10, 34], [570, 96, 30], [650, 128, 0], [726, 96, -30], [746, 36, -34]],
  pass: [[730, -44, -20], [670, -92, 0], [570, -96, 20], [450, -62, 34], [330, -30, 34], [260, -20, 0], [200, -14, -34], [140, -10, -30]],
};
const foldFigure = (height, y, center, bight, extra) => ({
  height, body: ropes({ points: doubled(place(center, 0, y), place(bight, 0, y), 890), color: MAIN, core: LOOP_STRAND }) + extra,
});
const foldNames = (y) => label(850, y - 30, "端糸", MAIN) + label(930, y + 60, "本線", MAIN);

function foldLoop() {
  const y = 120;
  return foldFigure(220, y, [[WIDTH + 60, 0, 0], [600, 0, 0], [300, 0, 0]], [[250, 20, 0], [190, 30, 0], [146, 0, 0], [190, -30, 0], [250, -20, 0]],
    foldNames(y) + label(196, y - 52, "先端", MAIN) + arrow(`M 400 ${y - 46} L 540 ${y - 46}`));
}

function passEight(tip) {
  const y = 170;
  return foldFigure(330, y, [...EIGHT.twist, ...EIGHT.pass], [[110, 10, -20], [72, 14, 0], [40, -10, 0], [72, -32, 0], [110, -28, -20]],
    foldNames(y + 40) + label(80, y - 56, tip, MAIN) + arrow(`M 560 ${y - 132} L 400 ${y - 132}`));
}

function figure8loop() {
  const twist = () => {
    const y = 170;
    return foldFigure(370, y, [...EIGHT.twist, [752, -30, -30], [762, -70, -30]],
      [[756, -104, -30], [758, -134, -30], [780, -150, -30], [800, -130, -30], [786, -98, -30]],
      foldNames(y + 40) + label(850, y - 110, "先端", MAIN) + arrow(`M 560 ${y + 146} C 620 ${y + 190} 760 ${y + 190} 800 ${y + 108}`));
  };
  const finish = () => {
    const y = 140, tight = (points) => points.map(([x, dy, z]) => [x > 900 ? x : 250 + x * 0.55, dy * 0.6, z]);
    return foldFigure(250, y, [...tight(EIGHT.twist), ...tight(EIGHT.pass).slice(0, -1)],
      [[310, 18, -20], [240, 44, 0], [150, 44, 0], [96, 0, 0], [150, -44, 0], [240, -44, 0], [310, -22, -20]],
      foldNames(y + 24) + label(200, y - 70, "輪", MAIN) + arrow(`M 690 ${y + 78} L 820 ${y + 78}`));
  };
  return { "01": foldLoop(), "02": twist(), "03": passEight("先端"), "04": finish() };
}

/** 締め込んだ8の字結び。小さくて線の通り道は描けないため、結び目の形だけにする */
const tightEight = (x, y, angle) => part(`<g transform="translate(${x} ${y}) rotate(${angle})" stroke-linecap="round">`
  + [-16, 0, 16].map((dx) => [[MAIN.edge, 20], [MAIN.core, 14]].map(([color, width]) =>
    `<path d="M ${dx - 7} 13 L ${dx + 7} -13" stroke="${color}" stroke-width="${width}"/>`).join("")).join("") + "</g>", 60);

function chichiwa() {
  const line = (points) => ({ points, color: MAIN, core: LOOP_STRAND });
  /** 竿先のひも。下が竿、上の端にこぶがある */
  const lilian = (x, bottom, points, [knobX, knobY]) => [
    { points, color: METAL, core: 16 },
    part(`<circle cx="${knobX}" cy="${knobY}" r="17" fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3"/>`, 60),
    part(`<rect x="${x - 17}" y="${bottom}" width="34" height="200" rx="6" fill="${METAL.edge}"/>`, 60),
  ];

  const small = () => {
    const y = 130;
    return { height: 240, body: ropes(
      line(place([[WIDTH + 60, 0, 0], [740, 0, 0], [700, 0, 0], [640, 26, 0], [520, 44, 0], [400, 28, 0], [350, 8, 0], [330, 4, 0], [280, 24, 0], [210, 26, 0], [170, 0, 0],
        [210, -26, 0], [280, -24, 0], [330, -4, 0], [350, -8, 0], [400, -28, 0], [520, -44, 0], [640, -26, 0], [700, -4, 0], [740, -10, 0], [790, -30, 0]], 0, y)),
      tightEight(715, y, 0), tightEight(340, y, 0),
    ) + label(520, y - 64, "大きな輪", MAIN) + label(200, y - 50, "小さな輪", MAIN) + label(840, y - 34, "端糸", MAIN) + label(930, y + 50, "本線", MAIN) };
  };
  const hang = () => {
    const y = 230;
    return { height: 420, body: ropes(
      line(place([[WIDTH + 60, -170, -30], [860, -140, -30], [690, -92, -34], [610, -40, 0], [540, 16, 34], [440, 62, 30], [300, 80, 0], [180, 70, 0], [110, 10, 0], [180, -50, 0], [300, -58, 0],
        [410, -46, 0], [440, -44, 0], [500, -12, 0], [600, 14, 0], [700, -8, 0], [760, -44, 0], [780, -46, 0], [830, -22, 0], [890, -22, 0], [924, -46, 0],
        [890, -72, 0], [830, -70, 0], [780, -50, 0], [760, -54, 0], [700, -92, 0], [600, -112, 0], [500, -84, 0], [440, -50, 0], [410, -58, 0], [366, -86, 0]], 0, y)),
      tightEight(425, y - 48, 0), tightEight(770, y - 48, 0),
      ...lilian(210, y + 130, place([[210, 150, 34], [210, 80, 34], [210, 10, 0], [210, -55, -34], [210, -120, -34]], 0, y), [210, y - 130]),
    ) + label(330, y - 140, "リリアン", METAL) + label(590, y + 70, "大きな輪", MAIN) + label(880, y + 34, "小さな輪", MAIN) + label(930, y - 180, "本線", MAIN)
      + arrow(`M 800 ${y - 170} L 680 ${y - 130}`) };
  };
  const finish = () => {
    const y = 190;
    return { height: 380, body: ropes(
      line(place([[WIDTH + 60, 0, 0], [690, 0, 0], [660, 0, 0], [620, -9, 0], [400, -9, 0], [320, -9, -10], [250, -9, -34], [190, 0, -30], [166, 36, 0], [190, 68, 30], [250, 74, 34], [320, 70, 10],
        [356, 40, -34], [358, -10, -34], [346, -60, -30], [338, -90, 0], [352, -130, 0], [336, -166, 0], [318, -130, 0], [330, -90, 0], [324, -56, 34], [326, -10, 34], [318, 34, 34],
        [290, 48, 34], [250, 50, 34], [206, 46, 30], [192, 32, 0], [208, 12, -30], [250, 9, -34], [320, 9, -10], [400, 9, 0], [620, 9, 0], [660, 0, 0], [690, -8, 0], [740, -28, 0]], 0, y)),
      tightEight(675, y, 0), tightEight(334, y - 78, 90),
      ...lilian(250, y + 130, place([[250, 150, 0], [250, 60, 0], [250, 0, 0], [250, -60, 0]], 0, y), [250, y - 70]),
    ) + label(150, y - 60, "リリアン", METAL) + label(450, y - 130, "小さな輪", MAIN) + label(930, y + 60, "本線", MAIN) + arrow(`M 760 ${y - 46} L 900 ${y - 46}`) };
  };
  return { "01": foldLoop(), "02": passEight("輪"), "03": small(), "04": hang(), "05": finish() };
}

// ---- PEラインとリーダーの摩擦系ノット ----
// PEラインはリーダーより細いため、線の太さを変える。左からメインライン、右からリーダーが来る

const PE = 11, THICK = 18;
const pe = (points) => ({ points, color: MAIN, core: PE });
const thick = (points) => ({ points, color: LEADER, core: THICK });

/** 編み込み。2本のPEラインが、リーダーの手前と奥で交互に交差しながら右から左へ進む */
function weave(from, to, crossings, y, radius) {
  const count = crossings * 8 + 4;
  return [1, -1].map((side) => Array.from({ length: count + 1 }, (_, i) => {
    const angle = (i * Math.PI) / 8;
    return [from + ((to - from) * i) / count, y + side * radius * Math.sin(angle), -(42 + side * 3) * Math.cos(angle)];
  }));
}

/** すき間なく巻いたPEライン */
const DENSE = PE + EDGE - CORE - 1;
function denseWraps(turns, from, direction, y, radius = 21) {
  // 巻き始めの切り口が見えないよう、リーダーの裏から始める
  const hidden = [[0, 0, -40], [0, -radius * 0.9, -20]].map(([dx, dy, z]) => [from + dx, y + dy, z]);
  return [...hidden, ...wrapsFromTop(turns, from, from + direction * turns * DENSE, y, radius, 40)];
}

/** 締める前のハーフヒッチ。メインラインとリーダーの端を束ねて1回結ぶ */
const looseHitch = (x, y) => [[0, -22, 5], [-36, -46, 0], [-92, -60, 0], [-142, -38, 18], [-156, 8, 40], [-144, 60, 18], [-106, 82, 0], [-74, 56, -18],
  [-66, 8, -40], [-66, -26, -24], [-68, -58, 34], [-58, -120, 34]].map(([dx, dy, z]) => [x + dx, y + dy, z]);

/** 締めたハーフヒッチの並び。上下交互に掛けるため、結び目のこぶを交互に上と下へ出す */
function tightHitches(right, count, y, radius) {
  const stroke = (d) => [[MAIN.edge, PE + EDGE - CORE], [MAIN.core, PE]].map(([color, width]) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`).join("");
  const rings = Array.from({ length: count }, (_, i) => {
    const x = right - 10 - i * 19, side = i % 2 ? 1 : -1;
    return stroke(`M ${x + 4} ${y - radius} Q ${x + 5} ${y} ${x - 4} ${y + radius}`) + stroke(`M ${x - 8} ${y + side * (radius + 1)} L ${x + 8} ${y + side * (radius - 3)}`);
  });
  return part(`<g stroke-linecap="round">${rings.join("")}</g>`, 70);
}

const pairNames = (y) => label(130, y - 40, "メインライン", MAIN) + label(900, y + 62, "リーダー", LEADER);

/** 結び目の左側。メインラインとリーダーの端をハーフヒッチで束ね、余りを切ったあとメインラインだけに掛ける */
function hitchedEnd(right, y) {
  const both = 5, own = 4, middle = right - both * 19, left = middle - 14 - own * 19;
  return {
    left, main: [[-60, y + 8, 0], [left - 60, y + 8, 0], [left, y + 8, 0], [middle, y + 12, 0], [right, y + 16, 0]], leaderEnd: [middle - 12, y, 5],
    parts: [tightHitches(right, both, y + 6, 20), tightHitches(middle - 14, own, y + 9, 12), pe([[left + 8, y - 4, 60], [left - 2, y - 26, 60], [left - 4, y - 48, 60]])],
  };
}

function fg() {
  const cross = () => {
    const y = 150;
    return { height: 310, body: ropes(pe([[-60, y, 0], [500, y, 0], [WIDTH + 60, y, 0]]), thick([[500, 380, 30], [500, y, 30], [500, 40, 30]]))
      + label(130, y - 40, "メインライン", MAIN) + label(880, y - 40, "端糸", MAIN) + label(600, 280, "リーダー", LEADER)
      + arrow(`M 240 ${y + 46} L 110 ${y + 46}`) + arrow(`M 760 ${y + 46} L 890 ${y + 46}`) };
  };
  // 端糸側で1回、本線側で1回の2枚に分ける
  const firstTurn = [[500, 260, 30], [500, 80, 30], [500, 0, 34], [506, -64, 10], [540, -92, 0], [576, -64, -10], [584, 0, -34], [590, 64, -10], [626, 92, 0], [662, 64, 10], [670, 0, 34]];
  const coilOnLine = (leader, tipArrow) => {
    const y = 230;
    return { height: 430, body: ropes(pe([[-60, y, 0], [500, y, 0], [WIDTH + 60, y, 0]]), thick(place(leader, 0, y)))
      + label(120, y - 40, "メインライン", MAIN) + label(880, y - 40, "端糸", MAIN) + label(600, y + 180, "リーダー", LEADER) + arrow(tipArrow(y)) };
  };
  const tagSide = () => coilOnLine([...firstTurn, [672, -90, 34], [676, -180, 34]], (y) => `M 730 ${y - 80} L 740 ${y - 160}`);
  const mainSide = () => coilOnLine([...firstTurn, [668, -90, 10], [620, -150, 0], [510, -172, 0], [410, -146, 0], [372, -80, -10], [366, 0, -34],
    [358, 64, -10], [322, 92, 0], [288, 64, 10], [280, 0, 34], [276, -100, 34], [262, -186, 34]], (y) => `M 216 ${y - 80} L 206 ${y - 160}`);
  const right = 800, left = 520;
  const tie = () => {
    const y = 190, [a, b] = weave(right, left, 12, y, 19);
    return { height: 310, body: ropes(thick([[WIDTH + 60, y, 5], [600, y, 5], [230, y, 5]]),
      pe([...a, [left - 30, y + 20, 0], [left - 80, y + 18, 0], [200, y + 18, 0], [-60, y + 18, 0]]), pe([...b, ...looseHitch(left - 20, y)]))
      + pairNames(y) + label(540, y - 92, "端糸", MAIN) + arrow(`M 384 ${y - 76} L 396 ${y - 138}`) };
  };
  const finishBoth = () => {
    const y = 160, [a, b] = weave(right, left, 12, y, 19);
    return { height: 270, body: ropes(thick([[WIDTH + 60, y, 5], [600, y, 5], [230, y, 5]]),
      pe([...a, [left - 30, y + 20, 0], [left - 80, y + 18, 0], [200, y + 18, 0], [-60, y + 18, 0]]), pe([...b, [left - 20, y - 16, 0]]), tightHitches(left - 4, 5, y + 6, 20),
      pe([[left - 92, y - 16, 60], [left - 102, y - 50, 60], [left - 100, y - 110, 60]]))
      + pairNames(y) + label(500, y - 70, "端糸", MAIN) + arrow(`M 386 ${y - 50} L 388 ${y - 112}`) };
  };
  const finish = () => {
    const y = 110, [a, b] = weave(right, left, 12, y, 19), end = hitchedEnd(left - 4, y);
    return { height: 200, body: ropes(thick([[WIDTH + 60, y, 5], [600, y, 5], end.leaderEnd]), pe([...a, ...end.main.reverse()]), pe([...b, [left - 20, y - 14, 0]]), ...end.parts) + pairNames(y) };
  };
  return { "01": cross(), "02": tagSide(), "03": mainSide(), "04": tie(), "05": finishBoth(), "06": finish() };
}

/** PRノットの道具。先の管からPEラインが出る。線の端に管の先を合わせる */
function bobbin(x, y, angle) {
  const gray = `fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3"`;
  const turns = Array.from({ length: 5 }, (_, i) => `<path d="M ${-24 + i * 12} 136 V 176" stroke="${MAIN.edge}" stroke-width="12"/><path d="M ${-24 + i * 12} 136 V 176" stroke="${MAIN.core}" stroke-width="8"/>`).join("");
  return part(`<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M 0 70 L 0 140" stroke="${MAIN.core}" stroke-width="8"/>`
    + [-1, 1].map((side) => `<path d="M 0 66 L ${side * 44} 110 V 160" fill="none" stroke="${METAL.edge}" stroke-width="9"/><path d="M 0 66 L ${side * 44} 110 V 160" fill="none" stroke="${METAL.core}" stroke-width="4"/>`).join("")
    + `<rect x="-50" y="132" width="20" height="48" rx="4" ${gray}/><rect x="30" y="132" width="20" height="48" rx="4" ${gray}/>${turns}`
    + `<rect x="-8" y="0" width="16" height="56" rx="4" ${gray}/><circle cx="0" cy="64" r="15" ${gray}/></g>`, 80);
}

function pr() {
  const start = 330, end = 750;
  const underneath = wrapsFromTop(10, start, end, 0, 21, 40);
  const main = [[-60, 18, 5], [200, 18, 5], [start - 50, 18, 5], [start - 14, 4, 24]];
  const leader = (y) => thick([[WIDTH + 60, y, 5], [600, y, 5], [130, y, 5]]);
  const names = (y) => label(130, y + 70, "メインライン", MAIN) + label(900, y - 34, "リーダー", LEADER);

  const load = () => {
    const y = 100;
    return { height: 320, body: ropes(pe([[-60, y, 0], [300, y, 0], [420, y - 12, 0], [480, y - 14, 0], [500, y + 20, 0], [500, y + 50, 0]]), bobbin(500, y + 30, 0))
      + label(150, y - 34, "メインライン", MAIN) + label(640, y + 120, "ボビン", METAL) + arrow(`M 250 ${y + 44} L 380 ${y + 44}`) };
  };
  const out = () => {
    const y = 90;
    return { height: 330, body: ropes(leader(y), pe(place([...main.slice(0, 3), ...underneath, [end - 2, -27, -5], [end + 5, -12, 30], [end + 8, 14, 40], [end + 8, 40, 40]], 0, y)), bobbin(end + 8, y + 28, 0))
      + names(y) + arrow(`M 400 ${y + 70} L 620 ${y + 70}`) };
  };
  const back = () => {
    const y = 240;
    const turns = 12, upper = denseWraps(turns, end + 4, -1, 0, 24), stop = end + 4 - turns * DENSE;
    return { height: 340, body: ropes(leader(y), pe(place([...main.slice(0, 3), ...underneath.filter(([x]) => x < stop + 10)], 0, y)), pe(place([...upper, [stop - 2, -34, 60]], 0, y)), bobbin(stop - 2, y - 26, 180))
      + names(y) + arrow(`M ${stop - 70} ${y - 110} L ${stop - 210} ${y - 110}`) };
  };
  const total = 20, left = end - total * DENSE;
  const tie = () => {
    const y = 190;
    return { height: 310, body: ropes(leader(y), pe(place([...main.slice(0, 2), [left - 40, 18, 5], [left + 20, 16, 5]], 0, y)),
      pe(place([...denseWraps(total, end, -1, 0), ...looseHitch(left - 20, 0)], 0, y)))
      + label(110, y + 70, "メインライン", MAIN) + label(900, y - 34, "リーダー", LEADER) + label(left + 10, y - 92, "端糸", MAIN) + arrow(`M ${left - 130} ${y - 76} L ${left - 118} ${y - 138}`) };
  };
  const finish = () => {
    const y = 90, close = hitchedEnd(left + 2, y);
    return { height: 180, body: ropes(thick([[WIDTH + 60, y, 5], [600, y, 5], close.leaderEnd]), pe(close.main), pe(place(denseWraps(total, end, -1, 0), 0, y)), ...close.parts) + names(y) };
  };
  return { "01": load(), "02": out(), "03": back(), "04": tie(), "05": finish() };
}

function sf() {
  const bend = () => {
    const y = 150;
    return { height: 300, body: ropes(thick([[WIDTH + 60, y, 5], [600, y, 5], [240, y, 5]]),
      pe([[-60, y - 80, -30], [240, y - 76, -30], [520, y - 62, -30], [640, y - 34, -30], [672, y, -30], [640, y + 34, -30], [520, y + 62, -30], [240, y + 76, -30]]))
      + label(130, y - 110, "メインライン", MAIN) + label(170, y + 90, "端糸", MAIN) + label(880, y + 66, "リーダー", LEADER) + arrow(`M 400 ${y - 34} L 300 ${y - 34}`) };
  };
  const braid = () => {
    const y = 150, [a, b] = weave(760, 440, 8, y, 26);
    return { height: 300, body: ropes(thick([[WIDTH + 60, y, 5], [600, y, 5], [240, y, 5]]),
      pe([...b, [410, y - 50, 0], [300, y - 76, 0], [100, y - 84, 0], [-60, y - 86, 0]]), pe([...a, [410, y + 50, 0], [340, y + 70, 0], [240, y + 80, 0]]))
      + label(130, y - 116, "メインライン", MAIN) + label(170, y + 106, "端糸", MAIN) + label(880, y + 66, "リーダー", LEADER)
      + arrow(`M 214 ${y - 62} Q 186 ${y} 208 ${y + 44}`) };
  };
  const right = 850, left = 640;
  const passing = (y, a, b, points) => [pe([...a, ...points.map(([x, dy]) => [x, y + dy - 8, -5]), [-60, y - GAP - 8, -5]]), pe([...b, ...points.map(([x, dy]) => [x, y + dy + 8, -5]), [110, y - GAP + 8, -5]])];
  const turns = 4;
  const wrap = () => {
    const y = 200, cx = 380, [b, a] = weave(right, left, 10, y, 19);
    return { height: 420, body: ropes(thick([[WIDTH + 60, y, 5], [700, y, 5], [600, y + 4, 5], ...place(turned(looseUni(turns)), cx, y).slice(1)]), ...passing(y, a, b, [[left - 40, -GAP + 4], [left - 90, -GAP], [cx, -GAP], [200, -GAP]]))
      + label(120, y - 56, "メインライン", MAIN) + label(900, y + 66, "リーダー", LEADER) + label(cx - 206, y - 130, "端糸", LEADER)
      + arrow(`M ${cx + 110} ${y - 100} Q ${cx + 10} ${y - 140} ${cx - 70} ${y - 112}`) };
  };
  const finish = () => {
    const y = 120, cx = 568, [b, a] = weave(right, left, 10, y, 19);
    return { height: 240, body: ropes(thick([[WIDTH + 60, y, 5], [700, y, 5], ...place(turned(tightUni(turns, 40)), cx, y).slice(1)]),
      ...passing(y, a, b, [[cx + 40, -5], [cx, -3], [cx - 70, -8], [cx - 130, -GAP]]))
      + label(120, y - 50, "メインライン", MAIN) + label(900, y + 66, "リーダー", LEADER)
      + arrow(`M 290 ${y + 50} L 160 ${y + 50}`) + arrow(`M 780 ${y - 50} L 900 ${y - 50}`) };
  };
  return { "01": bend(), "02": braid(), "03": wrap(), "04": finish() };
}

function noname() {
  const eight = [[-60, -4, -10], [130, -4, -20], [205, -14, -34], [255, -36, 0], [300, -60, 34], [350, -84, 10], [420, -90, 0], [486, -62, -5], [510, 0, -10], [486, 62, -5], [436, 78, 10], [392, 62, 34],
    [345, 14, 0], [305, -56, -34], [268, -92, 0], [222, -74, 10], [200, -12, 34], [210, 50, 10], [262, 92, 0], [336, 90, -10], [394, 62, -34], [450, 24, 0], [510, 2, 34], [570, 0, 5], [700, 0, 5], [WIDTH + 60, 0, 5]];
  const through = [[-60, 34, -20], [130, 34, -30], [206, 34, -34], [270, 26, 0], [336, 4, 34], [420, -20, 0], [502, -36, -34]];
  const names = (y) => label(104, y + 110, "メインライン", MAIN) + label(900, y + 62, "リーダー", LEADER);
  const figure = (height, y, list, extra) => ({ height, body: ropes(thick(place(eight, 0, y)), ...list) + names(y) + extra });

  const make = () => {
    const y = 130;
    return { height: 250, body: ropes(thick(place(eight, 0, y))) + label(110, y - 36, "端糸", LEADER) + label(900, y + 62, "リーダー", LEADER) };
  };
  const pass = () => {
    const y = 150;
    return figure(270, y, [pe(place([...through, [600, -60, -10], [720, -84, 0]], 0, y))], arrow(`M 590 ${y - 98} L 690 ${y - 118}`));
  };
  const from = 560, to = 800;
  const outward = [...through, [534, -34, 0], ...wrapsFromTop(7, from, to, 0, 21, 40)];
  /** 巻き終わりで掛けたハーフヒッチ。巻きと同じ向きに回るよう、looseHitch を左右に反転して使う */
  const hitch = (y) => looseHitch(0, 0).map(([dx, dy, z]) => [to + 12 - dx * 0.75, y + dy * 0.85, z]);
  /** 締めたハーフヒッチ。x は巻いた部分の右端 */
  const knob = (x, y) => tightHitches(x + 18, 1, y, 22);
  const wrap = () => {
    const y = 150;
    return figure(270, y, [pe(place([...outward, [to + 12, -40, 0], [to + 22, -110, 0]], 0, y))],
      label(to + 90, y - 84, "端糸", MAIN) + arrow(`M ${from + 10} ${y - 70} L ${to - 30} ${y - 70}`));
  };
  const lock = () => {
    const y = 170;
    return { height: 300, body: ropes(thick(place(eight, 0, y)), pe([...place(outward, 0, y), ...hitch(y)]))
      + label(104, y + 110, "メインライン", MAIN) + label(640, y + 70, "リーダー", LEADER) + label(to - 10, y - 90, "端糸", MAIN)
      + arrow(`M ${to + 88} ${y - 70} L ${to + 94} ${y - 140}`) };
  };
  const back = () => {
    const y = 150, turns = 4, stop = to - turns * DENSE;
    return figure(270, y, [pe(place(outward, 0, y)), knob(to + 4, y),
      pe(place([...denseWraps(turns, to + 4, -1, 0, 24), [stop, -50, 60], [stop - 8, -110, 60]], 0, y))],
      label(stop + 60, y - 84, "端糸", MAIN) + arrow(`M ${stop - 40} ${y - 70} L ${stop - 160} ${y - 70}`));
  };
  const wrapped = (y) => [pe(place([...through, [534, -24, -24], [562, -4, -40]], 0, y)),
    pe(place([...denseWraps(13, 770, -1, 0), [534, -20, 0], [504, -14, -34], [420, 6, 0], [348, 26, 34], [280, 50, 0], [222, 62, -34], [160, 64, -30], [70, 66, -30]], 0, y))];
  const retrace = () => {
    const y = 130;
    return { height: 270, body: ropes(thick(place(eight, 0, y)), ...wrapped(y), knob(770, y)) + label(110, y - 36, "端糸", LEADER) + label(900, y + 62, "リーダー", LEADER) + label(110, y + 114, "端糸", MAIN)
      + arrow(`M 330 ${y + 120} L 200 ${y + 120}`) };
  };
  /** 締め込んだ8の字。線の通り道は締める前と同じまま縮める */
  // これ以上縮めると線どうしの間が無くなり、重なり順の区切りが角ばって見える。すき間の白は、奥に敷いた面で隠す
  const SX = 0.4, SY = 0.42;
  const shrunk = (points, cx, y) => points.map(([x, dy, z]) => [cx + (x - 355) * SX, y + dy * SY, z]);
  const eightRight = (cx) => cx + (510 - 355) * SX;
  const eightFill = (cx, y) => part(`<ellipse cx="${cx}" cy="${y}" rx="${140 * SX}" ry="${78 * SY}" fill="${LEADER.core}"/>`, -60);
  // 端糸は本線と同じ通り道を戻る。2本が重なると重なり順が区間ごとに入れ替わり、縁の線が破線のように見えるため、線の太さ以上離して平行に通す
  const mainInside = (cx, y) => shrunk(through.slice(2), cx, y + 8);
  const tagInside = (cx, y) => shrunk(through.slice(2).reverse(), cx, y - 8);
  const tighten = () => {
    const y = 120, cx = 400, start = eightRight(cx) + 19, wrapEnd = start + 13 * DENSE;
    return { height: 230, body: ropes(thick([[-60, y - 34, 5], [140, y - 30, 5], [250, y - 16, -10], ...shrunk(eight.slice(2, -3), cx, y), [eightRight(cx) + 37, y, 5], [WIDTH + 60, y, 5]]),
      pe([[-60, y + 22, -20], [140, y + 22, -20], ...mainInside(cx, y), [start, y - 8, -30]]),
      pe([...denseWraps(13, wrapEnd, -1, y), ...tagInside(cx, y), [200, y + 4, -20], [70, y + 4, -20]]), knob(wrapEnd, y), eightFill(cx, y))
      + label(110, y - 58, "端糸", LEADER) + label(112, y + 88, "メインライン", MAIN) + label(900, y + 62, "リーダー", LEADER)
      + arrow(`M 370 ${y + 86} L 260 ${y + 86}`) + arrow(`M 790 ${y - 46} L 910 ${y - 46}`) };
  };
  const finish = () => {
    // ハーフヒッチは8の字のすぐ左から掛け始める
    const y = 100, right = 412, cx = right + (355 - 200) * SX + 16, start = eightRight(cx) + 19, wrapEnd = start + 13 * DENSE, end = hitchedEnd(right, y);
    return { height: 190, body: ropes(thick([end.leaderEnd, [right - 12, y, 5], ...shrunk(eight.slice(2, -3), cx, y), [eightRight(cx) + 37, y, 5], [WIDTH + 60, y, 5]]),
      pe([...end.main, ...mainInside(cx, y), [start, y - 8, -30]]),
      pe([...denseWraps(13, wrapEnd, -1, y), ...tagInside(cx, y), [right - 12, y - 4, -14]]), knob(wrapEnd, y), eightFill(cx, y), ...end.parts) + label(112, y + 62, "メインライン", MAIN) + label(900, y + 62, "リーダー", LEADER) };
  };
  return { "01": make(), "02": pass(), "03": wrap(), "04": lock(), "05": back(), "06": retrace(), "07": tighten(), "08": finish() };
}

// ---- 針にハリスを結ぶノット ----
// 針は左がフトコロ、右がチモト。ハリスの本線は右から来て、針軸の内側(下側)に沿う

const SHANK = 14, HARISU = 16, SHANK_END = 660;
const harisu = (points) => ({ points, color: LEADER, core: HARISU });

/** yは針軸の中心 */
function hook(y) {
  const wire = `M ${SHANK_END} 0 L 285 0 C 200 0 150 36 150 92 C 150 142 190 168 236 160`;
  const point = "M 232 153 L 262 146 L 248 122 L 288 136 L 330 118 L 268 162 L 238 167 Z";
  const ear = `M ${SHANK_END - 6} -7 L ${SHANK_END + 20} -27 L ${SHANK_END + 32} -10 L ${SHANK_END + 2} 7 Z`;
  const layer = (color, extra) => `<path d="${wire}" fill="none" stroke="${color}" stroke-width="${SHANK + extra}"/>`
    + `<path d="${point} ${ear}" fill="${color}" stroke="${color}" stroke-width="${extra}"/>`;
  return part(`<g transform="translate(0 ${y})" stroke-linejoin="round" stroke-linecap="round">${layer(METAL.edge, 6)}${layer(METAL.core, 0)}</g>`, -10);
}

/** 針軸ごと巻く線。riseが1なら下から手前を上へ、-1なら上から手前を下へ向かう */
function spiral(turns, from, to, cy, radiusY, rise) {
  const count = turns * 16;
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = (i * Math.PI) / 8;
    return [from + ((to - from) * i) / count, cy + rise * radiusY * Math.cos(angle), 40 * Math.sin(angle)];
  });
}

const PITCH = HARISU + EDGE - CORE - 1;
const hookFigure = (height, y, shank, points, extra) => ({ height, body: ropes(hook(y + shank), harisu(place(points, 0, y))) + extra });
const standingName = (y) => label(900, y + 62, "本線", LEADER);

function sotogake() {
  const turns = 5, shank = -11, from = 372, to = 582;
  const start = [[WIDTH + 60, 11, 5], [700, 11, 5], [400, 11, 5], [336, 8, 10], [306, -14, 34], [296, -60, 34], [310, -106, 10], [340, -116, 0], [362, -88, -10], [368, -40, -34], [370, 10, -34]];
  const wraps = spiral(turns, from, to, 0, 40, 1);

  const fold = () => {
    const y = 180;
    return hookFigure(370, y, shank, [...start, [376, 60, -30], [396, 116, -30], [420, 160, -30]],
      standingName(y) + label(490, y + 160, "端糸", LEADER) + arrow(`M 252 ${y - 64} C 256 ${y - 146} 330 ${y - 168} 392 ${y - 130}`));
  };
  const wrap = () => {
    const y = 150;
    return hookFigure(340, y, shank, [...start, ...wraps.slice(0, -3), [588, 44, -34], [600, 88, -34], [618, 134, -34]],
      standingName(y) + label(690, y + 130, "端糸", LEADER) + arrow(`M 390 ${y + 84} L 540 ${y + 84}`));
  };
  const pass = () => {
    const y = 190;
    return hookFigure(380, y, shank, [...start, ...wraps.slice(0, -4), [590, 24, -34], [594, 54, 0], [570, 70, 40], [524, 52, 70], [440, 0, 70], [374, -44, 66], [338, -66, 30], [300, -86, 8], [230, -116, 8], [160, -138, 8]],
      standingName(y) + label(90, y - 130, "端糸", LEADER) + arrow(`M 276 ${y - 142} L 200 ${y - 168}`));
  };
  const finish = () => {
    const y = 140, right = SHANK_END - 22, left = right - turns * PITCH;
    return hookFigure(320, y, shank, [[WIDTH + 60, 11, 5], [760, 11, 5], [left, 11, 5], [left - 26, 8, 12], [left - 44, -14, 36], [left - 38, -44, 36], [left - 18, -52, 0], [left - 6, -28, -34], [left - 2, 8, -38],
      ...spiral(turns, left, right, 0, 31, 1).slice(0, -4), [right + 8, 16, -34], [right + 8, 40, 0], [right - 14, 42, 50], [right - 44, 22, 70], [left + 34, -8, 70], [left - 8, -26, 62], [left - 26, -33, 10], [left - 50, -44, 8], [left - 110, -64, 8], [left - 180, -84, 8]],
      standingName(y) + label(left - 240, y - 70, "端糸", LEADER) + arrow(`M 770 ${y - 34} L 900 ${y - 34}`) + arrow(`M ${left - 62} ${y - 92} L ${left - 138} ${y - 117}`));
  };
  return { "01": fold(), "02": wrap(), "03": pass(), "04": finish() };
}

function uchigake() {
  const turns = 5, shank = -11, from = 570, to = 370;
  const start = [[WIDTH + 60, 11, 5], [700, 11, 5], [400, 11, 5], [364, 11, 2], [344, 4, -30], [316, -24, -34], [304, -80, -30], [322, -146, 0], [380, -194, 0], [454, -206, 0], [526, -190, 0], [572, -146, 0], [584, -92, 10]];

  const loop = () => {
    const y = 260;
    return hookFigure(450, y, shank, [...start, [582, -24, 36], [570, 40, 36], [540, 104, 10], [490, 148, 0]],
      standingName(y) + label(420, y + 162, "端糸", LEADER) + arrow(`M 630 ${y - 100} C 634 ${y - 176} 590 ${y - 216} 520 ${y - 232}`));
  };
  const wrap = () => {
    const y = 230;
    return hookFigure(410, y, shank, [...start, ...spiral(turns, from, to, 0, 40, -1).slice(3, -2), [368, -70, -34], [366, -104, -34], [374, -136, -34]],
      standingName(y) + label(434, y - 120, "端糸", LEADER) + arrow(`M 560 ${y + 84} L 410 ${y + 84}`));
  };
  const pull = () => {
    const y = 160, right = 560, left = right - turns * PITCH;
    return hookFigure(330, y, shank, [[WIDTH + 60, 11, 5], [760, 11, 5], [left, 11, 5], [left - 14, 11, 2], [left - 34, 2, -30], [left - 50, -24, -34], [left - 46, -70, -30], [left - 8, -106, 0], [left + 52, -112, 0], [right - 4, -94, 0], [right + 12, -54, 20],
      ...spiral(turns, right, left, 0, 31, -1).slice(3, -2), [left - 14, -50, -34], [left - 70, -84, -34], [left - 150, -116, -34]],
      standingName(y) + label(left - 210, y - 106, "端糸", LEADER) + arrow(`M 750 ${y - 34} L 880 ${y - 34}`));
  };
  const finish = () => {
    const y = 140, right = SHANK_END - 22, left = right - turns * PITCH;
    return hookFigure(320, y, shank, [[WIDTH + 60, 11, 5], [760, 11, 5], [left, 11, 5], [left - 8, 11, 2], [left - 22, 2, -30], [left - 30, -18, -34], [left - 22, -38, 0], [left, -36, 50], [left + 40, -14, 70], [right - 30, 22, 70], [right - 4, 36, 50], [right + 10, 28, 0], [right + 8, 4, -34], [right + 4, -24, -34],
      ...spiral(turns, right, left, 0, 31, -1).slice(1, -2), [left - 20, -44, -34], [left - 70, -60, -34], [left - 170, -84, -34]],
      standingName(y) + label(left - 230, y - 70, "端糸", LEADER) + arrow(`M 770 ${y - 34} L 900 ${y - 34}`) + arrow(`M ${left - 52} ${y - 96} L ${left - 130} ${y - 115}`));
  };
  return { "01": loop(), "02": wrap(), "03": pull(), "04": finish() };
}

function snell() {
  const shank = -22, outer = 21, inner = -1;
  const standing = (x) => [[WIDTH + 60, outer, 5], [760, outer, 5], [x + 60, outer, 5], [x, outer, 5]];
  /** チモト側の端から、針軸に沿ってハリ先側へ抜ける端糸 */
  const tag = (x) => [[x, -18, -34], [x - 18, -4, -30], [x - 50, inner, 2], [x - 120, inner, 2], [240, inner, 2], [70, inner, 2]];
  const names = (y) => standingName(y + 10) + label(90, y - 36, "端糸", LEADER);
  const bigLoop = [[316, -100, 30], [340, -170, 0], [410, -214, 0], [496, -216, 0], [572, -174, 0], [606, -94, -10], [604, -46, -34], ...tag(594)];

  const loop = () => {
    const y = 270;
    return hookFigure(430, y, shank, [...standing(400), [354, 16, 10], [326, -20, 34], ...bigLoop],
      names(y) + arrow(`M 278 ${y - 100} C 278 ${y - 180} 320 ${y - 226} 390 ${y - 244}`));
  };
  const under = () => {
    const y = 250;
    return hookFigure(410, y, shank, [...standing(440), [412, 36, 0], ...spiral(2, 400, 348, 0, 48, 1).slice(2), [338, 20, 34], [326, -30, 38], ...bigLoop],
      names(y) + arrow(`M 450 ${y - 92} L 370 ${y - 92}`));
  };
  const turns = 7;
  /** ハリ先側へ巻いた2回の上に重ねて、チモト側へ巻き戻した形。after は巻き終わりから先の線 */
  const covered = (left, after) => [...standing(left + 60), [left + 46, 32, 0], ...spiral(1, left + 34, left + 2, 0, 44, 1).slice(2, -2), [left - 12, 38, 10], [left - 12, 0, 50], [left - 7, -34, 40], [left + 1, -48, 22], [left + 12, -46, -22], [left + 18, -16, -40],
    ...spiral(turns, left, left + turns * PITCH, 0, 50, 1).slice(14), ...after];
  const over = () => {
    const y = 210, left = 350, right = left + turns * PITCH;
    return hookFigure(370, y, shank, covered(left, [[right + 10, 10, 50], [right + 18, -50, 40], [right + 10, -110, 10], [right + 34, -156, 0], [right + 80, -154, 0], [right + 108, -106, -10], [right + 104, -48, -34], ...tag(right + 92)]),
      names(y) + arrow(`M 350 ${y - 92} L 470 ${y - 92}`));
  };
  const pull = () => {
    const y = 130, left = 350, right = left + turns * PITCH;
    return hookFigure(290, y, shank, covered(left, [[right + 10, 10, 50], [right + 16, -40, 40], [right + 28, -74, 10], [right + 52, -78, 0], [right + 64, -50, -30], [right + 62, -38, -34], ...tag(right + 50)]),
      names(y) + arrow(`M 320 ${y - 62} L 196 ${y - 62}`));
  };
  const finish = () => {
    const y = 110, right = SHANK_END - 30, left = right - turns * PITCH;
    return hookFigure(270, y, shank, covered(left, [[right + 6, 20, 46], [right + 8, -28, 46], [right + 8, -52, 0], [right + 12, -30, -34], [right + 10, 0, -34], [right - 20, inner, 2], [left, inner, 2], [240, inner, 2], [70, inner, 2]]),
      names(y) + arrow(`M 320 ${y - 62} L 196 ${y - 62}`) + arrow(`M 770 ${y - 22} L 900 ${y - 22}`));
  };
  return { "01": loop(), "02": under(), "03": over(), "04": pull(), "05": finish() };
}

// ---- ロープワーク ----
// 1本のロープは青、2本をつなぐ記事は青と水色で描く。リング・杭・クリートは灰色で、名前の字は付けない

/** 縦向きに考えた点を、上が右を向くように回す。元綱が右へ出る横長の図になる */
const toRight = (points, cx, cy) => points.map(([x, y, z]) => [cx - y, cy + x, z]);
const scaled = (points, s) => points.map(([x, y, z]) => [x * s, y * s, z]);

/** 正面から見たリング。ロープは手前(z>0)と奥(z<-20)を通す */
const ringOf = (cx, cy, radius = 56) => ({
  points: Array.from({ length: 35 }, (_, i) => {
    const angle = (i * Math.PI) / 16;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle), -10];
  }),
  color: METAL, core: 14,
});

const rope = (points) => ({ points, color: MAIN });
const arrowPath = (points) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")}`;
/** 3点を通る曲がった矢印。中の点は曲がり具合を決める制御点 */
const arrowCurve = ([a, b, c]) => `M ${a[0]} ${a[1]} Q ${b[0]} ${b[1]} ${c[0]} ${c[1]}`;

function moyai() {
  const cx = 600;
  /** リングを通って戻る部分。leg は輪の側、back は端の側の、縦向きの図での横の位置 */
  const throughRing = (leg, back) => [[leg, 230, 0], [50, 360, 0], [30, 414, 5], [18, 470, -20], [12, 526, -34], [0, 556, -10],
    [-14, 546, 20], [-20, 526, 30], [-24, 470, 30], [-28, 414, 30], [back, 330, 10], [back, 200, 0]];
  // 小さな輪(6の字)。元綱が下、輪の側のロープが上になって交差する
  const hole = [[0, -110, 0], [0, -70, -5], [2, -42, -32], [24, -30, -10], [40, -2, 0], [30, 30, 0], [0, 42, 0], [-30, 30, 0], [-40, 0, 0],
    [-28, -28, 10], [-4, -42, 10], [20, -46, 10], [48, -40, 0], [66, -14, 0], [72, 30, 0], [72, 110, 0]];
  const up = [[-30, 110, 0], [-22, 70, 0], [-14, 40, -34], [-12, 0, 0], [-14, -36, 34], [-24, -70, 20]];
  const around = [[-24, -100, 0], [0, -122, -34], [24, -100, 0], [24, -70, 34], [16, -44, 34], [14, -10, 30], [14, 20, 0], [16, 42, -34],
    [24, 80, -10], [32, 140, 0], [34, 200, 0]];
  const standing = [[0, -460, 0], [0, -300, 0]];

  const draw = (height, cy, points, extra) => ({
    height, body: ropes(ringOf(cx - 470, cy), rope(toRight(points, cx, cy))) + extra,
  });
  const at = (cy, points) => toRight(points.map(([x, y]) => [x, y, 0]), cx, cy);
  const names = (cy, tagX, tagY) => label(900, cy - 34, "元綱", MAIN) + label(tagX, tagY, "端", MAIN);

  const pass = () => {
    const cy = 130;
    return draw(260, cy, [...standing, [0, -100, 0], ...throughRing(36, -44), [-44, 150, 0], [-44, 110, 0]],
      names(cy, 530, cy - 30) + arrow(arrowPath(at(cy, [[-90, 300], [-90, 150]]))));
  };
  const s = 1.6, loose = (points) => scaled(points, s);
  const loop = () => {
    const cy = 150;
    return draw(310, cy, [...standing, ...loose(hole), ...throughRing(72 * s, -30 * s), [-30 * s, 150, 0], [-30 * s, 120, 0]],
      names(cy, 470, cy - 75));
  };
  const up1 = () => {
    const cy = 150;
    return draw(310, cy, [...standing, ...loose(hole), ...throughRing(72 * s, -30 * s), ...loose(up), [-26 * s, -110 * s, 20]],
      names(cy, 720, cy - 75) + arrow(arrowCurve(at(cy, [[-60, -200], [0, -290], [60, -200]]))));
  };
  const back = () => {
    const cy = 150;
    return draw(310, cy, [...standing, ...loose(hole), ...throughRing(72 * s, -30 * s), ...loose(up), ...loose(around)],
      names(cy, 320, cy + 22) + arrow(arrowPath(at(cy, [[84, 160], [84, 300]]))));
  };
  const t = 1.25, tight = (points) => scaled(points, t);
  const finish = () => {
    const cy = 120;
    return draw(290, cy, [...standing, ...tight(hole), ...throughRing(72 * t, -30 * t), ...tight(up), ...tight(around)],
      label(900, cy + 66, "元綱", MAIN) + label(320, cy + 18, "端", MAIN)
      + arrow(arrowPath(at(cy, [[-50, -250], [-50, -380]]))) + arrow(arrowPath(at(cy, [[135, 120], [135, 240]]))));
  };
  return { "01": pass(), "02": loop(), "03": up1(), "04": back(), "05": finish() };
}

/** 横向きの棒。ロープは手前(z>0)と奥(z<-20)を通り、奥の線は棒に隠れる */
const rail = (y, half = 22) => part(`<rect x="-20" y="${y - half}" width="${WIDTH + 40}" height="${half * 2}" fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3"/>`, -10);
/** 縦向きの杭 */
const post = (x, height, half = 32) => part(`<rect x="${x - half}" y="-20" width="${half * 2}" height="${height + 40}" fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3"/>`, -10);

function makimusubi() {
  const cx = 500;
  // 横の位置だけを k 倍して広げる。締めた図は k を小さくする
  const first = (k) => [[20 * k, 320, 5], [20 * k, 140, 8], [20 * k, 50, 15], [20 * k, 20, 15], [21 * k, -20, 12], [23 * k, -35, 0],
    [28 * k, -25, -30], [32 * k, 0, -40], [38 * k, 25, -30], [44 * k, 35, 0]];
  const cross = (k) => [[36 * k, 30, 30], [20 * k, 18, 40], [7 * k, 0, 42], [-8 * k, -18, 40], [-22 * k, -30, 30], [-30 * k, -35, 0],
    [-26 * k, -25, -30], [-22 * k, 0, -40], [-18 * k, 25, -30], [-14 * k, 35, 0]];
  const tuck = (k) => [[-10 * k, 28, 10], [-6 * k, 10, 12], [-2 * k, -10, 12], [3 * k, -30, 10], [6 * k, -45, 8], [10 * k, -100, 5], [12 * k, -320, 5]];
  const draw = (cy, points, extra) => ({ height: 400, body: ropes(rope(place(points, cx, cy))) + rail(cy) + extra });
  const k = 3;
  const one = () => {
    const cy = 170;
    return { height: 400, body: ropes(rope(place([...first(k), [48 * k, 70, 10], [56 * k, 150, 8], [60 * k, 190, 8]], cx, cy)), rail(cy))
      + label(cx + 20 * k - 70, cy + 190, "元綱", MAIN) + label(cx + 56 * k + 60, cy + 175, "端", MAIN)
      + arrow(arrowCurve([[cx + 80 * k, cy + 140], [cx + 80 * k, cy - 70], [cx + 10 * k, cy - 110]])) };
  };
  const two = () => {
    const cy = 170;
    return { height: 400, body: ropes(rope(place([...first(k), ...cross(k), [-16 * k, 70, 10], [-22 * k, 150, 8], [-24 * k, 190, 8]], cx, cy)), rail(cy))
      + label(cx + 20 * k + 70, cy + 190, "元綱", MAIN) + label(cx - 24 * k - 50, cy + 175, "端", MAIN)
      + arrow(arrowCurve([[cx - 50 * k, cy + 150], [cx - 50 * k, cy - 30], [cx - 2 * k, cy - 110]])) };
  };
  const done = (kk, cy, extra) => ({ height: 400, body: ropes(rope(place([...first(kk), ...cross(kk), ...tuck(kk)], cx, cy)), rail(cy)) + extra });
  const pass = () => done(k, 200, label(cx + 20 * k + 70, 390, "元綱", MAIN) + label(cx + 12 * k + 60, 50, "端", MAIN)
    + arrow(`M ${cx + 12 * k - 60} 110 L ${cx + 12 * k - 60} 20`));
  const t = 1.7;
  const finish = () => done(t, 200, label(cx - 40, 390, "元綱", MAIN) + label(cx + 12 * t + 60, 50, "端", MAIN)
    + arrow(`M ${cx - 70} 110 L ${cx - 70} 20`) + arrow(`M ${cx + 110} 290 L ${cx + 110} 380`));
  return { "01": one(), "02": two(), "03": pass(), "04": finish() };
}

function figure8() {
  // 重なり順の区切りごとに線に継ぎ目が出るため、交差する所以外のzは10にそろえる
  const knot = [[1060, 0, 10], [700, 0, 10], [585, 0, 10], [540, 0, 10], [520, 0, -30], [500, 0, 10], [440, 0, 10], [405, -6, 10],
    [370, -36, 10], [372, -84, 10], [420, -110, 10], [485, -96, 10], [506, -66, 10], [512, -45, -30], [516, -20, 10], [520, 0, 30], [528, 40, 10],
    [555, 68, 10], [588, 52, 10], [585, 0, -30], [575, -40, 10], [545, -52, 10], [512, -46, 34], [480, -36, 10], [455, -18, 10], [440, 0, -30],
    [425, 40, 10], [400, 75, 10], [360, 95, 10]];
  // 結び目の中心から広げる。右端の元綱は動かさない
  const grow = (points, s) => points.map(([x, y, z]) => (x > 650 ? [x, y, z] : [480 + (x - 480) * s, y * s, z]));
  const names = (cy, tag) => label(900, cy - 34, "元綱", MAIN) + label(tag[0], cy + tag[1], "端", MAIN);
  const s = 1.6;
  const at = (x, y, cy) => [480 + (x - 480) * s, cy + y * s];
  const figure = (height, cy, upto, tip, extra) => ({ height, body: ropes(rope(place(grow([...knot.slice(0, upto), ...tip], s), 0, cy))) + extra });
  const loop = () => {
    const cy = 200, [x, y] = at(580, 58, cy);
    return figure(360, cy, 19, [[580, 58, 10]], names(cy, [x - 10, 140])
      + arrow(arrowCurve([[x + 70, y - 20], [x + 140, y - 120], [x + 70, y - 220]])));
  };
  const around = () => {
    const cy = 200, [x, y] = at(560, -56, cy);
    return figure(360, cy, 23, [[560, -56, 10]], names(cy, [x + 50, -130]) + arrow(`M ${x - 60} ${y - 50} L ${x - 170} ${y - 40}`));
  };
  const through = () => {
    const cy = 200, [x, y] = at(360, 95, cy);
    return figure(380, cy, knot.length, [], names(cy, [x - 40, 160]) + arrow(`M ${x + 40} ${y + 50} L ${x - 90} ${y + 50}`));
  };
  const finish = () => {
    const cy = 120;
    return { height: 230, body: ropes(rope(place(grow(knot, 0.8), 0, cy))) + label(900, cy - 34, "元綱", MAIN) + label(330, cy + 100, "端", MAIN)
      + arrow(`M 760 ${cy + 50} L 900 ${cy + 50}`) + arrow(`M 400 ${cy + 120} L 260 ${cy + 120}`) };
  };
  return { "01": loop(), "02": around(), "03": through(), "04": finish() };
}

function futamusubi() {
  const cx = 760, R = 45;
  /** 杭に巻く部分。a=0が杭の左の縁、π/2が手前、3π/2が奥 */
  const wraps = (cy, turns, y0, y1) => Array.from({ length: turns * 8 + 1 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return [cx - R * Math.cos(a), cy + y0 + ((y1 - y0) * i) / (turns * 8), 40 * Math.sin(a)];
  });
  /** ひと結び。x はひと結びの右の端、y は元綱の高さ */
  const hitch = (x, y, h = 1) => [[x - 10, y - 62 * h, 0], [x - 40, y - 58 * h, 10], [x - 52, y - 30 * h, -30], [x - 52, y - 8, 0], [x - 50, y, 34],
    [x - 46, y + 40 * h, 10], [x - 26, y + 62 * h, 0], [x, y + 44 * h, -10], [x + 4, y, -34], [x - 2, y - 22 * h, 0], [x - 26, y - 34 * h, 20],
    [x - 52, y - 36 * h, 34], [x - 84, y - 36 * h, 10]];
  const standing = (cy) => [[-60, cy + 30, 5], [300, cy + 30, 5], [cx - R - 20, cy + 30, 5]];
  const out = (cy) => [[cx - R - 24, cy - 30, 10], [cx - 110, cy - 34, 5]];
  const figure = (height, cy, points, extra) => ({ height, body: ropes(rope(points), post(cx, height)) + extra });
  const names = (cy) => label(110, cy + 90, "元綱", MAIN);
  const turn = () => {
    const cy = 140;
    return figure(260, cy, [...standing(cy), ...wraps(cy, 2, 30, -30), ...out(cy), [cx - 200, cy - 36, 5]],
      names(cy) + label(cx - 240, cy - 26, "端", MAIN) + arrow(`M ${cx - 130} ${cy - 90} L ${cx - 260} ${cy - 90}`));
  };
  const h1 = 520, h2 = 360;
  const half = () => {
    const cy = 150;
    return figure(290, cy, [...standing(cy), ...wraps(cy, 2, 30, -30), ...out(cy), ...hitch(h1, cy + 30), [h1 - 150, cy - 6, 5]],
      names(cy) + label(h1 - 190, cy + 4, "端", MAIN) + arrow(`M ${h1 - 120} ${cy - 60} L ${h1 - 230} ${cy - 60}`));
  };
  const twice = () => {
    const cy = 150;
    return figure(290, cy, [...standing(cy), ...wraps(cy, 2, 30, -30), ...out(cy), ...hitch(h1, cy + 30), ...hitch(h2, cy + 30), [h2 - 150, cy - 6, 5]],
      names(cy) + label(h2 - 190, cy + 4, "端", MAIN));
  };
  const finish = () => {
    const cy = 140, a = cx - 95, b = a - 70;
    return figure(270, cy, [...standing(cy), ...wraps(cy, 2, 30, -30), [cx - R - 24, cy - 30, 10], ...hitch(a, cy + 30, 0.7).slice(1), ...hitch(b, cy + 30, 0.7).slice(1), [b - 150, cy - 2, 5]],
      names(cy) + label(b - 190, cy + 8, "端", MAIN) + arrow(`M ${b - 120} ${cy + 90} L ${b - 250} ${cy + 90}`));
  };
  return { "01": turn(), "02": half(), "03": twice(), "04": finish() };
}

function ikari() {
  const cx = 500, B = 230, k = 2.6;
  // 左右を反転して描く。記事の手順(端を左から通す)と向きをそろえるため
  const flip = (points) => points.map(([x, y, z]) => [cx - x, B + y, z]);
  // 巻き付ける下の辺がまっすぐな、角の丸いリング
  const ring = part(`<rect x="${cx - 160}" y="${B - 200}" width="320" height="200" rx="80" fill="none" stroke="${METAL.edge}" stroke-width="32"/>`
    + `<rect x="${cx - 160}" y="${B - 200}" width="320" height="200" rx="80" fill="none" stroke="${METAL.core}" stroke-width="26"/>`, -10);
  // リングの棒が太いため、巻き付けの部分は縦にも広げる
  const wide = (points) => points.map(([x, y, z]) => [x * k, Math.abs(y) <= 32 ? y * 1.3 : y, z]);
  const turn1 = wide([[40, 420, 10], [40, 120, 10], [40, 40, 10], [40, 0, 30], [40, -22, 20], [38, -32, 10], [32, -24, -30], [28, 0, -40], [22, 22, -30], [16, 32, 10]]);
  const turn2 = wide([[14, 0, 30], [14, -22, 20], [12, -32, 10], [6, -24, -30], [0, 0, -40], [-6, 22, -30], [-12, 32, 10]]);
  const tuck = wide([[-14, 60, 10], [0, 100, 10], [40, 108, 34], [70, 104, 10], [86, 70, 10], [78, 26, 10], [56, 10, 10], [40, 8, 10], [14, 8, 10],
    [-14, 10, 10], [-44, 16, 10], [-70, 40, 10]]);
  const hitch = wide([[-80, 100, 10], [-60, 150, -30], [-25, 168, 10], [40, 176, 34], [70, 182, 10], [80, 204, 10], [64, 222, 10], [40, 224, -34],
    [10, 214, 10], [-20, 192, 20], [-40, 160, 34], [-50, 120, 10]]);
  const figure = (height, points, extra) => ({ height, body: ropes(ring, rope(flip(points))) + extra });
  const at = ([x, y]) => [cx - x * k, B + y];
  const names = (height) => label(cx - 40 * k - 60, height - 24, "元綱", MAIN);
  const once = () => figure(420, [...turn1, ...wide([[10, 60, 10], [0, 110, 10], [-6, 150, 10]])],
    names(420) + label(...at([-30, 160]), "端", MAIN) + arrow(arrowCurve([at([-30, 120]), at([-40, -60]), at([5, -90])])));
  const twice = () => figure(420, [...turn1, ...turn2, ...wide([[-14, 70, 10], [-20, 120, 10], [-24, 150, 10]])],
    names(420) + label(...at([-50, 160]), "端", MAIN) + arrow(arrowCurve([at([-40, 130]), at([10, 190]), at([70, 140])])));
  const pass = () => figure(420, [...turn1, ...turn2, ...tuck, ...wide([[-90, 70, 10], [-100, 100, 10]])],
    names(420) + label(...at([-100, 140]), "端", MAIN) + arrow(`M ${at([-30, -50]).join(" ")} L ${at([-80, -50]).join(" ")}`));
  const half = () => figure(520, [...turn1, ...turn2, ...tuck, ...hitch, ...wide([[-60, 90, 10], [-66, 70, 10]])],
    names(520) + label(...at([-100, 130]), "端", MAIN));
  return { "01": once(), "02": twice(), "03": pass(), "04": half() };
}

/** 上から見たクリート。両端のツノの下をロープが通る(z<-20) */
const cleat = (cx, cy) => part(`<g fill="${METAL.core}" stroke="${METAL.edge}" stroke-width="3">`
  + `<rect x="${cx - 90}" y="${cy - 36}" width="180" height="72" rx="18"/><rect x="${cx - 210}" y="${cy - 22}" width="420" height="44" rx="22"/></g>`, -10);

function cleatHitch() {
  const cx = 520, cy = 300;
  const line = [[-640, -260, 10], [-200, -180, 10], [0, -80, 10], [60, -54, 10], [100, -51, 10]];
  const base = [[125, -40, -30], [135, 0, -30], [125, 40, -30], [100, 51, 10], [0, 52, 10], [-100, 51, 10], [-125, 40, -30], [-135, 0, -30],
    [-125, -40, -30], [-100, -52, 10]];
  const first = [[-80, -48, 20], [-50, -30, 30], [0, 0, 34], [50, 30, 30], [90, 48, 30], [150, 56, 30], [172, 44, 10], [180, 20, -30],
    [180, -20, -30], [170, -46, 10]];
  const back = [[130, -56, 30], [90, -48, 40]];
  const second = [[50, -30, 60], [0, 0, 62], [-50, 30, 60], [-90, 48, 40], [-150, 56, 30], [-172, 44, 10], [-180, 20, -30], [-180, -20, -30], [-166, -48, 10]];
  const lock = [[-140, -56, 20], [-110, -40, 30], [-60, -8, 30], [-20, 18, 30], [30, 48, 30], [70, 70, 10], [110, 100, 10]];
  const figure = (points, extra) => ({ height: 470, body: ropes(cleat(cx, cy), rope(place(points, cx, cy))) + label(120, 150, "元綱", MAIN) + extra });
  const at = ([x, y]) => [cx + x, cy + y];
  const around = () => figure([...line, ...base, [-122, -70, 10], [-150, -92, 10]],
    label(...at([-190, -100]), "端", MAIN) + arrow(arrowCurve([at([-250, -20]), at([-120, 110]), at([80, 120])])));
  const cross = () => figure([...line, ...base, ...first.slice(0, 6), [200, 80, 10], [220, 110, 10]],
    label(...at([260, 130]), "端", MAIN) + arrow(arrowCurve([at([270, 80]), at([320, 0]), at([250, -80])])));
  const eight = () => figure([...line, ...base, ...first, [130, -80, 10], [100, -120, 10]],
    label(...at([150, -120]), "端", MAIN) + arrow(arrowCurve([at([60, -150]), at([-40, -170]), at([-150, -140])])));
  // 輪を作り、端側のロープが下になる向きに返した形。この輪を左のツノに掛ける
  const loopReady = () => figure([...line, ...base, ...first, ...back, ...second.slice(0, 5), [-250, 70, 10], [-320, 40, 10], [-332, -10, 10],
    [-292, -52, 10], [-242, -32, 10], [-234, 20, 10], [-238, 64, -30], [-232, 110, 10], [-214, 150, 10]],
    label(...at([-170, 160]), "端", MAIN) + arrow(arrowCurve([at([-310, -80]), at([-250, -140]), at([-200, -50])])));
  const done = () => figure([...line, ...base, ...first, ...back, ...second, ...lock],
    label(...at([150, 100]), "端", MAIN) + arrow(`M ${at([90, 130]).join(" ")} L ${at([150, 170]).join(" ")}`));
  return { "01": around(), "02": cross(), "03": eight(), "04": loopReady(), "05": done() };
}

const THIN = { ...LEADER };
function tsunagi() {
  const thickRope = (points) => ({ points, color: MAIN, core: 26 });
  const thinRope = (points) => ({ points, color: THIN, core: 16 });
  const bight = [[-60, 40, 10], [300, 40, 10], [520, 40, 10], [570, 36, 10], [596, 14, 10], [596, -14, 10], [570, -36, 10], [520, -40, 10], [300, -40, 10], [250, -40, 10]];
  const enter = [[1060, 0, 10], [760, 0, 10], [640, 0, 10], [600, 0, -30], [570, 0, 20], [540, 0, 40], [500, 0, 40], [470, -4, 40], [455, -20, 34],
    [452, -40, 34], [450, -70, 20], [430, -92, 10], [400, -80, 10], [392, -40, -34], [390, 0, -30], [392, 40, -34], [400, 80, 10], [440, 100, 10],
    [500, 95, 10], [520, 70, 10]];
  const tuck = [[524, 40, 24], [524, 16, 20], [524, 0, 10], [524, -16, 20], [524, -40, 34]];
  const names = (cy) => label(110, cy + 90, "太いロープ", MAIN) + label(880, cy - 30, "細いロープ", THIN);
  const figure = (height, cy, thin, extra) => ({ height, body: ropes(thickRope(place(bight, 0, cy)), thinRope(place(thin, 0, cy))) + names(cy) + extra });
  const start = () => figure(250, 120, [[1060, 0, 10], [800, 0, 10], [700, 0, 10]], arrow(arrowCurve([[690, 160], [640, 190], [610, 140]])));
  const wrap = () => figure(330, 160, [...enter, [530, 50, 10]], arrow(arrowCurve([[560, 280], [600, 200], [560, 150]])));
  const single = () => figure(330, 170, [...enter, ...tuck, [526, -80, 20], [530, -130, 10]], label(700, 60, "細いロープの端", THIN));
  const tight = () => {
    const cy = 110, s = 0.75, shrink = (points) => points.map(([x, y, z]) => [x > 700 || x < 300 ? x : 500 + (x - 500) * s, y * s, z]);
    return { height: 220, body: ropes(thickRope(place(shrink(bight), 0, cy)), thinRope(place(shrink([...enter, ...tuck, [526, -70, 20], [530, -100, 10]]), 0, cy)))
      + label(110, cy + 80, "太いロープ", MAIN) + label(880, cy - 30, "細いロープ", THIN) + arrow(`M 250 ${cy - 70} L 120 ${cy - 70}`) + arrow(`M 760 ${cy + 40} L 890 ${cy + 40}`) };
  };
  // 二重つなぎ。1回目に通した端を、もう一度太いロープの輪に巻き付けて同じすき間に通す
  const second = [[526, -80, 34], [500, -114, 10], [420, -120, 10], [366, -96, 10], [360, -40, -34], [358, 0, -30], [360, 40, -34], [370, 100, 10],
    [430, 124, 10], [520, 122, 10], [552, 90, 10], [556, 40, 24], [556, 16, 20], [556, 0, 10], [556, -16, 20], [556, -40, 34], [558, -90, 20], [560, -150, 10]];
  const double = () => figure(360, 190, [...enter, ...tuck, ...second], label(740, 70, "細いロープの端", THIN));
  return { "01": start(), "02": wrap(), "03": single(), "04": tight(), "05": double() };
}

function honmusubi() {
  const right = { ...LEADER };
  // 青の輪の中を水色の2本が手前に通り、水色の輪は青の2本の奥を回る。どちらのロープも、2本が同じ側に出る
  const blue = [[-60, -40, 0], [300, -40, 0], [560, -40, 0], [600, -32, 0], [622, 0, -10], [600, 32, 0], [560, 40, 0], [300, 40, 0], [180, 40, 0]];
  const light = [[1060, 18, 30], [700, 18, 30], [560, 18, 30], [480, 18, 30], [450, 40, 30], [430, 62, 10], [400, 66, -30], [376, 40, -30],
    [372, 0, -30], [376, -40, -30], [400, -66, -30], [430, -62, 10], [450, -40, 30], [480, -18, 30], [560, -18, 30], [700, -18, 30], [820, -18, 30]];
  const figure = (height, cy, s, extra) => {
    const shrink = (points) => points.map(([x, y, z]) => [x > 760 || x < 240 ? x : 500 + (x - 500) * s, y * s, z]);
    return { height, body: ropes(rope(place(shrink(blue), 0, cy)), { points: place(shrink(light), 0, cy), color: right }) + extra };
  };
  const loose = () => figure(240, 120, 1, label(110, 60, "左のロープ", MAIN) + label(890, 200, "右のロープ", right));
  const tight = () => figure(220, 110, 0.7, label(110, 54, "左のロープ", MAIN) + label(890, 186, "右のロープ", right)
    + arrow("M 300 150 L 170 150") + arrow("M 700 70 L 830 70"));
  return { "01": loose(), "02": tight() };
}

/** 締めた結び目。小さくて線の通り道は描けないため、形だけにする */
const ropeKnot = (x, y) => part(`<g stroke-linecap="round"><ellipse cx="${x}" cy="${y}" rx="38" ry="32" fill="${MAIN.core}" stroke="${MAIN.edge}" stroke-width="3"/>`
  + [-14, 4, 22].map((dx) => `<path d="M ${x + dx - 10} ${y + 24} L ${x + dx + 4} ${y - 24}" stroke="${MAIN.edge}" stroke-width="3"/>`).join("") + "</g>", 70);

function nankin() {
  const standing = [[1060, -50, 10], [800, -50, 10], [720, -50, 10]];
  const middle = [[660, -62, 10], [590, -80, 10], [530, -76, 10], [500, -50, 10], [530, -24, 10], [590, -20, 10], [660, -38, 10]];
  const work = [[650, -36, 10], [620, 10, 10], [540, 40, 10], [300, 44, 10], [150, 44, 10], [116, 42, 5], [80, 40, -20], [46, 34, -34], [30, 20, -10],
    [44, 6, 20], [80, 2, 30], [116, 0, 30], [160, 0, 10], [300, 0, 10], [480, 0, 10], [540, -4, 10], [560, -25, -30], [566, -50, 10],
    [562, -76, 34], [550, -100, 10], [520, -112, 10]];
  const hitch = (x, y) => [[x - 10, y - 62, 10], [x - 40, y - 58, 10], [x - 52, y - 30, -30], [x - 52, y - 8, 10], [x - 50, y, 34],
    [x - 46, y + 40, 10], [x - 26, y + 62, 10], [x, y + 44, 10], [x + 4, y, -34], [x - 2, y - 22, 10], [x - 26, y - 34, 20],
    [x - 52, y - 36, 34], [x - 84, y - 36, 10]];
  const figure = (height, cy, tail, extra) => ({ height, body: ropes(ringOf(80, cy + 20, 36),
    rope(place([...standing, ...middle], 0, cy)), rope(place([...work, ...tail], 0, cy)), ropeKnot(700, cy - 48)) + label(900, cy - 84, "元綱", MAIN) + extra });
  const pull = () => figure(280, 160, [[470, -108, 10], [430, -104, 10]],
    label(390, 70, "端", MAIN) + label(720, 60, "途中の輪", MAIN) + arrow("M 400 100 L 270 100"));
  const done = () => figure(300, 170, [[460, -100, 10], [410, -70, 10], ...hitch(400, 22), ...hitch(290, 22), [190, -20, 10], [180, -50, 10]],
    label(150, 120, "端", MAIN));
  return { "01": pull(), "02": done() };
}

const ARTICLES = {
  ropework_moyai: moyai, ropework_makimusubi: makimusubi, ropework_figure8: figure8, ropework_futamusubi: futamusubi,
  ropework_ikari: ikari, ropework_cleat: cleatHitch, ropework_tsunagi: tsunagi, ropework_honmusubi: honmusubi, ropework_nankin: nankin,
  knot_densha: densha, knot_uni: uni, knot_clinch: clinch, knot_hangman: hangman, knot_palomar: palomar,
  knot_blood: blood, knot_surgeon: surgeon, knot_figure8loop: figure8loop, knot_chichiwa: chichiwa,
  knot_fg: fg, knot_pr: pr, knot_sf: sf, knot_noname: noname,
  knot_sotogake: sotogake, knot_uchigake: uchigake, knot_snell: snell,
};

// ---- 書き出し ----

const page = ({ height, body }) => `<!doctype html><meta charset="utf-8">
<style>body{margin:0;background:#fff}svg{display:block}text{font-family:"BIZ UDPGothic","Yu Gothic",sans-serif}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}">
<defs><marker id="head" markerWidth="5" markerHeight="5" refX="1.5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5z" fill="${ARROW}"/></marker></defs>
${body}</svg>`;

const work = join(tmpdir(), "draw_knots");
mkdirSync(work, { recursive: true });
const targets = process.argv[2] ? [process.argv[2]] : Object.keys(ARTICLES);
for (const article of targets) {
  if (!ARTICLES[article]) throw new Error(`図の定義がない: ${article}`);
  const category = article.split("_")[0];
  const output = join(ROOT, "image_inbox", category, article);
  mkdirSync(output, { recursive: true });
  for (const [name, figure] of Object.entries(ARTICLES[article]())) {
    const html = join(work, `${article}_${name}.html`);
    writeFileSync(html, page(figure));
    execFileSync(CHROME, [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${join(work, "profile")}`,
      `--force-device-scale-factor=${SCALE}`, `--window-size=${WIDTH},${figure.height}`,
      `--screenshot=${join(output, `${name}.png`)}`, `file:///${html.replaceAll("\\", "/")}`,
    ], { stdio: "ignore" });
    console.log(`image_inbox/${category}/${article}/${name}.png`);
  }
}
