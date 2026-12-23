/*
 * wikiのサムネの背景(カテゴリごと、文字なし)を描き、out/bg/<カテゴリ>.png へ書き出す。試作。
 * 使い方: node draw_bg.mjs [カテゴリ]
 * 全カテゴリ共通で四角い枠線を引き、中央にイラストを1〜2点置く。イラストは1色の淡い色で描き、タイトルの背景にする。
 * 色はカテゴリごとに TONES で変える。compose.py の CATEGORY の色と合わせる。
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "out", "bg");
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const W = 1200;
const H = 630;
const FRAME_INSET = 22;
const FRAME_WIDTH = 12;

// paper: 地の色、ink: イラストの色(地より少しだけ濃い同系色)、frame: 枠線
// beginner だけは初心者マークの色合いで、枠線の上と左を frame2(黄)、右と下を frame(緑)にする
const TONES = {
  knot: { paper: "#f2f8fe", ink: "#cde2f7", frame: "#1c93e5" },
  safety: { paper: "#fff8ee", ink: "#fbe0bd", frame: "#ef8a17" },
  species: { paper: "#eef1f4", ink: "#d5dee6", frame: "#4a6076" },
  category: { paper: "#e6f5f3", ink: "#c3e5df", frame: "#0b8577" },
  manner: { paper: "#fdeef3", ink: "#f6d0de", frame: "#cc3f70" },
  beginner: { paper: "#fff9dc", ink: "#d0e9c6", frame: "#2e9e46", frame2: "#ffd100" },
  ropework: { paper: "#f3eefb", ink: "#ded2f1", frame: "#7650b8" },
};

/** 1色の線。下に地の色で縁取りを敷き、重なった線の前後が分かるようにする */
const stroke = (d, t, w) =>
  `<path d="${d}" fill="none" stroke="${t.paper}" stroke-width="${w + 14}" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" fill="none" stroke="${t.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** 地の色の縁取りを付けた塗りの形 */
const shape = (d, t, rim = 14) => `<path d="${d}" fill="${t.ink}" stroke="${t.paper}" stroke-width="${rim}" stroke-linejoin="round" paint-order="stroke"/>`;
/** 縁取りの無い1色の線 */
const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function knot(t) {
  // ラインを結んだ釣り針を、曲がりを左下、環(アイ)を右上にして斜めに置く。座標は軸を縦にした向きで書き、45度回す
  // 針は縁取りを付けず、軸・針先・返し・環を1つの形につなげる。重ねるラインにだけ縁取りを付ける
  const shank = `<path d="M 0 -228 L 0 150 C 0 270, -170 270, -170 150 L -170 40" fill="none" stroke="${t.ink}" stroke-width="44" stroke-linejoin="round"/>`;
  // 針先は外側の線をまっすぐ伸ばし、内側だけを細らせる。返しは内側の斜面から曲がりの方へ向ける
  const point = `<path d="M -192 44 L -190 -50 L -148 44 Z" fill="${t.ink}"/>`;
  const barb = `<path d="M -176 -20 L -126 52 L -161 24 Z" fill="${t.ink}"/>`;
  const eye = `<circle cx="0" cy="-258" r="30" fill="none" stroke="${t.ink}" stroke-width="24"/>`;
  // 結んだライン: 環を通し、軸に巻き付けて、端糸を少し出す
  const main = stroke("M 420 -300 C 220 -420, 40 -370, 0 -262 L -20 -188", t, 12);
  const coils = [-184, -162, -140, -118, -96].map((y) => stroke(`M -34 ${y - 8} L 34 ${y + 10}`, t, 13)).join("");
  const tail = stroke("M 30 -84 C 56 -74, 78 -52, 84 -20", t, 12);
  return `<g transform="translate(650 300) rotate(45) scale(1.1)">${shank}${point}${barb}${eye}${main}${coils}${tail}</g>`;
}

function safety(t) {
  // 浮き輪を中央に1つ
  const cx = 600, cy = 315, r = 165;
  const segments = [0, 90, 180, 270].map((a) => `<line x1="${cx}" y1="${cy - r - 50}" x2="${cx}" y2="${cy - r + 50}" stroke="${t.paper}" stroke-width="12" transform="rotate(${a + 45} ${cx} ${cy})"/>`).join("");
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.ink}" stroke-width="80"/>${segments}`
    + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.paper}" stroke-width="7" stroke-dasharray="26 18"/>`;
}

function species(t) {
  // 特定の種と分からない形の魚を1匹
  return shape("M250 318C340 190 520 150 700 215C755 236 800 270 835 292L985 195C962 260 955 290 955 318C955 350 962 385 985 445L835 345C800 372 750 406 690 424C510 478 340 440 250 318Z", t)
    + shape("M480 185C530 120 620 110 690 130L680 214C620 190 550 180 480 185Z", t)
    + shape("M520 450C550 505 610 525 660 515L645 432Z", t)
    + `<circle cx="345" cy="290" r="22" fill="${t.paper}"/>`
    + line("M425 228C470 285 470 355 425 408", t.paper, 14)
    + shape("M480 330C540 318 590 340 610 385C555 395 505 375 480 330Z", t);
}

function category(t) {
  // 左寄り: ルアー。右寄り: ウキ
  const hooks = [[-40, 55], [180, 5]].map(([x, y]) => stroke(`M${x} ${y}v34c0 40 50 40 50 6M${x} ${y + 34}c0 40 -50 40 -50 6`, t, 11)).join("");
  const lure = `<g transform="translate(455 345) rotate(-28)">`
    + shape("M-215 0C-150 -85 40 -90 190 -10C40 70 -130 75 -215 0Z", t)
    + `<circle cx="-145" cy="-14" r="20" fill="${t.paper}"/>`
    + shape("M-190 28L-250 95L-150 55Z", t, 8)
    + `${hooks}</g>`;
  const float = `<g transform="translate(830 300) rotate(16)">`
    + line("M0 -215V-90", t.ink, 16) + line("M0 90V205", t.ink, 16)
    + shape("M0 -105C75 -80 80 40 0 110C-80 40 -75 -80 0 -105Z", t)
    + line("M-58 -20H58", t.paper, 16)
    + `<circle cx="0" cy="222" r="18" fill="none" stroke="${t.ink}" stroke-width="12"/></g>`;
  return lure + float;
}

function manner(t) {
  // 握手。指の線は描かず、袖口と組んだ手のシルエットだけにする。親指と指の丸みは輪郭で見せる
  const sleeves = shape("M165 160L352 222L306 408L128 350Z", t) + shape("M1035 160L848 222L894 408L1072 350Z", t);
  const hands = shape("M360 240C420 255 455 208 525 200C555 158 615 148 652 170C682 190 668 220 630 218C690 192 735 215 760 232C790 250 815 248 840 238L878 388C845 392 815 400 795 415C815 450 775 482 742 458C748 498 700 518 675 488C668 528 618 535 598 500C575 522 540 510 525 485C470 435 420 395 322 390Z", t);
  return sleeves + hands;
}

function beginner(t) {
  // のべ竿を斜めに置き、手前にバケツ
  const rod = line("M300 500C520 330 700 190 945 130", t.ink, 18) + line("M945 130C965 230 930 300 940 390", t.ink, 7)
    + `<circle cx="940" cy="405" r="20" fill="${t.ink}"/>`;
  const bucket = stroke("M440 320C445 155 715 155 720 320", t, 20)
    + shape("M420 310H740L700 510Q580 535 460 510Z", t, 18)
    + `<ellipse cx="580" cy="310" rx="162" ry="32" fill="${t.ink}" stroke="${t.paper}" stroke-width="14"/>`
    + line("M448 372Q580 410 712 372", t.paper, 12);
  return rod + bucket;
}

function ropework(t) {
  // 束ねたロープ。輪をそろえて束にし、片側の根元を端で何回も巻いて留める
  const loops = [150, 122, 94, 66].map((h, i) => stroke(`M150 -34C20 ${-h} -${340 - i * 22} ${-h} -${340 - i * 22} 0C-${340 - i * 22} ${h} 20 ${h} 150 34`, t, 22)).join("")
    + [105, 72].map((h, i) => stroke(`M150 -34C230 ${-h} ${335 - i * 30} ${-h * 0.8} ${335 - i * 30} 0C${335 - i * 30} ${h * 0.8} 230 ${h} 150 34`, t, 22)).join("");
  const tail = stroke("M178 40C190 110 150 150 95 185", t, 26);
  const wraps = [88, 116, 144, 172, 200].map((x) => stroke(`M${x} -54Q${x + 20} 0 ${x} 54`, t, 22)).join("");
  return `<g transform="translate(600 320) rotate(-16)">${loops}${tail}${wraps}</g>`;
}

const CATEGORIES = { knot, safety, species, category, manner, beginner, ropework };

mkdirSync(OUT, { recursive: true });
const targets = process.argv[2] ? [process.argv[2]] : Object.keys(CATEGORIES);
for (const category of targets) {
  if (!CATEGORIES[category]) throw new Error(`背景の定義がない: ${category}`);
  const t = TONES[category];
  const rect = (color, clip = "") => `<rect x="${FRAME_INSET}" y="${FRAME_INSET}" width="${W - FRAME_INSET * 2}" height="${H - FRAME_INSET * 2}" rx="14" `
    + `fill="none" stroke="${color}" stroke-width="${FRAME_WIDTH}"${clip}/>`;
  // 2色の枠線は、左下と右上の角で色が切り替わる
  const frame = t.frame2
    ? `<clipPath id="upper"><path d="M0 0H${W}L0 ${H}Z"/></clipPath><clipPath id="lower"><path d="M${W} 0V${H}H0Z"/></clipPath>`
      + rect(t.frame2, ' clip-path="url(#upper)"') + rect(t.frame, ' clip-path="url(#lower)"')
    : rect(t.frame);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
    + `<rect width="${W}" height="${H}" fill="${t.paper}"/>`
    + `<clipPath id="inside"><rect x="${FRAME_INSET}" y="${FRAME_INSET}" width="${W - FRAME_INSET * 2}" height="${H - FRAME_INSET * 2}" rx="14"/></clipPath>`
    + `<g clip-path="url(#inside)">${CATEGORIES[category](t)}</g>${frame}</svg>`;
  const html = join(OUT, `bg_${category}.html`);
  writeFileSync(join(OUT, `bg_${category}.svg`), svg);
  writeFileSync(html, `<!doctype html><style>body{margin:0}svg{display:block}</style>${svg}`);
  const png = join(OUT, `${category}.png`);
  const started = Date.now();
  execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${mkdtempSync(join(tmpdir(), "thumb_chrome_"))}`,
    "--force-device-scale-factor=1", `--window-size=${W},${H}`,
    `--screenshot=${png}`, `file:///${html.replaceAll("\\", "/")}`,
  ], { stdio: "ignore" });
  // Chrome は書き出しに失敗しても終了コード0で戻ることがあり、前回の PNG が残って気付けない
  if (!existsSync(png) || statSync(png).mtimeMs < started - 1000) throw new Error(`書き出せなかった: ${png}`);
  console.log(`out/bg/${category}.png`);
}
