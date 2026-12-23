window.__RES=(async () => {
  // 요요 통계 연재 3회차 본문 넣기 — article_body.html(gzip+base64)을 풀어 [[F:...]] 토큰 처리 후 setContent
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const p = new Response(ds.readable).text();
  const w = ds.writable.write ? ds.writable.getWriter() : null;
  w.write(bin); w.close();
  let html = await p;
  const cur = tinymce.activeEditor.getContent();
  const toks = cur.match(/\[##_Image\|[^\]]*?_##\]/g) || [];
  const want = {};
  for (const t of toks) {
    if (/fig1_errors/.test(t) || /originHeight[^0-9]{0,3}1026/.test(t)) want.errors = t;
    else if (/fig2_distribution/.test(t) || /originHeight[^0-9]{0,3}1020/.test(t)) want.dist = t;
    else if (/fig3_flowchart/.test(t) || /originHeight[^0-9]{0,3}1532/.test(t)) want.flow = t;
  }
  const keys = ['errors', 'dist', 'flow'];
  const found = keys.filter(k => want[k]);
  if (found.length === 3) {
    html = html.split('<p>[[F:errors]]</p>').join(want.errors)
               .split('<p>[[F:dist]]</p>').join(want.dist)
               .split('<p>[[F:flow]]</p>').join(want.flow);
  }
  tinymce.activeEditor.setContent(html);
  const c2 = tinymce.activeEditor.getContent();
  return {ok: true, len: c2.length, figs: (c2.match(/\[##_Image\|/g) || []).length,
          tokens: toks.length, replaced: found,
          placeholders: (c2.match(/\[\[F:/g) || []).length,
          hasCore: c2.indexOf('귀무가설') >= 0 && c2.indexOf('제2종 오류') >= 0,
          cjk: (c2.match(/[\u4e00-\u9fff]/g) || []).length,
          justify: (c2.match(/text-align:justify/g) || []).length};
})()
