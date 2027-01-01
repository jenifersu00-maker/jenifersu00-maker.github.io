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
