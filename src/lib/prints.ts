import type { PatternId } from "@/config/prints";

export const printSize = { width: 1024, height: 512 };

const charcoal = "#2b2427";
const clay = "#e4775c";
const olive = "#66845c";
const lilac = "#a78dcf";
const saffron = "#e9b847";

// Uma folha de arte contínua. O centro da folha corresponde à frente da caneca.
export function paintPrint(
  ctx: CanvasRenderingContext2D,
  pattern: PatternId,
  ink: string,
  inscription = "",
) {
  ctx.clearRect(0, 0, printSize.width, printSize.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 60, 1024, 390);
  ctx.clip();

  const fill = (color: string, path: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  };
  const line = (color: string, width: number, path: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(path));
  };
  const dot = (x: number, y: number, size: number, color: string) => {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  };
  const star = (x: number, y: number, size: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    fill(color, "M0 -1 .21 -.24 1 0 .23 .22 0 1 -.2 .24 -1 0 -.25 -.2Z");
    ctx.restore();
  };

  if (pattern === "recorte") {
    fill(ink, "M22 353 117 160 184 196 145 329 248 246 301 312 235 444 96 465Z");
    fill(ink, "M640 61 744 64 758 113 706 155 804 237 756 292 639 199 585 138Z");
    fill(saffron, "M637 346C698 266 801 311 858 240L893 278C840 375 740 332 706 444L612 444Z");
    fill(lilac, "M211 70C293 62 381 107 395 158L303 201C296 151 258 138 204 138Z");
    fill(olive, "M253 420 345 357 388 408 346 459 236 464Z");
    fill(lilac, "M866 84C923 99 958 140 965 188L879 209C873 166 843 162 813 149Z");
    line(charcoal, 8, "M51 95c65-20 91 50 138 24m667 298c43-72 90-42 125-91");
    line(charcoal, 7, "M419 91l36 22 18-43m83 341 33 25 45-61");
    star(326, 245, 21, charcoal);
    star(814, 328, 31, ink);
    dot(575, 142, 7, saffron);
    dot(489, 400, 10, clay);
  } else if (pattern === "jardim") {
    const flower = (x: number, y: number, size: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      fill(color, "M0 0C-39-1-33-36-12-28C-8-53 25-44 23-21C55-24 51 12 27 15C35 41 0 48-10 24C-36 37-52 8-28-5Z");
      dot(4, 1, 7, saffron);
      ctx.restore();
    };
    line(olive, 6, "M223 445C245 340 201 222 277 134M292 437C315 349 352 288 347 204M751 442C712 324 767 284 735 196M831 438C804 357 855 252 871 152M83 432C113 328 87 262 111 155");
    fill(olive, "M224 326q-48-8-51-48 49 1 51 48m26-78q-10-61 42-69 0 50-42 69m71 73q55-57 77-40-14 52-77 40m421-14q-49-8-65-60 51 3 65 60m84 53q-4-62 51-66-10 55-51 66m32-116q-33-21-28-66 48 29 28 66");
    flower(272, 128, 1.13, ink);
    flower(347, 191, .83, lilac);
    flower(735, 182, 1.05, ink);
    flower(876, 145, .8, lilac);
    flower(110, 152, .9, ink);
    flower(938, 327, .6, clay);
    star(379, 108, 14, ink);
    star(682, 116, 22, ink);
    star(644, 381, 17, saffron);
  } else if (pattern === "traco") {
    line(ink, 7, "M-18 297c83 49 126-92 219-77 48 8 83 49 47 76-28 19-52-12-28-56 38-71 127-54 139-104 3-11-2-27-12-38");
    line(ink, 7, "M588 405c1-78 91-117 139-89 42 24 27 79-9 49-51-43 54-113 142-121 81-8 115 28 176-9");
    line(charcoal, 4, "M250 374h97m328-238h79m-39 21h61");
    for (const [x, y] of [[101, 146], [171, 381], [392, 120], [851, 110], [933, 381]]) {
      dot(x, y, 8, ink);
    }
    star(650, 320, 23, ink);
    star(378, 365, 15, ink);
  } else {
    fill(ink, "M174 435 203 330 239 347 213 447Zm540-300 34-60 58 31-41 51Zm138 187 52-45 25 38-59 42Z");
    fill(lilac, "M268 222l38-83 50 39-43 61Zm417 182 58-54 32 37-53 62Zm-559-242 32-76 41 22-35 79Z");
    line(ink, 13, "M750 253q42-55 88-17m-701 68q20-55 72-53m179 157q9-40 37-49m224-186q-5-41 23-60");
    star(337, 338, 60, ink);
    star(646, 278, 46, saffron);
    star(924, 175, 55, ink);
    star(499, 112, 31, charcoal);
    for (const [x, y, size] of [[55, 165, 9], [97, 370, 16], [275, 108, 12], [375, 147, 8], [485, 390, 13], [818, 382, 9], [979, 290, 15]]) {
      dot(x, y, size, olive);
    }
  }

  if (inscription.trim()) {
    const lines = inscription.trim().split("\n");
    const typeface = '"Bricolage Grotesque Variable", sans-serif';
    const maxWidth = 242;
    let size = lines.length > 1 ? 72 : 63;
    ctx.font = `800 ${size}px ${typeface}`;
    const longestLine = Math.max(...lines.map((text) => ctx.measureText(text).width));
    size = Math.min(size, size * maxWidth / longestLine);
    ctx.fillStyle = charcoal;
    ctx.font = `800 ${size}px ${typeface}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    lines.forEach((text, index) => ctx.fillText(text, 512, 257 + (index - (lines.length - 1) / 2) * size * .82));
  }
  ctx.restore();
}
