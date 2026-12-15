'use strict';
/* ========== proyek / area / divisi / template ========== */
function projDialog(pid){
 const X=ix(),p=X.proj.get(pid);if(!p)return;const ratio=calc.ratio(pid);
 openDlg(`<form class="dlg" data-form="proj" data-id="${esc(pid)}">${dh(esc(pathOf(p)),'Ubah proyek')}
 <label class="f">Nama proyek<input class="in" id="pN" value="${esc(p.name)}" autofocus></label>
 <div class="grid2"><label class="f">Klien<input class="in" id="pC" value="${esc(p.client)}"></label><label class="f">Divisi<select class="in" id="pD">${areas().map(a=>`<optgroup label="${esc(a.name)}">${divsOf(a.id).map(d=>`<option value="${esc(d.id)}" ${d.id===p.divisiId?'selected':''}>${esc(d.name)}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
 <label class="f">Keterangan <small>boleh kosong</small><textarea class="in" id="pK" maxlength="45000" rows="2">${esc(p.desc)}</textarea></label>
 <div class="grid2"><label class="f">Mulai<input class="in" type="date" id="pS" value="${esc(p.start)}"></label><label class="f">Target selesai<input class="in" type="date" id="pE" value="${esc(p.end)}"></label></div>
 <div class="f" style="font-size:14px;font-weight:600">Prioritas${segHTML('pp',[['1','Tinggi'],['2','Sedang'],['3','Rendah']],p.priority||'2','Prioritas')}</div>
 <div class="f" style="font-size:14px;font-weight:600">Status${segHTML('ps',Object.entries(PSTAT),p.status||'jalan','Status')}</div>
 <label class="f">Porsi bobot waktu (%) <small>sisanya nilai 1–10</small><input class="in" type="number" min="0" max="100" step="5" id="pR" value="${ratio}" placeholder="60" style="max-width:140px"></label>${errBox('pErr')}
 <div class="df"><button type="button" class="btn ghost" data-act="del-ask" data-k="project" data-id="${esc(pid)}" style="color:var(--red2)">Hapus proyek</button><div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan</button></div></div></form>`);
}
function areaDialog(id){
 const a=id&&ix().area.get(id),f=a||{name:'',color:COLORS[0]};
 openDlg(`<form class="dlg" data-form="area" data-id="${esc(id||'')}">${dh('',a?'Ubah area':'Area baru')}<label class="f">Nama area<input class="in" id="aN" value="${esc(f.name)}" autofocus></label><div class="f" style="font-size:14px;font-weight:600">Warna penanda${swHTML(f.color||COLORS[0])}</div>${errBox('aErr')}
 <div class="df">${a?`<button type="button" class="btn ghost" data-act="del-ask" data-k="area" data-id="${esc(id)}" style="color:var(--red2)">Hapus</button>`:'<span></span>'}<div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan</button></div></div></form>`);
}
function divDialog(id,areaId){
 const d=id&&ix().div.get(id),f=d||{name:'',areaId:areaId||''};
 openDlg(`<form class="dlg" data-form="div" data-id="${esc(id||'')}">${dh('',d?'Ubah divisi':'Divisi baru')}<label class="f">Nama divisi<input class="in" id="dN" value="${esc(f.name)}" autofocus></label><label class="f">Masuk ke area<select class="in" id="dA">${areaOptions(f.areaId)}</select></label>${errBox('dErr')}
 <div class="df">${d?`<button type="button" class="btn ghost" data-act="del-ask" data-k="div" data-id="${esc(id)}" style="color:var(--red2)">Hapus</button>`:'<span></span>'}<div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan</button></div></div></form>`);
}
function tplDialog(id,fromPid){
 const t=id&&S.data.Templates.find(x=>x.id===id);let name=t?t.name:'',rows=t?jparse(t.items,[]).map(x=>({id:'',title:x.title,volume:String(x.volume||1),unit:x.unit||'lot',nilai:String(x.nilai||5),days:String(x.days||1)})):[];
 if(fromPid){const p=ix().proj.get(fromPid);name=p.name;rows=calc.items(fromPid).map(x=>({id:'',title:x.title,volume:x.volume||'1',unit:x.unit,nilai:x.nilai||'5',days:String(calc.dur(x))}))}
 S.te={mode:'tpl',errId:'tErr',rows:rows.length?rows:[{id:'',title:'',volume:'1',unit:'lot',nilai:'5',days:'3'}],ratio:60,auto:false};
 openDlg(`<form class="dlg" data-form="tpl" data-id="${esc(id||'')}">${dh(fromPid?'Dari proyek':'Template proyek',t?'Ubah template':'Template baru')}<label class="f">Nama template<input class="in" id="tN" value="${esc(name)}" autofocus></label><div id="te" style="display:flex;flex-direction:column;gap:12px">${teHTML()}</div>${errBox('tErr')}
 <div class="df">${t?`<button type="button" class="btn ghost" data-act="del-ask" data-k="tpl" data-id="${esc(id)}" style="color:var(--red2)">Hapus</button>`:'<span></span>'}<div class="row"><button type="button" class="btn" data-act="dlg-close">Batal</button><button class="btn dark">Simpan template</button></div></div></form>`,'wide');
}
