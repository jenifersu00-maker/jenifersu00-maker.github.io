window.__RES=(async () => {
  // 요요 통계 연재 4회차 본문 넣기 — body.html(gzip+base64)을 풀어 [[F:...]] 토큰 처리 후 setContent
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
    if (/fig1_skew_kurtosis/.test(t) || /originHeight[^0-9]{0,3}1060/.test(t)) want.fig1 = t;
    else if (/fig2_flowchart/.test(t) || /originHeight[^0-9]{0,3}1606/.test(t)) want.fig2 = t;
    else if (/cover\.(jpg|jpeg|png)/i.test(t) || /originHeight[^0-9]{0,3}1350/.test(t)) want.cover = t;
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
          hasCore: c2.indexOf('왜도') >= 0 && c2.indexOf('Shapiro-Wilk') >= 0 && c2.indexOf('정규성') >= 0,
          cjk: (c2.match(/[\u4e00-\u9fff]/g) || []).length,
          justify: (c2.match(/text-align:justify/g) || []).length};
})()
