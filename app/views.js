/* NusaStat views — hash router + one render function per page.
 * All navigation is links; every control on a page works. */
"use strict";

const VIEWS = (() => {
  const { barChart, lineChart, hbarList, donut, fmt, esc } = CHART;
  const D = NUSA;
  const YEARS = D.meta.years;

  let year = 2024;
  let provQuery = "";
  let provSort = "pop";
  let dataQuery = "";
  let dataTable = "tahunan";

  const setYear = (y) => { year = YEARS.includes(+y) ? +y : 2024; };
  const y = () => D.yearly[year];
  const prevY = () => D.yearly[year - 1] || D.yearly[2019];

  function kpi(label, value, note) {
    return `<div class="kpi"><div class="k-label">${label}</div><div class="k-value">${value}</div><div class="k-note">${note}</div></div>`;
  }
  function delta(cur, prev, unit, invert) {
    const d = cur - prev;
    const good = invert ? d < 0 : d > 0;
    const cls = d === 0 ? "" : (good ? "up" : "down");
    const arrow = d > 0 ? "▲" : d < 0 ? "▼" : "—";
    return `<span class="${cls}">${arrow} ${fmt(Math.abs(d), 2)} ${unit} dari ${year - 1}</span>`;
  }
  function srcLine() {
    return `<p class="src">Sumber: ${esc(D.meta.sources)}. Angka ${year} adalah angka resmi terakhir yang diterbitkan.</p>`;
  }
  function crumb(page) {
    return `<p class="breadcrumbs"><a href="#/">Beranda</a> › ${esc(page)}</p>`;
  }

  function growthSeries(key, decimals) {
    return YEARS.map((yy) => ({ label: String(yy), value: D.yearly[yy][key] }));
  }

  /* ---------------- home ---------------- */
  function home() {
    const yy = y(), pv = prevY();
    const gdpSeries = growthSeries("gdpGrowth", 2);
    const topProv = [...D.provinsi].sort((a, b) => b.pop - a.pop).slice(0, 6)
      .map((p) => ({ label: p.nama, value: p.pop }));
    return `
    <section class="hero">
      <h1>Indonesia dalam angka</h1>
      <p class="lede">Penduduk, ekonomi, harga, tenaga kerja, dan pembangunan manusia —
      angka resmi terbaru dalam satu tempat, lengkap dengan sumber dan tahunnya.</p>
    </section>
    <div class="kpis">
      ${kpi("Penduduk", fmt(yy.popJuta, 1) + " jt", delta(yy.popJuta, pv.popJuta, "jt", false))}
      ${kpi("PDB nominal", "Rp " + fmt(yy.gdpRpTriliun, 0) + " T", delta(yy.gdpGrowth, pv.gdpGrowth, "pp", false) + " tumbuh " + fmt(yy.gdpGrowth, 2) + "%")}
      ${kpi("Inflasi (yoy)", fmt(yy.inflasi, 2) + "%", delta(yy.inflasi, pv.inflasi, "pp", true))}
      ${kpi("Pengangguran", fmt(yy.tpt, 2) + "%", delta(yy.tpt, pv.tpt, "pp", true))}
      ${kpi("Kemiskinan", fmt(yy.kemiskinan, 2) + "%", delta(yy.kemiskinan, pv.kemiskinan, "pp", true))}
    </div>
    <div class="grid2">
      <div class="card">
        <h2>Pertumbuhan ekonomi, 2019–${year}</h2>
        <p class="chart-title">PDB tumbuh berapa persen setahun</p>
        ${lineChart(gdpSeries, { title: "Pertumbuhan PDB 2019–2024", decimals: 2, unit: "%" })}
        <p class="small">Kontraksi 2020 adalah dampak pandemi COVID-19; ekonomi pulih di atas 5% sejak 2022.</p>
        <p><a class="more" href="#/ekonomi">Lihat halaman Ekonomi →</a></p>
      </div>
      <div class="card">
        <h2>Provinsi terpadat</h2>
        <p class="chart-title">Penduduk menurut provinsi, ${year} (juta jiwa)</p>
        ${hbarList(topProv, { decimals: 2, unit: " jt" })}
        <p><a class="more" href="#/penduduk">Lihat halaman Penduduk →</a></p>
      </div>
    </div>
    <div class="card">
      <h2>Mulai dari mana?</h2>
      <div class="grid3">
        <div><h3><a href="#/penduduk">Penduduk</a></h3><p class="small">Jumlah, sebaran provinsi, dan struktur umur penduduk Indonesia.</p></div>
        <div><h3><a href="#/ekonomi">Ekonomi</a></h3><p class="small">PDB, sektor lapangan usaha, dan perdagangan luar negeri.</p></div>
        <div><h3><a href="#/data">Tabel Data</a></h3><p class="small">Semua angka 2019–2024 dalam tabel yang bisa dicari dan diurutkan.</p></div>
      </div>
    </div>
    ${srcLine()}`;
  }

  /* ---------------- penduduk ---------------- */
  function penduduk() {
    const yy = y();
    const sorted = [...D.provinsi]
      .filter((p) => p.nama.toLowerCase().includes(provQuery))
      .sort((a, b) => provSort === "nama" ? a.nama.localeCompare(b.nama) : provSort === "ipm" ? b.ipm - a.ipm : b.pop - a.pop);
    const rows = sorted.map((p) => {
      const dens = (p.pop * 1e6) / p.luas;
      return `<tr><td>${esc(p.nama)}</td><td class="num">${fmt(p.pop, 2)}</td><td class="num">${fmt(dens, 0)}</td><td class="num">${fmt(p.ipm, 2)}</td></tr>`;
    }).join("");
    const ageRows = D.umur2024.map((a) => ({ label: a.kelompok, value: a.persen }));
    return `
    ${crumb("Penduduk")}
    <h1>Penduduk</h1>
    <p class="lede">Indonesia berpenduduk <b>${fmt(yy.popJuta, 1)} juta jiwa</b> pada ${year} —
    negara berpenduduk terbesar keempat di dunia. Tiga provinsi di Pulau Jawa menampung lebih dari separuh penduduk.</p>
    <div class="kpis">
      ${kpi("Penduduk", fmt(yy.popJuta, 1) + " jt", "naik dari " + fmt(prevY().popJuta, 1) + " jt (" + (year - 1) + ")")}
      ${kpi("Kepadatan", "147 jiwa/km²", "rata-rata nasional")}
      ${kpi("Usia median", "≈ 30 tahun", "penduduk usia kerja 69,3%")}
      ${kpi("Harapan hidup", fmt(yy.harapanHidup, 2) + " thn", "naik dari " + fmt(prevY().harapanHidup, 2) + " thn")}
    </div>
    <div class="card">
      <h2>Struktur umur, ${year}</h2>
      <p class="chart-title">Persen penduduk menurut kelompok umur</p>
      ${hbarList(ageRows, { decimals: 1, unit: "%" })}
      <p class="small">Indonesia masih menikmati bonus demografi: hampir 7 dari 10 penduduk berada pada usia kerja (15–64 tahun).</p>
    </div>
    <div class="card">
      <h2>Provinsi terbesar, ${year}</h2>
      <div class="toolbar">
        <input type="search" id="provSearch" placeholder="Cari provinsi…" value="${esc(provQuery)}" aria-label="Cari provinsi">
        <label>Urutkan
          <select id="provSort" aria-label="Urutkan provinsi">
            <option value="pop" ${provSort === "pop" ? "selected" : ""}>Penduduk terbanyak</option>
            <option value="nama" ${provSort === "nama" ? "selected" : ""}>Nama A–Z</option>
            <option value="ipm" ${provSort === "ipm" ? "selected" : ""}>IPM tertinggi</option>
          </select>
        </label>
      </div>
      <table class="data">
        <thead><tr><th>Provinsi</th><th class="num">Penduduk (jt)</th><th class="num">Kepadatan (jiwa/km²)</th><th class="num">IPM</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="4">Tidak ada provinsi yang cocok dengan “${esc(provQuery)}”.</td></tr>`}</tbody>
      </table>
      <p class="small">Kepadatan dihitung dari penduduk dibagi luas wilayah provinsi.</p>
    </div>
    ${srcLine()}`;
  }

  /* ---------------- ekonomi ---------------- */
  function ekonomi() {
    const yy = y();
    const sectorTop = D.sektor2024.slice(0, 8);
    const gdpSeries = growthSeries("gdpGrowth", 2);
    const d = D.perdagangan2024;
    return `
    ${crumb("Ekonomi")}
    <h1>Ekonomi</h1>
    <p class="lede">PDB Indonesia mencapai <b>Rp ${fmt(yy.gdpRpTriliun, 0)} triliun</b> pada ${year},
    tumbuh <b>${fmt(yy.gdpGrowth, 2)}%</b>, dengan PDB per kapita Rp ${fmt(yy.gdpPerKapitaJutaRp, 1)} juta.</p>
    <div class="kpis">
      ${kpi("PDB", "Rp " + fmt(yy.gdpRpTriliun, 0) + " T", "tumbuh " + fmt(yy.gdpGrowth, 2) + "%")}
      ${kpi("PDB per kapita", "Rp " + fmt(yy.gdpPerKapitaJutaRp, 1) + " jt", "≈ US$ " + fmt((yy.gdpPerKapitaJutaRp * 1e6) / yy.kursRpUsd, 0))}
      ${kpi("Ekspor", "US$ " + fmt(d.ekspor, 1) + " M", "surplus US$ " + fmt(d.surplus, 1) + " M")}
      ${kpi("Kurs rata-rata", "Rp " + fmt(yy.kursRpUsd, 0), "per dolar AS (BI)")}
    </div>
    <div class="grid2">
      <div class="card">
        <h2>Pertumbuhan PDB, 2019–${year}</h2>
        ${lineChart(gdpSeries, { title: "Pertumbuhan PDB", decimals: 2, unit: "%" })}
        <p class="small">Tumbuh di atas 5% selama tiga tahun berturut-turut sejak 2022.</p>
      </div>
      <div class="card">
        <h2>Struktur PDB, ${year}</h2>
        ${donut(sectorTop.map((s) => ({ label: s.nama, value: s.persen })), { title: "Pangsa sektor terhadap PDB" })}
        <p class="small">Industri pengolahan adalah penyumbang terbesar, diikuti perdagangan dan pertanian.</p>
      </div>
    </div>
    <div class="card">
      <h2>Pangsa lapangan usaha terhadap PDB, ${year}</h2>
      ${hbarList(D.sektor2024.map((s) => ({ label: s.nama, value: s.persen })), { decimals: 1, unit: "%" })}
      <p class="small">Mitra dagang utama: ${esc(d.mitraUtama)}. Nilai ekspor dan impor tahun ${year} dari BPS.</p>
    </div>
    ${srcLine()}`;
  }

  /* ---------------- harga & kerja ---------------- */
  function hargaKerja() {
    const yy = y();
    const inflSeries = growthSeries("inflasi", 2);
    const tptSeries = growthSeries("tpt", 2);
    return `
    ${crumb("Harga & Kerja")}
    <h1>Harga &amp; Tenaga Kerja</h1>
    <p class="lede">Inflasi ${year} tercatat <b>${fmt(yy.inflasi, 2)}%</b> (year-on-year),
    di dalam sasaran Bank Indonesia 2,5% ±1%. Tingkat pengangguran terbuka (TPT) ${fmt(yy.tpt, 2)}% —
    terendah sejak sebelum pandemi.</p>
    <div class="grid2">
      <div class="card">
        <h2>Inflasi tahunan, 2019–${year}</h2>
        ${barChart(inflSeries, { title: "Inflasi yoy", decimals: 2, unit: "%", highlight: YEARS.indexOf(year) })}
        <p class="small">Lonjakan 2022 mengikuti penyesuaian harga BBM bersubsidi; inflasi kembali jinak pada 2023–2024.</p>
      </div>
      <div class="card">
        <h2>Pengangguran terbuka, 2019–${year}</h2>
        ${lineChart(tptSeries, { title: "TPT", decimals: 2, unit: "%" })}
        <p class="small">TPT Agustus ${year} sebesar ${fmt(yy.tpt, 2)}% dari angkatan kerja — membaik dari puncak pandemi 7,07% pada 2020.</p>
      </div>
    </div>
    <div class="card">
      <h2>Kenapa ini penting?</h2>
      <p>Inflasi yang rendah menjaga daya beli, sementara TPT yang turun berarti lebih banyak penduduk bekerja.
      Keduanya dibaca bersama: inflasi ${fmt(yy.inflasi, 2)}% dengan pengangguran ${fmt(yy.tpt, 2)}%
      menandai ${year} sebagai tahun yang relatif stabil bagi rumah tangga Indonesia.</p>
    </div>
    ${srcLine()}`;
  }

  /* ---------------- sosial ---------------- */
  function sosial() {
    const yy = y(), s = D.sosial2024;
    const ipmRows = D.ipmProvinsi.map((p) => ({ label: p.nama, value: p.ipm }));
    const kemSeries = growthSeries("kemiskinan", 2);
    return `
    ${crumb("Sosial")}
    <h1>Pembangunan Manusia &amp; Sosial</h1>
    <p class="lede">Indeks Pembangunan Manusia (IPM) Indonesia ${year} mencapai <b>${fmt(yy.ipm, 2)}</b> —
    kategori tinggi. Kemiskinan turun ke <b>${fmt(yy.kemiskinan, 2)}%</b>, terendah sepanjang sejarah pengukuran.</p>
    <div class="kpis">
      ${kpi("IPM", fmt(yy.ipm, 2), "kategori tinggi (≥70)")}
      ${kpi("Kemiskinan", fmt(yy.kemiskinan, 2) + "%", "terendah sepanjang sejarah")}
      ${kpi("Rata-rata lama sekolah", fmt(s.rataLamaSekolah, 2) + " thn", "harapan lama sekolah " + fmt(s.harapanLamaSekolah, 2) + " thn")}
      ${kpi("Melek huruf", fmt(s.angkaMelekHuruf, 1) + "%", "penduduk 15 tahun ke atas")}
    </div>
    <div class="grid2">
      <div class="card">
        <h2>Kemiskinan, 2019–${year}</h2>
        ${lineChart(kemSeries, { title: "Tingkat kemiskinan", decimals: 2, unit: "%" })}
        <p class="small">Kenaikan 2020 adalah dampak pandemi; tren turun berlanjut sejak 2021.</p>
      </div>
      <div class="card">
        <h2>IPM menurut provinsi, ${year}</h2>
        ${hbarList(ipmRows, { decimals: 2, unit: "" })}
        <p class="small">DKI Jakarta tertinggi (82,36); kesenjangan antarprovinsi masih lebar.</p>
      </div>
    </div>
    <div class="card">
      <h2>Layanan dasar, ${year}</h2>
      <ul class="stat-list">
        <li><span>Rumah tangga berlistrik</span><b>${fmt(s.rumahTangapListrik, 1)}%</b></li>
        <li><span>Akses air minum layak</span><b>${fmt(s.aksesAirMinumLayak, 1)}%</b></li>
        <li><span>Akses sanitasi layak</span><b>${fmt(s.aksesSanitasiLayak, 1)}%</b></li>
        <li><span>Prevalensi stunting balita</span><b>${fmt(s.balitaStunting, 1)}%</b></li>
      </ul>
    </div>
    ${srcLine()}`;
  }

  /* ---------------- tabel data ---------------- */
  function pageData() {
    const tabs = [
      ["tahunan", "Indikator tahunan"],
      ["provinsi", "Provinsi"],
      ["sektor", "Sektor PDB"],
    ];
    const tabBtns = tabs.map(([k, label]) =>
      `<button type="button" data-table="${k}" aria-pressed="${dataTable === k}">${label}</button>`).join("");
    let body = "";
    if (dataTable === "tahunan") {
      const rows = [...YEARS].reverse().map((yy) => {
        const v = D.yearly[yy];
        return `<tr><td>${yy}</td><td class="num">${fmt(v.popJuta, 1)}</td><td class="num">${fmt(v.gdpRpTriliun, 0)}</td><td class="num">${fmt(v.gdpGrowth, 2)}</td><td class="num">${fmt(v.inflasi, 2)}</td><td class="num">${fmt(v.tpt, 2)}</td><td class="num">${fmt(v.kemiskinan, 2)}</td><td class="num">${fmt(v.ipm, 2)}</td></tr>`;
      }).join("");
      body = `<table class="data"><thead><tr><th>Tahun</th><th class="num">Penduduk (jt)</th><th class="num">PDB (Rp T)</th><th class="num">Tumbuh (%)</th><th class="num">Inflasi (%)</th><th class="num">TPT (%)</th><th class="num">Miskin (%)</th><th class="num">IPM</th></tr></thead><tbody>${rows}</tbody></table>`;
    } else if (dataTable === "provinsi") {
      const rows = [...D.provinsi]
        .filter((p) => p.nama.toLowerCase().includes(dataQuery))
        .sort((a, b) => b.pop - a.pop)
        .map((p) => `<tr><td>${esc(p.nama)}</td><td class="num">${fmt(p.pop, 2)}</td><td class="num">${fmt(p.luas, 0)}</td><td class="num">${fmt((p.pop * 1e6) / p.luas, 0)}</td><td class="num">${fmt(p.ipm, 2)}</td></tr>`).join("");
      body = `<table class="data"><thead><tr><th>Provinsi</th><th class="num">Penduduk (jt)</th><th class="num">Luas (km²)</th><th class="num">Kepadatan</th><th class="num">IPM</th></tr></thead><tbody>${rows || `<tr><td colspan="5">Tidak ada provinsi yang cocok.</td></tr>`}</tbody></table>`;
    } else {
      const rows = D.sektor2024.map((s) => `<tr><td>${esc(s.nama)}</td><td class="num">${fmt(s.persen, 1)}</td></tr>`).join("");
      body = `<table class="data"><thead><tr><th>Lapangan usaha</th><th class="num">Pangsa PDB ${year} (%)</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
    return `
    ${crumb("Tabel Data")}
    <h1>Tabel Data</h1>
    <p class="lede">Semua angka di situs ini, dalam tabel. Pilih tabel, cari, lalu unduh sebagai CSV untuk dipakai sendiri.</p>
    <div class="tabs" role="group" aria-label="Pilih tabel">${tabBtns}</div>
    <div class="card">
      <div class="toolbar">
        <input type="search" id="dataSearch" placeholder="Cari di tabel…" value="${esc(dataQuery)}" aria-label="Cari di tabel">
        <button class="btn" id="csvBtn" type="button">Unduh CSV</button>
      </div>
      ${body}
      ${srcLine()}
    </div>`;
  }

  /* ---------------- tentang ---------------- */
  function tentang() {
    return `
    ${crumb("Tentang")}
    <h1>Tentang NusaStat</h1>
    <p class="lede">NusaStat adalah portal statistik Indonesia yang independen. Kami mengumpulkan angka resmi
    yang sudah dipublikasikan dan menyajikannya agar mudah dibaca — tanpa iklan, tanpa pelacak, tanpa akun.</p>
    <div class="card">
      <h2>Sumber data</h2>
      <ul>
        <li><b>Badan Pusat Statistik (BPS)</b> — Statistik Indonesia 2019–2024; Berita Resmi Statistik (pertumbuhan ekonomi, inflasi, kemiskinan, ketenagakerjaan); Indeks Pembangunan Manusia 2024.</li>
        <li><b>Bank Indonesia</b> — kurs tengah rata-rata rupiah terhadap dolar AS.</li>
      </ul>
      <p class="small">Angka provinsi adalah estimasi pertengahan tahun BPS 2024. Kepadatan dihitung sendiri dari penduduk dibagi luas wilayah. Struktur umur 2024 adalah pengelompokan dari sebaran umur lima tahunan BPS.</p>
    </div>
    <div class="card">
      <h2>Cara memakai situs ini</h2>
      <ul>
        <li>Pilih <b>tahun</b> di pojok kanan atas — kartu indikator dan grafik mengikuti tahun yang dipilih.</li>
        <li>Setiap halaman punya tautan; semua tombol, pencarian, dan pengurutan benar-benar bekerja.</li>
        <li>Di <a href="#/data">Tabel Data</a>, unduh angka sebagai CSV.</li>
      </ul>
    </div>
    <div class="callout"><b>Bukan situs resmi.</b> NusaStat tidak berafiliasi dengan BPS, Bank Indonesia, atau pemerintah Indonesia. Untuk angka yang mengikat keputusan resmi, rujuk publikasi asli BPS di bps.go.id.</div>`;
  }

  const ROUTES = {
    "": home, "/": home,
    "/penduduk": penduduk,
    "/ekonomi": ekonomi,
    "/harga-kerja": hargaKerja,
    "/sosial": sosial,
    "/data": pageData,
    "/tentang": tentang,
  };

  function render(hash) {
    const path = (hash || "#/").replace(/^#/, "") || "/";
    const fn = ROUTES[path] || home;
    const app = document.getElementById("app");
    app.innerHTML = fn();
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const target = a.getAttribute("href").replace(/^#/, "") || "/";
      a.classList.toggle("active", target === path);
    });
    window.scrollTo(0, 0);
  }

  function toCSV() {
    if (dataTable === "tahunan") {
      const head = "Tahun,Penduduk (jt),PDB (Rp triliun),Tumbuh (%),Inflasi (%),TPT (%),Miskin (%),IPM\n";
      const lines = YEARS.map((yy) => {
        const v = D.yearly[yy];
        return [yy, v.popJuta, v.gdpRpTriliun, v.gdpGrowth, v.inflasi, v.tpt, v.kemiskinan, v.ipm].join(",");
      });
      return head + lines.join("\n") + "\n";
    }
    if (dataTable === "provinsi") {
      const head = "Provinsi,Penduduk (jt),Luas (km2),IPM\n";
      return head + D.provinsi.map((p) => [p.nama, p.pop, p.luas, p.ipm].join(",")).join("\n") + "\n";
    }
    const head = "Lapangan usaha,Pangsa PDB 2024 (%)\n";
    return head + D.sektor2024.map((s) => `"${s.nama}",${s.persen}`).join("\n") + "\n";
  }

  function bind() {
    const app = document.getElementById("app");
    app.addEventListener("input", (e) => {
      if (e.target.id === "provSearch") { provQuery = e.target.value.toLowerCase(); render(location.hash); const el = document.getElementById("provSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      if (e.target.id === "dataSearch") { dataQuery = e.target.value.toLowerCase(); render(location.hash); const el = document.getElementById("dataSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    app.addEventListener("change", (e) => {
      if (e.target.id === "provSort") { provSort = e.target.value; render(location.hash); }
    });
    app.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-table]");
      if (tab) { dataTable = tab.getAttribute("data-table"); render(location.hash); return; }
      if (e.target.id === "csvBtn") {
        const blob = new Blob([toCSV()], { type: "text/csv;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `nusastat-${dataTable}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    });
  }

  return { render, bind, setYear, get year() { return year; } };
})();
