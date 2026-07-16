/* ===================================================================
   HopeBridge — admin-users.html logic
   Suspending a user here sets status via HB.setUserStatus, which the
   shared auth.js login() function checks — a suspended user is
   blocked from logging into their own account immediately.
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const admin = HBAdmin.requireAdminAuth();
  if (!admin) return;

  renderAdminShell("Users");

  const content = document.getElementById("admin-content");
  content.innerHTML = `
    <div class="admin-panel">
      <div class="admin-panel-head">
        <h3>All Users</h3>
        <input type="text" class="admin-search" id="user-search" placeholder="Search by name or email...">
      </div>
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Applications</th>
              <th>Donated</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="user-table-body"></tbody>
        </table>
      </div>
    </div>
  `;

  function render(filterText = "") {
    const users = HB.getAllUsers();
    const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]");
    const donations = JSON.parse(localStorage.getItem("hb_donations") || "[]");

    const tbody = document.getElementById("user-table-body");
    const filtered = users.filter(u => `${u.name} ${u.email}`.toLowerCase().includes(filterText.toLowerCase()));

    if (!filtered.length) {
      tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="7">${users.length ? "No users match your search." : "No users have registered yet."}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(u => {
      const appCount = applications.filter(a => a.userEmail === u.email).length;
      const donatedTotal = donations
        .filter(d => d.donorEmail === u.email)
        .reduce((sum, d) => sum + Number(d.amount || 0), 0);
      const isActive = u.status !== "suspended";

      return `
        <tr>
          <td>
            <strong>${escapeHtml(u.name)}</strong>
            <div style="font-size:.78rem; color:var(--text-soft);">${escapeHtml(u.email)}</div>
          </td>
          <td><span class="badge ${u.role === "donor" ? "badge-donor" : "badge-applicant"}">${escapeHtml(u.role)}</span></td>
          <td>${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
          <td>${appCount}</td>
          <td>${hbFormatCurrency(donatedTotal)}</td>
          <td><span class="badge ${isActive ? "badge-active" : "badge-suspended"}">${isActive ? "Active" : "Suspended"}</span></td>
          <td>
            <button class="icon-btn ${isActive ? "reject" : "approve"}" data-email="${escapeHtml(u.email)}" data-set="${isActive ? "suspended" : "active"}">
              ${isActive ? "Suspend" : "Reactivate"}
            </button>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("button[data-set]").forEach(btn => {
      btn.addEventListener("click", () => {
        HB.setUserStatus(btn.dataset.email, btn.dataset.set);
        hbToast(`User ${btn.dataset.set === "suspended" ? "suspended" : "reactivated"}.`, btn.dataset.set === "suspended" ? "error" : "success");
        render(document.getElementById("user-search").value);
      });
    });
  }

  document.getElementById("user-search").addEventListener("input", (e) => render(e.target.value));

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  render();
});
