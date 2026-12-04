/* ===== Settings: change the launch date here (local time) ===== */
const LAUNCH_DATE = new Date("2027-01-01T10:00:00+06:00");

/* ===== Countdown (Bengali numerals) ===== */
const bn = (n) =>
  String(n)
    .padStart(2, "0")
    .replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const el = (id) => document.getElementById(id);
const box = el("count");
function tick() {
  let t = Math.max(0, LAUNCH_DATE - Date.now());
  if (t === 0) {
    box.classList.add("live");
    box.textContent = "এখন লাইভ!";
    return false;
  }
  const s = Math.floor(t / 1000);
  el("d").textContent = bn(Math.floor(s / 86400));
  el("h").textContent = bn(Math.floor((s % 86400) / 3600));
  el("m").textContent = bn(Math.floor((s % 3600) / 60));
  el("s").textContent = bn(s % 60);
  return true;
}
if (tick()) {
  const id = setInterval(() => tick() || clearInterval(id), 1000);
}

/* ===== Starfield with drifting stars + shooting stars ===== */
const cv = el("sky"),
  cx = cv.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W,
  H,
  stars = [],
  shoots = [],
  mx = 0,
  my = 0;
function size() {
  const r = devicePixelRatio || 1;
  W = cv.width = innerWidth * r;
  H = cv.height = innerHeight * r;
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.scale(r, r);
  W = innerWidth;
  H = innerHeight;
  stars = Array.from(
    { length: Math.min(160, Math.floor((W * H) / 9000)) },
    () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      z: Math.random() * 0.8 + 0.2,
      p: Math.random() * 6.28,
      gold: Math.random() < 0.25,
    }),
  );
}
addEventListener("resize", size);
size();
addEventListener("pointermove", (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
  const b = el("banner");
  b.style.setProperty("--ry", mx * 6 + "deg");
  b.style.setProperty("--rx", -my * 5 + "deg");
});
function frame(t) {
  cx.clearRect(0, 0, W, H);
  for (const s of stars) {
    s.y -= 0.06 * s.z;
    if (s.y < -2) {
      s.y = H + 2;
      s.x = Math.random() * W;
    }
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t / 1100 + s.p));
    cx.fillStyle =
      (s.gold ? "rgba(210,168,90," : "rgba(241,230,201,") + a + ")";
    cx.beginPath();
    cx.arc(s.x - mx * 30 * s.z, s.y - my * 30 * s.z, s.z * 1.6, 0, 6.28);
    cx.fill();
  }
  if (Math.random() < 0.004)
    shoots.push({ x: Math.random() * W, y: Math.random() * H * 0.5, l: 0 });
  shoots = shoots.filter((s) => s.l < 1);
  for (const s of shoots) {
    s.l += 0.02;
    const x = s.x + s.l * 260,
      y = s.y + s.l * 120;
    const g = cx.createLinearGradient(x - 90, y - 42, x, y);
    g.addColorStop(0, "rgba(210,168,90,0)");
    g.addColorStop(1, "rgba(241,230,201," + (1 - s.l) + ")");
    cx.strokeStyle = g;
    cx.lineWidth = 2;
    cx.beginPath();
    cx.moveTo(x - 90, y - 42);
    cx.lineTo(x, y);
    cx.stroke();
  }
  if (!reduce) requestAnimationFrame(frame);
}
reduce ? frame(0) : requestAnimationFrame(frame);
