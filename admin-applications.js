/* ===================================================================
   HopeBridge — admin-applications.html logic
   Approving/Rejecting here updates hb_applications in localStorage,
   which is the same store the user's own dashboard.html reads —
   so status changes made here are immediately visible to the user.
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const admin = HBAdmin.requireAdminAuth();
  if (!admin) return;

  renderAdminShell("Applications");

  const content = document.getElementById("admin-content");
  content.innerHTML = `
    <div class="admin-panel">
      <div class="admin-panel-head">
        <h3>All Applications</h3>
        <input type="text" class="admin-search" id="app-search" placeholder="Search by name, email, or category...">
      </div>
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="app-table-body"></tbody>
        </table>
      </div>
    </div>
  `;

  function getApplications() {
    return JSON.parse(localStorage.getItem("hb_applications") || "[]");
  }
  function saveApplications(apps) {
    localStorage.setItem("hb_applications", JSON.stringify(apps));
  }

  function statusBadgeClass(status) {
    if (status === "Approved") return "badge-approved";
    if (status === "Rejected") return "badge-rejected";
    return "badge-review";
  }

  function render(filterText = "") {
    const apps = getApplications().sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    const tbody = document.getElementById("app-table-body");
    const filtered = apps.filter(a => {
      const haystack = `${a.name} ${a.userEmail} ${a.category}`.toLowerCase();
      return haystack.includes(filterText.toLowerCase());
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="6">No applications match your search.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(app => `
      <tr>
        <td>
          <strong>${escapeHtml(app.name || "—")}</strong>
          <div style="font-size:.78rem; color:var(--text-soft);">${escapeHtml(app.userEmail)}</div>
        </td>
        <td>${escapeHtml(app.category)}</td>
        <td>${hbFormatCurrency(app.amount)}</td>
        <td>${new Date(app.submittedAt).toLocaleDateString()}</td>
        <td><span class="badge ${statusBadgeClass(app.status)}">${escapeHtml(app.status)}</span></td>
        <td>
          <div class="row-actions">
            <button class="icon-btn approve" data-id="${app.id}" data-set="Approved">Approve</button>
            <button class="icon-btn reject" data-id="${app.id}" data-set="Rejected">Reject</button>
            <button class="icon-btn" data-id="${app.id}" data-set="Under Review">Reset</button>
          </div>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("button[data-set]").forEach(btn => {
      btn.addEventListener("click", () => {
        const apps = getApplications();
        const target = apps.find(a => a.id === btn.dataset.id);
        if (!target) return;
        target.status = btn.dataset.set;
        saveApplications(apps);
        hbToast(`Application marked as "${btn.dataset.set}"`, btn.dataset.set === "Rejected" ? "error" : "success");
        render(document.getElementById("app-search").value);
      });
    });
  }

  document.getElementById("app-search").addEventListener("input", (e) => render(e.target.value));

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  render();
});
