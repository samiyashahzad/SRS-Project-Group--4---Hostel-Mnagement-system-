/* =========================================================
   APP SHELL BUILDER
   Renders sidebar nav (role-aware) + topbar + logout
   ========================================================= */

const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  rooms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10l9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M10 21v-6h4v6"/></svg>',
  applications: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>',
  fees: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>',
  mess: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2v6a2 2 0 002 2h0a2 2 0 002-2V2"/><path d="M8 10v12"/><path d="M18 2c-2 2-2 4-2 6s0 4 2 6V2z"/></svg>',
  students: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0112 0v2"/></svg>',
  staff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2 21v-1.5A5.5 5.5 0 017.5 14h3A5.5 5.5 0 0116 19.5V21"/><circle cx="18" cy="7" r="2.5"/><path d="M16 13.5c2.5.3 4 1.7 4 4V21"/></svg>',
  reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 19v-6"/><path d="M13 19v-9"/><path d="M18 19V8"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 109-9"/><path d="M3 5v7h7"/><path d="M12 7v5l4 2"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
};

const NAV_BY_ROLE = {
  Admin: [
    { key: 'dashboard', label: 'Overview', href: 'dashboard.html', icon: 'dashboard' },
    { key: 'rooms', label: 'Rooms & Floors', href: 'rooms.html', icon: 'rooms' },
    { key: 'applications', label: 'Applications', href: 'applications.html', icon: 'applications' },
    { key: 'students', label: 'Students', href: 'students.html', icon: 'students' },
    { key: 'registration', label: 'Registration', href: 'registration.html', icon: 'students' },
    { key: 'staff', label: 'Staff', href: 'staff.html', icon: 'staff' },
    { key: 'reports', label: 'Reports', href: 'reports.html', icon: 'reports' },
  ],
  Warden: [
    { key: 'dashboard', label: 'Overview', href: 'dashboard.html', icon: 'dashboard' },
    { key: 'admissions', label: 'Admissions', href: 'admissions.html', icon: 'applications' },
    { key: 'applications', label: 'Applications', href: 'applications.html', icon: 'applications' },
    { key: 'rooms', label: 'Room Map', href: 'rooms.html', icon: 'rooms' },
    { key: 'students', label: 'Residents', href: 'students.html', icon: 'students' },
  ],
  Student: [
    { key: 'dashboard', label: 'My Room', href: 'dashboard.html', icon: 'dashboard' },
    { key: 'applications', label: 'My Application', href: 'application.html', icon: 'applications' },
    { key: 'fees', label: 'Fee Payments', href: 'fees.html', icon: 'fees' },
    { key: 'mess', label: 'Mess Card', href: 'mess.html', icon: 'mess' },
  ],
  Accountant: [
    { key: 'dashboard', label: 'Overview', href: 'dashboard.html', icon: 'dashboard' },
    { key: 'fees', label: 'Fee Ledger', href: 'fees.html', icon: 'fees' },
    { key: 'reports', label: 'Reports', href: 'reports.html', icon: 'reports' },
  ],
  MessManager: [
    { key: 'dashboard', label: 'Overview', href: 'dashboard.html', icon: 'dashboard' },
    { key: 'mess', label: 'Meal Cards', href: 'mess.html', icon: 'mess' },
  ],
};

const ROLE_LABEL = {
  Admin: 'Administrator',
  Warden: 'Warden',
  Student: 'Student',
  Accountant: 'Accountant',
  MessManager: 'Mess Manager',
};

function renderShell({ activeKey, eyebrow, title, metaRight }) {
  const session = requireSession();
  if (!session) return null;

  const nav = NAV_BY_ROLE[session.Role] || [];
  const navHtml = nav.map(item => `
    <a href="${item.href}" class="${item.key === activeKey ? 'active' : ''}">
      ${ICONS[item.icon]}
      <span>${item.label}</span>
    </a>
  `).join('');

  document.getElementById('shell-root').innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="mark">University of Sargodha Hostel Management System</div>
        </div>
        <div class="sidebar-role">
          <div class="avatar">${initials(session.Name)}</div>
          <div class="who">
            <div class="name">${session.Name}</div>
            <div class="role">${ROLE_LABEL[session.Role]}</div>
          </div>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-label">Menu</div>
          ${navHtml}
        </nav>
        <div class="sidebar-foot">
          <button class="btn-logout" id="logout-btn">
            ${ICONS.out}
            <span>Sign out</span>
          </button>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div>
            <div class="eyebrow">${eyebrow || ''}</div>
            <h1>${title || ''}</h1>
          </div>
          <div class="topbar-meta">${metaRight || ''}</div>
        </header>
        <div class="content" id="page-content"></div>
      </div>
    </div>
  `;

  document.getElementById('logout-btn').addEventListener('click', () => {
    clearSession();
    window.location.href = '../login.html';
  });

  return session;
}
