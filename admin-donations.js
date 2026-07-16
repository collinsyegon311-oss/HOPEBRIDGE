/* ===================================================================
   HopeBridge — admin-donations.html logic
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const admin = HBAdmin.requireAdminAuth();
  if (!admin) return;

  renderAdminShell("Donations");

  const content = document.getElementById("admin-content");
  content.innerHTML = `
    <div class="admin-panel">
      <div class="admin-panel-head">
        <h3>All Donations</h3>
        <input type="text" class="admin-search" id="don-search" placeholder="Search by donor or case...">
      </div>
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Donor</th>
              <th>Case</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Recurring</th>
              <th>Receipt</th>
            </tr>
          </thead>
          <tbody id="don-table-body"></tbody>
        </table>
      </div>
    </div>
  `;

  function getDonations() {
    return JSON.parse(localStorage.getItem("hb_donations") || "[]");
  }
  function saveDonations(list) {
    localStorage.setItem("hb_donations", JSON.stringify(list));
  }

  function render(filterText = "") {
    const donations = getDonations().sort((a, b) => new Date(b.date) - new Date(a.date));
    const tbody = document.getElementById("don-table-body");
    const filtered = donations.filter(d => {
      const haystack = `${d.donorName} ${d.donorEmail} ${d.caseName}`.toLowerCase();
      return haystack.includes(filterText.toLowerCase());
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="6">No donations match your search.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(d => `
      <tr>
        <td>
          <strong>${escapeHtml(d.donorName)}</strong>
          <div style="font-size:.78rem; color:var(--text-soft);">${escapeHtml(d.donorEmail)}</div>
        </td>
        <td>${escapeHtml(d.caseName)}</td>
        <td style="font-weight:700; color:var(--green-dark);">${hbFormatCurrency(d.amount)}</td>
        <td>${new Date(d.date).toLocaleDateString()}</td>
        <td>${d.monthly ? '<span class="badge badge-donor">Monthly</span>' : "One-time"}</td>
        <td>
          <button class="icon-btn ${d.receiptSent ? "approve" : ""}" data-id="${d.id}">
            ${d.receiptSent ? "&#10003; Sent" : "Mark Sent"}
          </button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("button[data-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const donations = getDonations();
        const target = donations.find(d => d.id === btn.dataset.id);
        if (!target) return;
        target.receiptSent = !target.receiptSent;
        saveDonations(donations);
        render(document.getElementById("don-search").value);
      });
    });
  }

  document.getElementById("don-search").addEventListener("input", (e) => render(e.target.value));

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  render();
});
