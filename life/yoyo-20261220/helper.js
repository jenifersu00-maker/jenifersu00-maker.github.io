window.__ST={
 P:"font-size:16.5px;line-height:1.95;color:#222222;margin:0 0 17px;letter-spacing:-0.2px;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty",
 CAP:"font-size:13px;line-height:1.8;color:#8a93a5;margin:16px 0 30px;letter-spacing:-0.1px;word-break:keep-all",
 H2:"background:#eef7f4;border-left:6px solid #10695c;border-radius:0 10px 10px 0;color:#0b3f37;font-size:20px;font-weight:800;letter-spacing:-0.4px;line-height:1.45;margin:44px 0 18px;padding:13px 15px;word-break:keep-all",
 TH:"background:#0b3f37;color:#ffffff;font-size:13.5px;font-weight:700;padding:10px 4px;text-align:center;border:1px solid #0b3f37;word-break:keep-all",
 TD:"border:1px solid #dbe9e5;padding:9px 4px;text-align:center;font-size:13.5px;color:#243447;word-break:keep-all",
 TDK:"border:1px solid #dbe9e5;padding:9px 4px;text-align:center;font-size:13.5px;color:#0b3f37;font-weight:700;background:#f5fbf9;word-break:keep-all"
};
window.__R=(function(){
 var S=window.__ST;
 function list(items){var o=[];for(var i=0;i<items.length;i++){o.push('<div style="display:flex;align-items:flex-start;margin:0 0 11px"><span style="flex:0 0 0.8em;color:#10695c;font-weight:800;font-size:16px;line-height:1.9">·</span><span style="flex:1 1 auto;min-width:0;font-size:16px;line-height:1.9;color:#243447;letter-spacing:-0.2px;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty">'+items[i]+'</span></div>');}return o.join('');}
 function tb(head,rows){var o=['<table style="border-collapse:collapse;width:100%;margin:20px 0 26px;table-layout:fixed"><thead><tr>'];for(var i=0;i<head.length;i++){o.push('<th style="'+S.TH+'">'+head[i]+'</th>');}o.push('</tr></thead><tbody>');for(var r=0;r<rows.length;r++){o.push('<tr>');for(var c=0;c<rows[r].length;c++){o.push('<td style="'+(c===0?S.TDK:S.TD)+'">'+rows[r][c]+'</td>');}o.push('</tr>');}o.push('</tbody></table>');return o.join('');}
 return {render:function(blocks){
  var out=[];
  for(var i=0;i<blocks.length;i++){
   var b=blocks[i],k=b[0];
   if(k==='p'){out.push('<p style="'+S.P+'">'+b[1]+'</p>');}
   else if(k==='h2'){out.push('<h2 style="'+S.H2+'">'+b[1]+'</h2>');}
   else if(k==='ul'){out.push(list(b[1]));}
   else if(k==='tb'){out.push(tb(b[1],b[2]));}
   else if(k==='sum'){out.push('<div style="background:#eef7f4;border-left:7px solid #10695c;border-radius:0 12px 12px 0;padding:22px 18px 16px;margin:0 0 30px;box-shadow:0 2px 10px rgba(16,105,92,0.07)"><p style="margin:0 0 12px;font-size:18px;font-weight:800;color:#0b3f37;letter-spacing:-0.3px">📌 핵심 요약</p>'+list(b[1])+'</div>');}
   else if(k==='box'){out.push('<div style="background:#f5fbf9;border:1px solid #d5e8e3;border-radius:12px;padding:20px 18px;margin:34px 0 26px"><p style="margin:0 0 10px;font-size:17px;font-weight:800;color:#0b3f37">'+b[1]+'</p><p style="margin:0;font-size:16px;line-height:1.9;color:#243447;text-align:justify;word-break:normal;overflow-wrap:break-word;text-wrap:pretty">'+b[2]+'</p></div>');}
   else if(k==='note'){out.push('<p style="font-size:13px;line-height:1.8;color:#8a93a5;margin:26px 0 10px;letter-spacing:-0.1px;word-break:keep-all">'+b[1]+'</p>');}
   else if(k==='fig'){out.push('<p>[[F:'+b[1]+']]</p>');}
  }
  return out.join('\n');
 }};
})();