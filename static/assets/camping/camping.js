const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('.menu-toggle');
const mainNavigation = document.querySelector('.main-nav');
const situationTabs = [...document.querySelectorAll('.situation-tab')];
const situationPanel = document.querySelector('#situation-panel');
const situationScreen = document.querySelector('[data-situation-screen]');
const situationAnswers = [...document.querySelectorAll('.situation-answer')];
const adminTabs = [...document.querySelectorAll('.admin-tab')];
const adminScreen = document.querySelector('[data-admin-screen]');
const adminCaption = document.querySelector('[data-admin-caption]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const menuLabels = document.documentElement.lang === 'en' ? { open: 'Open the menu', close: 'Close the menu' } : { open: 'Ouvrir le menu', close: 'Fermer le menu' };

document.documentElement.classList.add('motion-ready');

const closeMenu = () => {
  mainNavigation?.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  const label = menuToggle?.querySelector('.sr-only');
  if (label) label.textContent = menuLabels.open;
};

const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 10);

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuToggle?.addEventListener('click', () => {
  const isOpen = mainNavigation.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.querySelector('.sr-only').textContent = isOpen ? menuLabels.close : menuLabels.open;
});

mainNavigation?.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

const selectSituation = (tab) => {
  situationTabs.forEach((item) => {
    const isActive = item === tab;
    item.classList.toggle('active', isActive);
    item.setAttribute('aria-selected', String(isActive));
    item.tabIndex = isActive ? 0 : -1;
  });

  situationScreen?.classList.add('changing');
  window.setTimeout(() => {
    if (situationScreen) {
      situationScreen.src = tab.dataset.src;
      situationScreen.alt = tab.dataset.alt;
      situationScreen.classList.remove('changing');
    }
  }, reducedMotion.matches ? 0 : 170);

  // les quatre réponses occupent la même place : seule la visibilité change, la hauteur du bloc reste fixe
  situationAnswers.forEach((answer) => answer.classList.toggle('is-active', answer.dataset.answerFor === tab.id));
  situationPanel?.setAttribute('aria-labelledby', tab.id);
};

situationTabs.forEach((tab) => {
  tab.addEventListener('click', () => selectSituation(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = situationTabs.indexOf(tab);
    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = situationTabs.length - 1;
    else nextIndex = (nextIndex + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + situationTabs.length) % situationTabs.length;
    situationTabs[nextIndex].focus();
    selectSituation(situationTabs[nextIndex]);
  });
});

const selectAdminScreen = (tab) => {
  adminTabs.forEach((item) => {
    const isActive = item === tab;
    item.classList.toggle('active', isActive);
    item.setAttribute('aria-selected', String(isActive));
    item.tabIndex = isActive ? 0 : -1;
  });

  adminScreen?.classList.add('changing');
  window.setTimeout(() => {
    if (adminScreen) {
      adminScreen.src = tab.dataset.src;
      adminScreen.alt = tab.dataset.alt;
      adminScreen.classList.remove('changing');
    }
  }, reducedMotion.matches ? 0 : 170);
  if (adminCaption) adminCaption.textContent = tab.dataset.caption;
};

adminTabs.forEach((tab) => {
  tab.addEventListener('click', () => selectAdminScreen(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = adminTabs.indexOf(tab);
    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = adminTabs.length - 1;
    else nextIndex = (nextIndex + (event.key === 'ArrowRight' ? 1 : -1) + adminTabs.length) % adminTabs.length;
    adminTabs[nextIndex].focus();
    selectAdminScreen(adminTabs[nextIndex]);
  });
});

const heroPhones = document.querySelector('.hero-phones');
window.requestAnimationFrame(() => heroPhones?.classList.add('is-ready'));

const revealItems = [...document.querySelectorAll('.reveal')];
if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  revealItems.forEach((item) => revealObserver.observe(item));
}

// Tiroirs « Comment ? » : Échap referme le tiroir ouvert et rend le focus à son bouton.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const open = event.target.closest?.('.feature-how[open]');
  if (!open) return;
  open.open = false;
  open.querySelector('summary')?.focus();
});

// Barre d'appel mobile : visible une fois les boutons du hero dépassés, masquée sur la section contact et le pied de page.
const mobileCta = document.querySelector('[data-mobile-cta]');
const heroActions = document.querySelector('.hero-actions');
if (mobileCta && heroActions && 'IntersectionObserver' in window) {
  const hideZones = [document.querySelector('#contact'), document.querySelector('.site-footer')].filter(Boolean);
  const state = { heroVisible: true, inHideZone: new Set() };
  const render = () => { mobileCta.hidden = state.heroVisible || state.inHideZone.size > 0; };
  new IntersectionObserver(([entry]) => {
    state.heroVisible = entry.isIntersecting || entry.boundingClientRect.top > 0;
    render();
  }).observe(heroActions);
  const zoneObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? state.inHideZone.add(entry.target) : state.inHideZone.delete(entry.target)));
    render();
  });
  hideZones.forEach((zone) => zoneObserver.observe(zone));
}

// Soleil du hero : il suit discrètement la souris (souris uniquement, et jamais si les animations sont réduites).
const heroSection = document.querySelector('.hero');
const heroSun = document.querySelector('.orb-sand');
if (heroSection && heroSun && !reducedMotion.matches && window.matchMedia('(pointer: fine)').matches) {
  let sunFrame = 0;
  heroSection.addEventListener('pointermove', (event) => {
    if (sunFrame) return;
    sunFrame = window.requestAnimationFrame(() => {
      sunFrame = 0;
      const box = heroSection.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      heroSun.style.transform = `translate(${(x * 40).toFixed(1)}px, ${(y * 30).toFixed(1)}px)`;
    });
  });
  heroSection.addEventListener('pointerleave', () => { heroSun.style.transform = ''; });
}
