'use strict';
/* ========== CATATAN ========== */
const NKIND={catatan:'Catatan',kendala:'Kendala',keputusan:'Keputusan klien'};
function tlItems(o={}){
 const X=ix(),out=[];
 S.data.Notes.forEach(n=>{if(o.projectId&&n.projectId!==o.projectId)return;const aid=n.projectId?projArea(X.proj.get(n.projectId)||{}):n.areaId;if(!o.projectId&&!inArea(aid||''))return;out.push({kind:n.kind||'catatan',id:n.id,date:(n.created||'').slice(0,10),time:fTime(n.created),pinned:n.pinned==='true',projectId:n.projectId,taskId:n.taskId,body:n.body,act:'note-edit'})});
 S.data.Logs.forEach(l=>{if(o.projectId&&l.projectId!==o.projectId)return;const t=X.task.get(l.taskId);if(!t)return;if(!o.projectId&&S.area!=='all'&&taskArea(t)!==S.area)return;const L=X.logsBy.get(l.taskId)||[],i=L.indexOf(l),prev=i>0?num(L[i-1].vol):0,V=num(t.volume)||1;const hist=jparse(l.history,[]);out.push({kind:'update',id:l.taskId,date:l.date,time:fTime(l.created),projectId:l.projectId,head:`${t.title}: ${fNum(prev)} → ${fNum(num(l.vol))} dari ${fNum(V)} ${t.unit} (${pct(Math.min(1,num(l.vol)/V))})`,body:l.note,hist,act:'history'})});
 S.data.Tasks.filter(t=>t.type==='fm').forEach(t=>{if(o.projectId&&t.projectId!==o.projectId)return;if(!o.projectId&&S.area!=='all'&&taskArea(t)!==S.area)return;const d=(t.happenedAt||t.created||'').slice(0,10);out.push({kind:'fm',id:t.id,date:d,time:fTime(t.happenedAt||t.created),projectId:t.projectId,done:t.status==='done',head:t.title+(t.location?' · '+t.location:''),body:[t.note,t.status==='done'&&t.resolution?'Penyelesaian: '+t.resolution:''].filter(Boolean).join('\n'),act:'fm-edit'})});
 out.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
 return out;
}
function timelineHTML(o={}){
 const X=ix(),f=o.filter||'semua',q=(o.q||'').toLowerCase().trim();
 let it=tlItems(o).filter(x=>f==='semua'||x.kind===f);
 if(q)it=it.filter(x=>[x.head,x.body,x.projectId&&(X.proj.get(x.projectId)||{}).name].join(' ').toLowerCase().includes(q));
 if(!it.length)return '<div class="empty">Belum ada catatan.</div>';
 const pins=it.filter(x=>x.pinned),rest=it.filter(x=>!x.pinned),lim=o.limit?rest.slice(0,o.limit):rest;
 const lab=x=>x.kind==='update'?'<span class="chip gray" style="font-size:12px">Update progres</span>':x.kind==='fm'?`<span class="chip red" style="font-size:12px">Force majeure · ${x.done?'beres':'terbuka'}</span>`:x.kind==='kendala'?'<span class="chip amber" style="font-size:12px">Kendala</span>':x.kind==='keputusan'?'<span class="chip dark" style="font-size:12px">Keputusan klien</span>':'<span class="chip f" style="font-size:12px">Catatan</span>';
 const pname=x=>!o.projectId&&x.projectId&&X.proj.get(x.projectId)?`<span class="mute" style="font-size:13px"> · ${esc(X.proj.get(x.projectId).name)}</span>`:'';
 const tname=x=>x.taskId&&X.task.get(x.taskId)?`<span class="mute" style="font-size:13px"> · ${esc(X.task.get(x.taskId).title)}</span>`:'';
 const item=x=>`<div class="ti"><div class="d">${esc(fD(x.date))}<br>${esc(x.time)}</div><button class="tt" data-act="${x.act}" data-id="${esc(x.id)}"><div>${lab(x)}${pname(x)}${tname(x)}</div>${x.head?`<div class="b" style="font-weight:600">${esc(x.head)}</div>`:''}${x.body?`<div class="b">${esc(x.body)}</div>`:''}${(x.hist||[]).map(h=>`<div class="revnote">Direvisi ${esc(fD(h.at))}: ${fNum(h.from)} → ${fNum(h.to)} · alasan: ${esc(h.reason)}</div>`).join('')}</button></div>`;
 return `<div class="tl">${pins.map(x=>`<button class="pin tt" data-act="note-edit" data-id="${esc(x.id)}"><div style="font-size:12px;font-weight:600;color:#9A3412">DISEMATKAN · ${esc((NKIND[x.kind]||'Catatan').toUpperCase())} · ${esc(fD(x.date))}${pname(x)}</div><div class="b" style="font-size:15px;white-space:pre-wrap">${esc(x.body)}</div></button>`).join('')}${lim.map(item).join('')}</div>${o.limit&&rest.length>o.limit?`<a class="btn sm ghost" href="#catatan" style="margin-top:8px">Lihat semua (${rest.length})</a>`:''}`;
}
function pgNotes(){
 const it=tlItems(),c=k=>it.filter(x=>x.kind===k).length;
 const band=`<div class="band"><div class="pghead"><div><h1 class="H">Catatan</h1><p>${c('catatan')+c('kendala')+c('keputusan')} catatan · ${c('update')} update progres · ${c('fm')} force majeure</p></div></div></div>`;
 const ps=S.data.Projects.filter(p=>inArea(projArea(p)));
 const F=[['semua','Semua'],['update','Update progres'],['catatan','Catatan'],['kendala','Kendala'],['keputusan','Keputusan'],['fm','Force majeure']];
 const main=`${areaPills()}
 <form class="soft" data-form="note" style="display:flex;flex-direction:column;gap:10px"><label class="sr" for="nb">Catatan baru</label><textarea id="nb" class="in" rows="2" maxlength="45000" placeholder="Tulis catatan, kendala, atau keputusan klien…" style="background:#fff"></textarea>
 <div class="row" style="font-size:14px"><span class="mute">Jenis</span><div class="seg" role="group" aria-label="Jenis catatan" data-seg="nk">${Object.entries(NKIND).map(([k,l],i)=>`<button type="button" data-act="seg" data-v="${k}" aria-pressed="${i===0}">${l}</button>`).join('')}</div>
 <select class="in" id="na" style="width:auto;min-width:140px" aria-label="Area">${areaOptions(S.area!=='all'?S.area:'','Tanpa area')}</select><select class="in" id="np" style="width:auto;min-width:180px" data-in="np" aria-label="Proyek"><option value="">Tanpa proyek</option>${ps.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select><select class="in" id="nt" style="width:auto;min-width:160px" aria-label="Pekerjaan"><option value="">Tanpa pekerjaan</option></select></div>
 <div class="spread"><label class="row" style="font-size:14px;min-height:40px"><input type="checkbox" id="npin" style="width:18px;height:18px;accent-color:#111"> Sematkan di atas</label><button class="btn dark">Simpan catatan</button></div></form>
 <div class="spread"><div class="seg" role="group" aria-label="Saring">${F.map(([k,l])=>`<button data-act="nfilter" data-k="${k}" aria-pressed="${S.ui.noteFilter===k}">${l}</button>`).join('')}</div><label class="sr" for="nq">Cari</label><input id="nq" class="in" placeholder="Cari catatan…" value="${esc(S.ui.noteQ)}" style="width:auto;min-width:220px" data-in="nq"></div>
 <div id="tlbox">${timelineHTML({filter:S.ui.noteFilter,q:S.ui.noteQ})}</div>`;
 return {band,main};
}
