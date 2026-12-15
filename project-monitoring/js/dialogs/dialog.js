'use strict';
/* ========== dialog infra ========== */
const DLG=$('#dlg');
function openDlg(html,cls=''){closePop();DLG.className=cls;DLG.innerHTML=html;DLG.querySelectorAll('form').forEach(f=>f.noValidate=true);if(!DLG.open)DLG.showModal();const f=DLG.querySelector('[autofocus]');if(f)f.focus();else{const b=DLG.querySelector('.x');b&&b.focus()}}
function closeDlg(){closePop();if(DLG.open)DLG.close()}
DLG.addEventListener('close',()=>{DLG.innerHTML='';S.wz=null;S.te=null;S.up=null;S.hist=null});
const dh=(sub,title,extra='')=>`<div class="dh"><div>${sub?`<div class="s">${sub}</div>`:''}<h2>${title}${extra}</h2></div><button type="button" class="x" data-act="dlg-close" aria-label="Tutup">×</button></div>`;
const errBox=id=>`<div class="err" id="${id}" role="alert"></div>`;
const setErr=(id,m)=>{const e=document.getElementById(id);if(e)e.textContent=m||''};
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const segVal=name=>{const b=DLG.querySelector(`[data-seg="${name}"] [aria-pressed="true"]`)||document.querySelector(`[data-seg="${name}"] [aria-pressed="true"]`);return b?b.dataset.v:''};
const segHTML=(name,opts,cur,label)=>`<div class="seg" role="group" aria-label="${label||''}" data-seg="${name}">${opts.map(([v,l])=>`<button type="button" data-act="seg" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div>`;
const swHTML=(cur)=>`<div class="sw" data-seg="color" role="group" aria-label="Warna">${COLORS.map(c=>`<button type="button" data-act="seg" data-v="${c}" aria-pressed="${c===cur}" aria-label="Warna ${c}" style="background:${c}"></button>`).join('')}</div>`;
const projOptions=(cur,blank='Tidak ada')=>`<option value="">${blank}</option>${areas().map(a=>{const ps=divsOf(a.id).flatMap(d=>projsOf(d.id));return ps.length?`<optgroup label="${esc(a.name)}">${ps.map(p=>`<option value="${esc(p.id)}" ${p.id===cur?'selected':''}>${esc(p.name)}</option>`).join('')}</optgroup>`:''}).join('')}`;
const areaOptions=(cur,blank)=>`${blank?`<option value="">${blank}</option>`:''}${areas().map(a=>`<option value="${esc(a.id)}" ${a.id===cur?'selected':''}>${esc(a.name)}</option>`).join('')}`;
const taskOptions=(pid,cur)=>`<option value="">Tanpa pekerjaan</option>${pid?calc.items(pid).map(t=>`<option value="${esc(t.id)}" ${t.id===cur?'selected':''}>${esc(t.title)}</option>`).join(''):''}`;
const maxOrder=t=>S.data[t].reduce((m,r)=>Math.max(m,num(r.order)),0);
