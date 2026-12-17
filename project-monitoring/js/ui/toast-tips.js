'use strict';
/* ========== toast & tips ========== */
function toast(msg,o={}){
 const box=$('#toast'),el=document.createElement('div');el.className='toast'+(o.err?' err':'');
 const sp=document.createElement('span');sp.textContent=msg;el.appendChild(sp);
 if(o.act){const b=document.createElement('button');b.type='button';b.textContent=o.act;b.onclick=()=>{el.remove();o.fn&&o.fn()};el.appendChild(b)}
 box.appendChild(el);setTimeout(()=>el.remove(),o.ms||(o.act?7000:3200));
}
const TIPS={
 qa:'Tulis kodenya di kalimat: <b>hari ini, besok, lusa, senin, minggu depan, 15 des, 15/12</b> = deadline, <b>p1–p3</b> = prioritas. <b>#nama</b> masuk ke proyek itu, <b>!fm</b> jadi force majeure. Tanpa # jadi quick task.',
 bobot:'Bobot waktu = durasi ÷ total durasi. Bobot nilai = nilai 1–10 ÷ total nilai. Bobot akhir = porsi waktu × bobot waktu + porsi nilai × bobot nilai (V2: nilai diganti budget dari keuangan).',
 dnote:'Ketik lalu Enter jadi <b>catatan</b>. Tambah <b>#nama</b> untuk menempel ke proyek, <b>!fm</b> untuk mencatat <b>force majeure</b>. Update progres task dilakukan di halaman proyek.',
 dev:'Deviasi = realisasi − rencana s.d. hari ini. <b>≥ +5%</b> lebih cepat · <b>di atas −5%</b> on track · <b>−5% s.d. −15%</b> agak telat · <b>di bawah −15%</b> telat.',
 revisi:'Revisi wajib pakai alasan. Angka lama tetap tersimpan di riwayat, kurva S dihitung ulang dari angka yang benar.',
 conn:'Di Apps Script: <b>Deploy › Kelola deployment</b>, salin URL web app (berakhiran /exec). Kode rahasia = isi <b>KODE_RAHASIA</b> di baris atas Code.gs.'
};
const tip=k=>`<button type="button" class="tip" data-act="tip" data-k="${k}" aria-label="Penjelasan" aria-expanded="false">!</button>`;
let POP=null;
function closePop(){if(POP){POP.btn.setAttribute('aria-expanded','false');POP.el.remove();POP=null}}
function openPop(btn){
 if(POP&&POP.btn===btn){closePop();return}closePop();
 const el=document.createElement('div');el.className='pop';el.setAttribute('role','tooltip');el.innerHTML=TIPS[btn.dataset.k]||'';
 (btn.closest('dialog')||document.body).appendChild(el);
 const r=btn.getBoundingClientRect(),w=Math.min(300,innerWidth-24);el.style.width=w+'px';
 el.style.left=Math.max(12,Math.min(r.left+11-w/2,innerWidth-w-12))+'px';
 let top=r.bottom+8;const h=el.offsetHeight;if(top+h>innerHeight-8)top=Math.max(8,r.top-8-h);el.style.top=top+'px';
 btn.setAttribute('aria-expanded','true');POP={btn,el};
}
addEventListener('scroll',closePop,true);addEventListener('resize',closePop);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePop()});
