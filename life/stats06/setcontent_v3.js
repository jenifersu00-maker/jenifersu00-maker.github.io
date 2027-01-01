window.__RES=(async () => {
  // 요요 통계 연재 6회차 본문 넣기 v3 — 게시제한 오탐 대응 크롭본(cover_v2·fig1_variance_v2) 토큰 매칭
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
    if (/originHeight[^0-9]{0,3}1302/.test(t)) want.cover = t;
    else if (/originHeight[^0-9]{0,3}1120/.test(t)) want.fig1 = t;
    else if (/originHeight[^0-9]{0,3}1622/.test(t)) want.fig2 = t;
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
