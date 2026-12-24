window.__RES=(async () => {
  // 요요 통계 연재 5회차 본문 넣기 — body.html(gzip+base64)을 풀어 [[F:...]] 토큰 처리 후 setContent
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
    if (/fig1_designs/.test(t) || /originHeight[^0-9]{0,3}1060/.test(t)) want.fig1 = t;
    else if (/fig2_flowchart/.test(t) || /originHeight[^0-9]{0,3}1622/.test(t)) want.fig2 = t;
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
          hasCore: c2.indexOf('Levene') >= 0 && c2.indexOf('독립표본') >= 0 && c2.indexOf('Welch') >= 0,
          cjk: (c2.match(/[\u4e00-\u9fff]/g) || []).length,
          justify: (c2.match(/text-align:justify/g) || []).length};
})()
