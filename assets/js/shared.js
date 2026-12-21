// ============================================================
//  Shared behaviour — theme, sidebar, injected top nav
// ============================================================

// --- Primary navigation (injected once, site-wide) ---
// Grouped so the top nav matches the sidebar's Overview / Proof of Work /
// Craft & Thinking / Reading & Influences structure exactly.
const NAV_GROUPS = [
  { label: 'Overview', items: [
    { href: '/profile',          label: 'Profile' },
    { href: '/career-timeline',  label: 'Career Timeline' },
  ]},
  { label: 'Proof of Work', items: [
    { href: '/proof-of-value',                          label: 'Proof of Value' },
    { href: '/projects',                    label: 'Projects' },
    { href: '/reference-prd',               label: 'Reference PRD' },
    { href: '/agent-evals',                 label: 'Agent Eval Rubrics' },
  ]},
  { label: 'Craft & Thinking', items: [
    { href: '/skills-tools', label: 'Skills & Tools' },
    { href: '/frameworks',   label: 'Frameworks' },
    { href: '/playbook',     label: 'Playbook' },
    { href: '/claude-code',  label: 'My Claude Code Stack' },
  ]},
  { label: 'Reading & Influences', items: [
    { href: '/reading-list', label: 'Reading List' },
  ]},
];

function isActivePath(path, href) {
  return path === href || (href !== '/' && path.startsWith(href + '/'));
}

(function injectNav() {
  const inner = document.querySelector('.nav-inner, .global-nav-inner');
  if (!inner || inner.querySelector('.nav-center')) return;

  const path = location.pathname.replace(/\/+$/, '') || '/';
  const center = document.createElement('div');
  center.className = 'nav-center';
  center.innerHTML = NAV_GROUPS.map((group, index) => {
    const groupActive = group.items.some(i => isActivePath(path, i.href));
    const itemsHtml = group.items.map(i => {
      const active = isActivePath(path, i.href);
      const cls = ['nav-group-item', i.sub && 'nav-group-item--sub', active && 'active'].filter(Boolean).join(' ');
      return `<a class="${cls}" href="${i.href}"${path === i.href ? ' aria-current="page"' : ''}>${i.label}</a>`;
    }).join('');
    return `
      <div class="nav-group">
        <button type="button" class="nav-center-link nav-group-trigger${groupActive ? ' active' : ''}" aria-controls="nav-group-${index}" aria-expanded="false">
          ${group.label}
          <svg class="nav-group-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="nav-group-menu" id="nav-group-${index}">${itemsHtml}</div>
      </div>`;
  }).join('');

  const right = inner.querySelector('.nav-right, .global-nav-actions');
  right ? inner.insertBefore(center, right) : inner.appendChild(center);

  let openGroup = null;
  let pinned = false;

  function showGroup(group) {
    if (openGroup === group) return;
    if (openGroup) {
      openGroup.classList.remove('open');
      openGroup.querySelector('button').setAttribute('aria-expanded', 'false');
    }
    pinned = false;
    openGroup = group;
    if (group) {
      group.classList.add('open');
      group.querySelector('button').setAttribute('aria-expanded', 'true');
    }
  }

  center.querySelectorAll('.nav-group').forEach(group => {
    const button = group.querySelector('button');
    group.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && !center.contains(document.activeElement)) showGroup(group);
    });
    group.addEventListener('pointerleave', () => {
      if (openGroup === group && !pinned && !group.contains(document.activeElement)) showGroup(null);
    });
    button.addEventListener('click', () => {
      if (openGroup === group && pinned) showGroup(null);
      else {
        showGroup(group);
        pinned = true;
      }
    });
    group.addEventListener('focusout', e => {
      if (openGroup === group && !group.contains(e.relatedTarget)) showGroup(null);
    });
  });
  document.addEventListener('click', e => {
    if (!center.contains(e.target)) showGroup(null);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && openGroup) {
      if (openGroup.contains(document.activeElement)) openGroup.querySelector('button').focus();
      showGroup(null);
    }
  });
  window.addEventListener('pageshow', () => showGroup(null));

  // Highlight the matching sidebar link too
  document.querySelectorAll('.sidebar-link').forEach(a => {
    const href = (a.getAttribute('href') || '').replace(/\/+$/, '');
    a.classList.toggle('active', Boolean(href && isActivePath(path, href)));
    if (href === path) a.setAttribute('aria-current', 'page');
  });
})();

// --- Nav shadow on scroll ---
(function navScroll() {
  const nav = document.querySelector('nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// --- Sidebar ---
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebar-overlay');
const sidebarToggle = document.getElementById('sidebar-toggle');

if (sidebar && overlay && sidebarToggle) {
  const close = document.createElement('button');
  close.className = 'sidebar-close';
  close.type = 'button';
  close.textContent = 'Close navigation';
  sidebar.prepend(close);
  sidebar.setAttribute('role', 'dialog');
  sidebar.setAttribute('aria-label', 'Site navigation');
  sidebar.setAttribute('aria-modal', 'true');
  sidebar.inert = true;
  sidebarToggle.setAttribute('aria-controls', sidebar.id);
  sidebarToggle.setAttribute('aria-expanded', 'false');
  sidebarToggle.setAttribute('aria-label', 'Open navigation');

  let background = [];
  function closeSidebar() {
    if (sidebar.inert) return;
    background.forEach(el => { el.inert = false; });
    background = [];
    document.body.classList.remove('navigation-open');
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    sidebarToggle.setAttribute('aria-expanded', 'false');
    sidebarToggle.focus({ preventScroll: true });
    sidebar.inert = true;
  }

  sidebarToggle.addEventListener('click', () => {
    sidebar.inert = false;
    sidebar.classList.add('open');
    sidebar.scrollTop = 0;
    overlay.classList.add('visible');
    document.body.classList.add('navigation-open');
    sidebarToggle.setAttribute('aria-expanded', 'true');
    background = Array.from(document.body.children).filter(el =>
      el !== sidebar && el !== overlay && !el.inert && !el.matches('script, style'));
    background.forEach(el => { el.inert = true; });
    close.focus({ preventScroll: true });
  });
  close.addEventListener('click', closeSidebar);
  overlay.addEventListener('click', closeSidebar);
  sidebar.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSidebar();
    if (e.key !== 'Tab') return;
    const last = Array.from(sidebar.querySelectorAll('a[href]')).at(-1);
    if (e.shiftKey && document.activeElement === close) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      close.focus();
    }
  });
  window.addEventListener('pageshow', closeSidebar);
}

const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  function showTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-label', 'Dark mode');
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    themeToggle.title = theme === 'dark' ? 'Use light mode' : 'Use dark mode';
  }
  function restoreTheme() {
    try {
      showTheme(localStorage.getItem('artisan-theme') === 'dark' ? 'dark' : 'light');
    } catch {
      showTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    }
  }
  restoreTheme();
  window.addEventListener('pageshow', restoreTheme);
  window.addEventListener('storage', e => {
    if (e.key === 'artisan-theme' || e.key === null) restoreTheme();
  });
  themeToggle.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    showTheme(theme);
    try { localStorage.setItem('artisan-theme', theme); } catch { /* Storage may be disabled. */ }
  });
}
