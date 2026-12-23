const STORAGE_KEY = "careertrack-applications-v1";
const form = document.getElementById("applicationForm");
const dialog = document.getElementById("applicationDialog");
const list = document.getElementById("applicationList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");

let applications = loadApplications();

function loadApplications() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[char]);
}
function updateStats() {
  document.getElementById("totalCount").textContent = applications.length;
  document.getElementById("interviewCount").textContent = applications.filter(a => a.status === "Interview").length;
  document.getElementById("offerCount").textContent = applications.filter(a => a.status === "Offer").length;
  document.getElementById("pendingCount").textContent = applications.filter(a => a.status === "Applied").length;
}
function render() {
  updateStats();
  const query = searchInput.value.trim().toLowerCase();
  let visible = applications.filter(a =>
    (a.company.toLowerCase().includes(query) || a.role.toLowerCase().includes(query)) &&
    (statusFilter.value === "All" || a.status === statusFilter.value)
  );
  if (sortSelect.value === "newest") visible.sort((a,b) => b.date.localeCompare(a.date));
  if (sortSelect.value === "oldest") visible.sort((a,b) => a.date.localeCompare(b.date));
  if (sortSelect.value === "company") visible.sort((a,b) => a.company.localeCompare(b.company));

  document.getElementById("resultCount").textContent = `${visible.length} record${visible.length === 1 ? "" : "s"}`;
  emptyState.hidden = visible.length !== 0;
  list.innerHTML = visible.map(a => `
    <article class="application-card">
      <div class="company-line">
        <div class="company-icon">${escapeHTML(a.company.charAt(0).toUpperCase())}</div>
        <div><div class="company-name">${escapeHTML(a.company)}</div><div class="role-name">${escapeHTML(a.role)}</div></div>
      </div>
      <div class="meta-wrap">
        <span class="status status-${a.status}">${a.status}</span>
        <div class="meta">Applied: ${escapeHTML(a.date)}${a.notes ? " · " + escapeHTML(a.notes) : ""}</div>
      </div>
      <div class="card-actions">
        ${a.link ? `<a class="text-btn" href="${escapeHTML(a.link)}" target="_blank" rel="noopener noreferrer">Job link ↗</a>` : ""}
        <button class="text-btn" data-delete="${a.id}" aria-label="Delete ${escapeHTML(a.company)} application">Delete</button>
      </div>
    </article>`).join("");
}
function openForm() {
  form.reset();
  form.elements.date.value = new Date().toISOString().slice(0,10);
  dialog.showModal();
}
document.getElementById("openFormBtn").addEventListener("click", openForm);
document.getElementById("emptyAddBtn").addEventListener("click", openForm);
document.getElementById("closeFormBtn").addEventListener("click", () => dialog.close());
document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const record = {
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    company: data.get("company").trim(),
    role: data.get("role").trim(),
    date: data.get("date"),
    status: data.get("status"),
    link: data.get("link").trim(),
    notes: data.get("notes").trim()
  };
  if (!record.company || !record.role || !record.date) return;
  applications.push(record);
  saveApplications();
  dialog.close();
  render();
});
list.addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  applications = applications.filter(a => a.id !== button.dataset.delete);
  saveApplications();
  render();
});
[searchInput, statusFilter, sortSelect].forEach(el => el.addEventListener("input", render));
render();
