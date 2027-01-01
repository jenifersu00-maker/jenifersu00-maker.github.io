window.__PROBE = (async () => {
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const pr = new Response(ds.readable).text();
  const w = ds.writable.getWriter(); w.write(bin); w.close();
  const html = await pr;
  const TESTS = [{"key": "S1b", "sel": ".bkm-sum-v", "has": "68쪽 올컬러 PDF다", "cands": ["『피클 수익화하는 실전 가이드』 개정 2판. 68쪽 PDF.", "개정 2판 · 68쪽 올컬러 PDF · 『피클 수익화하는 실전 가이드』", "개정 2판, 68쪽 올컬러 PDF", "『피클 수익화하는 실전 가이드』 68쪽 개정 2판", "『피클 수익화하는 실전 가이드』 개정 2판 올컬러 68쪽 PDF", "『피클 수익화하는 실전 가이드』 개정 2판. 올컬러 PDF.", "『피클 수익화하는 실전 가이드』 개정 2판, 올컬러 PDF 68쪽"]}, {"key": "T2b", "sel": "td", "has": "조건부 서비스: 아마존 KDP", "cands": ["조건부 서비스: 아마존 KDP · 검로드 · 링크드인 · 쓰레드·X · 토스페이먼츠 · 디자인허브 · 라인 스티커 · 네이버 쇼핑광고 · 정부24 · 전화 예약", "조건부: 아마존 KDP · 검로드 · 링크드인 · 쓰레드·X · 토스페이먼츠 · 디자인허브 · 라인 스티커 · 네이버 쇼핑광고 · 정부24 · 전화 예약", "조건부 10곳: 아마존 KDP · 검로드 · 링크드인 · 쓰레드·X · 토스페이먼츠 · 디자인허브 · 라인 스티커 · 네이버 쇼핑광고 · 정부24 · 전화 예약", "조건부 10: 아마존 KDP · 검로드 · 링크드인 · 쓰레드·X · 토스페이먼츠 · 디자인허브 · 라인 스티커 · 네이버 쇼핑광고 · 정부24 · 전화 예약", "조건부: 아마존 KDP · 검로드 · 링크드인 · 쓰레드와 X · 토스페이먼츠 · 디자인허브 · 라인 스티커 · 네이버 쇼핑광고 · 정부24 · 전화 예약"]}, {"key": "T4b", "sel": "td", "has": "판매중 47건", "cands": ["판매중 47건 · 거래 완료 2건 · 15,666원", "판매중 47건 · 완료 2건 · 15,666원", "판매중 47건 · 거래 2건 · 15,666원", "판매중 47건 · 거래 완료 2건 · 출금 15,666원", "판매중 47건 · 거래 완료 2건 · 누적 15,666원", "판매중 47건, 거래 완료 2건, 15,666원"]}, {"key": "T6b", "sel": "td", "has": "30일 조회", "cands": ["30일 조회 1,957회 · 신규 팔로우 1명", "30일 조회 1,957회 · 팔로우 1명 증가", "30일 조회 1,957회 · 새 팔로우 1명", "신규 팔로우 1명 · 30일 조회 1,957회", "30일 조회 1,957회 · 신규 팔로우 1명이다", "30일 조회 1,957회 · 팔로우 1명 늘고"]}, {"key": "H6b", "sel": ".bkm-h2", "has": "6. 솔직히 말하면", "cands": ["6. 솔직한 한계: 수익 보장 없음", "6. 솔직한 한계: 수익 보장 없음과 12월 기록", "6. 수익 보장 없음: 솔직한 한계와 기록", "6. 솔직히 말하면: 수익 보장 없음", "6. 솔직한 한계: 수익 보장 없음, 12월의 기록"]}, {"key": "PH1b", "sel": ".bkm-p", "has": "잘된 것보다", "cands": ["그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00이었던 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매는 $0.00이었던 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00인 기록도 그대로 들어 있다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00였던 기록도 그대로 적었다.", "그래서 책에는 잘된 것보다 안 된 것과 그 이유를 먼저 적었다. 광고에 $38.65를 쓰고 유료 판매가 $0.00이었던 기록도 그대로 담았다."]}, {"key": "PH2b", "sel": ".bkm-p", "has": "수치는 2026년", "cands": ["수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책과 판정은 그 뒤에 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책에 따라 판정은 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이고, 플랫폼 정책과 판정은 그 뒤에 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책과 판정은 그 뒤로도 바뀔 수 있다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책과 판정은 그 뒤에 바뀐다.", "수치는 2026년 11~12월 판매·정산 기록이다. 플랫폼 정책과 판정은 그 뒤에 달라졌다."]}, {"key": "L1b", "sel": ".bkm-li-t", "has": "스마트스토어는 12월 3일", "cands": ["<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고, 크몽은 12월 20일 첫 거래가 끝났다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문, 크몽은 12월 20일 첫 거래가 기록됐다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이 났고 크몽은 12월 20일 첫 거래가 끝났다.", "<b>되는 곳</b> 스마트스토어는 12월 3일 첫 주문이, 크몽은 12월 20일 첫 거래가 나왔다.", "<b>되는 곳</b> 스마트스토어는 12월 3일에 첫 주문, 크몽은 12월 20일에 첫 거래가 났다."]}, {"key": "L4b", "sel": ".bkm-li-t", "has": "옵션 선택 후 결제", "cands": ["<b>옵션 선택 후 결제</b> 옵션은 피클 수익화 가이드 68쪽 개정 2판, 10,000원이다.", "<b>옵션 선택 후 결제</b> 옵션은 피클 수익화 가이드 68쪽 개정 2판이고 10,000원이다.", "<b>옵션 선택 후 결제</b> 옵션은 피클 수익화 가이드 68쪽 개정 2판, 10,000원이다. 결제 화면에서 고른다.", "<b>옵션 선택 후 결제</b> 옵션은 피클 수익화 가이드 68쪽 개정 2판, 가격은 10,000원이다.", "<b>옵션 선택 후 결제</b> 옵션은 피클 수익화 가이드 68쪽 개정 2판, 10,000원 결제다."]}, {"key": "L5b", "sel": ".bkm-li-t", "has": "23곳 총정리표", "cands": ["<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령, 자주 하는 실수 8, 30일 시작 플랜.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령액, 자주 하는 실수 8, 30일 시작 플랜.", "<b>부록</b> O·△·X 총정리표, 채널별 수익 공식과 실수령, 자주 하는 실수 8, 30일 시작 플랜.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식, 자주 하는 실수 8, 30일 시작 플랜 네 가지.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령, 자주 하는 실수 8, 30일 시작 플랜이다.", "<b>부록</b> 23곳 총정리표, 채널별 수익 공식과 실수령액, 자주 하는 실수 8, 30일 시작 플랜이다."]}, {"key": "TF1", "sel": "td", "has": "O 되는 곳 6", "cands": ["O 6곳", "O · 6곳", "O 6", "되는 곳 6"]}, {"key": "TF2", "sel": "td", "has": "△ 조건부 10", "cands": ["△ 10곳", "△ · 10곳", "△ 10", "조건부 10"]}, {"key": "TF3", "sel": "td", "has": "X 안 되는 곳 7", "cands": ["X 7곳", "X · 7곳", "X 7", "안 되는 곳 7"]}];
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