'use strict';
/* ========== state ========== */
const emptyData=()=>{const o={};TABLES.forEach(t=>o[t]=[]);return o};
const S={data:emptyData(),ver:0,route:'dashboard',param:null,area:'all',loaded:false,ui:{view:'daftar',noteFilter:'semua',noteQ:'',curveP:'all',sort:'telat'}};
function normRow(t,r){const o={};COLS[t].forEach(c=>{const v=r?r[c]:'';o[c]=v==null?'':String(v)});return o}
function setData(d){const n=emptyData();TABLES.forEach(t=>{n[t]=((d&&d[t])||[]).filter(r=>r&&r.id).map(r=>normRow(t,r))});S.data=n;S.ver++}
function applyOps(ops){ops.forEach(op=>{const arr=S.data[op.table];if(!arr)return;if(op.op==='upsert'){const r=normRow(op.table,op.row);const i=arr.findIndex(x=>x.id===r.id);if(i>=0)arr[i]=r;else arr.push(r)}else if(op.op==='delete'){const i=arr.findIndex(x=>x.id===op.id);if(i>=0)arr.splice(i,1)}});S.ver++}
const up=(table,row)=>({op:'upsert',table,row:normRow(table,row)});
const del=(table,id)=>({op:'delete',table,id});

const logCmp=(a,b)=>a.date<b.date?-1:a.date>b.date?1:a.created<b.created?-1:a.created>b.created?1:0;
let IX=null;
function ix(){
 if(IX&&IX.ver===S.ver)return IX;
 const D=S.data,m=t=>new Map(D[t].map(r=>[r.id,r]));
 const logsBy=new Map();D.Logs.slice().sort(logCmp).forEach(l=>{if(!logsBy.has(l.taskId))logsBy.set(l.taskId,[]);logsBy.get(l.taskId).push(l)});
 const tasksBy=new Map();D.Tasks.forEach(t=>{if(t.type==='project'&&t.projectId){if(!tasksBy.has(t.projectId))tasksBy.set(t.projectId,[]);tasksBy.get(t.projectId).push(t)}});
 tasksBy.forEach(a=>a.sort((x,y)=>num(x.order)-num(y.order)||(x.created<y.created?-1:1)));
 IX={ver:S.ver,area:m('Areas'),div:m('Divisi'),proj:m('Projects'),task:m('Tasks'),logsBy,tasksBy,pc:new Map()};
 return IX;
}
const areas=()=>S.data.Areas.slice().sort((a,b)=>num(a.order)-num(b.order)||a.name.localeCompare(b.name));
const divsOf=aid=>S.data.Divisi.filter(d=>d.areaId===aid).sort((a,b)=>num(a.order)-num(b.order)||a.name.localeCompare(b.name));
const projsOf=did=>S.data.Projects.filter(p=>p.divisiId===did).sort((a,b)=>(a.start||'').localeCompare(b.start||'')||a.name.localeCompare(b.name));
function projArea(p){const dv=p&&ix().div.get(p.divisiId);return dv?dv.areaId:''}
function taskArea(t){if(t.projectId){const p=ix().proj.get(t.projectId);if(p)return projArea(p)}return t.areaId||''}
const inArea=aid=>S.area==='all'||aid===S.area;
const isActive=p=>p.status!=='selesai'&&p.status!=='ditahan';
function areaColor(aid){const a=ix().area.get(aid);return a&&a.color||'#8A857F'}
function pathOf(p){const dv=ix().div.get(p.divisiId);const a=dv&&ix().area.get(dv.areaId);return [a&&a.name,dv&&dv.name].filter(Boolean).join(' › ')}
