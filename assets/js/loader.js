/* Loading screen: shows only on the first page of a visit. */
(() => {
  try { if (sessionStorage.getItem("ayyan-loaded")) return; sessionStorage.setItem("ayyan-loaded", "1"); } catch (e) { return; }
  const box = document.createElement("div");
  box.id = "loader";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<style>#loader{position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:22px;background:#f3e8d4;color:#1e2548;font:700 18px Georgia,serif;transition:transform .6s cubic-bezier(.7,0,.2,1)}#loader.out{transform:translateY(-100%)}#loader b{display:grid;place-items:center;width:88px;height:88px;border-radius:50%;border:3px solid #1e2548;background:#f6c551;box-shadow:6px 6px 0 #f0836a;font-size:52px;animation:ldj .7s ease-in-out infinite alternate}#loader i{display:block;width:160px;height:8px;border-radius:9px;background:#1e254822;overflow:hidden}#loader i::after{content:"";display:block;height:100%;background:#f0836a;transform-origin:left;animation:ldb 1.4s ease-out forwards}@keyframes ldj{to{transform:translateY(-18px) rotate(8deg)}}@keyframes ldb{from{transform:scaleX(0)}}</style><b>A.</b><i></i><span>Getting things ready...</span>';
  document.documentElement.appendChild(box);
  const start = Date.now();
  let done = false;
  const hide = () => {
    if (done) return; done = true;
    setTimeout(() => { box.classList.add("out"); setTimeout(() => box.remove(), 700); }, Math.max(0, 1400 - (Date.now() - start)));
  };
  addEventListener("load", hide);
  setTimeout(hide, 5000);
})();
