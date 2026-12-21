const gallery = document.querySelector('main');
const stage = gallery.querySelector('.photo-stage');
const photos = [...stage.querySelectorAll('figure')];
const email = document.querySelector('.contact-email');
const handwrittenEmail = document.querySelector('.contact-handwritten');
const emailLabel = handwrittenEmail.closest('.lettered-label');

function updateEmailLettering() {
  emailLabel.classList.toggle('lettering-ready', handwrittenEmail.complete && handwrittenEmail.naturalWidth > 0);
}

handwrittenEmail.addEventListener('load', updateEmailLettering);
handwrittenEmail.addEventListener('error', updateEmailLettering);
updateEmailLettering();
for (const photo of photos) {
  const original = photo.querySelector('img');
  const glow = original.cloneNode();
  glow.className = 'photo-glow';
  glow.alt = '';
  glow.setAttribute('aria-hidden', 'true');
  original.after(glow);
}

const stops = [...gallery.querySelectorAll('.photo-stops div')];
const [previous, next] = stage.querySelectorAll('.photo-controls button');
const touchNavigation = window.matchMedia('(pointer: coarse)');
let active = 0;
let viewportWidth = window.innerWidth;
let viewportHeight = window.innerHeight;
let touchStart = null;

function renderPhoto(index) {
  if (index === active) return;
  active = index;
  photos.forEach((photo, i) => photo.setAttribute('aria-hidden', String(i !== active)));
  previous.setAttribute('aria-disabled', String(active === 0));
  next.setAttribute('aria-disabled', String(active === photos.length - 1));
  email.textContent = active === 2 ? 'shamitd@stanford.edu' : 'shamit.dsouza@gmail.com';
  emailLabel.classList.toggle('stanford-email', active === 2);
  handwrittenEmail.src = active === 2
    ? 'assets/lettering/email-stanford.png'
    : 'assets/lettering/email-personal.png';
  updateEmailLettering();
}

function updatePhoto() {
  if (touchNavigation.matches) return;
  const scroll = -gallery.getBoundingClientRect().top;
  const nearest = stops.reduce((nearest, stop, index) =>
    Math.abs(stop.offsetTop - scroll) < Math.abs(stops[nearest].offsetTop - scroll)
      ? index : nearest, 0);
  renderPhoto(nearest);
}

function scrollToPhoto(index) {
  window.scrollTo({ top: window.scrollY + gallery.getBoundingClientRect().top + stops[index].offsetTop });
}

function movePhoto(direction) {
  const index = active + direction;
  if (index < 0 || index >= photos.length) return;
  if (touchNavigation.matches) {
    renderPhoto(index);
  } else {
    scrollToPhoto(index);
    updatePhoto();
  }
}

gallery.addEventListener('touchstart', event => {
  touchStart = null;
  if (!touchNavigation.matches || event.touches.length !== 1 ||
      event.target.closest('button, a, figcaption')) return;
  const touch = event.touches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

gallery.addEventListener('touchend', event => {
  if (!touchStart || event.touches.length || event.changedTouches.length !== 1) {
    touchStart = null;
    return;
  }
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  touchStart = null;
  const distance = Math.abs(dx) > Math.abs(dy) ? dx : dy;
  if (Math.abs(distance) >= 45) movePhoto(distance < 0 ? 1 : -1);
}, { passive: true });

gallery.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

previous.addEventListener('click', () => movePhoto(-1));
next.addEventListener('click', () => movePhoto(1));
window.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault();
      movePhoto(-1);
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault();
      movePhoto(1);
      break;
  }
});
function restorePhotoOnResize() {
  if (viewportWidth === window.innerWidth && viewportHeight === window.innerHeight) return;
  viewportWidth = window.innerWidth;
  viewportHeight = window.innerHeight;
  if (!touchNavigation.matches) scrollToPhoto(active);
}

window.addEventListener('scroll', () => {
  if (touchNavigation.matches ||
      viewportWidth !== window.innerWidth || viewportHeight !== window.innerHeight) return;
  updatePhoto();
}, { passive: true });
window.addEventListener('resize', restorePhotoOnResize);
touchNavigation.addEventListener('change', () => {
  if (!touchNavigation.matches) scrollToPhoto(active);
});
window.addEventListener('pageshow', updatePhoto);
updatePhoto();
