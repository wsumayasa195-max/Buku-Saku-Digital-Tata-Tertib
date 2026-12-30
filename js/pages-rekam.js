/* Halaman: Form Disiplin Siswa — GADIS (Gerakan Disiplin Siswa Simpatik), form digital A–H.
   #rekam            → daftar
   #rekam/baru       → form baru
   #rekam/RKM00001   → buka / ubah / cetak */
(function () {
  const { $, $$, esc, ic } = UI, A = App.Actions;
  const JENIS = ['Disiplin', 'Akademik', 'Perilaku', 'Bullying', 'Kesehatan', 'Masalah Sosial', 'Lainnya'];
  const FAKTOR = ['Keluarga', 'Teman Sebaya', 'Lingkungan Sekolah', 'Akademik', 'Ekonomi', 'Psikologis', 'Lainnya'];
  const TINDAKAN = ['Teguran Lisan', 'Konseling Individu', 'Konseling Kelompok', 'Pemanggilan Orang Tua', 'Home Visit', 'Mediasi', 'Rujukan ke Ahli', 'Lainnya'];
  const EVAL = ['Sangat Baik', 'Baik', 'Cukup', 'Belum Ada Perubahan'];
  const R = { f: { cari: '', kelas: '', status: '', jenis: '', halaman: 1, per: 20 }, d: null, ctx: null, form: null };

  App.register('rekam', { judul: 'Form Disiplin Siswa', roles: ['guru', 'admin'], render: async function (view, ctx) {
    R.ctx = ctx;
    if (ctx.arg) return halamanForm(view, ctx, ctx.arg);
    const boot = App.boot();
    view.innerHTML = '<div class="stack"><section class="card"><div class="row" style="align-items:flex-start;gap:16px"><div style="flex:1;min-width:260px"><div class="eyebrow">' + ic('lock') + 'Dokumen rahasia · Bimbingan &amp; Konseling</div><h1>Form Disiplin Siswa</h1><p style="margin-top:4px;font-weight:700;color:var(--primary-d)">GADIS (Gerakan Disiplin Siswa Simpatik)</p><p class="muted" style="margin-top:6px;max-width:640px">Dokumentasi dan penanganan: identitas, permasalahan, faktor penyebab, tindakan, tindak lanjut, dan evaluasi perkembangan siswa dalam satu berkas.</p></div><a class="btn btn-p" href="#rekam/baru">' + ic('plus') + 'Isi Form Disiplin Baru</a></div></section>'
      + '<section class="grid" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:14px" id="rk-kpi"></section>'
      + '<section class="card"><div class="filters"><div class="grow search" style="max-width:none"><input class="in" id="rk-q" style="padding-left:42px" type="search" placeholder="Cari nama siswa atau NISN…" value="' + esc(R.f.cari) + '">' + ic('search') + '</div>'
      + '<select class="in" id="rk-kelas"><option value="">Semua Kelas</option>' + boot.kelas.map(function (k) { return '<option ' + (R.f.kelas === k ? 'selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select>'
      + '<select class="in" id="rk-jenis"><option value="">Semua Jenis Masalah</option>' + JENIS.map(function (k) { return '<option ' + (R.f.jenis === k ? 'selected' : '') + '>' + k + '</option>'; }).join('') + '</select>'
      + '<select class="in" id="rk-st"><option value="">Semua Status</option><option ' + (R.f.status === 'Dalam Penanganan' ? 'selected' : '') + '>Dalam Penanganan</option><option ' + (R.f.status === 'Selesai' ? 'selected' : '') + '>Selesai</option></select></div></section>'
      + '<div class="alert warn">' + ic('lock') + '<div><b>Berkas rahasia.</b> Siswa tidak dapat melihat form ini dan isinya tidak dikirim lewat WhatsApp atau email. <span id="rk-akses"></span></div></div>'
      + '<section class="card"><div class="card-h"><h3>Daftar Form Disiplin</h3><span class="pill gray" id="rk-n"></span></div><div id="rk-tabel">' + UI.skeleton(3) + '</div></section></div>';
    const q = $('#rk-q'); q.addEventListener('input', UI.debounce(function () { R.f.cari = q.value; R.f.halaman = 1; muatRekam(); }, 300));
    [['rk-kelas', 'kelas'], ['rk-jenis', 'jenis'], ['rk-st', 'status']].forEach(function (x) { $('#' + x[0]).addEventListener('change', function (e) { R.f[x[1]] = e.target.value; R.f.halaman = 1; muatRekam(); }); });
    await muatRekam();
  } });

  async function muatRekam() {
    const box = $('#rk-tabel'); if (!box) return;
    try {
      const d = await API.call('rekam.list', R.f); R.d = d; if (!R.ctx.alive()) return; const r = d.ringkasan;
      $('#rk-kpi').innerHTML = [['blue', 'file', r.total, 'Total form'], ['amber', 'hourglass', r.penanganan, 'Dalam penanganan'], ['green', 'checkc', r.selesai, 'Selesai'], ['purple', 'calendar', r.bulanIni, 'Kejadian bulan ini']].map(function (x) { return '<div class="card" style="display:flex;gap:12px;align-items:center;padding:14px 16px"><span class="tile ' + x[0] + '">' + ic(x[1]) + '</span><div><b style="font-size:22px;color:var(--text);display:block;line-height:26px">' + x[2] + '</b><span class="muted" style="font-size:12px">' + x[3] + '</span></div></div>'; }).join('');
      $('#rk-n').textContent = d.total + ' form'; $('#rk-akses').textContent = r.semuaBK ? 'Anda melihat seluruh form di kelas yang Anda tangani sebagai Guru BK/admin.' : 'Anda hanya melihat form yang Anda buat sendiri.';
      box.innerHTML = d.rows.length ? '<div class="tbl-wrap"><table class="t rt"><thead><tr><th>Kejadian</th><th>Siswa</th><th>Jenis permasalahan</th><th>Tata tertib</th><th>Status</th><th>Dibuat oleh</th><th>Aksi</th></tr></thead><tbody>' + d.rows.map(function (x) {
        return '<tr><td data-l="Kejadian" class="nowrap"><b>' + UI.tgl(x.tanggal) + '</b><span class="sub">' + esc(x.waktu ? x.waktu.replace(':', '.') + ' WIB' : '') + (x.tempat ? ' · ' + esc(x.tempat) : '') + '</span></td><td data-l="Siswa"><b>' + esc(x.nama) + '</b><span class="sub">' + esc(x.kelas) + ' · NISN ' + esc(x.nisn) + '</span></td><td data-l="Jenis">' + x.jenis.map(function (j) { return '<span class="pill ' + (j === 'Bullying' ? 'bad' : 'blue') + '" style="margin:0 4px 4px 0">' + esc(j) + '</span>'; }).join('') + '</td>'
          + '<td data-l="Tata tertib">' + (x.pasalNomor ? '<b>Pasal ' + esc(x.pasalNomor) + '</b><span class="sub">' + esc(x.pasalJudul) + '</span>' : '<span class="faint">-</span>') + (x.catatanId ? '<span class="sub">' + UI.statusPill(x.catatanStatus || 'Menunggu Kesepakatan') + '</span>' : '') + '</td>'
          + '<td data-l="Status"><span class="pill ' + (x.status === 'Selesai' ? 'ok' : 'warn') + '">' + esc(x.status) + '</span>' + (x.evaluasi ? '<span class="sub">Evaluasi: ' + esc(x.evaluasi) + '</span>' : '') + '</td><td data-l="Dibuat oleh">' + esc(x.pembuat || '-') + '<span class="sub">' + UI.tgl(x.dibuatPada) + '</span></td>'
          + '<td class="acts nolabel"><a class="btn-ic" href="#rekam/' + esc(x.id) + '" aria-label="Buka / ubah" title="Buka / ubah">' + ic('pencil') + '</a><button class="btn-ic" data-act="rk.cetakId" data-id="' + esc(x.id) + '" aria-label="Cetak" title="Cetak formulir">' + ic('print') + '</button>' + (r.semuaBK ? '<button class="btn-ic del" data-act="rk.hapus" data-id="' + esc(x.id) + '" aria-label="Hapus">' + ic('trash') + '</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + UI.pager(d.total, d.halaman, d.per, 'rk') : UI.kosong('file', 'Belum ada form yang cocok.', '<a class="btn btn-p" style="margin-top:10px" href="#rekam/baru">' + ic('plus') + 'Isi Form Disiplin Baru</a>');
    } catch (e) { box.innerHTML = App.errorBox(e); }
  }
  App.Pagers.rk = function (n) { R.f.halaman = n; muatRekam(); };
  A['rk.hapus'] = async function (el) { if (!(await UI.konfirmasiHapus(1, 'form disiplin'))) return; try { await API.call('rekam.hapus', { ids: [el.getAttribute('data-id')] }); UI.ok('Form dipindahkan ke Data Terhapus.'); muatRekam(); } catch (e) { UI.err(e); } };
  A['rk.cetakId'] = async function (el) { try { cetak(await API.call('rekam.get', { id: el.getAttribute('data-id') })); } catch (e) { UI.err(e); } };

  /* ======================= FORM A–H ======================= */
  const cek = function (grp, daftar, pilih) { return '<div class="checks">' + daftar.map(function (x) { return '<label class="check"><input type="checkbox" data-grp="' + grp + '" value="' + esc(x) + '" ' + ((pilih || []).indexOf(x) !== -1 ? 'checked' : '') + '>' + esc(x) + '</label>'; }).join('') + '</div>'; };
  const ambil = function (grp) { return $$('[data-grp="' + grp + '"]:checked').map(function (c) { return c.value; }); };
  const sec = function (huruf, judul, isi) { return '<section class="rk-sec"><div class="rk-h">' + huruf + '. ' + judul + '</div><div class="rk-b">' + isi + '</div></section>'; };

  async function halamanForm(view, ctx, arg) {
    const baru = arg === 'baru', me = App.S.me;
    let r = null, pasal;
    try { pasal = API.cached('pub.pasal') || await API.pubFetch('pub.pasal'); if (!baru) r = await API.call('rekam.get', { id: arg }); } catch (e) { view.innerHTML = '<div class="card">' + App.errorBox(e) + '<p style="margin-top:10px"><a href="#rekam">← Kembali ke daftar</a></p></div>'; return; }
    if (!ctx.alive()) return;
    const preset = baru ? (App.S.rekamPreset || {}) : {}; App.S.rekamPreset = null;
    const idn = r ? r.identitas : {}, hariIni = UI.hariIni(), P = r || {};
    R.form = { muridId: r ? r.muridId : (preset.muridId || ''), id: r ? r.id : '', catatan: r ? r.catatan : null };
    const opsiPasal = function (sel) { const grup = {}; pasal.forEach(function (p) { (grup[p.kategori] = grup[p.kategori] || []).push(p); }); return '<option value="">— tidak terkait pasal tertentu —</option>' + Object.keys(grup).map(function (k) { return '<optgroup label="' + esc(k) + '">' + grup[k].map(function (p) { return '<option value="' + esc(p.id) + '" ' + (sel === p.id ? 'selected' : '') + '>Pasal ' + esc(p.nomor) + ' — ' + esc(p.judul) + '</option>'; }).join('') + '</optgroup>'; }).join(''); };
    const ro = function (id, v) { return '<input class="in ro" id="' + id + '" value="' + esc(v || '') + '" readonly tabindex="-1">'; };
    view.innerHTML = '<div class="rk-page"><div class="row no-print" style="margin-bottom:10px"><a class="btn btn-g btn-sm" href="#rekam">' + ic('chevl') + 'Daftar form</a>' + (r ? '<span class="pill gray right">' + esc(r.id) + ' · dibuat ' + UI.tgl(r.dibuatPada) + ' oleh ' + esc(r.pembuat) + '</span>' : '') + '</div>'
      + '<header class="rk-title"><h1>FORM DISIPLIN SISWA</h1><p>GADIS (Gerakan Disiplin Siswa Simpatik)</p></header><div class="alert warn no-print">' + ic('lock') + '<div><b>Dokumen rahasia.</b> Hanya Guru BK, admin, dan pembuat form yang dapat membukanya. Isinya tidak terlihat oleh siswa dan tidak dikirim lewat WhatsApp atau email.</div></div>'
      + '<form id="rk-f" autocomplete="off">'
      + sec('A', 'IDENTITAS SISWA', '<div class="field dd"><label>Nama siswa</label><input class="in" id="rk-m" placeholder="Ketik nama atau NISN siswa…" ' + (r ? 'disabled value="' + esc(r.nama) + '"' : '') + '><div class="dd-list hide" id="rk-dd"></div><span class="hint" id="rk-mh">' + (r ? 'Siswa pada form yang sudah dibuat tidak dapat diganti.' : 'Pilih dari daftar yang muncul — data lain terisi otomatis.') + '</span></div>'
        + '<div class="form-g"><div class="field"><label>Kelas</label>' + ro('rk-kelas-v', r ? r.kelas : '') + '</div><div class="field"><label>Jenis kelamin</label><div class="checks" style="padding-top:8px"><label class="check"><input type="radio" name="jk" value="Laki-laki" ' + (idn.jenisKelamin === 'Laki-laki' ? 'checked' : '') + '>Laki-laki</label><label class="check"><input type="radio" name="jk" value="Perempuan" ' + (idn.jenisKelamin === 'Perempuan' ? 'checked' : '') + '>Perempuan</label></div></div>'
        + '<div class="field"><label>Tempat lahir</label><input class="in" name="tempatLahir" maxlength="80" value="' + esc(idn.tempatLahir || '') + '"></div><div class="field"><label>Tanggal lahir</label><input class="in" type="date" name="tanggalLahir" value="' + esc(idn.tanggalLahir || '') + '"></div>'
        + '<div class="field"><label>Nama orang tua / wali</label>' + ro('rk-wali', idn.namaWali) + '</div><div class="field"><label>Nomor HP orang tua</label>' + ro('rk-hp', idn.kontakWali) + '</div><div class="field full"><label>Alamat</label><input class="in" name="alamat" maxlength="200" value="' + esc(idn.alamat || '') + '"></div></div><p class="hint muted">Nama, kelas, dan data orang tua berasal dari menu Data Murid. Ubah di sana bila keliru.</p>')
      + sec('B', 'DATA PERMASALAHAN', '<div class="form-g"><div class="field"><label>Tanggal kejadian</label><input class="in" type="date" name="tanggal" max="' + hariIni + '" value="' + esc(P.tanggal ? String(P.tanggal).slice(0, 10) : (preset.tanggal || hariIni)) + '"></div><div class="field"><label>Waktu</label><input class="in" type="time" name="waktu" value="' + esc(P.waktu || preset.waktu || '') + '"></div><div class="field"><label>Tempat</label><input class="in" name="tempat" maxlength="120" value="' + esc(P.tempat || preset.tempat || '') + '"></div><div class="field"><label>Pelapor</label><input class="in" name="pelapor" maxlength="80" value="' + esc(r ? r.pelapor : me.nama) + '"></div></div>'
        + '<div class="field"><label>Jenis permasalahan</label>' + cek('jenis', JENIS, r ? r.jenis : []) + '<input class="in" name="jenisLain" maxlength="120" placeholder="Jika Lainnya, sebutkan…" value="' + esc(r ? r.jenisLain : '') + '" style="margin-top:8px"></div>'
        + '<div class="field"><label>Uraian permasalahan</label><textarea class="in" name="uraian" rows="5" maxlength="4000" placeholder="Uraikan kejadian secara objektif dan bijaksana…">' + esc(r ? r.uraian : '') + '</textarea></div>'
        + '<div class="field"><label>Pasal tata tertib yang dilanggar (jika ada)</label><select class="in" name="pasalId" id="rk-pasal">' + opsiPasal(r ? r.pasalId : preset.pasalId) + '</select></div><div id="rk-cat"></div>')
      + sec('C', 'FAKTOR PENYEBAB', cek('faktor', FAKTOR, r ? r.faktor : []) + '<input class="in" name="faktorLain" maxlength="120" placeholder="Jika Lainnya, sebutkan…" value="' + esc(r ? r.faktorLain : '') + '" style="margin-top:8px">')
      + sec('D', 'TINDAKAN YANG TELAH DILAKUKAN', cek('tindakan', TINDAKAN, r ? r.tindakan : []) + '<input class="in" name="tindakanLain" maxlength="120" placeholder="Jika Lainnya, sebutkan…" value="' + esc(r ? r.tindakanLain : '') + '" style="margin-top:8px"><div class="field" style="margin-top:10px"><label>Keterangan</label><input class="in" name="tindakanKet" maxlength="600" value="' + esc(r ? r.tindakanKet : '') + '"></div>')
      + sec('E', 'HASIL TINDAK LANJUT', '<textarea class="in" name="hasil" rows="3" maxlength="3000" placeholder="Hasil dari tindakan yang sudah dilakukan…">' + esc(r ? r.hasil : '') + '</textarea>')
      + sec('F', 'RENCANA LAYANAN BERIKUTNYA', '<textarea class="in" name="rencana" rows="3" maxlength="3000" placeholder="Layanan atau langkah selanjutnya…">' + esc(r ? r.rencana : '') + '</textarea>')
      + sec('G', 'EVALUASI PERKEMBANGAN', '<div class="checks">' + EVAL.map(function (x) { return '<label class="check"><input type="radio" name="evaluasi" value="' + x + '" ' + (r && r.evaluasi === x ? 'checked' : '') + '>' + x + '</label>'; }).join('') + '</div><div class="field" style="margin-top:10px"><label>Catatan</label><input class="in" name="evaluasiCatatan" maxlength="600" value="' + esc(r ? r.evaluasiCatatan : '') + '"></div>')
      + sec('H', 'TANDA TANGAN', '<div class="form-g"><div class="field"><label>Guru BK</label><input class="in" name="guruBK" maxlength="80" value="' + esc(r ? r.ttd.guruBK : '') + '"></div><div class="field"><label>Wali kelas</label><input class="in" name="waliKelas" maxlength="80" value="' + esc(r ? r.ttd.waliKelas : '') + '"></div><div class="field"><label>Orang tua / wali</label><input class="in" name="ortu" id="rk-ortu" maxlength="80" value="' + esc(r ? r.ttd.ortu : '') + '"></div><div class="field"><label>Tanggal</label><input class="in" type="date" name="ttdTanggal" value="' + esc(r ? r.ttd.tanggal : hariIni) + '"></div></div><p class="hint muted">Nama dicetak pada formulir; tanda tangan basah dibubuhkan pada hasil cetak.</p>')
      + '<div class="rk-bar no-print"><div class="field" style="margin:0"><label style="font-size:12px">Status penanganan</label><select class="in" name="status" style="min-width:190px"><option ' + (!r || r.status !== 'Selesai' ? 'selected' : '') + '>Dalam Penanganan</option><option ' + (r && r.status === 'Selesai' ? 'selected' : '') + '>Selesai</option></select></div><div class="row right"><a class="btn btn-o" href="#rekam">Batal</a>' + (r && r.bolehHapus ? '<button type="button" class="btn btn-d" data-act="rk.hapusIni" data-id="' + esc(r.id) + '">' + ic('trash') + 'Hapus</button>' : '') + (r ? '<button type="button" class="btn btn-ob" data-act="rk.cetakIni">' + ic('print') + 'Cetak</button>' : '') + '<button type="button" class="btn btn-ob" data-act="rk.simpan" data-cetak="1">' + ic('print') + 'Simpan &amp; Cetak</button><button type="button" class="btn btn-p" data-act="rk.simpan">' + ic('check') + 'Simpan</button></div></div></form></div>';
    R.form.pasal = pasal; R.form.data = r; pasangForm(r, preset);
    if (!r && R.form.muridId) pilihMurid(R.form.muridId);
  }

  function pasangForm(r, preset) {
    const inp = $('#rk-m'), dd = $('#rk-dd');
    if (!r) {
      inp.addEventListener('input', UI.debounce(async function () {
        R.form.muridId = ''; $('#rk-mh').textContent = 'Pilih dari daftar yang muncul — data lain terisi otomatis.'; $('#rk-kelas-v').value = ''; $('#rk-wali').value = ''; $('#rk-hp').value = ''; const v = inp.value.trim(); if (v.length < 2) { dd.classList.add('hide'); return; }
        try { const d = await API.call('murid.list', { cari: v, per: 8 }); dd.innerHTML = d.rows.length ? d.rows.map(function (x) { return '<button type="button" data-id="' + esc(x.id) + '">' + esc(x.nama) + '<small>' + esc(x.kelas) + ' · NISN ' + esc(x.nisn) + '</small></button>'; }).join('') : '<div style="padding:12px" class="muted">Siswa tidak ditemukan di kelas yang Anda tangani.</div>'; dd.classList.remove('hide'); } catch (e) { UI.err(e); }
      }, 250));
      dd.addEventListener('click', function (e) { const b = e.target.closest('[data-id]'); if (b) { dd.classList.add('hide'); pilihMurid(b.getAttribute('data-id')); } });
    }
    $('#rk-pasal').addEventListener('change', panelCatatan); panelCatatan();
  }
  async function pilihMurid(id) {
    try {
      const p = await API.call('rekam.prefill', { muridId: id }); R.form.muridId = id;
      $('#rk-m').value = p.nama + ' (' + p.kelas + ')'; $('#rk-mh').textContent = '✓ Siswa dipilih · NISN ' + p.nisn; $('#rk-kelas-v').value = p.kelas; $('#rk-wali').value = p.namaWali; $('#rk-hp').value = p.kontakWali;
      const N = function (n) { return $('#rk-f [name="' + n + '"]'); };
      N('tempatLahir').value = p.tempatLahir; N('tanggalLahir').value = p.tanggalLahir; N('alamat').value = p.alamat; $$('#rk-f [name=jk]').forEach(function (x) { x.checked = x.value === p.jenisKelamin; }); if (!N('ortu').value) N('ortu').value = p.namaWali;
    } catch (e) { UI.err(e); }
  }
  /** Panel "catat juga sebagai pelanggaran" — hanya untuk rekam yang belum punya catatan. */
  function panelCatatan() {
    const box = $('#rk-cat'); if (!box) return; const c = R.form.catatan, pid = $('#rk-pasal').value, p = R.form.pasal.filter(function (x) { return x.id === pid; })[0];
    if (c) { box.innerHTML = '<div class="alert ok">' + ic('checkc') + '<div>Terhubung ke <b>Catatan Pelanggaran #' + esc(c.id) + '</b> — status ' + UI.statusPill(c.status) + '<br><span class="muted">Konsekuensi: ' + esc(c.konsekuensi) + '. Kelola persetujuan siswa di menu <a href="#catatan">Catatan Pelanggaran</a>.</span></div></div>'; return; }
    if (!pid) { box.innerHTML = ''; return; }
    const sebelum = $('#rk-buat') ? $('#rk-buat').checked : false, simpan = { us: $('#rk-us') ? $('#rk-us').value : '', k: $('#rk-kons') ? $('#rk-kons').value : '', t: $('#rk-tkt') ? $('#rk-tkt').value : (p ? p.tingkat : 'Ringan') };
    box.innerHTML = '<div class="card flat" style="background:var(--primary-soft);border-color:#DBE7FF"><label class="check"><input type="checkbox" id="rk-buat" ' + (sebelum ? 'checked' : '') + '><b style="color:var(--text)">Catat juga sebagai pelanggaran tata tertib (siswa diminta menyetujui)</b></label><div id="rk-cat-isi" class="' + (sebelum ? '' : 'hide') + '" style="margin-top:12px"><div class="alert warn" style="margin-bottom:12px">' + ic('shieldc') + '<div>Bagian ini <b>terlihat oleh siswa dan wali</b>. Uraian rahasia di atas <b>tidak</b> disalin. Jangan menulis nama siswa lain atau informasi sensitif.</div></div>'
      + '<div class="form-g"><div class="field"><label>Tingkat</label><select class="in" id="rk-tkt">' + ['Ringan', 'Sedang', 'Berat'].map(function (t) { return '<option ' + (simpan.t === t ? 'selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div><div class="field full"><label>Uraian singkat untuk siswa</label><textarea class="in" id="rk-us" rows="2" maxlength="300" placeholder="Contoh: Terlambat masuk kelas setelah istirahat.">' + esc(simpan.us) + '</textarea></div>'
      + '<div class="field full"><label>Konsekuensi pembinaan edukatif</label><textarea class="in" id="rk-kons" rows="2" maxlength="500" placeholder="Disepakati bersama siswa…">' + esc(simpan.k) + '</textarea><div class="chips" id="rk-saran" style="margin-top:6px">' + ((p && p.sanksi) || []).map(function (t, i) { return '<button type="button" class="chip" data-s="' + i + '">Saran: ' + esc(t.judul) + '</button>'; }).join('') + '</div></div></div></div></div>';
    $('#rk-buat').addEventListener('change', function (e) { $('#rk-cat-isi').classList.toggle('hide', !e.target.checked); });
    $('#rk-saran').addEventListener('click', function (e) { const b = e.target.closest('[data-s]'); if (!b || !p) return; const t = p.sanksi[Number(b.getAttribute('data-s'))]; $('#rk-kons').value = t.judul + (t.uraian ? ' — ' + t.uraian : ''); });
  }

  function kumpulkan() {
    const f = UI.form($('#rk-f')), buat = $('#rk-buat') && $('#rk-buat').checked;
    return { id: R.form.id || undefined, muridId: R.form.muridId, identitas: { jenisKelamin: f.jk || '', tempatLahir: f.tempatLahir, tanggalLahir: f.tanggalLahir, alamat: f.alamat },
      tanggal: f.tanggal, waktu: f.waktu, tempat: f.tempat, pelapor: f.pelapor, jenis: ambil('jenis'), jenisLain: f.jenisLain, uraian: f.uraian, pasalId: f.pasalId,
      faktor: ambil('faktor'), faktorLain: f.faktorLain, tindakan: ambil('tindakan'), tindakanLain: f.tindakanLain, tindakanKet: f.tindakanKet, hasil: f.hasil, rencana: f.rencana, evaluasi: f.evaluasi || '', evaluasiCatatan: f.evaluasiCatatan,
      ttd: { guruBK: f.guruBK, waliKelas: f.waliKelas, ortu: f.ortu, tanggal: f.ttdTanggal }, status: f.status,
      buatCatatan: !!buat, tingkat: buat ? $('#rk-tkt').value : undefined, uraianSiswa: buat ? $('#rk-us').value : undefined, konsekuensi: buat ? $('#rk-kons').value : undefined };
  }
  A['rk.simpan'] = async function (el) {
    const d = kumpulkan(), cetakSetelah = el.getAttribute('data-cetak') === '1';
    if (!d.muridId) return UI.toast('Pilih siswa dari daftar yang muncul.', 'warn');
    if (!d.jenis.length) return UI.toast('Pilih minimal satu jenis permasalahan.', 'warn');
    if (d.uraian.trim().length < 10) return UI.toast('Uraian permasalahan minimal 10 karakter.', 'warn');
    el.disabled = true; const lama = el.innerHTML; el.innerHTML = '<span class="spin"></span>';
    try {
      const r = await API.call('rekam.simpan', d); UI.ok(r.catatanId && !R.form.catatan ? 'Form tersimpan dan catatan pelanggaran dibuat.' : 'Form tersimpan.'); App.invalidasi();
      if (cetakSetelah) cetak(await API.call('rekam.get', { id: r.id }));
      if (R.form.id) { location.hash = '#rekam'; App.route(); } else location.hash = '#rekam';
    } catch (e) { UI.err(e); el.disabled = false; el.innerHTML = lama; }
  };
  A['rk.cetakIni'] = async function () { try { cetak(await API.call('rekam.get', { id: R.form.id })); } catch (e) { UI.err(e); } };
  A['rk.hapusIni'] = async function (el) { if (!(await UI.konfirmasiHapus(1, 'form disiplin'))) return; try { await API.call('rekam.hapus', { ids: [el.getAttribute('data-id')] }); UI.ok('Form dipindahkan ke Data Terhapus.'); location.hash = '#rekam'; } catch (e) { UI.err(e); } };

  /* ======================= CETAK A4 (meniru formulir kertas) ======================= */
  function cetak(r) {
    const b = App.boot().app, e = UI.esc, idn = r.identitas || {};
    const kotak = function (daftar, pilih, lain) { return daftar.map(function (x) { const on = (pilih || []).indexOf(x) !== -1; return '<span class="cb">' + (on ? '&#9745;' : '&#9744;') + ' ' + e(x) + (x === 'Lainnya' && lain ? ': ' + e(lain) : '') + '</span>'; }).join(''); };
    const bagian = function (h, judul, isi) { return '<div class="sc"><span class="sh">' + h + '. ' + judul + '</span>' + isi + '</div>'; };
    const baris = function (l, v) { return '<div class="ln"><span class="lb">' + l + '</span> : <span class="vl">' + (v ? e(v) : '&nbsp;') + '</span></div>'; };
    const tgl = function (s) { return s ? UI.tgl(s, true) : ''; };
    const html = '<style>@page{size:A4;margin:14mm}body{margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#111}.t1{text-align:center;margin:0 0 4px}.t1 h1{font-family:Georgia,"Times New Roman",serif;font-size:23px;letter-spacing:.5px;margin:0}.t1 p{margin:2px 0 0;font-weight:700;font-size:13px}.t1 small{display:block;color:#444;margin-top:2px}hr{border:0;border-top:3px double #1e3a8a;margin:8px 0 14px}.sc{position:relative;border:1.5px solid #1e3a8a;border-radius:12px;padding:16px 12px 8px;margin:0 0 14px;break-inside:avoid}.sh{position:absolute;top:-10px;left:10px;background:#dbe7ff;border:1.5px solid #1e3a8a;border-radius:999px;padding:1px 12px;font-weight:800;font-size:11.5px;color:#1e3a8a}.ln{display:flex;gap:6px;margin:3px 0;line-height:1.5}.lb{min-width:150px;flex:none}.vl{flex:1;border-bottom:1px solid #777;min-height:15px}.row2{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}.cb{display:inline-block;margin:2px 14px 2px 0}.tx{border-bottom:1px solid #777;min-height:15px;margin:4px 0;white-space:pre-wrap;line-height:1.55}.box{min-height:40px;white-space:pre-wrap;line-height:1.55}.ttd{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;text-align:center;margin-top:6px}.ttd div{padding-top:46px}.ttd b{display:block;border-top:1px solid #111;margin-top:4px;padding-top:3px;font-weight:600}.fn{text-align:center;color:#666;font-size:10px;margin-top:6px}</style>'
      + '<div class="t1"><h1>FORM DISIPLIN SISWA</h1><p>GADIS (Gerakan Disiplin Siswa Simpatik)</p><small>' + e(b.sekolah) + ' · Dokumen rahasia · No. ' + e(r.id) + '</small></div><hr>'
      + bagian('A', 'IDENTITAS SISWA', baris('Nama', r.nama || idn.nama) + '<div class="row2">' + baris('Kelas', r.kelas || idn.kelas) + baris('Jenis Kelamin', idn.jenisKelamin) + '</div>' + baris('Tempat, Tanggal Lahir', [idn.tempatLahir, tgl(idn.tanggalLahir)].filter(Boolean).join(', ')) + baris('Nama Orang Tua/Wali', idn.namaWali) + '<div class="row2">' + baris('Nomor HP Orang Tua', idn.kontakWali) + baris('NISN', r.nisn || idn.nisn) + '</div>' + baris('Alamat', idn.alamat))
      + bagian('B', 'DATA PERMASALAHAN', '<div class="row2">' + baris('Tanggal Kejadian', tgl(r.tanggal)) + baris('Waktu', r.waktu ? r.waktu.replace(':', '.') + ' WIB' : '') + baris('Tempat', r.tempat) + baris('Pelapor', r.pelapor) + '</div><div class="ln"><span class="lb">Jenis Permasalahan</span> :</div><div>' + kotak(JENIS, r.jenis, r.jenisLain) + '</div>' + (r.pasalNomor ? baris('Pasal tata tertib', 'Pasal ' + r.pasalNomor + ' — ' + r.pasalJudul) : '') + '<div class="ln"><span class="lb">Uraian Permasalahan</span> :</div><div class="tx">' + e(r.uraian) + '</div>')
      + bagian('C', 'FAKTOR PENYEBAB', kotak(FAKTOR, r.faktor, r.faktorLain))
      + bagian('D', 'TINDAKAN YANG TELAH DILAKUKAN', kotak(TINDAKAN, r.tindakan, r.tindakanLain) + baris('Keterangan', r.tindakanKet))
      + bagian('E', 'HASIL TINDAK LANJUT', '<div class="box">' + e(r.hasil) + '</div>')
      + bagian('F', 'RENCANA LAYANAN BERIKUTNYA', '<div class="box">' + e(r.rencana) + '</div>')
      + bagian('G', 'EVALUASI PERKEMBANGAN', '<div>' + EVAL.map(function (x) { return '<span class="cb">' + (r.evaluasi === x ? '&#9745;' : '&#9744;') + ' ' + e(x) + '</span>'; }).join('') + '</div>' + baris('Catatan', r.evaluasiCatatan))
      + bagian('H', 'TANDA TANGAN', '<div class="ttd"><div>Guru BK<b>' + e(r.ttd.guruBK || '(                    )') + '</b></div><div>Wali Kelas<b>' + e(r.ttd.waliKelas || '(                    )') + '</b></div><div>Orang Tua/Wali<b>' + e(r.ttd.ortu || '(                    )') + '</b></div></div><div class="ln" style="margin-top:8px"><span class="lb" style="min-width:60px">Tanggal</span> : <span class="vl">' + e(tgl(r.ttd.tanggal)) + '</span></div>')
      + '<div class="fn">Status penanganan: ' + e(r.status) + ' · Dicetak ' + UI.tgl(UI.hariIni(), true) + ' · Simpan di tempat aman, jangan disebarluaskan.</div>';
    UI.cetak('Form Disiplin Siswa — ' + (r.nama || ''), html);
  }
})();
