'use strict';
/* ========== quick add parser ========== */
const MONMAP={jan:0,januari:0,feb:1,februari:1,mar:2,maret:2,apr:3,april:3,mei:4,jun:5,juni:5,jul:6,juli:6,agu:7,agt:7,ags:7,agustus:7,sep:8,sept:8,september:8,okt:9,oktober:9,nov:10,november:10,des:11,desember:11};
const DAYMAP={minggu:0,senin:1,selasa:2,rabu:3,kamis:4,jumat:5,"jum'at":5,sabtu:6};
const normTok=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function matchProjects(tok){
 const n=normTok(tok);if(!n)return [];
 const pick=list=>{const ex=list.filter(p=>normTok(p.name)===n);if(ex.length)return ex;const st=list.filter(p=>normTok(p.name).startsWith(n));if(st.length)return st;return list.filter(p=>normTok(p.name).includes(n))};
 const act=pick(S.data.Projects.filter(isActive));return act.length?act:pick(S.data.Projects);
}
function matchProject(tok){const m=matchProjects(tok);return m.length===1?m[0]:null}
function mkDate(y,m,d,T){const dt=new Date(y,m,d);if(dt.getMonth()!==m||dt.getDate()!==d)return '';return ymd(dt)}
function parseQuick(text,T){
 T=T||today();let s=' '+String(text||'').replace(/\s+/g,' ')+' ';
 const out={title:'',due:'',priority:'',projectId:'',projectToken:'',type:'quick',ambig:null};
 const cut=re=>{let m=null;s=s.replace(re,(...a)=>{m=a;return ' '});return m};
 let m;
 if(cut(/\s!fm(?=\s)/i))out.type='fm';
 if((m=cut(/\s[pP]([123])(?=\s)/)))out.priority=m[1];
 if((m=cut(/\s#([^\s#]+)(?=\s)/))){out.projectToken=m[1];const ps=matchProjects(m[1]);if(ps.length===1)out.projectId=ps[0].id;else if(ps.length>1)out.ambig=ps.map(p=>p.name)}
 const y0=pd(T).getFullYear();
 const fix=(y,mo,d,hasY)=>{let r=mkDate(y,mo,d);if(r&&!hasY&&r<T&&diff(r,T)>7)r=mkDate(y+1,mo,d);return r};
 const nextMon=()=>{const dw=pd(T).getDay();return addD(T,((8-dw)%7)||7)};
 const tc=(re,fn)=>{const m=re.exec(s);if(!m)return false;const d=fn(m);if(!d)return false;s=s.slice(0,m.index)+' '+s.slice(m.index+m[0].length);out.due=d;return true};
 tc(/\sminggu depan(?=\s)/i,()=>nextMon())||tc(/\shari ini(?=\s)/i,()=>T)||tc(/\sbesok(?=\s)/i,()=>addD(T,1))||tc(/\slusa(?=\s)/i,()=>addD(T,2))
 ||tc(/\s(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|agt|ags|sept|sep|okt|nov|des)(?:\s+(\d{4}))?(?=\s)/i,m=>fix(m[3]?+m[3]:y0,MONMAP[m[2].toLowerCase()],+m[1],!!m[3]))
 ||tc(/\s(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/,m=>{let yy=m[3]?+m[3]:y0;if(yy<100)yy+=2000;return fix(yy,+m[2]-1,+m[1],!!m[3])})
 ||tc(/\s(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu)(\s+depan)?(?=\s)/i,m=>{const want=DAYMAP[m[1].toLowerCase()];if(m[2])return addD(nextMon(),(want+6)%7);const cur=pd(T).getDay();let a=(want-cur+7)%7;if(a===0)a=7;return addD(T,a)});
 out.title=s.replace(/\s+/g,' ').trim();
 return out;
}
