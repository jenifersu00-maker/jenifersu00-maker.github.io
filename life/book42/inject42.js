window.__RES = (async () => {
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const p = new Response(ds.readable).text();
  const w = ds.writable.getWriter(); w.write(bin); w.close();
  const html = await p;
  const mk = (wpx) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.width = wpx + 'px'; f.style.height = '6000px'; f.style.border = '0';
    f.src = '/m/110';
    f.onload = () => setTimeout(() => res(f), 600);
    document.body.appendChild(f);
  });
  const BLOCK = new Set(['P', 'DIV', 'TD', 'TH', 'LI', 'H2', 'H3', 'H4']);
  const out = {};
  for (const wpx of [390, 360]) {
    const f = await mk(wpx);
    const d = f.contentDocument;
    try { if (d.fonts && d.fonts.ready) await d.fonts.ready; } catch (e) {}
    const content = d.querySelector('.blogview_content');
    content.innerHTML = html;
    const els = Array.from(content.querySelectorAll('p, div, td, th, h2, h3, h4, li'));
    const blocks = [];
    for (const el of els) {
      let hasBlockChild = false;
      for (const ch of el.children) { if (BLOCK.has(ch.tagName) && ch.textContent.trim().length) { hasBlockChild = true; break; } }
      if (hasBlockChild) continue;
      const txt = el.textContent;
      if (!txt.trim()) continue;
      const walker = d.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = d.createRange();
      const chars = [];
      let node;
      while ((node = walker.nextNode())) {
        for (let i = 0; i < node.length; i++) {
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          chars.push([node.data[i], Math.round(r.top), r.left, r.right]);
        }
      }
      if (!chars.length) continue;
      const lines = [];
      let curTop = null, cur = null;
      for (const [ch, top, left, right] of chars) {
        if (curTop === null || Math.abs(top - curTop) > 5) {
          if (cur) lines.push(cur);
          cur = {text: '', left: left, right: right, top: top};
          curTop = top;
        }
        cur.text += ch; cur.left = Math.min(cur.left, left); cur.right = Math.max(cur.right, right);
      }
      if (cur) lines.push(cur);
      const last = lines[lines.length - 1];
      const lastW = Math.round(last.right - last.left);
      blocks.push({tag: el.tagName, cls: String(el.className).slice(0, 24), text: txt.replace(/\s+/g, ' ').trim().slice(0, 44), n: lines.length, lastW: lastW, lastText: last.text.trim()});
    }
    // 390 폭에서 가로 넘침 검사
    const docW = d.documentElement.scrollWidth;
    out[wpx] = {blocks: blocks, docW: docW};
    f.remove();
  }
  const summarize = (arr) => {
    const multi = arr.filter(b => b.n >= 2);
    const bad = multi.filter(b => b.lastW < 44 || b.lastText.replace(/\s/g, '').length <= 2);
    const near = multi.filter(b => b.lastW >= 44 && b.lastW < 62).map(b => [b.tag, b.cls, b.lastW, b.lastText, b.text]);
    return {blocks: arr.length, multi: multi.length, badCount: bad.length, bad: bad.map(b => [b.tag, b.cls, b.lastW, b.lastText, b.text]), minW: multi.length ? Math.min(...multi.map(b => b.lastW)) : null, near: near};
  };
  return {s390: summarize(out[390].blocks), s360: summarize(out[360].blocks), docW: [out[390].docW, out[360].docW]};
})();
