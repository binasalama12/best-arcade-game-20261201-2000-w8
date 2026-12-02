// input.js — keyboard + mouse state, Enter/R restart, P pause.
export function makeInput(canvas) {
  const st = { left: false, right: false, mouseX: null, enter: false, restart: false, pause: false, clicked: false };
  const keys = {};
  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Enter') st.enter = true;
    if (e.code === 'KeyR') st.restart = true;
    if (e.code === 'KeyP') st.pause = true;
    if (['ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    sync();
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; sync(); });
  function sync() { st.left = !!(keys.ArrowLeft || keys.KeyA); st.right = !!(keys.ArrowRight || keys.KeyD); }
  canvas.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); st.mouseX = (e.clientX - r.left) / r.width * 1280; });
  canvas.addEventListener('mousedown', () => { st.clicked = true; st.enter = true; });
  return { state: st, consume(name) { const v = st[name]; st[name] = false; return v; } };
}
