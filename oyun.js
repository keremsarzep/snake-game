const canvas = document.getElementById("oyunAlani");
const ctx = canvas.getContext("2d");
const skorEl = document.getElementById("skor-deger");
const skorKutusuEl = document.getElementById("skor-kutusu");
const rekorEl = document.getElementById("rekor-deger");
const bitisKatmani = document.getElementById("bitis-katmani");
const yenidenBaslatBtn = document.getElementById("yenidenBaslatBtn");
const boyutSeciciEl = document.getElementById("boyut-secici");
const dilSeciciAlani = document.getElementById("dil-secici-alan");

const sesBaglami = new (window.AudioContext || window.webkitAudioContext)();

function yemeSesiCal() {
  const osc = sesBaglami.createOscillator();
  const kazanc = sesBaglami.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(600, sesBaglami.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1000, sesBaglami.currentTime + 0.08);

  kazanc.gain.setValueAtTime(0.15, sesBaglami.currentTime);
  kazanc.gain.exponentialRampToValueAtTime(0.001, sesBaglami.currentTime + 0.12);

  osc.connect(kazanc);
  kazanc.connect(sesBaglami.destination);

  osc.start();
  osc.stop(sesBaglami.currentTime + 0.12);
}

function carpmaSesiCal() {
  const osc = sesBaglami.createOscillator();
  const kazanc = sesBaglami.createGain();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(220, sesBaglami.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, sesBaglami.currentTime + 0.35);

  kazanc.gain.setValueAtTime(0.2, sesBaglami.currentTime);
  kazanc.gain.exponentialRampToValueAtTime(0.001, sesBaglami.currentTime + 0.35);

  osc.connect(kazanc);
  kazanc.connect(sesBaglami.destination);

  osc.start();
  osc.stop(sesBaglami.currentTime + 0.35);
}

const HUCRE_BOYUTU = 20;
let IZGARA_BOYUTU = 20;

const RENK_SECENEKLERI = ["#3867d6", "#e74c3c", "#8e44ad", "#f39c12", "#16a085", "#e8eaed"];
let yilanRengi = RENK_SECENEKLERI[0];

let yilan, yon, skor, oyunBitti, yem;
let dilGorunur = false;
let agizAcikTick = 0;
let gozKirpikGorunur = false;
let renkKilitli = false;

let rekor = parseInt(localStorage.getItem("yilanRekor") || "0", 10);
rekorEl.textContent = rekor;

const CEVIRILER = {
  tr: {
    skor: "Skor",
    rekor: "Rekor",
    kucuk: "Küçük",
    orta: "Orta",
    buyuk: "Büyük",
    oyunBitti: "Oyun Bitti!",
    yenidenBaslat: "Yeniden Başlat",
  },
  en: {
    skor: "Score",
    rekor: "Best",
    kucuk: "Small",
    orta: "Medium",
    buyuk: "Large",
    oyunBitti: "Game Over!",
    yenidenBaslat: "Restart",
  },
};

let aktifDil = localStorage.getItem("yilanDil") || "tr";

function metinleriGuncelle() {
  const t = CEVIRILER[aktifDil];
  document.getElementById("skor-etiket").textContent = t.skor;
  document.getElementById("rekor-etiket").textContent = t.rekor;
  boyutSeciciEl.options[0].textContent = t.kucuk;
  boyutSeciciEl.options[1].textContent = t.orta;
  boyutSeciciEl.options[2].textContent = t.buyuk;
  document.getElementById("bitis-yazisi").textContent = t.oyunBitti;
  yenidenBaslatBtn.textContent = t.yenidenBaslat;

  document.querySelectorAll(".dil-btn").forEach((btn) => {
    btn.classList.toggle("aktif", btn.dataset.dil === aktifDil);
  });
}

function dilSeciciyiOlustur() {
  ["tr", "en"].forEach((dil) => {
    const btn = document.createElement("button");
    btn.className = "dil-btn" + (dil === aktifDil ? " aktif" : "");
    btn.textContent = dil.toUpperCase();
    btn.dataset.dil = dil;
    btn.addEventListener("click", () => {
      aktifDil = dil;
      localStorage.setItem("yilanDil", dil);
      metinleriGuncelle();
    });
    dilSeciciAlani.appendChild(btn);
  });
}

function boyutuUygula() {
  IZGARA_BOYUTU = parseInt(boyutSeciciEl.value, 10);
  canvas.width = IZGARA_BOYUTU * HUCRE_BOYUTU;
  canvas.height = IZGARA_BOYUTU * HUCRE_BOYUTU;
}

function oyunuBaslat() {
  boyutuUygula();
  bitisKatmani.classList.add("gizli");
  yilan = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  yon = { x: 1, y: 0 };
  skor = 0;
  oyunBitti = false;
  skorEl.textContent = "0";
  agizAcikTick = 0;

  renkKilitli = false;
  document
    .querySelectorAll(".renk-secenegi")
    .forEach((el) => el.classList.remove("kilitli"));

  yem = rastgeleYemUret();
  ciz();
}

function renkSeciciyiOlustur() {
  const alan = document.getElementById("renk-secici-alan");
  RENK_SECENEKLERI.forEach((renk, index) => {
    const daire = document.createElement("div");
    daire.className = "renk-secenegi" + (index === 0 ? " secili" : "");
    daire.style.background = renk;
    daire.addEventListener("click", () => {
      if (renkKilitli) return;
      yilanRengi = renk;
      document
        .querySelectorAll(".renk-secenegi")
        .forEach((el) => el.classList.remove("secili"));
      daire.classList.add("secili");
      renkKilitli = true;
      document
        .querySelectorAll(".renk-secenegi")
        .forEach((el) => el.classList.add("kilitli"));
      ciz();
    });
    alan.appendChild(daire);
  });
}

boyutSeciciEl.addEventListener("change", () => {
  boyutuUygula();
  oyunuBaslat();
});

yenidenBaslatBtn.addEventListener("click", oyunuBaslat);

function rastgeleYemUret() {
  return {
    x: Math.floor(Math.random() * IZGARA_BOYUTU),
    y: Math.floor(Math.random() * IZGARA_BOYUTU),
  };
}

document.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") {
    oyunuBaslat();
    return;
  }
  if (e.key === "ArrowUp" && yon.y === 0) yon = { x: 0, y: -1 };
  else if (e.key === "ArrowDown" && yon.y === 0) yon = { x: 0, y: 1 };
  else if (e.key === "ArrowLeft" && yon.x === 0) yon = { x: -1, y: 0 };
  else if (e.key === "ArrowRight" && yon.x === 0) yon = { x: 1, y: 0 };
});

function guncelle() {
  const eskiBas = yilan[0];
  const yeniBas = { x: eskiBas.x + yon.x, y: eskiBas.y + yon.y };

  if (
    yeniBas.x < 0 ||
    yeniBas.x >= IZGARA_BOYUTU ||
    yeniBas.y < 0 ||
    yeniBas.y >= IZGARA_BOYUTU
  ) {
    bitir();
    return;
  }

  const kendineCarpti = yilan.some(
    (parca) => parca.x === yeniBas.x && parca.y === yeniBas.y
  );
  if (kendineCarpti) {
    bitir();
    return;
  }

  yilan.unshift(yeniBas);

  const yemYendi = yeniBas.x === yem.x && yeniBas.y === yem.y;
  if (yemYendi) {
    skor += 1;
    skorEl.textContent = skor;
    skorKutusuEl.classList.remove("ziplat");
    void skorKutusuEl.offsetWidth;
    skorKutusuEl.classList.add("ziplat");
    agizAcikTick = 2;

    if (skor > rekor) {
      rekor = skor;
      rekorEl.textContent = rekor;
      localStorage.setItem("yilanRekor", rekor);
    }

    yem = rastgeleYemUret();
    yemeSesiCal();
  } else {
    yilan.pop();
  }
}

function merkez(parca) {
  return {
    x: parca.x * HUCRE_BOYUTU + HUCRE_BOYUTU / 2,
    y: parca.y * HUCRE_BOYUTU + HUCRE_BOYUTU / 2,
  };
}

function ciz() {
  ctx.fillStyle = "#a2d149";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#aad751";
  for (let y = 0; y < IZGARA_BOYUTU; y++) {
    for (let x = 0; x < IZGARA_BOYUTU; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillRect(
          x * HUCRE_BOYUTU,
          y * HUCRE_BOYUTU,
          HUCRE_BOYUTU,
          HUCRE_BOYUTU
        );
      }
    }
  }

  const yemMerkezX = yem.x * HUCRE_BOYUTU + HUCRE_BOYUTU / 2;
  const yemMerkezY = yem.y * HUCRE_BOYUTU + HUCRE_BOYUTU / 2;
  ctx.fillStyle = "#e74c3c";
  ctx.beginPath();
  ctx.arc(yemMerkezX, yemMerkezY, HUCRE_BOYUTU / 2 - 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(yemMerkezX - 1, yemMerkezY - HUCRE_BOYUTU / 2, 2, 5);

  if (yilan.length > 1) {
    ctx.beginPath();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = HUCRE_BOYUTU - 4;
    ctx.strokeStyle = yilanRengi;

    const ilkMerkez = merkez(yilan[0]);
    ctx.moveTo(ilkMerkez.x, ilkMerkez.y);
    for (let i = 1; i < yilan.length; i++) {
      const m = merkez(yilan[i]);
      ctx.lineTo(m.x, m.y);
    }
    ctx.stroke();
  }

  const kafaMerkez = merkez(yilan[0]);
  ctx.fillStyle = yilanRengi;
  ctx.beginPath();
  ctx.arc(kafaMerkez.x, kafaMerkez.y, HUCRE_BOYUTU / 2 - 1, 0, Math.PI * 2);
  ctx.fill();

  if (agizAcikTick > 0) {
    ciziAgiz(kafaMerkez);
  } else if (dilGorunur) {
    ciziDil(kafaMerkez);
  }

  ciziGozler(kafaMerkez);
}

function ciziDil(kafaMerkez) {
  const uzunluk = 10;
  let ucX = kafaMerkez.x;
  let ucY = kafaMerkez.y;

  if (yon.x === 1) ucX += HUCRE_BOYUTU / 2 + uzunluk;
  else if (yon.x === -1) ucX -= HUCRE_BOYUTU / 2 + uzunluk;
  else if (yon.y === 1) ucY += HUCRE_BOYUTU / 2 + uzunluk;
  else if (yon.y === -1) ucY -= HUCRE_BOYUTU / 2 + uzunluk;

  const baslangicX = kafaMerkez.x + yon.x * (HUCRE_BOYUTU / 2);
  const baslangicY = kafaMerkez.y + yon.y * (HUCRE_BOYUTU / 2);

  ctx.strokeStyle = "#c0392b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(baslangicX, baslangicY);
  ctx.lineTo(ucX, ucY);
  ctx.stroke();

  const catalUzunluk = 4;
  if (yon.x !== 0) {
    ctx.beginPath();
    ctx.moveTo(ucX, ucY);
    ctx.lineTo(ucX + yon.x * 2, ucY - catalUzunluk);
    ctx.moveTo(ucX, ucY);
    ctx.lineTo(ucX + yon.x * 2, ucY + catalUzunluk);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(ucX, ucY);
    ctx.lineTo(ucX - catalUzunluk, ucY + yon.y * 2);
    ctx.moveTo(ucX, ucY);
    ctx.lineTo(ucX + catalUzunluk, ucY + yon.y * 2);
    ctx.stroke();
  }
}

function ciziAgiz(kafaMerkez) {
  const yaricap = HUCRE_BOYUTU / 2 - 1;

  let aci = 0;
  if (yon.x === 1) aci = 0;
  else if (yon.x === -1) aci = Math.PI;
  else if (yon.y === 1) aci = Math.PI / 2;
  else if (yon.y === -1) aci = -Math.PI / 2;

  ctx.save();
  ctx.translate(kafaMerkez.x, kafaMerkez.y);
  ctx.rotate(aci);

  ctx.fillStyle = "#6b1a1a";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, yaricap, -0.75, 0.75);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function ciziGozler(kafaMerkez) {
  const kaydirma = 5;
  let goz1 = { x: kafaMerkez.x, y: kafaMerkez.y };
  let goz2 = { x: kafaMerkez.x, y: kafaMerkez.y };

  if (yon.x === 1) {
    goz1 = { x: kafaMerkez.x + 3, y: kafaMerkez.y - kaydirma };
    goz2 = { x: kafaMerkez.x + 3, y: kafaMerkez.y + kaydirma };
  } else if (yon.x === -1) {
    goz1 = { x: kafaMerkez.x - 3, y: kafaMerkez.y - kaydirma };
    goz2 = { x: kafaMerkez.x - 3, y: kafaMerkez.y + kaydirma };
  } else if (yon.y === -1) {
    goz1 = { x: kafaMerkez.x - kaydirma, y: kafaMerkez.y - 3 };
    goz2 = { x: kafaMerkez.x + kaydirma, y: kafaMerkez.y - 3 };
  } else if (yon.y === 1) {
    goz1 = { x: kafaMerkez.x - kaydirma, y: kafaMerkez.y + 3 };
    goz2 = { x: kafaMerkez.x + kaydirma, y: kafaMerkez.y + 3 };
  }

  if (gozKirpikGorunur) {
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 1.5;
    [goz1, goz2].forEach((g) => {
      ctx.beginPath();
      ctx.moveTo(g.x - 2.5, g.y);
      ctx.lineTo(g.x + 2.5, g.y);
      ctx.stroke();
    });
    return;
  }

  ctx.fillStyle = "white";
  [goz1, goz2].forEach((g) => {
    ctx.beginPath();
    ctx.arc(g.x, g.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#1a1a1a";
  [goz1, goz2].forEach((g) => {
    ctx.beginPath();
    ctx.arc(g.x, g.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function gozKirpmaDongusu() {
  gozKirpikGorunur = true;
  setTimeout(() => {
    gozKirpikGorunur = false;
  }, 150);
  const sonrakiKirpma = 2000 + Math.random() * 3000;
  setTimeout(gozKirpmaDongusu, sonrakiKirpma);
}

function bitir() {
  oyunBitti = true;
  carpmaSesiCal();
  bitisKatmani.classList.remove("gizli");
}

function oyunDongusu() {
  if (oyunBitti) return;
  guncelle();
  if (agizAcikTick > 0) agizAcikTick--;
  ciz();
}

renkSeciciyiOlustur();
dilSeciciyiOlustur();
metinleriGuncelle();
gozKirpmaDongusu();
oyunuBaslat();
setInterval(oyunDongusu, 150);