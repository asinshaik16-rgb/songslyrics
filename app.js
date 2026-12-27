const $ = id => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let custom = load("custom", []);
let marks = load("marks", []);
let current = null;
let onlySaved = false;
const all = () => [...SONGS, ...custom];

function renderList() {
  const q = $("search").value.trim().toLowerCase();
  const found = all().filter(s =>
    (!onlySaved || marks.includes(s.id)) &&
    `${s.title} ${s.by}`.toLowerCase().includes(q));
  $("list").replaceChildren(...found.map(s => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.textContent = (marks.includes(s.id) ? "★ " : "") + s.title;
    b.onclick = () => show(s);
    li.append(b);
    return li;
  }));
  if (!found.length) {
    $("list").textContent = onlySaved ? "No bookmarks match." : "No match. Add the song below.";
  } else if (q) show(found[0]);
}

function show(song) {
  current = song;
  $("title").textContent = song.title;
  $("by").textContent = song.by;
  $("lyrics").textContent = song[$("lang").value] || "No lyrics saved in this language yet.";
  $("actions").hidden = false;
  $("mark").textContent = marks.includes(song.id) ? "Remove bookmark" : "Bookmark";
}

$("search").oninput = renderList;
$("lang").onchange = () => { save("lang", $("lang").value); if (current) show(current); };
$("allBtn").onclick = () => { onlySaved = false; renderList(); };
$("savedBtn").onclick = () => { onlySaved = true; renderList(); };

$("mark").onclick = () => {
  marks = marks.includes(current.id) ? marks.filter(i => i !== current.id) : [...marks, current.id];
  save("marks", marks);
  show(current);
  renderList();
};

$("download").onclick = () => {
  const text = `${current.title}\n${current.by}\n\n${$("lyrics").textContent}`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = `${current.title}-${$("lang").value}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

$("addForm").onsubmit = e => {
  e.preventDefault();
  const song = { id: "c" + Date.now(), ...Object.fromEntries(new FormData(e.target)) };
  custom.push(song);
  save("custom", custom);
  e.target.reset();
  renderList();
  show(song);
};

// Geometric background: rangoli rings, diamonds and triangles
function drawArt() {
  const w = innerWidth, h = innerHeight;
  const colors = ["#e0218a", "#f2a900", "#008c7e", "#4b2a85"];
  let out = "";
  for (let y = 0, n = 0; y < h + 160; y += 160) {
    for (let x = 0; x < w + 160; x += 160, n++) {
      const c = colors[n % 4];
      const cx = x + (y / 160 % 2) * 80;
      const shapes = [
        `<circle r="34"/><circle r="22"/><circle r="8" fill="${c}"/>`,
        `<rect x="-24" y="-24" width="48" height="48"/><rect x="-24" y="-24" width="48" height="48" transform="rotate(45)"/>`,
        `<path d="M0-32L30 22H-30Z M0 32L-30-22H30Z"/>`,
        `<path d="M-36 0Q0-34 36 0Q0 34-36 0Z M0-36Q34 0 0 36Q-34 0 0-36Z"/>`
      ];
      out += `<g transform="translate(${cx} ${y}) rotate(${n * 17})" stroke="${c}">${shapes[(n + y / 160) % 4]}</g>`;
    }
  }
  $("art").innerHTML = `<g fill="none" stroke-width="2">${out}</g>`;
}

$("lang").value = load("lang", "en");
addEventListener("resize", drawArt);
drawArt();
renderList();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
