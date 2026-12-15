'use strict';
/* ========== task status helpers ========== */
function latestVolWith(tid,logs){const L=logs.filter(l=>l.taskId===tid).sort(logCmp);return L.length?num(L[L.length-1].vol):0}
function latestDoneDate(tid,logs,V){const L=logs.filter(l=>l.taskId===tid).sort(logCmp);let d='';for(const l of L){if(num(l.vol)>=V){if(!d)d=l.date}else d=''}return d}
function taskWithStatus(t,logs,V){V=V||num(t.volume)||1;const v=latestVolWith(t.id,logs);const st=v>=V?'done':v>0?'doing':(t.status==='doing'?'doing':'todo');return Object.assign({},t,{status:st,doneAt:st==='done'?(latestDoneDate(t.id,logs,V)||today()):'',updated:nowIso()})}
