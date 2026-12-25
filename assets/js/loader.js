/* Loading screen: shows only on the first page of a visit. */
(() => {
  try { if (sessionStorage.getItem("ayyan-loaded")) return; sessionStorage.setItem("ayyan-loaded", "1"); } catch (e) { return; }
  let dark = false;
  try { dark = localStorage.getItem("theme") === "dark"; } catch (e) {}
  const bg = dark ? "#1a1a1a" : "#f3e8d4";
  const fg = dark ? "#f3e8d4" : "#1e2548";
  const barBg = dark ? "rgba(243,232,212,.18)" : "rgba(30,37,72,.14)";
  const box = document.createElement("div");
  box.id = "loader";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<style>#loader{position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:18px;background:${bg};color:${fg};font:700 18px Georgia,serif;transition:transform .48s cubic-bezier(.7,0,.2,1)}#loader.out{transform:translateY(-100%)}#loader b{display:grid;place-items:center;width:78px;height:78px;border-radius:50%;border:3px solid ${fg};background:#f6c551;color:#1e2548;box-shadow:5px 5px 0 #f0836a;font-size:46px;animation:ldj .65s ease-in-out infinite alternate}#loader i{display:block;width:150px;height:7px;border-radius:9px;background:${barBg};overflow:hidden}#loader i::after{content:"";display:block;height:100%;background:#f0836a;transform-origin:left;animation:ldb .5s ease-out forwards}@keyframes ldj{to{transform:translateY(-14px) rotate(6deg)}}@keyframes ldb{from{transform:scaleX(0)}}</style><b>A.</b><i></i><span>Getting things ready...</span>`;
  document.documentElement.appendChild(box);
  const start = Date.now();
  let done = false;
  const hide = () => {
    if (done) return; done = true;
    setTimeout(() => { box.classList.add("out"); setTimeout(() => box.remove(), 550); }, Math.max(0, 500 - (Date.now() - start)));
  };
  addEventListener("load", hide);
  setTimeout(hide, 2800);
})();
