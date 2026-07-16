/* ===================================================================
   HopeBridge — Admin shared layout: sidebar + topbar
=================================================================== */
(function () {
  const NAV_ITEMS = [
    { label: "Dashboard", href: "admin-dashboard.html", icon: "&#128202;" },
    { label: "Applications", href: "admin-applications.html", icon: "&#128196;" },
    { label: "Donations", href: "admin-donations.html", icon: "&#128176;" },
    { label: "Users", href: "admin-users.html", icon: "&#128101;" },
  ];

  function currentPage() {
    return window.location.pathname.split("/").pop();
  }

  function renderAdminShell(pageTitle) {
    const mount = document.getElementById("admin-shell");
    if (!mount) return;
    const page = currentPage();
    const admin = HBAdmin.currentAdmin();

    const links = NAV_ITEMS.map(
      item => `<a href="${item.href}" class="${page === item.href ? "active" : ""}">
                 <span class="icon">${item.icon}</span> ${item.label}
               </a>`
    ).join("");

    mount.innerHTML = `
      <aside class="admin-sidebar" id="admin-sidebar">
        <div class="admin-brand">
          <span class="brand-mark" style="width:34px;height:34px;">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:20px;height:20px;">
              <circle cx="7" cy="7" r="3" stroke="white" stroke-width="1.8"/>
              <circle cx="17" cy="7" r="3" stroke="white" stroke-width="1.8"/>
              <path d="M2 20c0-3 2.5-5 5-5s5 2 5 5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
              <path d="M12 20c0-3 2.5-5 5-5s5 2 5 5" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </span>
          <span class="admin-brand-name">Hope<span>Bridge</span></span>
        </div>
        <div class="admin-tag">Admin Panel</div>
        <nav class="admin-nav">${links}</nav>
        <div class="admin-sidebar-foot">
          <a href="index.html" style="color:rgba(255,255,255,.55);"><span class="icon">&#8592;</span> Back to site</a>
          <a href="#" id="admin-logout-btn"><span class="icon">&#9211;</span> Logout</a>
        </div>
      </aside>
      <div class="admin-sidebar-backdrop" id="admin-sidebar-backdrop"></div>
      <div class="admin-main">
        <div class="admin-topbar">
          <div style="display:flex; align-items:center;">
            <button class="admin-menu-toggle" id="admin-menu-toggle" aria-label="Toggle menu">&#9776;</button>
            <h1>${pageTitle}</h1>
          </div>
          <div class="nav-user">
            <div class="nav-avatar">${admin ? admin.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "A"}</div>
            <span class="nav-user-name">${admin ? admin.name : "Admin"}</span>
          </div>
        </div>
        <div class="admin-content" id="admin-content"></div>
      </div>`;

    document.getElementById("admin-logout-btn").addEventListener("click", (e) => {
      e.preventDefault();
      HBAdmin.logout();
      window.location.href = "admin-login.html";
    });

    const sidebar = document.getElementById("admin-sidebar");
    const backdrop = document.getElementById("admin-sidebar-backdrop");
    const menuToggle = document.getElementById("admin-menu-toggle");
    const closeSidebar = () => { sidebar.classList.remove("open"); backdrop.classList.remove("show"); };
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      backdrop.classList.toggle("show");
    });
    backdrop.addEventListener("click", closeSidebar);
    sidebar.querySelectorAll("a").forEach(a => a.addEventListener("click", closeSidebar));
  }

  window.renderAdminShell = renderAdminShell;
})();
