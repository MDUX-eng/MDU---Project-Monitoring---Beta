'use strict';
/* ========== start ========== */
addEventListener('hashchange',route);
window.PM={calc,state:S,parseQuick,API,seed,ix,setData};
(async()=>{
 route();
 try{await API.load()}catch(e){setSync('err','Gagal memuat');toast('Gagal memuat data: '+e.message,{err:true,act:'Coba lagi',fn:()=>API.load().then(render).catch(x=>toast(x.message,{err:true}))})}
 route();
})();
