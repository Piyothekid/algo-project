const namaHalaman = {
  A: "Kuis Informatika",
  B: "Kuis Matematika",
  C: "Kuis Pengetahuan Umum",
  D: "Kuis Bahasa Indonesia",
  E: "Kuis IPA"
};
const warna = {A:"#3478ee", B:"#28a45d", C:"#f28a25", D:"#8751df", E:"#80bd2e"};
let dataHalaman = {};
let hasilTerakhir = [];

async function muatData() {
  const response = await fetch("/api/data");
  dataHalaman = await response.json();
  const tbody = document.getElementById("data-table");
  tbody.innerHTML = Object.entries(dataHalaman).map(([id, tujuan]) =>
    `<tr><td><b class="letter" style="background:${warna[id] || '#6840d8'}">${id}</b></td><td>${namaHalaman[id] || id}</td><td>${tujuan.join(", ") || "Tidak ada"}</td></tr>`
  ).join("");
  gambarGraf("mini-graph", false);
  gambarGraf("large-graph", true);
  document.getElementById("legend").innerHTML = Object.keys(dataHalaman).map(id =>
    `<span><b style="color:${warna[id]}">${id}</b> &nbsp; ${namaHalaman[id] || id}</span>`
  ).join("");
}

function gambarGraf(containerId, besar) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const pos = besar
    ? {A:[100,180],B:[260,70],C:[420,180],D:[170,340],E:[420,340]}
    : {A:[70,105],B:[155,35],C:[245,105],D:[130,180],E:[245,180]};
  const w = besar ? 520 : 310, h = besar ? 410 : 220, r = besar ? 25 : 18;
  let arrows = "";
  Object.entries(dataHalaman).forEach(([from, tos]) => {
    (tos || []).forEach(to => {
      const [x1,y1] = pos[from], [x2,y2] = pos[to];
      const dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy), ux=dx/len, uy=dy/len;
      const sx=x1+ux*(r+2), sy=y1+uy*(r+2), ex=x2-ux*(r+9), ey=y2-uy*(r+9);
      arrows += `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="#5941b8" stroke-width="${besar?2.4:1.8}" marker-end="url(#arrow-${containerId})"/>`;
    });
  });
  const nodes = Object.entries(pos).filter(([id]) => dataHalaman[id]).map(([id,[x,y]]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${warna[id]}"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="white" font-size="${besar?16:13}" font-weight="800">${id}</text>`
  ).join("");
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Graf hubungan halaman"><defs><marker id="arrow-${containerId}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#5941b8"/></marker></defs>${arrows}${nodes}</svg>`;
}

async function hitungPageRank() {
  const button = document.getElementById("hitung-btn");
  const status = document.getElementById("status");
  button.disabled = true;
  button.textContent = "Menghitung...";
  status.textContent = "Sedang menjalankan algoritma PageRank...";
  try {
    const response = await fetch("/api/hitung", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        iterasi: Number(document.getElementById("iterasi").value),
        damping: Number(document.getElementById("damping").value)
      })
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || "Perhitungan gagal.");
    hasilTerakhir = data.ranking;
    tampilkanRanking(data);
    status.textContent = `Berhasil dihitung dengan ${data.iterasi} iterasi dan damping factor ${data.damping}.`;
    document.getElementById("result-status").textContent = "✓ Perhitungan berhasil";
    document.getElementById("result-status").classList.add("success");
    document.getElementById("ranking-status").textContent = "✓ Perhitungan berhasil";
  } catch (error) {
    status.textContent = error.message;
    alert(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = "▦ &nbsp; Hitung PageRank";
  }
}

function tampilkanRanking(data) {
  const rows = data.ranking.map((item, index) =>
    `<tr><td>${index+1}</td><td><b class="letter" style="background:${warna[item.id] || '#6840d8'}">${item.id}</b></td><td>${namaHalaman[item.id] || item.nama}</td><td><strong>${item.nilai.toFixed(6)}</strong></td><td><div class="bar"><span style="width:${item.nilai*100/maxNilai(data.ranking)}%"></span></div></td></tr>`
  ).join("");
  document.getElementById("ranking-table").innerHTML = data.ranking.map((item,index) =>
    `<tr><td>${index+1}</td><td>${namaHalaman[item.id] || item.nama}</td><td><strong>${item.nilai.toFixed(4)}</strong></td></tr>`
  ).join("");
  document.getElementById("full-ranking-table").innerHTML = rows;
}
function maxNilai(ranking){return Math.max(...ranking.map(x=>x.nilai),0.000001)}

function bukaHalaman(page) {
  document.querySelectorAll(".page-section").forEach(el => el.classList.remove("active"));
  document.getElementById(`page-${page}`).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(el => el.classList.toggle("active",el.dataset.page===page));
  const judul = {beranda:"Beranda",graf:"Visualisasi Graf",ranking:"Hasil Ranking",tentang:"Tentang"};
  document.getElementById("page-title").textContent = judul[page];
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll(".nav-link").forEach(btn => btn.addEventListener("click",()=>bukaHalaman(btn.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>bukaHalaman(btn.dataset.goto)));
document.getElementById("hitung-btn").addEventListener("click",hitungPageRank);
document.getElementById("mulai-btn").addEventListener("click",()=>document.getElementById("pengaturan").scrollIntoView({behavior:"smooth"}));
muatData();
