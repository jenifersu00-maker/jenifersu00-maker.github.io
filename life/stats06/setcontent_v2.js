window.__RES=(async () => {
  // 요요 통계 연재 6회차 본문 넣기 v2 — 게시제한 오탐 대응 크롭본(cover_v2·fig1_variance_v2) 토큰 매칭
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const p = new Response(ds.readable).text();
  const w = ds.writable.getWriter();
  w.write(bin); w.close();
  let html = await p;
  const cur = tinymce.activeEditor.getContent();
  const toks = cur.match(/\[##_Image\|[^\]]*?_##\]/g) || [];
  const want = {};
  for (const t of toks) {
    if (/fig1_variance_v2/.test(t) || /originHeight[^0-9]{0,3}1120/.test(t)) want.fig1 = t;
    else if (/fig2_flowchart/.test(t) || /originHeight[^0-9]{0,3}1622/.test(t)) want.fig2 = t;
    else if (/cover_v2\.(jpg|jpeg|png)/i.test(t) || /originHeight[^0-9]{0,3}1302/.test(t)) want.cover = t;
  }
  const keys = ['cover', 'fig1', 'fig2'];
  const found = keys.filter(k => want[k]);
  if (found.length === 3) {
    html = html.split('<p>[[F:cover]]</p>').join(want.cover)
               .split('<p>[[F:fig1]]</p>').join(want.fig1)
               .split('<p>[[F:fig2]]</p>').join(want.fig2);
  }
  tinymce.activeEditor.setContent(html);
  const c2 = tinymce.activeEditor.getContent();
  return {ok: true, len: c2.length, figs: (c2.match(/\[##_Image\|/g) || []).length,
          tokens: toks.length, replaced: found,
          placeholders: (c2.match(/\[\[F:/g) || []).length,
          hasCore: c2.indexOf('MSB') >= 0 && c2.indexOf('SSB') >= 0 && c2.indexOf('사후검정') >= 0,
          cjk: (c2.match(/[\u4e00-\u9fff]/g) || []).length,
          justify: (c2.match(/text-align:justify/g) || []).length};
})()
