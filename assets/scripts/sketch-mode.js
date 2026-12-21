(() => {
  const gallery = document.querySelector('main');
  const toggle = document.querySelector('.sketch-toggle');
  const pageLink = document.querySelector('.contact-camera');
  const labels = [...document.querySelectorAll('.lettered-label')];

  function alignLabelSelection() {
    if (!gallery.classList.contains('sketch-mode')) return;
    for (const label of labels) {
      const text = label.querySelector('.label-text');
      const drawing = label.querySelector('.handwritten-label');
      if (text.offsetWidth && drawing.offsetWidth) {
        text.style.setProperty('--selection-scale', drawing.offsetWidth / text.offsetWidth);
      }
    }
  }

  function setSketchMode(enabled) {
    gallery.classList.toggle('sketch-mode', enabled);
    toggle.setAttribute('aria-pressed', String(enabled));

    const target = new URL(pageLink.href);
    if (enabled) {
      target.searchParams.set('sketch', '1');
    } else {
      target.searchParams.delete('sketch');
    }
    pageLink.href = target.href;
    alignLabelSelection();
  }

  function restoreSketchMode() {
    setSketchMode(new URL(location.href).searchParams.get('sketch') === '1');
  }

  toggle.addEventListener('click', () => {
    const enabled = !gallery.classList.contains('sketch-mode');
    setSketchMode(enabled);
    const url = new URL(location.href);
    if (enabled) {
      url.searchParams.set('sketch', '1');
    } else {
      url.searchParams.delete('sketch');
    }
    history.replaceState(history.state, '', url);
  });

  for (const label of labels) {
    label.querySelector('img').addEventListener('load', alignLabelSelection);
  }

  window.addEventListener('resize', alignLabelSelection);
  window.addEventListener('pageshow', restoreSketchMode);
  restoreSketchMode();
})();
