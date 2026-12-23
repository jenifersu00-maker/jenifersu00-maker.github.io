window.__ST={
 P:"font-size:16.5px;line-height:1.95;color:#222222;margin:0 0 17px;letter-spacing:-0.2px;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty",
 CAP:"font-size:13px;line-height:1.8;color:#8a93a5;margin:16px 0 30px;letter-spacing:-0.1px;word-break:keep-all",
 H2:"background:#eaf4f2;border-left:6px solid #0d6e64;border-radius:0 10px 10px 0;color:#0b3b46;font-size:20px;font-weight:800;letter-spacing:-0.4px;line-height:1.45;margin:44px 0 18px;padding:13px 15px;word-break:keep-all",
 TH:"background:#14365c;color:#ffffff;font-size:13.5px;font-weight:700;padding:10px 4px;text-align:center;border:1px solid #14365c;word-break:keep-all",
 TD:"border:1px solid #d3dfed;padding:9px 4px;text-align:center;font-size:13.5px;color:#243447;word-break:keep-all",
 TDK:"border:1px solid #d3dfed;padding:9px 4px;text-align:center;font-size:13.5px;color:#14365c;font-weight:700;background:#f2f7fc;word-break:keep-all"
};
window.__CTA={
 "1":{dark:true,eyebrow:"MM 스튜디오 랩 · 전자책",title:"연말정산, 빠진 공제부터 챙기기",desc:"의료비·교육비·월세·기부금 공제와 절세 순서를 정리한 『2026 연말정산 N잡러 절세 실전 가이드』(200쪽 PDF·EPUB, 7,000원).",button:"스마트스토어에서 보기 →",url:"https://smartstore.naver.com/mimistudiolab/products/13964727216"},
 "2":{dark:false,eyebrow:"MM 스튜디오 랩 · 전자책",title:"매달 빠져나가는 고정비, 20가지로 줄이기",desc:"통신비·보험료·구독료·공과금에서 새는 돈을 줄이는 방법을 정리한 『월 30만원 아끼는 생활비·고정비 절약 20가지』(50쪽 PDF·EPUB, 5,000원).",button:"전자책 보기 →",url:"https://smartstore.naver.com/mimistudiolab/products/13964771365"}
};
window.__R=(function(){
 var S=window.__ST;
 function list(items){var o=[];for(var i=0;i<items.length;i++){o.push('<div style="display:flex;align-items:flex-start;margin:0 0 11px"><span style="flex:0 0 0.8em;color:#0d6e64;font-weight:800;font-size:16px;line-height:1.9">·</span><span style="flex:1 1 auto;min-width:0;font-size:16px;line-height:1.9;color:#243447;letter-spacing:-0.2px;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty">'+items[i]+'</span></div>');}return o.join('');}
 function olist(items){var o=[];for(var i=0;i<items.length;i++){o.push('<div style="display:flex;align-items:flex-start;margin:0 0 11px"><span style="flex:0 0 1.6em;color:#0d6e64;font-weight:800;font-size:16px;line-height:1.9">'+(i+1)+'.</span><span style="flex:1 1 auto;min-width:0;font-size:16px;line-height:1.9;color:#243447;letter-spacing:-0.2px;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty">'+items[i]+'</span></div>');}return o.join('');}
 function tb(head,rows){var o=['<table style="border-collapse:collapse;width:100%;margin:20px 0 26px;table-layout:fixed"><thead><tr>'];for(var i=0;i<head.length;i++){o.push('<th style="'+S.TH+'">'+head[i]+'</th>');}o.push('</tr></thead><tbody>');for(var r=0;r<rows.length;r++){o.push('<tr>');for(var c=0;c<rows[r].length;c++){o.push('<td style="'+(c===0?S.TDK:S.TD)+'">'+rows[r][c]+'</td>');}o.push('</tr>');}o.push('</tbody></table>');return o.join('');}
 function cta(n){var d=window.__CTA[String(n)];var bg=d.dark?'#111c33;border-radius:14px;padding:26px 22px 24px;margin:30px 0 34px':'#faf8f3;border:2px solid #18181b;border-radius:14px;padding:26px 22px 24px;margin:30px 0 34px';var ey=d.dark?'#8fd3c9':'#52525b';var ti=d.dark?'#ffffff':'#18181b';var de=d.dark?'#cbd5e1':'#3f3f46';var bt=d.dark?'background:#f5c542;color:#111827':'background:#18181b;color:#ffffff';return '<div style="background:'+bg+';text-align:left"><p style="margin:0 0 10px;font-size:12.5px;font-weight:700;letter-spacing:1.2px;color:'+ey+'">'+d.eyebrow+'</p><p style="margin:0 0 10px;font-size:21px;font-weight:800;line-height:1.42;color:'+ti+';letter-spacing:-0.4px">'+d.title+'</p><p style="margin:0 0 18px;font-size:15px;line-height:1.8;color:'+de+'">'+d.desc+'</p><a href="'+d.url+'" target="_blank" rel="noopener" style="display:inline-block;'+bt+';font-size:15.5px;font-weight:800;line-height:1.4;text-decoration:none;padding:13px 22px;border-radius:6px">'+d.button+'</a></div>';}
 return {render:function(blocks){
  var out=[];
  for(var i=0;i<blocks.length;i++){
   var b=blocks[i],k=b[0];
   if(k==='p'){out.push('<p style="'+S.P+'">'+b[1]+'</p>');}
   else if(k==='h2'){out.push('<h2 style="'+S.H2+'">'+b[1]+'</h2>');}
   else if(k==='ul'){out.push(list(b[1]));}
   else if(k==='ol'){out.push(olist(b[1]));}
   else if(k==='tb'){out.push(tb(b[1],b[2]));}
   else if(k==='sum'){out.push('<div style="background:#eaf4f2;border-left:7px solid #0d6e64;border-radius:0 12px 12px 0;padding:22px 18px 16px;margin:0 0 30px;box-shadow:0 2px 10px rgba(16,105,92,0.07)"><p style="margin:0 0 12px;font-size:18px;font-weight:800;color:#0b3b46;letter-spacing:-0.3px">📌 핵심 요약</p>'+list(b[1])+'</div>');}
   else if(k==='box'){out.push('<div style="background:#f2f8fc;border:1px solid #d3e0ee;border-radius:12px;padding:20px 18px;margin:34px 0 26px"><p style="margin:0 0 10px;font-size:17px;font-weight:800;color:#0b3b46">'+b[1]+'</p><p style="margin:0;font-size:16px;line-height:1.9;color:#243447;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty">'+b[2]+'</p></div>');}
   else if(k==='note'){out.push('<p style="font-size:13px;line-height:1.8;color:#8a93a5;margin:26px 0 10px;letter-spacing:-0.1px;word-break:keep-all">'+b[1]+'</p>');}
   else if(k==='cta'){out.push(cta(b[1]));}
   else if(k==='fig'){out.push('<p>[[F:'+b[1]+']]</p>');}
  }
  return out.join('\n');
 }};
})();