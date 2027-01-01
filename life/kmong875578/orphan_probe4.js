window.__PROBE = (async () => {
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const pr = new Response(ds.readable).text();
  const w = ds.writable.getWriter(); w.write(bin); w.close();
  const html = await pr;
  const mk = (wpx) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.width = wpx + 'px'; f.style.height = '900px'; f.style.border = '0';
    f.src = '/m/111';
    f.onload = () => setTimeout(() => res(f), 700);
    document.body.appendChild(f);
  });
  const SEL = '.bkm-lead,.bkm-p,.bkm-li-t,.bkm-sum-v,.bkm-check-t,.bkm-h2,.bkm-cap,.bkm-note,.bkm-cta-h,.bkm-cta-s,.bkm-cta-n,.bkm-tbl th,.bkm-tbl td';
  const OUT = {};
  for (const wpx of [390, 360]) {
    const f = await mk(wpx);
    const d = f.contentDocument;
    try { if (d.fonts && d.fonts.ready) await d.fonts.ready; } catch (e) {}
    const content = d.querySelector('.blogview_content');
    content.innerHTML = html;
    const els = Array.from(content.querySelectorAll(SEL));
    let multi = 0, minW = 9999, minTxt = '';
    const low = [];
    for (const el of els) {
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
      const lines = []; let curTop = null, cur = null;
      for (const [ch, top, left, right] of chars) {
        if (curTop === null || Math.abs(top - curTop) > 5) {
          if (cur) lines.push(cur);
          cur = {text: '', left: left, right: right}; curTop = top;
        }
        cur.text += ch; cur.left = Math.min(cur.left, left); cur.right = Math.max(cur.right, right);
      }
      if (cur) lines.push(cur);
      if (lines.length > 1) {
        multi++;
        const last = lines[lines.length - 1];
        const lw = Math.round(last.right - last.left);
        if (lw < minW) { minW = lw; minTxt = el.textContent.slice(0, 26); }
        if (lw < 60) low.push([el.className, lines.length, lw, last.text.trim(), el.textContent.slice(0, 30)]);
      }
    }
    const docw = d.documentElement.clientWidth;
    const over = [];
    for (const el of content.querySelectorAll('.bkm *')) {
      const r = el.getBoundingClientRect();
      if (r.right > docw + 1 || r.left < -1) { over.push([el.className, Math.round(r.left), Math.round(r.right)]); if (over.length > 8) break; }
    }
    // 이미지 로드 상태
    const imgs = Array.from(content.querySelectorAll('img')).map(im => [im.getAttribute('src'), im.naturalWidth, im.naturalHeight]);
    OUT[wpx] = {blocks: els.length, multi: multi, minW: minW, minTxt: minTxt, low: low, docw: docw, over: over, sw: content.scrollWidth, imgs: imgs};
    f.remove();
  }
  return OUT;
})();