'use strict';
/* ========== util ========== */
const COLS={
 Areas:['id','name','color','order','created'],
 Divisi:['id','areaId','name','order','created'],
 Projects:['id','divisiId','name','client','desc','start','end','priority','status','ratioTime','created','updated'],
 Tasks:['id','projectId','areaId','type','title','order','volume','unit','start','due','nilai','priority','status','doneAt','location','urgency','happenedAt','resolution','note','created','updated'],
 Logs:['id','taskId','projectId','date','vol','note','history','created'],
 Notes:['id','projectId','areaId','taskId','kind','body','pinned','created','updated'],
 Templates:['id','name','items','created']
};
const TABLES=Object.keys(COLS);
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const MONL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const DAYS=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const COLORS=['#111111','#FF4A1C','#1F5FBF','#0B6B3D','#6B3FA0','#8A857F'];
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const isD=s=>!!pd(s);
const today=()=>ymd(new Date());
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const dayN=s=>{const d=pd(s);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const diff=(a,b)=>dayN(b)-dayN(a);
const nowIso=()=>{const d=new Date();return ymd(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const fD=s=>{const d=pd(s);return d?d.getDate()+' '+MON[d.getMonth()]:''};
const fDY=s=>{const d=pd(s);return d?d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear():''};
const fDL=s=>{const d=pd(s);return d?DAYS[d.getDay()]+', '+d.getDate()+' '+MONL[d.getMonth()]+' '+d.getFullYear():''};
const fTime=s=>{const m=/T(\d{2}:\d{2})/.exec(s||'');return m?m[1]:''};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const fNum=n=>{n=+n;return Number.isInteger(n)?String(n):String(+n.toFixed(2)).replace('.',',')};
const pct=(x,dp=0)=>(x*100).toFixed(dp).replace('.',',')+'%';
const pctS=(x,dp=1)=>{const v=x*100;const s=Math.abs(v).toFixed(dp).replace('.',',');return (v>=0.05||(dp===0&&v>=0.5)?'+':v<=-0.05?'−':'')+s+'%'};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const jparse=(s,d)=>{try{const v=JSON.parse(s);return v==null?d:v}catch(e){return d}};
const relDay=s=>{if(!s)return '';const n=diff(today(),s);if(n===0)return 'hari ini';if(n===1)return 'besok';if(n===-1)return 'kemarin';if(n<0)return 'telat '+(-n)+' hari';return fD(s)};
