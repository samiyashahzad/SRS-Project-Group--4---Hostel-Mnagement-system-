/* =========================================================
   API CLIENT
   Talks to the Flask backend (app.py) which talks to your
   real MySQL database. This replaces the old data.js, which
   only had a hardcoded JS object.

   Make sure app.py is running at http://127.0.0.1:5000
   before using this site.
   ========================================================= */

const API_BASE = "http://127.0.0.1:5000/api";

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

async function apiPut(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}

/* ---------------------------------------------------------
   Data access functions — SAME NAMES as the old data.js,
   but now async and backed by real SQL. Any page that used to
   call e.g. allStudentsFull() now needs `await` in front of it.
   --------------------------------------------------------- */

async function allStudentsFull() {
  return apiGet("/students");
}

async function addStudent(student) {
  // student: { username, password, name, email, contact_no, roll_no, dept, gender }
  return apiPost("/students", student);
}

async function deleteStudent(studentId) {
  return apiDelete(`/students/${studentId}`);
}

async function roomsFull() {
  return apiGet("/rooms");
}

async function setRoomStatus(roomId, status) {
  return apiPut(`/rooms/${roomId}/status`, { status });
}

async function applicationsFull() {
  return apiGet("/applications");
}

async function submitApplication(data) {
  // data: { student_id, room_id, app_date, requested_type }
  return apiPost("/applications", data);
}

async function decideApplication(appId, status, wardenId) {
  return apiPut(`/applications/${appId}/decision`, { status, warden_id: wardenId });
}

async function paymentsFull() {
  return apiGet("/payments");
}

async function setPaymentStatus(paymentId, status) {
  return apiPut(`/payments/${paymentId}/status`, { status });
}

async function messFull() {
  return apiGet("/mess");
}

async function setMessStatus(cardId, status) {
  return apiPut(`/mess/${cardId}/status`, { status });
}

async function loginRequest(username, password) {
  return apiPost("/login", { username, password });
}

/* ---------------------------------------------------------
   Session (still browser-local — the backend has no concept
   of "logged in" here, this is a simple demo-grade session)
   --------------------------------------------------------- */

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem("hms_session")) || null;
  } catch {
    return null;
  }
}

function setSessionUser(user) {
  sessionStorage.setItem("hms_session", JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem("hms_session");
}

function requireSession(expectedRole) {
  const s = getSession();
  if (!s || (expectedRole && s.Role !== expectedRole)) {
    window.location.href = "../login.html";
    return null;
  }
  return s;
}

function fmtMoney(n) {
  return "Rs. " + Number(n).toLocaleString("en-PK", { minimumFractionDigits: 0 });
}

function fmtDate(d) {
  const dt = new Date(d);
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function initials(name) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}
