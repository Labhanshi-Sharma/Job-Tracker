const STATUSES = ["applied", "interview", "offer", "rejected"];
const FIELDS = ["company", "role", "status", "appliedDate", "followUp", "jobLink", "notes"];
const $ = id => document.getElementById(id);
// Jo element is page par nahi hai, use chhod do
const on = (id, event, fn) => $(id)?.addEventListener(event, fn);
let jobs = loadJobs();

function today() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// textContent use karte hain taaki user ka text HTML ki tarah run na ho
function make(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function createCard(job) {
  const card = make("li", "", "card");
  card.draggable = true;
  card.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", job.id));
  card.append(make("h4", job.role), make("p", job.company), make("p", "Applied: " + job.appliedDate, "meta"));

  if (job.followUp) {
    const due = job.followUp <= today() && ["applied", "interview"].includes(job.status);
    card.append(make("p", (due ? "Follow up now: " : "Follow-up: ") + job.followUp, due ? "meta due" : "meta"));
  }
  if (job.notes) card.append(make("p", job.notes, "meta"));
  if (/^https?:\/\//i.test(job.jobLink)) {
    const link = make("a", "View job", "meta");
    link.href = job.jobLink;
    link.target = "_blank";
    link.rel = "noopener";
    card.append(link);
  }

  const select = make("select");
  select.setAttribute("aria-label", "Change status");
  STATUSES.forEach(s => select.add(new Option(s[0].toUpperCase() + s.slice(1), s)));
  select.value = job.status;
  select.addEventListener("change", () => moveJob(job.id, select.value));

  const edit = make("button", "Edit");
  edit.addEventListener("click", () => openForm(job));

  const del = make("button", "Delete");
  del.addEventListener("click", () => {
    if (!confirm(`Delete ${job.role} at ${job.company}?`)) return;
    jobs = jobs.filter(j => j.id !== job.id);
    update();
  });

  const actions = make("div", "", "card-actions");
  actions.append(select, edit, del);
  card.append(actions);
  return card;
}

function render() {
  const query = ($("searchInput")?.value || "").trim().toLowerCase();
  const filter = $("filterSelect")?.value || "all";

  STATUSES.forEach(status => {
    const list = $("list-" + status);
    list?.replaceChildren();
    if (list) jobs
      .filter(j => j.status === status)
      .filter(j => filter === "all" || filter === status)
      .filter(j => (j.company + " " + j.role).toLowerCase().includes(query))
      .forEach(j => list.append(createCard(j)));

    const name = status[0].toUpperCase() + status.slice(1);
    const count = $("count" + name);
    if (count) count.textContent = jobs.filter(j => j.status === status).length;
  });
  renderDashboard();
}

function renderDashboard() {
  if (!$("chart")) return;
  $("chart").replaceChildren(...STATUSES.map(status => {
    const total = jobs.filter(j => j.status === status).length;
    const bar = make("meter");
    bar.max = jobs.length || 1;
    bar.value = total;
    const row = make("label", `${status}: ${total}`, "bar");
    row.append(bar);
    return row;
  }));
  const due = jobs
    .filter(j => j.followUp && ["applied", "interview"].includes(j.status))
    .sort((a, b) => a.followUp.localeCompare(b.followUp));
  const items = due.map(j => `${j.followUp}: ${j.role} at ${j.company}`);
  $("followList").replaceChildren(...(items.length ? items : ["No follow-ups yet"]).map(t => make("li", t)));
}

function update() {
  saveJobs(jobs);
  render();
}

function moveJob(id, status) {
  const job = jobs.find(j => j.id === id);
  if (!job) return;
  job.status = status;
  update();
}

// Add / Edit form
function openForm(job) {
  $("jobForm").reset();
  $("jobId").value = job ? job.id : "";
  $("dialogTitle").textContent = job ? "Edit application" : "Add application";
  if (job) FIELDS.forEach(f => $(f).value = job[f]);
  else $("appliedDate").value = today();
  $("jobDialog").showModal();
}

on("addJobBtn", "click", () => openForm());
on("cancelBtn", "click", () => $("jobDialog").close());

on("jobForm", "submit", e => {
  e.preventDefault();
  const id = $("jobId").value;
  const data = {};
  FIELDS.forEach(f => data[f] = $(f).value.trim());

  if (id) Object.assign(jobs.find(j => j.id === id), data);
  else jobs.push({ id: String(Date.now()), ...data });

  $("jobDialog").close();
  update();
});

// Drag and drop
document.querySelectorAll(".column").forEach(column => {
  column.addEventListener("dragover", e => {
    e.preventDefault();
    column.classList.add("dragover");
  });
  column.addEventListener("dragleave", () => column.classList.remove("dragover"));
  column.addEventListener("drop", e => {
    e.preventDefault();
    column.classList.remove("dragover");
    moveJob(e.dataTransfer.getData("text/plain"), column.dataset.status);
  });
});

on("searchInput", "input", render);
on("filterSelect", "change", render);

// CSV export
on("exportBtn", "click", () => {
  const clean = value => {
    let text = String(value || "");
    if (/^[=+\-@]/.test(text)) text = "'" + text; // Excel formula se bachao
    return `"${text.replace(/"/g, '""')}"`;
  };
  const rows = [FIELDS, ...jobs.map(j => FIELDS.map(f => j[f]))];
  const csv = rows.map(row => row.map(clean).join(",")).join("\n");
  const link = make("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "jobtrackr.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

// Resume keyword check
function showChips(list, items) {
  list.replaceChildren(...(items.length ? items : ["None"]).map(item => make("li", item)));
}

on("matchBtn", "click", () => {
  const jd = $("jdText").value.trim();
  const resume = $("resumeText").value.trim();
  if (!jd || !resume) return alert("Job description aur resume dono paste karo.");

  const result = matchKeywords(jd, resume);
  if (!result.needed.length) return alert("Job description mein list wale skills nahi mile.");

  $("matchScore").textContent = result.score + "%";
  showChips($("matchedList"), result.matched);
  showChips($("missingList"), result.missing);
  $("matchResult").hidden = false;
});

// Dark mode
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeToggle").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

let savedTheme = "light";
try { savedTheme = localStorage.getItem("jobtrackr_theme") || "light"; } catch (e) {}
setTheme(savedTheme);

on("themeToggle", "click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("jobtrackr_theme", next); } catch (e) {}
});

render();
