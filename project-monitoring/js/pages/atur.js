'use strict';
/* =====================================================================
   HALAMAN ATUR  (#atur)
   Isi halaman, dari atas ke bawah:
     1. Band judul           -> status koneksi
     2. Koneksi Google Sheets -> URL Web App + kode rahasia, mode demo
     3. Area & divisi
     4. Template proyek
     5. Backup
   Plus: pgWelcome() = layar sambutan kalau belum tersambung.
   Tombol-tombol di sini ditangani di js/actions.js (lihat data-act="...").
   ===================================================================== */

function pgSettings(){
  const mode = API.mode();          // 'sheets' | 'demo' | ''
  const tpls = S.data.Templates;

  /* ---------- 1. Band judul ---------- */
  const statusText =
    mode === 'sheets' ? 'Tersambung ke Google Sheets' :
    mode === 'demo'   ? 'Mode demo · data contoh di browser ini' :
                        'Belum tersambung';

  const band = `
  <div class="band">
    <div class="pghead">
      <div>
        <h1 class="H">Atur</h1>
        <p>${statusText}</p>
      </div>
    </div>
  </div>`;

  /* ---------- 2. Koneksi Google Sheets ---------- */
  const badgeTersambung = mode === 'sheets' ? '<span class="chip green">Tersambung</span>' : '';
  const tombolMuatUlang = mode === 'sheets' ? '<button type="button" class="btn ghost" data-act="reload">Muat ulang data</button>' : '';
  const teksDemo   = mode === 'demo' ? 'Lagi pakai <b style="font-weight:600">Mode demo</b>.' : 'Mau coba dulu tanpa Sheets?';
  const tombolDemo = mode === 'demo'
    ? '<button class="btn sm" data-act="demo-reset">Reset data demo</button>'
    : '<button class="btn sm" data-act="demo-on">Pakai mode demo</button>';

  const kartuKoneksi = `
  <section class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="spread">
      <h2 class="h2" style="font-size:24px">Koneksi Google Sheets ${tip('conn')}</h2>
      ${badgeTersambung}
    </div>

    <form data-form="conn" style="display:flex;flex-direction:column;gap:12px">
      <label class="f">URL Web App
        <input class="in" id="curl" value="${esc(API.url())}"https://script.google.com/macros/s/AKfycbxnZCnPRuIis3D8hWngU0iMTPGMrKWqmUIAeeJkttqw3ErWJbqdq0X_3wfLxlN5khyZ/exec" inputmode="url">
      </label>
      <label class="f">Kode rahasia
        <input class="in" id="ckey" type="password" value="${esc(API.key())}" autocomplete="off">
      </label>
      <div class="err" id="cerr" role="alert"></div>
      <div class="row">
        <button type="button" class="btn" data-act="conn-test">Tes koneksi</button>
        <button class="btn dark">Simpan &amp; sambungkan</button>
        ${tombolMuatUlang}
      </div>
    </form>

    <div class="soft row" style="justify-content:space-between">
      <span style="font-size:14px">${teksDemo}</span>
      <div class="row">${tombolDemo}</div>
    </div>
  </section>`;

  /* ---------- 3. Area & divisi ---------- */
  // Satu baris divisi di bawah area
  const barisDivisi = d => `
      <div class="spread" style="padding:6px 0 6px 22px;font-size:15px">
        <span>${esc(d.name)} <span class="mute" style="font-size:13px">· ${projsOf(d.id).length} proyek</span></span>
        <button class="btn sm ghost" data-act="div-edit" data-id="${esc(d.id)}">Ubah</button>
      </div>`;

  // Satu blok area + daftar divisinya
  const blokArea = a => `
    <div style="border-top:1px solid var(--line);padding-top:10px">
      <div class="spread">
        <b style="font-weight:600;display:flex;align-items:center;gap:8px"><span class="dot" style="background:${esc(a.color || '#8A857F')};width:14px;height:14px"></span>${esc(a.name)}</b>
        <div class="row">
          <button class="btn sm ghost" data-act="area-edit" data-id="${esc(a.id)}">Ubah</button>
          <button class="btn sm" data-act="div-new" data-id="${esc(a.id)}">+ Divisi</button>
        </div>
      </div>
      ${divsOf(a.id).map(barisDivisi).join('') || '<div class="mute" style="padding:6px 0 6px 22px;font-size:14px">Belum ada divisi</div>'}
    </div>`;

  const kartuArea = `
  <section class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="spread">
      <h2 class="h2" style="font-size:24px">Area &amp; divisi</h2>
      <button class="btn sm dark" data-act="area-new">Area baru</button>
    </div>
    ${areas().map(blokArea).join('') || '<div class="empty">Belum ada area.</div>'}
  </section>`;

  /* ---------- 4. Template proyek ---------- */
  const barisTemplate = t => {
    const langkah = jparse(t.items, []);
    const totalHari = langkah.reduce((s, x) => s + num(x.days), 0);
    return `
    <div class="spread" style="border-top:1px solid var(--line);padding-top:10px">
      <span><b style="font-weight:600">${esc(t.name)}</b> <span class="mute" style="font-size:13px">· ${langkah.length} langkah · ${totalHari} hari</span></span>
      <button class="btn sm ghost" data-act="tpl-edit" data-id="${esc(t.id)}">Ubah</button>
    </div>`;
  };

  const kartuTemplate = `
  <section class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="spread">
      <h2 class="h2" style="font-size:24px">Template proyek</h2>
      <button class="btn sm dark" data-act="tpl-new">Template baru</button>
    </div>
    ${tpls.map(barisTemplate).join('') || '<div class="mute" style="font-size:14px">Belum ada template. Bisa juga dari detail proyek › Simpan jadi template.</div>'}
  </section>`;

  /* ---------- 5. Backup ---------- */
  const D = S.data;
  const kartuBackup = `
  <section class="card spread">
    <div>
      <h2 class="h2" style="font-size:24px">Backup</h2>
      <div class="mute" style="font-size:14px">${D.Projects.length} proyek · ${D.Tasks.length} task · ${D.Logs.length} update · ${D.Notes.length} catatan</div>
    </div>
    <button class="btn" data-act="backup">Unduh backup (JSON)</button>
  </section>`;

  const main = kartuKoneksi + kartuArea + kartuTemplate + kartuBackup;
  return { band, main };
}

/* =====================================================================
   LAYAR SAMBUTAN  (muncul kalau belum tersambung & bukan mode demo)
   ===================================================================== */
function pgWelcome(){
  const band = `
  <div class="band">
    <div class="pghead">
      <div>
        <h1 class="H">Selamat datang</h1>
        <p>Semua kerjaan lo di satu tempat: area, divisi, proyek, pekerjaan, kurva S.</p>
      </div>
    </div>
  </div>`;

  const main = `
  <div class="cols">
    <section class="main card" style="gap:12px">
      <h2 class="h2">Sambungkan Google Sheets</h2>
      <p class="mute" style="margin:0">Data disimpan di Sheet lo sendiri lewat Apps Script. Isi URL web app dan kode rahasia.</p>
      <div><a class="btn dark" href="#atur">Buka Atur</a></div>
    </section>
    <section class="side card" style="gap:12px">
      <h2 class="h2">Coba dulu</h2>
      <p class="mute" style="margin:0">Mode demo pakai data contoh, tersimpan di browser ini saja.</p>
      <div><button class="btn acc" data-act="demo-on">Pakai mode demo</button></div>
    </section>
  </div>`;

  return { band, main };
}
