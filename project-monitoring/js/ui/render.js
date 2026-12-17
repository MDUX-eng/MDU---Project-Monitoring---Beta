'use strict';
/* ========== render ========== */
const PAGES={'dashboard':pgToday,'proyek':()=>S.param?pgProject(S.param):pgProjects(),'kurva-s':pgCurve,'catatan':pgNotes,'atur':pgSettings};
function render(){
 closePop();
 const r=S.route;
 $$('[data-r]').forEach(a=>{if(a.dataset.r===r)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('#demoBar').hidden=API.mode()!=='demo';
 $('#today').textContent=fDL(today());
 Object.keys(CH).forEach(k=>delete CH[k]);RO.disconnect();
 const pg=(!API.mode()&&r!=='atur')?pgWelcome():(PAGES[r]||pgToday)();
 $('#band').innerHTML=pg.band;$('#app').innerHTML=pg.main;$$('#app form,#band form').forEach(f=>f.noValidate=true);
 drawCharts();
 if(S.ui.refocus){const el=document.getElementById(S.ui.refocus);S.ui.refocus=null;if(el){el.focus();if(el.setSelectionRange){const n=el.value.length;el.setSelectionRange(n,n)}}}
 document.title=({'dashboard':'Dashboard','proyek':S.param&&ix().proj.get(S.param)?ix().proj.get(S.param).name:'Proyek','kurva-s':'Kurva S','catatan':'Catatan','atur':'Atur'}[r]||'')+' · Project Monitoring Beta';
}
function route(){let h;try{h=decodeURIComponent((location.hash||'#dashboard').slice(1))}catch(e){h='dashboard'}if(h==='hari-ini')h='dashboard';const i=h.indexOf('/');const r=i<0?h:h.slice(0,i),p=i<0?null:h.slice(i+1);const prev=S.route+'/'+S.param;S.route=PAGES[r]?r:'dashboard';S.param=p||null;if(prev!==S.route+'/'+S.param&&DLG.open)closeDlg();render();if(prev!==S.route+'/'+S.param)scrollTo(0,0)}
