'use strict';
/* ========== data contoh (Mode demo saja) ========== */
function seed(){
 const T=today(),D=n=>addD(T,n),now=nowIso(),ago=m=>{const d=new Date(Date.now()-m*60000);return ymd(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes())},at=(n,h)=>n===0?ago(h==='09:40'?95:h==='08:10'?50:h==='09:42'?92:25):D(n)+'T'+(h||'09:00');
 const Areas=[{id:'a_mdu',name:'MDU',color:'#111111',order:1,created:at(-60)},{id:'a_arpul',name:'Arpul',color:'#FF4A1C',order:2,created:at(-60)}];
 const Divisi=[['d_eng','a_mdu','Engineering'],['d_mkt','a_mdu','Marketing'],['d_dev','a_mdu','Development'],['d_bis','a_arpul','Bisnis']].map((x,i)=>({id:x[0],areaId:x[1],name:x[2],order:i+1,created:at(-60)}));
 const Projects=[],Tasks=[],Logs=[];
 const proj=(id,div,name,client,s,e,prio,items)=>{
  Projects.push({id,divisiId:div,name,client,desc:'',start:D(s),end:D(e),priority:prio,status:'jalan',ratioTime:60,created:at(s-2),updated:now});
  items.forEach((it,i)=>{const tid=id+'_t'+(i+1);Tasks.push({id:tid,projectId:id,areaId:'',type:'project',title:it[0],order:i+1,volume:it[1],unit:it[2],start:D(it[3]),due:D(it[4]),nilai:it[5],priority:it[6]||'',status:it[8]||'todo',doneAt:'',created:at(s-2),updated:now});
   (it[7]||[]).forEach((lg,j)=>Logs.push({id:tid+'_l'+(j+1),taskId:tid,projectId:id,date:D(lg[0]),vol:lg[1],note:lg[2]||'',history:lg[3]?JSON.stringify(lg[3]):'',created:at(lg[0],lg[4]||'16:00')}))});
 };
 proj('p_genset','d_eng','Genset CKG4 — kabel power & grounding','BDX',-43,17,'1',[
  ['Survey lokasi 4 genset',4,'titik',-43,-41,3,'',[[-41,4,'Survey 4 genset selesai']]],
  ['BoQ & penawaran',1,'dok',-40,-34,6,'',[[-34,1,'BoQ dikirim ke klien']]],
  ['Order material kabel',1,'lot',-33,-24,8,'',[[-25,1,'PO material terbit']]],
  ['Tarik kabel power DG-3 & DG-2',240,'m',-23,-12,10,'',[[-18,120,'Kabel DG-3 selesai ditarik'],[-12,240,'Kabel DG-2 selesai ditarik']]],
  ['Draft as-built DG-1',1,'dok',-11,-2,3,'1',[],'doing'],
  ['Grounding DG-C (catcher)',4,'titik',-1,4,7,'',[[-1,1,'Titik ke-1 terpasang',[{at:at(0,'08:10'),from:2,to:1,reason:'Titik ke-2 baru galian, belum terpasang'}],'15:00'],[0,2,'Titik ke-2 terpasang, kabel BC 50 mm² sudah ditarik','','10:00']]],
  ['Testing & commissioning',4,'genset',5,9,8],
  ['As-built final & BAST',4,'dok',10,14,4],
  ['Tagih invoice',1,'dok',15,17,2]]);
 proj('p_pos1','d_eng','Panel POS1 & Pump House','',-10,36,'1',[
  ['Survey ulang Pump House',2,'titik',-10,-7,4,'',[[-7,2,'Survey selesai, panel lama 2 unit']]],
  ['Gambar single line',3,'lembar',-6,2,5,'',[[-2,2,'2 lembar SLD selesai']]],
  ['Pengadaan panel',2,'unit',3,19,9],
  ['Pemasangan & testing',2,'unit',20,36,8]]);
 proj('p_mmr','d_mkt','Migration MMR','',-30,26,'1',[
  ['Survey site DRC2 & DRC3',2,'site',-30,-24,4,'',[[-25,2,'']]],
  ['BoQ revisi 1',1,'dok',-23,-12,6,'',[[-12,1,'Dikirim, klien minta revisi']]],
  ['Kirim BoQ revisi 2',2,'tahap',-9,0,7,'1',[[-3,1,'Draft revisi 2 selesai, tinggal finalisasi']]],
  ['Negosiasi harga',1,'lot',1,12,5],
  ['Terbit PO',1,'dok',13,26,3]]);
 proj('p_po','d_mkt','Pendanaan PO','',-20,16,'2',[
  ['Proposal ke investor',3,'investor',-20,-9,6,'',[[-15,2,''],[-9,3,'Proposal terkirim ke 3 investor']]],
  ['Follow up proposal',3,'investor',-8,-1,4,'1',[[-4,1,'1 investor minta presentasi']]],
  ['Presentasi & negosiasi',1,'lot',0,10,7],
  ['Tanda tangan perjanjian',1,'dok',11,16,5]]);
 proj('p_absen','d_dev','Employee Attendance','',-25,20,'2',[
  ['Fase 1 lokasi per kawasan',4,'kawasan',-25,-9,5,'',[[-12,4,'4 kawasan aktif']]],
  ['Fase 2 lokasi per titik',10,'titik',-8,4,6,'',[[-5,4,''],[0,10,'Semua 10 titik terdaftar','','11:30']]],
  ['Fase 3 lokasi per proyek',12,'lokasi',5,15,6],
  ['Slip gaji otomatis',1,'lot',5,20,8]]);
 proj('p_inv','d_bis','Invoice maker','',-15,10,'2',[
  ['Desain template invoice',1,'dok',-15,-9,4,'',[[-10,1,'']]],
  ['Log invoice otomatis',4,'fitur',-8,2,7,'',[[-4,1,'Form input selesai'],[-1,2,'Rekap bulanan jalan']]],
  ['Kirim via WhatsApp',1,'lot',3,10,5]]);
 Tasks.forEach(t=>{const L=Logs.filter(l=>l.taskId===t.id).sort((a,b)=>a.date<b.date?-1:1);if(!L.length)return;const v=L[L.length-1].vol;if(v>=t.volume){t.status='done';t.doneAt=(L.find(l=>l.vol>=t.volume)||L[L.length-1]).date}else if(v>0)t.status='doing'});
 const q=(id,title,areaId,due,priority,status,extra)=>Tasks.push(Object.assign({id,type:'quick',projectId:'',title,areaId,due,priority,status,doneAt:status==='done'?T:'',created:at(-3),updated:now},extra||{}));
 q('q1','Kirim file as-built ke Pak Budi','a_mdu',D(-1),'1','todo');
 q('q2','Telp vendor kabel BC 50 mm²','a_mdu',D(1),'2','todo');
 q('q3','Balas klien paket Jabal','a_arpul',T,'2','done');
 q('q4','Perpanjang domain website','',D(5),'3','todo');
 q('q5','Rekap absensi mingguan','a_mdu',T,'2','doing');
 Tasks.push({id:'f1',type:'fm',title:'Panel POS1 trip — main gate tanpa listrik',areaId:'a_mdu',projectId:'p_pos1',location:'Main gate POS1',urgency:'darurat',happenedAt:at(0,'09:40'),due:T,priority:'1',status:'todo',note:'Security lapor lewat grup. Bawa tang ampere & MCB cadangan.',created:at(0,'09:42'),updated:now});
 Tasks.push({id:'f2',type:'fm',title:'Hujan deras, kerja site ditunda',areaId:'a_mdu',projectId:'p_genset',location:'Site CKG4',urgency:'penting',happenedAt:at(-5,'07:30'),due:D(-3),priority:'1',status:'done',doneAt:D(-4),resolution:'Lanjut besok pagi, jadwal digeser 1 hari.',created:at(-5,'07:35'),updated:now});
 const Notes=[
  {id:'n1',projectId:'p_genset',areaId:'',taskId:'',kind:'keputusan',body:'As-built diminta per genset, bukan gabungan.',pinned:'true',created:at(-4,'10:00'),updated:at(-4,'10:00')},
  {id:'n2',projectId:'p_genset',areaId:'',taskId:'p_genset_t6',kind:'kendala',body:'Material kabel BC 50 mm² dari vendor telat 2 hari.',pinned:'false',created:at(-1,'10:05'),updated:at(-1,'10:05')},
  {id:'n3',projectId:'p_mmr',areaId:'',taskId:'',kind:'catatan',body:'Klien minta BoQ dipisah per DRC.',pinned:'false',created:at(-6,'14:20'),updated:at(-6,'14:20')},
  {id:'n4',projectId:'',areaId:'a_arpul',taskId:'',kind:'catatan',body:'Ide: paket dokumentasi umroh keluarga, cek harga drone.',pinned:'false',created:at(-2,'20:15'),updated:at(-2,'20:15')}];
 const Templates=[{id:'m_elek',name:'Instalasi elektrikal',items:JSON.stringify([['Survey lokasi',1,'lot',3,3],['BoQ & penawaran',1,'dok',7,6],['Order material',1,'lot',10,8],['Pemasangan',1,'lot',12,10],['Draft as-built',1,'dok',10,3],['Grounding',1,'lot',6,7],['Testing & commissioning',1,'lot',5,8],['As-built final & BAST',1,'dok',5,4],['Tagih invoice',1,'dok',3,2]].map(x=>({title:x[0],volume:x[1],unit:x[2],days:x[3],nilai:x[4]}))),created:at(-30)}];
 return {Areas,Divisi,Projects,Tasks,Logs,Notes,Templates};
}
