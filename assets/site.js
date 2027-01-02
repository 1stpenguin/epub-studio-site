const root = document.documentElement;
const osButtons = document.querySelectorAll(".os button");
const showOs = () => osButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.os === root.dataset.os));
osButtons.forEach((b) => b.addEventListener("click", () => {
  root.dataset.os = b.dataset.os;
  try { localStorage.setItem("os", b.dataset.os); } catch (e) { /* 기억하지 못해도 된다 */ }
  showOs();
}));
showOs();

// 설명과 그림의 번호를 짝짓는다
document.querySelectorAll(".shot").forEach((shot) => {
  const light = (n) => {
    shot.classList.toggle("lit", !!n);
    shot.querySelectorAll("[data-n]").forEach((el) => el.classList.toggle("on", el.dataset.n === n));
  };
  shot.querySelectorAll("[data-n]").forEach((el) => {
    el.addEventListener("mouseenter", () => light(el.dataset.n));
    el.addEventListener("mouseleave", () => light(null));
  });
});

// 그림 크게 보기
const big = document.getElementById("big");
document.querySelectorAll(".zoom").forEach((b) => b.addEventListener("click", () => {
  big.querySelector("div").innerHTML = b.innerHTML;
  big.showModal();
}));
big.addEventListener("click", () => big.close());

// 내 컴퓨터에서 파일로 열어 볼 때만 — 주소에서 뗀 파일 이름을 되돌려 연다 (인터넷에서는 서버가 찾아 준다)
if (location.protocol === "file:") document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || a.protocol !== "file:" || /\.[a-z]+$/.test(a.pathname)) return;
  a.pathname += a.pathname.endsWith("/") ? "index.html" : ".html";
}, true);

// 키워드 검색 — 첫 화면, 제작 규칙, 사용 안내의 모든 글에서
const q = document.getElementById("q");
const hits = document.getElementById("hits");
const said = document.getElementById("found");
const base = document.body.dataset.base;
q.addEventListener("input", () => {
  const words = q.value.trim().toLowerCase().split(/[\s+]+/).filter(Boolean);
  hits.replaceChildren();
  hits.hidden = words.length === 0;
  if (!words.length) return;
  const found = window.SITE_INDEX.filter((s) => words.every((w) => `${s.title} ${s.page} ${s.text} ${s.more}`.toLowerCase().includes(w)))
    .sort((a, b) => b.title.toLowerCase().includes(words[0]) - a.title.toLowerCase().includes(words[0]));
  for (const s of found) {
    const a = document.createElement("a");
    a.href = base + s.url;
    const at = Math.max(0, s.text.toLowerCase().indexOf(words[0]) - 16);
    const title = document.createElement("b");
    title.textContent = s.title === s.page ? s.title : `${s.title} · ${s.page}`;
    const text = document.createElement("span");
    text.textContent = (at ? "…" : "") + s.text.slice(at, at + 70) + "…";
    a.append(title, text);
    a.addEventListener("click", () => { hits.hidden = true; });
    hits.append(a);
  }
  if (!found.length) hits.textContent = "찾는 내용이 없습니다. 다른 낱말로 찾아 보세요.";
  said.textContent = found.length ? `${found.length}곳을 찾았습니다` : hits.textContent;
});
document.addEventListener("click", (e) => { if (!e.target.closest(".find")) hits.hidden = true; });
document.querySelector(".find").addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || hits.hidden) return;
  e.preventDefault();
  hits.hidden = true;
  q.focus();
});

// 지금 읽는 단계를 왼쪽 목차에 표시
const links = [...document.querySelectorAll(".side-nav ol a")];
if (links.length) {
  const steps = [...document.querySelectorAll(".step")];
  // 눌러서 간 단계는 읽는 사람이 직접 움직일 때까지 그대로 둔다 (맨 아래 단계들은 화면 위까지 올라오지 못한다)
  let picked = null;
  const mark = () => {
    // 끝에 가까워질수록 기준선을 화면 아래로 내려, 마지막 단계까지 차례로 표시되게 한다
    const view = document.documentElement.clientHeight;
    const max = document.documentElement.scrollHeight - view;
    const near = max > 0 ? Math.max(0, 1 - (max - scrollY) / Math.min(view, max)) : 0;
    const line = 160 + (view - 160) * near;
    const now = picked || steps.filter((s) => s.getBoundingClientRect().top < line).pop() || steps[0];
    links.forEach((a) => a.classList.toggle("now", decodeURIComponent(a.hash.slice(1)) === now.id));
  };
  const pick = (hash) => {
    picked = steps.find((s) => s.id === decodeURIComponent(hash.slice(1))) || null;
    mark();
  };
  links.forEach((a) => a.addEventListener("click", () => pick(a.hash)));
  addEventListener("hashchange", () => pick(location.hash));
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(type, () => { picked = null; }, { passive: true });
  addEventListener("scroll", mark, { passive: true });
  if (location.hash) pick(location.hash);
  mark();
}
