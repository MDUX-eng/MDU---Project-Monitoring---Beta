'use strict';
/* URL Web App bawaan (boleh publik). Kode rahasia TIDAK pernah ditaruh di sini: diisi di halaman Atur. */
const DEFAULT_URL='https://script.google.com/macros/s/AKfycbwALMllEtsYPBTDO4Bx7ApT1DwqvBQFYZypS_qsZOB966fsLJ749zNMq-irzUxJUNyx/exec';
/* ========== data layer ========== */
const MSG_NET='Tidak bisa terhubung ke server. Cek internet atau URL.';
const MSG_JSON='URL ini tidak mengembalikan data Project Monitoring. Cek lagi URL Web App (harus berakhiran /exec).';
const isKeyErr=m=>/kode rahasia/i.test(m||'');
async function call(url,opts){
 let r,txt;
 try{r=await fetch(url,Object.assign({redirect:'follow'},opts||{}));txt=await r.text()}catch(e){const x=new Error(MSG_NET);x.net=true;throw x}
 let j;try{j=JSON.parse(txt)}catch(e){const x=new Error(MSG_JSON);x.net=!r.ok&&r.status>=500;throw x}
 if(!j||typeof j!=='object'||!('ok' in j))throw new Error(MSG_JSON);
 return j;
}
const API={
 queue:[],busy:false,paused:'',wc:0,reloadAfter:false,retryT:null,retryN:0,
 mode(){return ls.get('pm-mode')||''},url(){return ls.get('pm-url')||DEFAULT_URL},key(){return ls.get('pm-key')||''},
 async get(url,key,action){const j=await call(url+(url.includes('?')?'&':'?')+'action='+(action||'all')+'&key='+encodeURIComponent(key),{cache:'no-store'});if(!j.ok){const x=new Error(j.error||'Gagal memuat');x.key=isKeyErr(j.error);throw x}if(!action&&!j.data)throw new Error(MSG_JSON);return j},
 saveQ(){if(API.queue.length)ls.set('pm-queue-v1',JSON.stringify({url:API.url(),queue:API.queue}));else ls.del('pm-queue-v1');pendUI()},
 restoreQ(){const q=jparse(ls.get('pm-queue-v1'),null);if(q&&q.url===API.url()&&Array.isArray(q.queue)&&q.queue.length)API.queue=q.queue;pendUI()},
 async load(){
  const mode=API.mode();
  if(mode==='demo'){let d=jparse(ls.get('pm-demo-v1'),null);if(!d||!d.Projects){d=seed();ls.set('pm-demo-v1',JSON.stringify(d))}setData(d);S.loaded=true;setSync('demo','Mode demo');return}
  if(mode==='sheets'){
   if(!S.loaded){const c=jparse(ls.get('pm-cache-v1'),null);API.restoreQ();if(c&&c.url===API.url()&&c.data){setData(c.data);if(API.queue.length)API.queue.forEach(applyOps);S.loaded=true;render()}if(API.queue.length)API.pump()}
   const wc0=API.wc,hadData=S.loaded;setSync('busy','Memuat…');
   let j;try{j=await API.get(API.url(),API.key())}catch(e){if(e.key)keyBar(true);setSync('err',e.key?'Kode rahasia salah':'Gagal memuat');throw e}
   keyBar(false);
   if(API.wc!==wc0||API.queue.length){
    if(!hadData){setData(j.data);API.queue.forEach(applyOps);S.loaded=true}
    API.reloadAfter=true;API.pump();
   }else{setData(j.data);API.cache()}
   S.loaded=true;if(!API.queue.length)setSync('ok','Tersambung');return;
  }
  S.loaded=true;
 },
 cache(){ls.set('pm-cache-v1',JSON.stringify({url:API.url(),time:nowIso(),data:S.data}))},
 commit(ops,msg){
  if(!ops.length)return;applyOps(ops);
  if(API.mode()==='demo'){ls.set('pm-demo-v1',JSON.stringify(S.data));setSync('demo','Mode demo')}
  else if(API.mode()==='sheets'){API.cache();API.queue.push(ops);API.wc++;API.saveQ();API.pump()}
  render();if(msg)toast(msg);
 },
 retry(){clearTimeout(API.retryT);API.retryT=null;API.pump()},
 async pump(){
  if(API.busy||!API.queue.length||API.paused||API.mode()!=='sheets')return;API.busy=true;clearTimeout(API.retryT);API.retryT=null;
  setSync('busy','Menyimpan…');pendUI();
  try{
   while(API.queue.length&&!API.paused){
    let j;
    try{j=await call(API.url(),{method:'POST',body:JSON.stringify({key:API.key(),ops:API.queue[0]})})}
    catch(e){
     setSync('err','Gagal simpan');const wait=[5,10,30,60][Math.min(API.retryN,3)];API.retryN++;
     if(API.retryN===1||API.retryN%4===0)toast('Gagal menyimpan: '+e.message+' Dicoba lagi otomatis.',{err:true,act:'Coba lagi',fn:()=>API.retry(),ms:9000});
     API.retryT=setTimeout(()=>{API.retryT=null;API.pump()},wait*1000);return;
    }
    API.retryN=0;
    if(j.ok){API.queue.shift();API.wc++;API.saveQ();continue}
    if(isKeyErr(j.error)){API.paused='key';keyBar(true);setSync('err','Kode rahasia salah');return}
    API.queue.shift();API.wc++;API.saveQ();API.reloadAfter=true;
    toast('Gagal disimpan: '+(j.error||'ditolak server')+'. Perubahan itu dibatalkan.',{err:true,ms:10000});
   }
   if(!API.queue.length){setSync('ok','Tersimpan');if(API.reloadAfter){API.reloadAfter=false;API.busy=false;try{await API.load()}catch(e){}render()}}
  }finally{API.busy=false;pendUI()}
 },
 resume(){API.paused='';keyBar(false);API.retry()}
};
function setSync(k,t){const el=$('#sync');if(!el)return;el.className='sync '+k;el.lastElementChild.textContent=t}
function pendUI(){const el=$('#pend');if(!el)return;const n=API.queue.length;el.hidden=!n||API.mode()!=='sheets';el.textContent=n+' perubahan belum terkirim'}
function keyBar(on){const el=$('#keyBar');if(el)el.hidden=!on}
addEventListener('online',()=>API.retry());
addEventListener('beforeunload',e=>{if(API.queue.length){e.preventDefault();e.returnValue=''}});
