window.__PROBE = (async () => {
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const pr = new Response(ds.readable).text();
  const w = ds.writable.getWriter(); w.write(bin); w.close();
  const html = await pr;
  const TESTS = [{"key": "L1c", "sel": ".bkm-li-t", "has": "스마트스토어는 12월 3일", "cands": ["<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고, 크몽은 12월 20일 첫 거래가 끝났다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고, 크몽은 12월 20일 첫 거래를 마쳤다.", "<b>되는 곳</b> 스마트스토어는 12월 3일에 첫 주문이 났고, 크몽은 12월 20일에 첫 거래가 끝났다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고 크몽은 12월 20일 첫 거래를 마쳤다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났다. 크몽은 12월 20일 첫 거래가 끝났다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고, 크몽은 12월 20일 첫 거래가 끝났다. 둘 다 검색 유입이 있다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고, 크몽은 12월 20일 첫 거래가 있었다."]}, {"key": "L5c", "sel": ".bkm-li-t", "has": "23곳 총정리표", "cands": ["<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령액, 자주 하는 실수 8, 30일 시작 플랜이다.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령액, 자주 하는 실수 8, 30일 시작 플랜이 들어 있다.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령, 자주 하는 실수 8, 30일 시작 플랜이 실려 있다.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령액, 자주 하는 실수 8, 30일 시작 플랜.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령액, 자주 하는 실수 8, 그리고 30일 시작 플랜이다.", "<b>부록</b> 23곳 총정리표와 채널별 수익 공식, 실수령액, 자주 하는 실수 8, 30일 시작 플랜이다."]}, {"key": "PH1c", "sel": ".bkm-p", "has": "잘된 것보다", "cands": ["그래서 책에는 잘된 것보다 안 된 것과 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00이었던 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것을 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00이었던 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매는 $0.00인 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매 $0.00이었던 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00이라는 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고도 유료 판매가 $0.00이었던 기록도 그대로 들어 있다."]}, {"key": "PH2c", "sel": ".bkm-p", "has": "수치는 2026년", "cands": ["수치는 2026년 11~12월 기록이다. 플랫폼 정책과 판정은 그 뒤에 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책과 판정은 그 뒤에 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책에 따라 판정은 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 판정은 그 뒤에 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이고, 플랫폼 정책과 판정은 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책과 판정은 그 뒤에 달라진다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책이 바뀌면 판정도 바뀐다."]}];
  const mk = (wpx) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.width = wpx + 'px'; f.style.height = '900px'; f.style.border = '0';
    f.src = '/m/111';
    f.onload = () => setTimeout(() => res(f), 700);
    document.body.appendChild(f);
  });
  const mEl = (d, el) => {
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
    const last = lines[lines.length - 1];
    return [lines.length, Math.round(last.right - last.left), last.text.trim()];
  };
  const OUT = {};
  for (const wpx of [390, 360]) {
    const f = await mk(wpx);
    const d = f.contentDocument;
    try { if (d.fonts && d.fonts.ready) await d.fonts.ready; } catch (e) {}
    const content = d.querySelector('.blogview_content');
    content.innerHTML = html;
    for (const t of TESTS) {
      const els = Array.from(content.querySelectorAll(t.sel)).filter(e => e.textContent.indexOf(t.has) >= 0);
      if (!els.length) { OUT[t.key + '@' + wpx] = 'notfound'; continue; }
      const el = els[0];
      const orig = el.innerHTML;
      const arr = [];
      for (const c of t.cands) {
        el.innerHTML = c;
        const m = mEl(d, el);
        arr.push([m[0], m[1], m[2]]);
      }
      el.innerHTML = orig;
      OUT[t.key + '@' + wpx] = arr;
    }
    f.remove();
  }
  return OUT;
})();