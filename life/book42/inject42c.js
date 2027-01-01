window.__RES = (async () => {
  const b64 = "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";
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const ds = new DecompressionStream('gzip');
  const p = new Response(ds.readable).text();
  const w = ds.writable.getWriter(); w.write(bin); w.close();
  const html = await p;

  const TESTS = [
    {key: 'T1 lead', cls: 'b42-lead', has: '식사 뒤에 졸리고', cands: [
      '식사 뒤에 졸리고 나른 것은 혈당이 빠르게 오르기 때문이다. 책 24쪽은 이때 앉아 있는 대신 숟가락을 놓고 바로 일어나 걷으라고 적는다.',
      '식사 뒤에 졸리고 나른 것은 혈당이 빠르게 오르기 때문이다. 책 24쪽은 이때 가만히 앉아 있는 대신 숟가락을 놓고 일어나 걷으라고 적는다.',
      '식사 뒤에 졸리고 나른 것은 혈당이 빠르게 오르기 때문이다. 책 24쪽은 이때 앉아 있는 대신 숟가락을 놓고 일어나 걷는 것이 가장 쉬운 방법이라고 적는다.'
    ]},
    {key: 'T2 sum 시간', cls: 'b42-sum-v', has: '식후 바로, 늦어도', cands: [
      '식후 바로 시작한다. 늦어도 30분 안에, 10분이면 충분하다.',
      '식후 바로 시작한다. 늦어도 30분 안이고, 10분이면 충분하다.',
      '식후 바로, 늦어도 30분 안에 시작한다. 10분이면 충분하다.'
    ]},
    {key: 'T3 sum 횟수', cls: 'b42-sum-v', has: '하루 1~3회', cands: [
      '하루 1~3회. 세 끼 모두 어려우면 가장 많이 먹는 저녁부터 시작하면 된다.',
      '하루 1~3회. 세 끼가 어려우면 가장 많이 먹는 저녁부터 시작한다.',
      '하루 1~3회. 세 끼 모두 어려우면 저녁 한 끼부터 시작한다.',
      '하루 1~3회. 세 끼 모두 어려우면 가장 많이 먹는 저녁부터 한다.'
    ]},
    {key: 'T4 p 60분', cls: 'b42-p', has: '60분이 지나서', cands: [
      '60분이 지나서 걷기보다 바로 걷는 쪽이 효과가 더 컸다. 책은 10분이면 충분하다고 적는다.',
      '60분이 지나서 걷는 것보다 바로 걷는 쪽이 효과가 컸다. 책은 10분이면 충분하다고 적는다.',
      '60분이 지난 뒤 걷기보다 바로 걷는 쪽이 효과가 컸다. 책은 10분이면 충분하다고 적는다.',
      '60분이 지나서 걷기보다 바로 걷는 쪽이 효과가 컸다. 책은 10분이면 충분하다고 못 박는다.'
    ]},
    {key: 'T5 p 주장', cls: 'b42-p', has: '책의 주장은', cands: [
      '책의 주장은 최근 연구와 크게 어긋나지 않는다. 2023년 스포츠 메디신 메타분석은 식사 전후 운동을 다룬 교차시험 8편, 116명을 분석했다.',
      '책의 주장은 최근 연구와 어긋나지 않는다. 2023년 스포츠 메디신 메타분석은 식후 운동을 다룬 교차시험 8편, 116명을 분석했다.',
      '책의 주장은 최근 연구와 어긋나지 않는다. 2023년 스포츠 메디신 메타분석은 식사 전후 운동을 다룬 무작위 교차시험 8편, 116명을 분석했다.'
    ]},
    {key: 'T6 li 숟가락', cls: 'b42-li-t', has: '숟가락을 놓고 5분만', cands: [
      '<b>숟가락 놓기</b> 숟가락을 놓고 5분만 앉았다가 일어난다. 너무 급하면 소화가 불편해진다.',
      '<b>숟가락 놓기</b> 숟가락을 놓고 5분만 앉았다가 일어난다. 급하게 움직이면 소화가 불편하다.',
      '<b>숟가락 놓기</b> 숟가락을 놓고 5분만 앉았다가 일어난다. 너무 급하면 속이 불편하다.'
    ]},
    {key: 'T7 li 신발', cls: 'b42-li-t', has: '미끄럽지 않은', cands: [
      '<b>신발 신기</b> 미끄럽지 않은 편한 신발을 신는다.',
      '<b>신발 신기</b> 미끄럽지 않은 신발을 신고 나선다.',
      '<b>신발 신기</b> 미끄럽지 않은 운동화를 신는다.'
    ]},
    {key: 'T8 li 달력', cls: 'b42-li-t', has: '달력에 점', cands: [
      '<b>걸은 날 표시</b> 달력에 오늘도 점 하나를 찍는다.',
      '<b>걸은 날 표시</b> 달력에 점을 하나 찍는다.',
      '<b>걸은 날 표시</b> 달력에 점 하나를 콕 찍는다.',
      '<b>걸은 날 표시</b> 달력에 점 하나를 남긴다.'
    ]},
    {key: 'T9 p 숟가락 뒤', cls: 'b42-p', has: '숟가락을 놓은 뒤', cands: [
      '숟가락을 놓은 뒤 5분쯤 앉았다가 일어난다. 출발은 늦어도 식후 30분 안이어야 한다.',
      '숟가락을 놓은 뒤 5분쯤 앉았다가 일어난다. 출발은 늦어도 식후 30분 안에 하도록 한다.',
      '숟가락을 놓은 뒤 5분쯤 앉았다가 일어난다. 늦어도 식후 30분 안에 출발한다.'
    ]},
    {key: 'T10 h2 4', cls: 'b42-h2', has: '4. 세 끼 나누기', cands: [
      '4. 세 끼 나누기와 저녁 식후 걷기 루틴',
      '4. 세 끼 나누기: 저녁 한 끼부터',
      '4. 세 끼 나누기와 저녁 걷기 10분',
      '4. 세 끼 나누기: 저녁부터 시작',
      '4. 세 끼 나누기, 저녁부터 시작'
    ]},
    {key: 'T11 check 무릎', cls: 'b42-check-t', has: '무릎이 아프면', cands: [
      '무릎이 아프면 의자 운동으로 바꾼다',
      '무릎이 아프면 의자에서 발목 운동으로 바꾼다',
      '무릎이 아프면 의자 운동으로 바꿨는지 확인'
    ]}
  ];

  const measureEl = (d, el) => {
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
    const lines = [];
    let curTop = null, cur = null;
    for (const [ch, top, left, right] of chars) {
      if (curTop === null || Math.abs(top - curTop) > 5) {
        if (cur) lines.push(cur);
        cur = {text: '', left: left, right: right, top: top};
        curTop = top;
      }
      cur.text += ch; cur.left = Math.min(cur.left, left); cur.right = Math.max(cur.right, right);
    }
    if (cur) lines.push(cur);
    const last = lines[lines.length - 1];
    return {n: lines.length, lastW: Math.round(last.right - last.left), lastText: last.text.trim()};
  };

  const mk = (wpx) => new Promise((res) => {
    const f = document.createElement('iframe');
    f.style.width = wpx + 'px'; f.style.height = '6000px'; f.style.border = '0';
    f.src = '/m/110';
    f.onload = () => setTimeout(() => res(f), 600);
    document.body.appendChild(f);
  });

  const out = {};
  for (const wpx of [390, 360]) {
    const f = await mk(wpx);
    const d = f.contentDocument;
    try { if (d.fonts && d.fonts.ready) await d.fonts.ready; } catch (e) {}
    const content = d.querySelector('.blogview_content');
    content.innerHTML = html;
    const res = {};
    for (const t of TESTS) {
      const els = Array.from(content.querySelectorAll('.' + t.cls)).filter(e => e.textContent.indexOf(t.has) >= 0);
      if (!els.length) { res[t.key] = {err: 'not found'}; continue; }
      const el = els[0];
      const orig = el.innerHTML;
      const arr = [];
      for (const c of t.cands) {
        el.innerHTML = c;
        const m = measureEl(d, el);
        arr.push([m.n, m.lastW, m.lastText, c.slice(0, 26)]);
      }
      el.innerHTML = orig;
      res[t.key] = arr;
    }
    out[wpx] = res;
    f.remove();
  }
  return out;
})();
