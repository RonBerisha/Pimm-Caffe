const TOTAL_TABLES = 10;
const SEATS_PER_TABLE = 4;
const STORAGE_KEY = "pimm-reservations-v2";
const SELECTED_TIME_KEY = "pimm-selected-time";
const RESERVATION_EMAIL = "ronberisha006@gmail.com";
const EARLIEST_RESERVATION_TIME = "19:00";
const SUPABASE_URL = "https://wzlremllkrscijptoypk.supabase.co";
const SUPABASE_KEY = "sb_publishable_fZG7yLZobrrJ3tQMUPsYBg_uyb8h7ow";

const supabaseClient = window.supabase &&
  !SUPABASE_URL.startsWith("PASTE_") &&
  !SUPABASE_KEY.startsWith("PASTE_")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const sampleReservations = [];

let reservations = [];
let selectedTable = null;
let dateRefreshTimer = null;
let securityChallenge = {
  answer: null,
};

const elements = {
  loading: document.getElementById("loading-screen"),
  site: document.getElementById("site"),
  navbar: document.getElementById("navbar"),
  mobileToggle: document.getElementById("mobile-toggle"),
  mobileMenu: document.getElementById("mobile-menu"),
  particles: document.getElementById("particles"),
  tables: document.getElementById("tables"),
  availability: document.getElementById("availability"),
  form: document.getElementById("reservation-form"),
  date: document.getElementById("date"),
  time: document.getElementById("time"),
  name: document.getElementById("name"),
  phone: document.getElementById("phone"),
  website: document.getElementById("website"),
  securityAnswer: document.getElementById("security-answer"),
  securityQuestion: document.getElementById("security-question"),
  confirmButton: document.getElementById("confirm-button"),
  confirmation: document.getElementById("confirmation"),
  confirmationTable: document.getElementById("confirmation-table"),
  confirmationTime: document.getElementById("confirmation-time"),
  confirmationName: document.getElementById("confirmation-name"),
  copyright: document.getElementById("copyright"),
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  setTodayMinDate();
  reservations = await loadReservations();
  createParticles();
  renderTables();
  setupNavigation();
  setupReservationForm();
  setupReservationRealtime();
  setupRevealAnimations();

  elements.copyright.textContent = `© ${new Date().getFullYear()} Pimm Cafe. Të gjitha të drejtat e rezervuara.`;

  setTimeout(() => {
    elements.loading.classList.add("is-done");
    elements.site.classList.remove("is-hidden");
  }, 2000);
}

async function loadReservations() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("reservations")
      .select("id, table_id, date, time, name, email, phone")
      .order("date", { ascending: true })
      .order("time", { ascending: true });

    if (!error) {
      return data.map(fromDatabaseReservation);
    }

    console.error("Could not load reservations from Supabase:", error);
  }

  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleReservations));
  return sampleReservations;
}

async function saveReservation(reservation) {
  if (supabaseClient) {
    const { error } = await supabaseClient
      .from("reservations")
      .insert(toDatabaseReservation(reservation));

    if (error) {
      throw error;
    }

    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
}

function fromDatabaseReservation(reservation) {
  return {
    id: reservation.id,
    tableId: reservation.table_id,
    date: reservation.date,
    time: normalizeReservationTime(reservation.time),
    name: reservation.name,
    email: reservation.email,
    phone: reservation.phone,
  };
}

function toDatabaseReservation(reservation) {
  return {
    table_id: reservation.tableId,
    date: reservation.date,
    time: normalizeReservationTime(reservation.time),
    name: reservation.name,
    email: reservation.email,
    phone: reservation.phone,
  };
}

function normalizeReservationTime(time) {
  return String(time || "").slice(0, 5);
}

function setupReservationRealtime() {
  if (!supabaseClient) return;

  supabaseClient
    .channel("reservations")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "reservations" },
      async () => {
        reservations = await loadReservations();
        renderTables();
        updateSubmitState();
      }
    )
    .subscribe();
}

function setTodayMinDate() {
  const today = getLocalDateString();
  const savedTime = localStorage.getItem(SELECTED_TIME_KEY);

  elements.date.min = today;
  elements.date.max = today;
  elements.date.value = today;
  elements.date.defaultValue = today;

  if (savedTime && isTimeOptionAvailable(savedTime)) {
    elements.time.value = savedTime;
  }

  scheduleNextDateRefresh();
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function scheduleNextDateRefresh() {
  if (dateRefreshTimer) {
    window.clearTimeout(dateRefreshTimer);
  }

  const now = new Date();
  const nextDay = new Date(now);
  nextDay.setHours(24, 0, 0, 0);

  dateRefreshTimer = window.setTimeout(() => {
    setTodayMinDate();
    handleReservationInput();
  }, nextDay.getTime() - now.getTime());
}

function setupNavigation() {
  window.addEventListener("scroll", () => {
    elements.navbar.classList.toggle("is-scrolled", window.scrollY > 50);
  });

  document.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => scrollToSection(button.dataset.section));
  });

  document.getElementById("reserve-button").addEventListener("click", () => {
    scrollToSection("reservation");
  });

  elements.mobileToggle.addEventListener("click", () => {
    const isOpen = elements.mobileMenu.classList.toggle("is-open");
    elements.mobileToggle.classList.toggle("is-open", isOpen);
    elements.mobileToggle.setAttribute("aria-label", isOpen ? "Mbyll menunë" : "Hap menunë");
  });
}

function scrollToSection(sectionId) {
  if (sectionId === "hero") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const offsetPosition = section.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: offsetPosition, behavior: "smooth" });
  }

  elements.mobileMenu.classList.remove("is-open");
  elements.mobileToggle.classList.remove("is-open");
}

function createParticles() {
  for (let i = 0; i < 20; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.setProperty("--move-y", `${Math.random() * 320 - 160}px`);
    particle.style.animationDuration = `${Math.random() * 10 + 10}s`;
    particle.style.animationDelay = `${Math.random() * 8}s`;
    elements.particles.appendChild(particle);
  }
}

function setupReservationForm() {
  generateSecurityChallenge();

  ["change", "input"].forEach((eventName) => {
    elements.date.addEventListener(eventName, handleReservationInput);
    elements.time.addEventListener(eventName, handleReservationInput);
    elements.name.addEventListener(eventName, updateSubmitState);
    elements.phone.addEventListener(eventName, updateSubmitState);
    elements.securityAnswer.addEventListener(eventName, updateSubmitState);
  });

  elements.form.addEventListener("submit", handleReservationSubmit);
}

function generateSecurityChallenge() {
  const left = Math.floor(Math.random() * 8) + 2;
  const right = Math.floor(Math.random() * 8) + 2;

  securityChallenge.answer = left + right;
  elements.securityQuestion.textContent = `Sa bëjnë ${left} + ${right}?`;
  elements.securityAnswer.value = "";
}

function handleReservationInput() {
  const today = getLocalDateString();

  if (elements.date.value !== today) {
    elements.date.value = today;
  }

  rememberSelectedTime();

  if (selectedTable && isTableReserved(selectedTable)) {
    selectedTable = null;
  }

  renderTables();
  updateSubmitState();
}

function updateSubmitState() {
  const today = getLocalDateString();

  elements.confirmButton.disabled = !selectedTable ||
    elements.date.value !== today ||
    !isValidReservationTime(elements.time.value) ||
    !elements.name.value.trim() ||
    !elements.phone.value.trim() ||
    !isSecurityCheckPassed();
}

function isSecurityCheckPassed() {
  const answer = elements.securityAnswer.value.trim();

  return answer !== "" && Number(answer) === securityChallenge.answer;
}

function isValidReservationTime(time) {
  return normalizeReservationTime(time) >= EARLIEST_RESERVATION_TIME;
}

function isTimeOptionAvailable(time) {
  return Array.from(elements.time.options).some((option) => option.value === time || option.textContent === time);
}

function rememberSelectedTime() {
  if (elements.time.value) {
    localStorage.setItem(SELECTED_TIME_KEY, elements.time.value);
  }
}

function isTableReserved(tableId) {
  if (!elements.date.value) return false;

  return reservations.some((reservation) =>
    reservation.tableId === tableId &&
    reservation.date === elements.date.value
  );
}

function renderTables() {
  elements.tables.innerHTML = "";

  for (let tableId = 1; tableId <= TOTAL_TABLES; tableId += 1) {
    const reserved = isTableReserved(tableId);
    const selected = selectedTable === tableId;
    const button = document.createElement("button");

    button.type = "button";
    button.className = "table-button";
    button.disabled = reserved;
    button.setAttribute("aria-label", `Tavolina ${tableId}, ${SEATS_PER_TABLE} vende`);

    if (reserved) button.classList.add("is-reserved");
    if (selected) button.classList.add("is-selected");

    button.innerHTML = `
      ${reserved ? '<span class="table-status">E rezervuar</span>' : ""}
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17 8h1a4 4 0 1 1 0 8h-1"></path>
        <path d="M3 8h14v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path>
        <path d="M6 2v2"></path>
        <path d="M10 2v2"></path>
        <path d="M14 2v2"></path>
      </svg>
      <span>${tableId}</span>
    `;

    button.addEventListener("click", () => {
      selectedTable = tableId;
      renderTables();
      updateSubmitState();
    });

    elements.tables.appendChild(button);
  }

  const availableTables = elements.date.value
    ? Array.from({ length: TOTAL_TABLES }, (_, index) => index + 1).filter((id) => !isTableReserved(id)).length
    : TOTAL_TABLES;

  elements.availability.textContent = `${availableTables} nga ${TOTAL_TABLES} tavolina të lira`;
}

async function handleReservationSubmit(event) {
  event.preventDefault();

  const today = getLocalDateString();

  if (elements.website.value.trim()) {
    generateSecurityChallenge();
    updateSubmitState();
    alert("Rezervimi nuk mund të verifikohej. Ju lutemi provoni përsëri.");
    return;
  }

  if (!selectedTable || elements.date.value !== today || !isValidReservationTime(elements.time.value) || !elements.name.value.trim() || !elements.phone.value.trim()) {
    alert("Ju lutemi plotësoni të gjitha fushat");
    return;
  }

  if (!isSecurityCheckPassed()) {
    alert("Ju lutemi përgjigjuni saktë pyetjes së sigurisë.");
    return;
  }

  if (isTableReserved(selectedTable)) {
    alert("Kjo tavolinë është tashmë e rezervuar për sot");
    return;
  }

  const reservation = {
    tableId: selectedTable,
    date: elements.date.value,
    time: elements.time.value,
    name: elements.name.value.trim(),
    email: "",
    phone: elements.phone.value.trim(),
  };

  try {
    reservations = [...reservations, reservation];
    await saveReservation(reservation);
  } catch (error) {
    reservations = await loadReservations();
    renderTables();
    updateSubmitState();

    if (error.code === "23505") {
      alert("Kjo tavolinë është tashmë e rezervuar për sot");
    } else {
      alert(`Rezervimi nuk mund të ruhej: ${error.message || "Ju lutemi provoni përsëri."}`);
      console.error("Could not save reservation:", error);
    }

    return;
  }

  selectedTable = null;
  renderTables();
  updateSubmitState();
  await sendReservationEmail(reservation);
  showConfirmation(reservation);

  setTimeout(() => {
    setTodayMinDate();
    elements.time.value = reservation.time;
    rememberSelectedTime();
    elements.name.value = "";
    elements.phone.value = "";
    generateSecurityChallenge();
    renderTables();
    updateSubmitState();
    elements.confirmation.classList.remove("is-open");
    elements.confirmation.setAttribute("aria-hidden", "true");
  }, 3000);
}

async function sendReservationEmail(reservation) {
  if (supabaseClient) {
    const { error } = await supabaseClient.functions.invoke("send-reservation-email", {
      body: reservation,
    });

    if (!error) return;

    console.error("Could not send reservation email notification:", error);
  }

  const subject = `Rezervim Pimm - Tavolina ${reservation.tableId}`;
  const body = [
    "Kërkesë e re për rezervim:",
    "",
    `Tavolina: ${reservation.tableId}`,
    `Data: ${reservation.date}`,
    `Ora: ${reservation.time}`,
    `Emri: ${reservation.name}`,
    `Telefoni: ${reservation.phone}`,
  ].join("\n");

  window.location.href = `mailto:${RESERVATION_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function showConfirmation(reservation) {
  elements.confirmationTable.textContent = `Tavolina ${reservation.tableId}`;
  elements.confirmationTime.textContent = `${reservation.date} në ${reservation.time}`;
  elements.confirmationName.textContent = `Shihemi së shpejti, ${reservation.name}`;
  elements.confirmation.classList.add("is-open");
  elements.confirmation.setAttribute("aria-hidden", "false");
}

function setupRevealAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}
