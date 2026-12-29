(() => {
  const openButton = document.querySelector('.menu-toggle');
  const panel = document.querySelector('#mobile-menu');
  const closeButton = panel.querySelector('.menu-close');
  const services = panel.querySelector('.mobile-services');
  const desktop = document.querySelector('.desktop-services');
  const desktopTrigger = desktop.querySelector('summary');

  openButton.addEventListener('click', () => {
    if (panel.open) return;
    panel.showModal();
    openButton.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('mobile-nav-open');
  });
  closeButton.addEventListener('click', () => panel.close());
  panel.addEventListener('close', () => {
    openButton.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('mobile-nav-open');
    services.open = false;
  });
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) panel.close();
  });
  matchMedia('(max-width: 880px)').addEventListener('change', (event) => {
    if (!event.matches && panel.open) panel.close();
    if (event.matches) desktop.open = false;
  });
  desktop.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && desktop.open) {
      desktop.open = false;
      desktopTrigger.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!desktop.contains(event.target)) desktop.open = false;
  });
})();
