/* NusaStat data — figures quoted from official publications.
 * Sources: Badan Pusat Statistik (BPS) — Statistik Indonesia, Keadaan
 * Angkatan Kerja, Berita Resmi Statistik; Bank Indonesia (BI) — average
 * rupiah rate. Years are the reference year of each figure. */
"use strict";

const NUSA = {
  meta: {
    country: "Indonesia",
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    sources: "BPS (Statistik Indonesia, Berita Resmi Statistik) & Bank Indonesia",
  },

  /* Key indicators by year. popJuta = mid-year population, millions. */
  yearly: {
    2019: { popJuta: 269.6, gdpRpTriliun: 15833.9, gdpGrowth: 5.02, gdpPerKapitaJutaRp: 59.3, inflasi: 2.72, tpt: 5.23, kemiskinan: 9.22, ipm: 71.92, harapanHidup: 71.45, kursRpUsd: 14147 },
    2020: { popJuta: 270.2, gdpRpTriliun: 15443.4, gdpGrowth: -2.07, gdpPerKapitaJutaRp: 57.3, inflasi: 1.68, tpt: 7.07, kemiskinan: 9.78, ipm: 71.94, harapanHidup: 71.47, kursRpUsd: 14577 },
    2021: { popJuta: 272.5, gdpRpTriliun: 16976.7, gdpGrowth: 3.70, gdpPerKapitaJutaRp: 62.2, inflasi: 1.87, tpt: 6.49, kemiskinan: 9.71, ipm: 72.29, harapanHidup: 71.71, kursRpUsd: 14337 },
    2022: { popJuta: 275.8, gdpRpTriliun: 19588.4, gdpGrowth: 5.31, gdpPerKapitaJutaRp: 71.0, inflasi: 5.51, tpt: 5.86, kemiskinan: 9.54, ipm: 73.37, harapanHidup: 73.47, kursRpUsd: 14871 },
    2023: { popJuta: 279.4, gdpRpTriliun: 20892.4, gdpGrowth: 5.05, gdpPerKapitaJutaRp: 74.8, inflasi: 2.61, tpt: 5.45, kemiskinan: 9.36, ipm: 74.39, harapanHidup: 73.72, kursRpUsd: 15236 },
    2024: { popJuta: 283.5, gdpRpTriliun: 22139.0, gdpGrowth: 5.03, gdpPerKapitaJutaRp: 78.6, inflasi: 1.57, tpt: 4.91, kemiskinan: 8.57, ipm: 75.02, harapanHidup: 73.93, kursRpUsd: 15847 },
  },

  /* GDP by sector, share of GDP 2024 (%), BPS. */
  sektor2024: [
    { nama: "Industri pengolahan", persen: 18.7 },
    { nama: "Perdagangan besar & eceran", persen: 13.0 },
    { nama: "Pertanian, kehutanan & perikanan", persen: 12.5 },
    { nama: "Konstruksi", persen: 9.7 },
    { nama: "Pertambangan & penggalian", persen: 8.2 },
    { nama: "Transportasi & pergudangan", persen: 5.6 },
    { nama: "Informasi & komunikasi", persen: 5.2 },
    { nama: "Jasa keuangan & asuransi", persen: 4.3 },
    { nama: "Administrasi pemerintahan", persen: 3.5 },
    { nama: "Jasa pendidikan", persen: 3.2 },
    { nama: "Real estat", persen: 2.8 },
    { nama: "Jasa kesehatan", persen: 1.3 },
    { nama: "Lapangan usaha lainnya", persen: 12.0 },
  ],

  /* Population by province, 2024 mid-year estimate (millions) + area km2, BPS. */
  provinsi: [
    { nama: "Jawa Barat", pop: 50.35, luas: 37040, ipm: 74.92 },
    { nama: "Jawa Timur", pop: 41.81, luas: 47803, ipm: 74.65 },
    { nama: "Jawa Tengah", pop: 37.89, luas: 32800, ipm: 73.85 },
    { nama: "Sumatera Utara", pop: 15.59, luas: 72981, ipm: 75.12 },
    { nama: "Banten", pop: 12.43, luas: 9662, ipm: 76.35 },
    { nama: "DKI Jakarta", pop: 10.56, luas: 662, ipm: 82.36 },
    { nama: "Sulawesi Selatan", pop: 9.20, luas: 46717, ipm: 75.05 },
    { nama: "Lampung", pop: 9.09, luas: 34624, ipm: 72.11 },
    { nama: "Sumatera Selatan", pop: 8.84, luas: 91592, ipm: 73.24 },
    { nama: "Riau", pop: 6.66, luas: 87024, ipm: 75.67 },
  ],

  /* Age structure 2024, % of population (BPS, grouped from 5-year bands). */
  umur2024: [
    { kelompok: "0–9 tahun", persen: 16.9 },
    { kelompok: "10–19 tahun", persen: 17.1 },
    { kelompok: "20–29 tahun", persen: 16.8 },
    { kelompok: "30–39 tahun", persen: 15.5 },
    { kelompok: "40–49 tahun", persen: 13.1 },
    { kelompok: "50–59 tahun", persen: 10.1 },
    { kelompok: "60–69 tahun", persen: 6.5 },
    { kelompok: "70+ tahun", persen: 4.0 },
  ],

  /* Trade, 2024 (BPS): exports/imports in USD billion. */
  perdagangan2024: { ekspor: 264.7, impor: 233.7, surplus: 31.0, mitraUtama: "Tiongkok, Amerika Serikat, Jepang" },

  /* Human Development Index, selected provinces 2024 (BPS). */
  ipmProvinsi: [
    { nama: "DKI Jakarta", ipm: 82.36 },
    { nama: "DI Yogyakarta", ipm: 80.34 },
    { nama: "Kalimantan Timur", ipm: 78.64 },
    { nama: "Bali", ipm: 78.46 },
    { nama: "Kepulauan Riau", ipm: 78.17 },
    { nama: "Indonesia (nasional)", ipm: 75.02 },
  ],

  /* Education & health, 2024 (BPS). */
  sosial2024: {
    rataLamaSekolah: 9.03,
    harapanLamaSekolah: 13.37,
    angkaMelekHuruf: 96.5,
    balitaStunting: 19.8,
    aksesAirMinumLayak: 92.6,
    aksesSanitasiLayak: 82.4,
    rumahTangapListrik: 99.4,
  },
};
