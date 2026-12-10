/**
 * 화면에 그려진 코디 보드(OutfitBoard)를 그대로 옮겨 1080px 공유용 PNG로 만든다.
 * 옷 그림은 SVG라 위치만 재서 한 장의 SVG로 합친 뒤 캔버스에 그린다.
 */

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function boardImage(board: HTMLElement, title: string, subFull: string): Promise<Blob> {
  // 1080px 폭에 한 줄로 들어가게 (한글 30px ≈ 글자당 30px)
  const sub = subFull.length > 34 ? subFull.slice(0, 33) + "…" : subFull;
  title = title.length > 16 ? title.slice(0, 15) + "…" : title;
  const W = 1080;
  const pad = 72;
  const br = board.getBoundingClientRect();
  const scale = (W - pad * 2) / br.width;
  const boardH = br.height * scale;
  const top = 230;
  const H = Math.round(top + boardH + 150);
  const cs = getComputedStyle(document.documentElement);
  const bg = cs.getPropertyValue("--bg").trim() || "#fbfaf8";
  const ink = cs.getPropertyValue("--ink").trim() || "#121212";
  const mute = cs.getPropertyValue("--mute").trim() || "#6b6a66";
  const font = "-apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', system-ui, sans-serif";

  const parts: string[] = [];
  // 타일: 배경 + 그림(svg 또는 사진)
  const tiles = Array.from(board.querySelectorAll<HTMLElement>("div.rounded-2xl"));
  for (const t of tiles) {
    const r = t.getBoundingClientRect();
    const x = pad + (r.left - br.left) * scale;
    const y = top + (r.top - br.top) * scale;
    const w = r.width * scale;
    const h = r.height * scale;
    const tbg = getComputedStyle(t).backgroundColor;
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28" fill="${tbg}"/>`);
    const img = t.querySelector("img");
    const svg = t.querySelector("svg");
    if (img?.src) {
      parts.push(
        `<clipPath id="c${parts.length}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28"/></clipPath><image href="${esc(img.src)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${parts.length})"/>`,
      );
    } else if (svg) {
      // 그림은 padding 안쪽(content box)에 그려진다
      const b = svg.getBoundingClientRect();
      const st = getComputedStyle(svg);
      const pl = parseFloat(st.paddingLeft) || 0;
      const pt = parseFloat(st.paddingTop) || 0;
      const sr = { left: b.left + pl, top: b.top + pt, width: b.width - pl - (parseFloat(st.paddingRight) || 0), height: b.height - pt - (parseFloat(st.paddingBottom) || 0) };
      const c = svg.cloneNode(true) as SVGSVGElement;
      c.removeAttribute("class");
      c.setAttribute("x", String(pad + (sr.left - br.left) * scale));
      c.setAttribute("y", String(top + (sr.top - br.top) * scale));
      c.setAttribute("width", String(sr.width * scale));
      c.setAttribute("height", String(sr.height * scale));
      parts.push(c.outerHTML);
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="color-scheme:${matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"}">
<rect width="100%" height="100%" fill="${bg}"/>
<text x="${pad}" y="118" font-family="${font}" font-size="56" font-weight="700" fill="${ink}">${esc(title)}</text>
<text x="${pad}" y="176" font-family="${font}" font-size="30" fill="${mute}">${esc(sub)}</text>
${parts.join("\n")}
<text x="${pad}" y="${H - 64}" font-family="${font}" font-size="28" font-weight="700" fill="${ink}">mycodi</text>
</svg>`;

  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const im = new Image();
  await new Promise<void>((res, rej) => {
    im.onload = () => res();
    im.onerror = () => rej(new Error("이미지를 만들지 못했어요"));
    im.src = url;
  });
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  cv.getContext("2d")!.drawImage(im, 0, 0);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("이미지를 만들지 못했어요"))), "image/png"));
}

/** 공유 시트가 되면 공유, 아니면 내려받기 */
export async function shareOrDownload(blob: Blob, name: string): Promise<"shared" | "saved" | "cancel"> {
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch {
      return "cancel";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "saved";
}
