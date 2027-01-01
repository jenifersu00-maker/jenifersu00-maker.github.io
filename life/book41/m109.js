window.__RES=(async () => {
  const mk = (wpx) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.width = wpx + 'px'; f.style.height = '900px'; f.style.border = '0';
    f.src = '/m/109';
    f.onload = () => setTimeout(() => res(f), 700);
    document.body.appendChild(f);
  });
  const BLOCK = new Set(['P','DIV','TD','TH','LI','H2','H3','H4']);
  const out = {};
  for (const wpx of [390, 360]) {
    const f = await mk(wpx);
    const d = f.contentDocument;
    await d.fonts.ready;
    const content = d.querySelector('.blogview_content');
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
      const chars = []; let node;
      while ((node = walker.nextNode())) {
        for (let i = 0; i < node.length; i++) {
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          chars.push([node.data[i], Math.round(r.top), r.left, r.right]);
        }
      }
      if (!chars.length) continue;
      const lines = []; let curTop = null, cur = null;
      for (const [ch, top, left, right] of chars) {
        if (curTop === null || Math.abs(top - curTop) > 5) {
          if (cur) lines.push(cur);
          cur = {text: '', left: left, right: right}; curTop = top;
        }
        cur.text += ch; cur.left = Math.min(cur.left, left); cur.right = Math.max(cur.right, right);
      }
      if (cur) lines.push(cur);
      const last = lines[lines.length - 1];
      blocks.push({tag: el.tagName, text: txt.replace(/\s+/g, ' ').trim().slice(0, 40), n: lines.length, lastW: Math.round(last.right - last.left), lastText: last.text.trim()});
    }
    out[wpx] = blocks;
    f.remove();
  }
  const summarize = (arr) => {
    const multi = arr.filter(b => b.n >= 2);
    const bad = multi.filter(b => b.lastW < 44 || b.lastText.replace(/\s/g,'').length <= 2);
    return {blocks: arr.length, multi: multi.length, badCount: bad.length, bad: bad.map(b => [b.tag, b.lastW, b.lastText, b.text]), minW: multi.length ? Math.min(...multi.map(b => b.lastW)) : null};
  };
  const h3 = null;
  return {s390: summarize(out[390]), s360: summarize(out[360])};
})()
