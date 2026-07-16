/* ===================================================================
   HopeBridge — admin-dashboard.html logic
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const admin = HBAdmin.requireAdminAuth();
  if (!admin) return;

  renderAdminShell("Dashboard");

  const users = HB.getAllUsers();
  const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]");
  const donations = JSON.parse(localStorage.getItem("hb_donations") || "[]");
  const totalRaised = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);

  const content = document.getElementById("admin-content");
  content.innerHTML = `
    <div class="admin-stat-grid">
      <div class="admin-stat-card">
        <div class="stat-num" style="color:var(--navy);">${users.length}</div>
        <div class="stat-label">Registered Users</div>
      </div>
      <div class="admin-stat-card">
        <div class="stat-num" style="color:var(--orange);">${applications.length}</div>
        <div class="stat-label">Applications Submitted</div>
      </div>
      <div class="admin-stat-card">
        <div class="stat-num" style="color:var(--blue);">${donations.length}</div>
        <div class="stat-label">Donations Made</div>
      </div>
      <div class="admin-stat-card">
        <div class="stat-num" style="color:var(--green-dark);">${hbFormatCurrency(totalRaised)}</div>
        <div class="stat-label">Total Funds Raised</div>
      </div>
    </div>

    <div class="admin-panel">
      <div class="admin-panel-head">
        <h3>Recent Activity</h3>
      </div>
      <div style="padding:6px 22px;" id="activity-feed"></div>
    </div>
  `;

  const activity = [
    ...applications.map(a => ({
      type: "application",
      icon: "&#128196;",
      color: "#FFF4E0",
      text: `<strong>${escapeHtml(a.name || a.userEmail)}</strong> submitted an application for <strong>${escapeHtml(a.category)}</strong> (${hbFormatCurrency(a.amount)})`,
      time: a.submittedAt,
    })),
    ...donations.map(d => ({
      type: "donation",
      icon: "&#128153;",
      color: "#E5F7EC",
      text: `<strong>${escapeHtml(d.donorName)}</strong> donated <strong>${hbFormatCurrency(d.amount)}</strong> to ${escapeHtml(d.caseName)}`,
      time: d.date,
    })),
  ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 12);

  const feed = document.getElementById("activity-feed");
  if (!activity.length) {
    feed.innerHTML = `<div class="dash-empty" style="border:none; padding:30px 0;">No activity yet. Once users register, apply, or donate, it will show up here.</div>`;
  } else {
    feed.innerHTML = activity.map(item => `
      <div class="activity-item">
        <div class="activity-icon" style="background:${item.color};">${item.icon}</div>
        <div>
          <div class="activity-text">${item.text}</div>
          <div class="activity-time">${new Date(item.time).toLocaleString()}</div>
        </div>
      </div>
    `).join("");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }
});
