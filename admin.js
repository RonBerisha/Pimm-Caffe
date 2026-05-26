const TOTAL_TABLES = 10;
const SUPABASE_URL = "https://wzlremllkrscijptoypk.supabase.co";
const SUPABASE_KEY = "sb_publishable_fZG7yLZobrrJ3tQMUPsYBg_uyb8h7ow";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let reservations = [];
let currentUser = null;

const elements = {
  loginView: document.getElementById("login-view"),
  dashboardView: document.getElementById("dashboard-view"),
  loginForm: document.getElementById("login-form"),
  loginEmail: document.getElementById("login-email"),
  loginPassword: document.getElementById("login-password"),
  loginButton: document.getElementById("login-button"),
  loginMessage: document.getElementById("login-message"),
  logoutButton: document.getElementById("logout-button"),
  adminForm: document.getElementById("reservation-admin-form"),
  adminDate: document.getElementById("admin-date"),
  adminTime: document.getElementById("admin-time"),
  adminTable: document.getElementById("admin-table"),
  adminName: document.getElementById("admin-name"),
  adminPhone: document.getElementById("admin-phone"),
  addButton: document.getElementById("add-button"),
  adminMessage: document.getElementById("admin-message"),
  filterDate: document.getElementById("filter-date"),
  refreshButton: document.getElementById("refresh-button"),
  reservationsBody: document.getElementById("reservations-body"),
  emptyState: document.getElementById("empty-state"),
  totalToday: document.getElementById("total-today"),
  selectedDateLabel: document.getElementById("selected-date-label"),
  availableTables: document.getElementById("available-tables"),
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  setDefaultDates();
  renderTableOptions();
  bindEvents();

  const { data } = await supabaseClient.auth.getSession();
  currentUser = data.session?.user || null;
  updateView();
}

function bindEvents() {
  elements.loginForm.addEventListener("submit", handleLogin);
  elements.logoutButton.addEventListener("click", handleLogout);
  elements.adminForm.addEventListener("submit", handleAddReservation);
  elements.refreshButton.addEventListener("click", loadReservations);
  elements.filterDate.addEventListener("change", loadReservations);
  elements.adminDate.addEventListener("change", renderTableOptions);
  elements.adminTime.addEventListener("change", renderTableOptions);

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    updateView();
  });
}

function setDefaultDates() {
  const today = getLocalDateString();

  elements.adminDate.min = today;
  elements.adminDate.value = today;
  elements.filterDate.value = today;
}

async function updateView() {
  const isLoggedIn = Boolean(currentUser);

  elements.loginView.classList.toggle("is-hidden", isLoggedIn);
  elements.dashboardView.classList.toggle("is-hidden", !isLoggedIn);

  if (isLoggedIn) {
    await loadReservations();
  }
}

async function handleLogin(event) {
  event.preventDefault();
  setMessage(elements.loginMessage, "");
  elements.loginButton.disabled = true;

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: elements.loginEmail.value.trim(),
    password: elements.loginPassword.value,
  });

  elements.loginButton.disabled = false;

  if (error) {
    setMessage(elements.loginMessage, "Email or password is not correct.", "error");
  }
}

async function handleLogout() {
  await supabaseClient.auth.signOut();
  reservations = [];
  renderReservations();
}

async function loadReservations() {
  const selectedDate = elements.filterDate.value || getLocalDateString();

  const { data, error } = await supabaseClient
    .from("reservations")
    .select("id, table_id, date, time, name, phone")
    .eq("date", selectedDate)
    .order("time", { ascending: true })
    .order("table_id", { ascending: true });

  if (error) {
    setMessage(elements.adminMessage, error.message, "error");
    return;
  }

  reservations = data.map(fromDatabaseReservation);
  renderReservations();
  renderTableOptions();
}

async function handleAddReservation(event) {
  event.preventDefault();
  setMessage(elements.adminMessage, "");
  elements.addButton.disabled = true;

  const reservation = {
    table_id: Number(elements.adminTable.value),
    date: elements.adminDate.value,
    time: normalizeTime(elements.adminTime.value),
    name: elements.adminName.value.trim(),
    email: "",
    phone: elements.adminPhone.value.trim(),
  };

  const { error } = await supabaseClient
    .from("reservations")
    .insert(reservation);

  elements.addButton.disabled = false;

  if (error) {
    const message = error.code === "23505"
      ? "That table is already reserved for this date."
      : error.message;

    setMessage(elements.adminMessage, message, "error");
    return;
  }

  setMessage(elements.adminMessage, "Reservation added.", "success");
  elements.adminName.value = "";
  elements.adminPhone.value = "";
  elements.filterDate.value = elements.adminDate.value;
  await loadReservations();
}

async function handleDeleteReservation(id) {
  const reservation = reservations.find((item) => item.id === id);
  const label = reservation
    ? `Table ${reservation.tableId} at ${reservation.time}`
    : "this reservation";

  if (!window.confirm(`Delete ${label}?`)) {
    return;
  }

  const { error } = await supabaseClient
    .from("reservations")
    .delete()
    .eq("id", id);

  if (error) {
    setMessage(elements.adminMessage, error.message, "error");
    return;
  }

  setMessage(elements.adminMessage, "Reservation deleted.", "success");
  await loadReservations();
}

function renderReservations() {
  elements.reservationsBody.innerHTML = "";

  reservations.forEach((reservation) => {
    const row = document.createElement("tr");
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "danger-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => handleDeleteReservation(reservation.id));

    row.innerHTML = `
      <td>${escapeHtml(reservation.time)}</td>
      <td>${escapeHtml(String(reservation.tableId))}</td>
      <td>${escapeHtml(reservation.name)}</td>
      <td>${escapeHtml(reservation.phone)}</td>
      <td></td>
    `;

    row.lastElementChild.appendChild(deleteButton);
    elements.reservationsBody.appendChild(row);
  });

  elements.emptyState.classList.toggle("is-hidden", reservations.length > 0);
  updateSummary();
}

function renderTableOptions() {
  const selectedValue = elements.adminTable.value;
  const date = elements.adminDate.value;

  elements.adminTable.innerHTML = "";

  for (let tableId = 1; tableId <= TOTAL_TABLES; tableId += 1) {
    const option = document.createElement("option");
    const reserved = reservations.some((reservation) =>
      reservation.tableId === tableId &&
      reservation.date === date
    );

    option.value = String(tableId);
    option.textContent = reserved ? `Table ${tableId} reserved` : `Table ${tableId}`;
    option.disabled = reserved;
    elements.adminTable.appendChild(option);
  }

  if (selectedValue && Array.from(elements.adminTable.options).some((option) => option.value === selectedValue && !option.disabled)) {
    elements.adminTable.value = selectedValue;
  }
}

function updateSummary() {
  const selectedDate = elements.filterDate.value || getLocalDateString();

  elements.totalToday.textContent = String(reservations.length);
  elements.selectedDateLabel.textContent = selectedDate;
  elements.availableTables.textContent = String(Math.max(TOTAL_TABLES - reservations.length, 0));
}

function fromDatabaseReservation(reservation) {
  return {
    id: reservation.id,
    tableId: reservation.table_id,
    date: reservation.date,
    time: normalizeTime(reservation.time),
    name: reservation.name,
    phone: reservation.phone,
  };
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function normalizeTime(time) {
  return String(time || "").slice(0, 5);
}

function setMessage(element, message, type = "") {
  element.textContent = message;
  element.classList.toggle("is-error", type === "error");
  element.classList.toggle("is-success", type === "success");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
