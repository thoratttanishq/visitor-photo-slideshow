const form = document.querySelector('#upload-form');
const input = document.querySelector('#photos');
const preview = document.querySelector('#preview');
const statusEl = document.querySelector('#status');
const dropzone = document.querySelector('.dropzone');
let selected = [];
function setFiles(files) {
  selected = [...files]; preview.replaceChildren();
  selected.forEach(file => { const img = document.createElement('img'); img.alt = `Preview of ${file.name}`; img.src = URL.createObjectURL(file); preview.append(img); });
}
input.addEventListener('change', () => setFiles(input.files));
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragging'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragging'));
dropzone.addEventListener('drop', e => { e.preventDefault(); dropzone.classList.remove('dragging'); setFiles(e.dataTransfer.files); });
const toData = file => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({ type: file.type, data: reader.result }); reader.onerror = reject; reader.readAsDataURL(file); });
form.addEventListener('submit', async event => {
  event.preventDefault(); statusEl.textContent = '';
  if (selected.length < 1 || selected.length > 10) { statusEl.textContent = 'Choose between 1 and 10 photos.'; return; }
  if (selected.some(file => file.size > 8 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type))) { statusEl.textContent = 'Use JPG, PNG, or WebP images under 8 MB each.'; return; }
  const button = form.querySelector('button[type=submit]'); button.disabled = true; button.textContent = 'Adding your photos…';
  try {
    const photos = await Promise.all(selected.map(toData));
    const response = await fetch('/api/uploads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: document.querySelector('#visitor-name').value, consent: document.querySelector('#consent').checked, photos }) });
    const result = await response.json(); if (!response.ok) throw new Error(result.error);
    statusEl.textContent = 'Your photos are on the wall. Welcome back!'; form.reset(); setFiles([]); await loadWall();
  } catch (error) { statusEl.textContent = error.message || 'Upload failed. Please try again.'; }
  finally { button.disabled = false; button.innerHTML = 'Share with everyone <span>↗</span>'; }
});
async function loadWall() {
  const wall = document.querySelector('#wall');
  try { const response = await fetch('/api/visitors'); const people = await response.json(); wall.replaceChildren();
    people.flatMap(person => person.photos.map(photo => ({ ...photo, name: person.name }))).slice(-8).reverse().forEach(photo => {
      const card = document.createElement('article'); card.className = 'wall-card'; const image = document.createElement('img'); image.src = photo.url; image.alt = `Photo shared by ${photo.name}`; const name = document.createElement('span'); name.textContent = photo.name; card.append(image, name); wall.append(card);
    });
    if (!wall.children.length) wall.innerHTML = '<p>Be the first to add a memory to the wall.</p>';
  } catch { wall.textContent = 'The shared wall is unavailable right now.'; }
}
loadWall();
