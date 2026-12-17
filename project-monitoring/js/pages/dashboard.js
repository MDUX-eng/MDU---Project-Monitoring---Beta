'use strict';
/* =====================================================================
   HALAMAN DASHBOARD  (#dashboard, dulu #hari-ini)
   Aturan: di dashboard TIDAK ada update progres. Yang bisa dilakukan
   di sini hanya: force majeure (catat, beres, ubah) dan catatan.
   Task cuma ditampilkan; klik task -> buka detail proyeknya.

   Isi halaman, dari atas ke bawah:
     1. Band ringkasan    -> 4 angka: Hari ini, Telat, Force majeure, Progres proyek
     2. Force majeure     -> daftar FM yang belum beres
     3. Catatan cepat     -> tulis catatan (atau !fm untuk force majeure)
     4. Fokus hari ini    -> 3 task paling mendesak (baca saja)
     5. Semua task        -> dikelompokkan per deadline (baca saja)
     Samping: Proyek aktif + Catatan terbaru
   ===================================================================== */

function pgToday(){
  const T = today(), X = ix(), tom = addD(T, 1);
  const st = t => calc.taskStatus(t);

  /* ---------- data ---------- */
  const okTask = t => {
    if (!inArea(taskArea(t))) return false;
    if (t.type === 'project') { const p = X.proj.get(t.projectId); if (!p || !isActive(p)) return false; }
    return true;
  };
  const tasks = S.data.Tasks.filter(okTask);
  const open  = tasks.filter(t => st(t) !== 'done');
  const fms   = open.filter(t => t.type === 'fm');
  const work  = open.filter(t => t.type !== 'fm');
  const late  = work.filter(t => t.due && t.due < T);

  const dow = (pd(T).getDay() + 6) % 7, wk = addD(T, -dow);
  const doneWk = tasks.filter(t => st(t) === 'done' && t.doneAt && t.doneAt.slice(0,10) >= wk && t.doneAt.slice(0,10) <= T).length;
  const daySet  = tasks.filter(t => t.type !== 'fm' && ((st(t) !== 'done' && t.due && t.due <= T) || (st(t) === 'done' && (t.doneAt||'').slice(0,10) === T)));
  const dayDone = daySet.filter(t => st(t) === 'done').length;

  const pids = S.data.Projects.filter(p => isActive(p) && inArea(projArea(p))).map(p => p.id);
  const cb   = calc.combined(pids);
  const dev  = cb.actual - cb.plan;

  const prOf  = t => t.priority || (t.projectId && (X.proj.get(t.projectId) || {}).priority) || '';
  const score = t => {
    let v = 0;
    if (t.due) { const n = diff(T, t.due); if (n < 0) v += 100 + 2 * -n; else if (n === 0) v += 80; else if (n <= 3) v += 60 - 5 * n; }
    const p = prOf(t); if (p === '1') v += 30; else if (p === '2') v += 15;
    if (st(t) === 'doing') v += 25;
    return v;
  };
  const top = work.map(t => [score(t), t]).filter(x => x[0] > 0).sort((a,b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);

  /* ---------- 1. Band ringkasan ---------- */
  const persenHari = daySet.length ? dayDone / daySet.length : 0;
  const devTeks = (dev >= 0 ? '+' : '−') + Math.abs(dev * 100).toFixed(1).replace('.', ',') + '%';

  const band = `
  <div class="band">
    <h1 class="dash-title H">Dashboard</h1>
    <div class="kpis">
      <div class="kpi">
        <div class="l">Hari ini</div>
        <div class="v">${dayDone}<span class="of">/${daySet.length}</span></div>
        <div class="kbar"><b style="width:${(persenHari * 100).toFixed(1)}%"></b></div>
        <div class="s">task selesai · ${doneWk} selesai minggu ini</div>
      </div>
      <div class="kpi ${late.length ? 'bad' : ''}">
        <div class="l">Telat</div>
        <div class="v">${late.length}</div>
        <div class="s">${late.length ? 'task lewat deadline' : 'aman, nggak ada yang telat'}</div>
      </div>
      <div class="kpi ${fms.length ? 'bad' : ''}">
        <div class="l">Force majeure</div>
        <div class="v">${fms.length}</div>
        <div class="s">${fms.length ? 'belum beres' : 'nggak ada yang darurat'}</div>
      </div>
      <div class="kpi ${dev < -0.05 ? 'warn' : ''}">
        <div class="l">Progres proyek ${tip('dev')}</div>
        <div class="v">${pct(cb.actual)}</div>
        <div class="s">rencana ${pct(cb.plan)} · deviasi ${devTeks}</div>
      </div>
    </div>
  </div>`;

  /* ---------- 2. Force majeure ---------- */
  const fmMeta = t => esc([
    t.happenedAt ? 'masuk ' + (fTime(t.happenedAt) || fD(t.happenedAt)) : '',
    t.urgency === 'penting' ? 'penting' : 'darurat',
    X.area.get(taskArea(t)) && X.area.get(taskArea(t)).name,
    t.projectId && X.proj.get(t.projectId) && X.proj.get(t.projectId).name,
    t.location
  ].filter(Boolean).join(' · '));

  const barisFM = t => `
      <div class="fmrow">
        <span class="fmicon" aria-hidden="true">!</span>
        <div class="fmx">
          <div class="t">${esc(t.title)}</div>
          <div class="m">${fmMeta(t)}</div>
        </div>
        <div class="row fmbtn">
          <button class="btn sm red" data-act="fm-done" data-id="${esc(t.id)}">Beres</button>
          <button class="btn sm ghost" data-act="fm-edit" data-id="${esc(t.id)}">Ubah</button>
        </div>
      </div>`;

  const kartuFM = fms.length ? `
  <section class="fmcard">
    <div class="spread">
      <h2 class="h2 sm red">Force majeure · ${fms.length}</h2>
      <button class="btn sm" data-act="fm-new">+ Force majeure</button>
    </div>
    ${fms.sort((a,b) => (b.happenedAt||'').localeCompare(a.happenedAt||'')).map(barisFM).join('')}
  </section>` : '';

  /* ---------- 3. Catatan cepat ---------- */
  const q = S.ui.dn || '';
  const kartuCatatan = `
  <form class="qa" data-form="dnote" autocomplete="off">
    <div class="spread">
      <h2 class="h2 sm">Catatan cepat ${tip('dnote')}</h2>
      ${fms.length ? '' : '<button type="button" class="btn sm" data-act="fm-new">+ Force majeure</button>'}
    </div>
    <div class="row">
      <label for="dn" class="sr">Catatan</label>
      <input id="dn" class="in" value="${esc(q)}" placeholder="Tulis catatan… (#proyek untuk menempel, !fm untuk force majeure)" style="flex:1 1 280px" data-in="dn">
      <button class="btn dark">Simpan</button>
    </div>
    <div class="chips" id="dnChips">${dnChips(q)}</div>
  </form>`;

  /* ---------- 4. Fokus hari ini ---------- */
  const kartuFokus = `
  <section>
    <h2 class="h2 sm">Fokus hari ini</h2>
    ${top.length ? `<div class="list ro">${top.map(t => taskRowRO(t, true)).join('')}</div>` : '<div class="empty">Belum ada yang mendesak.</div>'}
  </section>`;

  /* ---------- 5. Semua task ---------- */
  const sortT = a => a.sort((x,y) => (x.due||'9').localeCompare(y.due||'9') || score(y) - score(x));
  const grup = [
    ['Telat',          work.filter(t => t.due && t.due < T), 'red'],
    ['Hari ini',       work.filter(t => t.due === T)],
    ['Besok',          work.filter(t => t.due === tom)],
    ['Minggu ini',     work.filter(t => t.due > tom && t.due <= addD(T, 7))],
    ['Nanti',          work.filter(t => t.due > addD(T, 7)), '', true],
    ['Tanpa deadline', work.filter(t => !t.due), '', true]
  ];
  const isiGrup = grup.map(([label, arr, warna, lipat]) => {
    if (!arr.length) return '';
    const isi = sortT(arr).map(t => taskRowRO(t)).join('');
    return lipat
      ? `<details class="grp"><summary>${label} · ${arr.length}</summary>${isi}</details>`
      : `<h3 class="h3 ${warna === 'red' ? 'red' : ''}">${label} · ${arr.length}</h3>${isi}`;
  }).join('');

  const kartuSemua = `
  <section class="list ro">
    <div class="spread"><h2 class="h2 sm">Semua task · ${work.length}</h2><span class="mute" style="font-size:13px">Update progres di halaman proyek</span></div>
    ${isiGrup || '<div class="empty">Belum ada task.</div>'}
  </section>`;

  /* ---------- Samping: proyek aktif + catatan terbaru ---------- */
  const kartuProyek = pids.length
    ? pids.map(id => calc.project(id)).sort((a,b) => a.dev - b.dev).map(r => `
      <a class="pcard" href="#proyek/${encodeURIComponent(r.pid)}">
        <div class="spread" style="gap:8px"><b style="font-weight:600">${esc(r.p.name)}</b>${stChip(r)}</div>
        <div class="mute" style="font-size:13px;margin:2px 0 8px">${esc(pathOf(r.p))}</div>
        ${pbar(r.actual, r.plan)}
        <div class="mute" style="font-size:13px;margin-top:6px">Realisasi ${pct(r.actual)} · Rencana ${pct(r.plan)}</div>
      </a>`).join('')
    : '<div class="empty">Belum ada proyek aktif.</div>';

  const notes = S.data.Notes
    .filter(n => inArea(n.projectId ? projArea(X.proj.get(n.projectId) || {}) : n.areaId))
    .sort((a,b) => (b.created||'').localeCompare(a.created||'')).slice(0, 4);
  const jenisNote = { catatan: 'Catatan', kendala: 'Kendala', keputusan: 'Keputusan klien' };
  const kartuNote = notes.length
    ? notes.map(n => `
      <button class="nrow" data-act="note-edit" data-id="${esc(n.id)}">
        <div class="m">${esc(jenisNote[n.kind] || 'Catatan')}${n.projectId && X.proj.get(n.projectId) ? ' · ' + esc(X.proj.get(n.projectId).name) : ''} · ${esc(fD((n.created||'').slice(0,10)) || '')}</div>
        <div class="b">${esc(n.body.length > 120 ? n.body.slice(0, 120) + '…' : n.body)}</div>
      </button>`).join('')
    : '<div class="mute" style="font-size:14px">Belum ada catatan.</div>';

  const main = `
  <div class="cols">
    <div class="main">
      <div>${areaPills()}</div>
      ${kartuFM}
      ${kartuCatatan}
      ${kartuFokus}
      ${kartuSemua}
    </div>
    <aside class="side">
      <h2 class="h2 sm">Proyek aktif</h2>
      ${kartuProyek}
      <button class="btn" data-act="wizard">Proyek baru</button>
      <div class="spread" style="margin-top:12px"><h2 class="h2 sm">Catatan terbaru</h2><a href="#catatan" class="mute" style="font-size:14px">Semua</a></div>
      ${kartuNote}
    </aside>
  </div>`;

  return { band, main };
}

/* Baris task baca-saja: klik -> detail proyek (task proyek) atau dialog task (quick task) */
function taskRowRO(t, fokus){
  const T = today(), s = calc.taskStatus(t), pr = t.priority;
  const telat = t.due && t.due < T;
  const due = !t.due ? 'Tanpa deadline' : telat ? 'Telat ' + diff(t.due, T) + ' hari' : relDay(t.due);
  const chip = `<span class="chip ${telat ? 'red' : t.due === T ? 'amber' : 'gray'}">${esc(due)}</span>`;
  const prio = pr === '1' ? '<span class="chip">P1</span>' : '';
  const jalan = '';   // status 'lagi dikerjain' cukup ditandai titik oranye
  const isi = `
      <span class="dot ${telat ? 'red' : s === 'doing' ? 'orange' : ''}" aria-hidden="true"></span>
      <span class="tx"><span class="n">${esc(t.title)}</span><span class="m">${pathTask(t)}</span></span>
      <span class="cx">${jalan}${prio}${chip}</span>
      <span class="go" aria-hidden="true">›</span>`;
  return t.type === 'project'
    ? `<a class="trow ro ${fokus ? 'fokus' : ''}" href="#proyek/${encodeURIComponent(t.projectId)}">${isi}</a>`
    : `<button class="trow ro ${fokus ? 'fokus' : ''}" data-act="open-task" data-id="${esc(t.id)}">${isi}</button>`;
}

/* Chip "Kebaca otomatis" untuk catatan cepat */
function dnChips(q){
  if (!q.trim()) return '<span class="mute">Tulis catatan, Enter untuk simpan.</span>';
  const r = parseQuick(q), X = ix(), c = ['<span class="mute">Jadi:</span>'];
  c.push(r.type === 'fm' ? '<span class="chip red">Force majeure</span>' : '<span class="chip f">Catatan</span>');
  if (r.ambig) c.push(`<span class="chip red">#${esc(r.projectToken)} cocok ${r.ambig.length} proyek — ketik lebih spesifik</span>`);
  else if (r.projectToken) c.push(r.projectId
    ? `<span class="chip"><span class="mute">Proyek</span> <b style="font-weight:600">${esc(X.proj.get(r.projectId).name)}</b></span>`
    : `<span class="chip red">#${esc(r.projectToken)} nggak ketemu</span>`);
  return c.join(' ');
}
