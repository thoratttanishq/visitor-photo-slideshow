const stage = document.querySelector('#stage'); const caption = document.querySelector('#caption'); const counter = document.querySelector('#counter'); const pause = document.querySelector('#pause');
let photos = []; let index = 0; let stopped = false;
async function refresh() {
  try { const res = await fetch('/api/visitors'); const visitors = await res.json(); photos = visitors.flatMap(visitor => visitor.photos.map(photo => ({ ...photo, name: visitor.name }))); }
  catch { photos = []; }
  show();
}
function show() {
  if (!photos.length) { stage.innerHTML = '<div class="empty-stage">Photos shared by visitors will appear here.<br><a href="/">Add the first photo ↗</a></div>'; caption.textContent = 'GATHERING MOMENTS'; counter.textContent = ''; return; }
  index %= photos.length; const photo = photos[index]; const image = document.createElement('img'); image.src = photo.url; image.alt = `Photo shared by ${photo.name}`; stage.replaceChildren(image); caption.textContent = photo.name.toUpperCase(); counter.textContent = `${String(index+1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}`;
}
pause.addEventListener('click', () => { stopped = !stopped; pause.textContent = stopped ? '▶' : 'Ⅱ'; pause.setAttribute('aria-label', stopped ? 'Resume slideshow' : 'Pause slideshow'); });
setInterval(() => { if (!stopped && photos.length) { index = (index + 1) % photos.length; show(); } }, 7000);
setInterval(refresh, 30000); refresh();
