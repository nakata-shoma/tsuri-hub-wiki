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
const TONES = {
  knot: { paper: "#f2f8fe", ink: "#d5e7f8", frame: "#1c93e5" },
  safety: { paper: "#fff8ee", ink: "#fbe0bd", frame: "#ef8a17" },
};

/** 1色の線。下に地の色で縁取りを敷き、重なった線の前後が分かるようにする */
const stroke = (d, t, w) =>
  `<path d="${d}" fill="none" stroke="${t.paper}" stroke-width="${w + 14}" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" fill="none" stroke="${t.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function knot(t) {
  // 釣り針1本を、曲がりを左下、環(アイ)を右上にして斜めに置く。座標は軸を縦にした向きで書き、45度回す
  // 重なる線が無いので縁取りは付けず、軸・針先・返し・環を1つの形につなげる
  const shank = `<path d="M 0 -228 L 0 150 C 0 270, -170 270, -170 150 L -170 40" fill="none" stroke="${t.ink}" stroke-width="44" stroke-linejoin="round"/>`;
  // 針先は外側の線をまっすぐ伸ばし、内側だけを細らせる。返しは内側の斜面から曲がりの方へ向ける
  const point = `<path d="M -192 44 L -190 -50 L -148 44 Z" fill="${t.ink}"/>`;
  const barb = `<path d="M -176 -20 L -126 52 L -161 24 Z" fill="${t.ink}"/>`;
  const eye = `<circle cx="0" cy="-258" r="30" fill="none" stroke="${t.ink}" stroke-width="24"/>`;
  return `<g transform="translate(650 300) rotate(45) scale(1.1)">${shank}${point}${barb}${eye}</g>`;
}

/** テトラポッドの脚。中心から angle の向きへ length 伸ばし、先を細くする。輪郭は付けず、先端の面の楕円の縁だけで形を見せる */
function leg(t, angle, length, base, tip, face = 0.45) {
  const a = (angle * Math.PI) / 180;
  const [dx, dy] = [Math.cos(a), Math.sin(a)];
  const [px, py] = [-dy, dx];
  const [ex, ey] = [dx * length, dy * length];
  const points = [[px * base / 2, py * base / 2], [ex + px * tip / 2, ey + py * tip / 2], [ex - px * tip / 2, ey - py * tip / 2], [-px * base / 2, -py * base / 2]];
  return `<polygon points="${points.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${t.ink}"/>`
    + `<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="${tip / 2}" ry="${(tip / 2) * face}" transform="rotate(${angle + 90} ${ex.toFixed(1)} ${ey.toFixed(1)})" fill="${t.ink}" stroke="${t.paper}" stroke-width="8"/>`;
}

function safety(t) {
  // 左寄り: 浮き輪。右寄り: テトラポッド(消波ブロック)
  const cx = 430, cy = 300, r = 150;
  const segments = [0, 90, 180, 270].map((a) => `<line x1="${cx}" y1="${cy - r - 50}" x2="${cx}" y2="${cy - r + 50}" stroke="${t.paper}" stroke-width="12" transform="rotate(${a + 45} ${cx} ${cy})"/>`).join("");
  const buoy = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.ink}" stroke-width="80"/>${segments}`
    + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.paper}" stroke-width="7" stroke-dasharray="26 18"/>`;
  // 奥の3本(上・左下・右下)を先に、中心の塊、手前へ伸びる短い脚の順に重ねる
  const tetrapod = `<g transform="translate(810 320)">`
    + leg(t, -90, 190, 120, 78) + leg(t, 155, 190, 120, 78) + leg(t, 25, 190, 120, 78)
    + `<circle cx="0" cy="0" r="72" fill="${t.ink}"/>`
    + leg(t, 100, 110, 120, 96, 0.8)
    + `</g>`;
  return buoy + tetrapod;
}

const CATEGORIES = { knot, safety };

mkdirSync(OUT, { recursive: true });
const targets = process.argv[2] ? [process.argv[2]] : Object.keys(CATEGORIES);
for (const category of targets) {
  if (!CATEGORIES[category]) throw new Error(`背景の定義がない: ${category}`);
  const t = TONES[category];
  const frame = `<rect x="${FRAME_INSET}" y="${FRAME_INSET}" width="${W - FRAME_INSET * 2}" height="${H - FRAME_INSET * 2}" rx="14" `
    + `fill="none" stroke="${t.frame}" stroke-width="${FRAME_WIDTH}"/>`;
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
