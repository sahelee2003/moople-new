const catalogDialog = document.getElementById('catalog-dialog');

document.querySelectorAll('button.catalog-details').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.catalog-card');
    const duration = catalogDialog.querySelector('#catalog-dialog-duration');
    const source = catalogDialog.querySelector('#catalog-dialog-source');

    const title = card.querySelector('h3').textContent.trim();
    catalogDialog.querySelector('h2').textContent = title;
    catalogDialog.querySelector('#catalog-dialog-description').textContent = button.dataset.description;
    duration.textContent = card.querySelector('.catalog-duration')?.textContent ?? '';
    duration.hidden = !duration.textContent;
    const enquiry = new URL(card.querySelector('.catalog-apply').href);
    enquiry.searchParams.set('text', `Hi Moople, could you share the fees and syllabus for ${title}?`);
    catalogDialog.querySelector('#catalog-dialog-enquire').href = enquiry.href;
    source.hidden = !button.dataset.source;
    if (button.dataset.source) source.href = button.dataset.source;
    else source.removeAttribute('href');
    catalogDialog.showModal();
  });
});

document.querySelectorAll('.catalog-grid').forEach((track) => {
  const cards = [...track.children];
  if (cards.length < 2) return;

  track.insertAdjacentHTML('afterend', `
    <div class="catalog-swipe-controls">
      <button type="button" aria-label="Previous course">←</button>
      <span aria-live="polite" aria-atomic="true"></span>
      <button type="button" aria-label="Next course">→</button>
    </div>
  `);

  const controls = track.nextElementSibling;
  const [previous, next] = controls.querySelectorAll('button');
  const status = controls.querySelector('span');
  const step = () => cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  const current = () => Math.min(cards.length - 1, Math.max(0, Math.round(track.scrollLeft / step())));

  function updateControls() {
    const index = current();
    const label = `${index + 1} / ${cards.length}`;
    if (status.textContent !== label) status.textContent = label;
    previous.setAttribute('aria-disabled', index === 0);
    next.setAttribute('aria-disabled', index === cards.length - 1);
  }

  function goToCourse(direction) {
    const index = current() + direction;
    if (index < 0 || index >= cards.length) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: step() * index, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  previous.addEventListener('click', () => goToCourse(-1));
  next.addEventListener('click', () => goToCourse(1));
  track.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  updateControls();
});
