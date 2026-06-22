/* =========================================================
   MOCK DATA LAYER
   Mirrors HostelManagementDB schema 1:1 so swapping in a real
   API later is a drop-in replacement — same field names,
   same enums, same relationships.
   ========================================================= */

const API_BASE = "http://127.0.0.1:5000/api";

function syncJson(method, path, body) {
  const xhr = new XMLHttpRequest();
  xhr.open(method, `${API_BASE}${path}`, false);
  xhr.setRequestHeader("Accept", "application/json");
  if (body !== undefined) {
    xhr.setRequestHeader("Content-Type", "application/json");
  }
  xhr.send(body !== undefined ? JSON.stringify(body) : null);

  if (xhr.status >= 200 && xhr.status < 300) {
    return xhr.responseText ? JSON.parse(xhr.responseText) : null;
  }

  let message = "Request failed";
  try {
    const parsed = JSON.parse(xhr.responseText || "{}");
    message = parsed.error || parsed.message || message;
  } catch {
    if (xhr.responseText) message = xhr.responseText;
  }
  throw new Error(message);
}

function syncGet(path) {
  return syncJson("GET", path);
}

function syncPost(path, body) {
  return syncJson("POST", path, body);
}

function syncPut(path, body) {
  return syncJson("PUT", path, body);
}

function syncDelete(path) {
  return syncJson("DELETE", path);
}

const DB = {

  USER: [
    { UserID: 1, Username: 'admin_uos', Name: 'Ali Raza', Email: 'admin@uos.edu.pk', ContactNo: '03001112222', Role: 'Admin', CreatedAt: '2026-01-02' },
    { UserID: 2, Username: 'warden_ali', Name: 'Muhammad Ali', Email: 'warden@uos.edu.pk', ContactNo: '03002223333', Role: 'Warden', CreatedAt: '2026-01-02' },
    { UserID: 3, Username: 'samiya_shahzad', Name: 'Samiya Shahzad', Email: 'samiya@gmail.com', ContactNo: '03351112223', Role: 'Student', CreatedAt: '2026-01-03' },
    { UserID: 4, Username: 'arsheen_zahra', Name: 'Arsheen Zahra', Email: 'arsheen@gmail.com', ContactNo: '03341234567', Role: 'Student', CreatedAt: '2026-01-03' },
    { UserID: 5, Username: 'accountant_ahmed', Name: 'Ahmed Khan', Email: 'ahmed@uos.edu.pk', ContactNo: '03221112222', Role: 'Accountant', CreatedAt: '2026-01-02' },
    { UserID: 6, Username: 'mess_babar', Name: 'Babar Hussain', Email: 'babar@uos.edu.pk', ContactNo: '03111112222', Role: 'MessManager', CreatedAt: '2026-01-02' },
  ],

  FLOOR: [
    { FloorID: 1, FloorNumber: 1 },
    { FloorID: 2, FloorNumber: 2 },
  ],

  ROOM: [
    { RoomID: 1, RoomNumber: '101', FloorID: 1, Capacity: 1, CurrentOccupants: 1, Status: 'Full' },
    { RoomID: 2, RoomNumber: '102', FloorID: 1, Capacity: 2, CurrentOccupants: 1, Status: 'Available' },
    { RoomID: 3, RoomNumber: '103', FloorID: 1, Capacity: 4, CurrentOccupants: 0, Status: 'Available' },
    { RoomID: 4, RoomNumber: '201', FloorID: 2, Capacity: 2, CurrentOccupants: 2, Status: 'Full' },
    { RoomID: 5, RoomNumber: '202', FloorID: 2, Capacity: 4, CurrentOccupants: 1, Status: 'Available' },
  ],

  STUDENT: [
    { StudentID: 3, RollNo: 'BSAI51S25R010', Dept: 'Artificial Intelligence', Gender: 'Female' },
    { StudentID: 4, RollNo: 'BSAI51S25R002', Dept: 'Artificial Intelligence', Gender: 'Female' },
  ],

  WARDEN: [
    { WardenID: 2, Shift: 'Morning', AssignedBlock: 'Block A' },
  ],

  ADMIN: [
    { AdminID: 1, AuthLevel: 'SuperAdmin' },
  ],

  ACCOUNTANT: [
    { AccountantID: 5, EmployeeNo: 'ACC-2026-001' },
  ],

  MESS_MANAGER: [
    { ManagerID: 6, Shift: 'Morning' },
  ],

  APPLICATION: [
    { AppID: 1, StudentID: 3, WardenID: 2, RoomID: 2, AppDate: '2026-01-05', RequestedType: 'Double', Status: 'Approved' },
    { AppID: 2, StudentID: 4, WardenID: 2, RoomID: 5, AppDate: '2026-01-06', RequestedType: 'Quad', Status: 'Pending' },
  ],

  FEE_PAYMENT: [
    { PaymentID: 1, StudentID: 3, Amount: 15000.00, PaymentDate: '2026-01-10', PaymentType: 'Online', Status: 'Paid' },
    { PaymentID: 2, StudentID: 4, Amount: 15000.00, PaymentDate: '2026-01-12', PaymentType: 'Challan', Status: 'Pending' },
  ],

  MESS: [
    { MessCardID: 1, StudentID: 3, MealDate: '2026-01-15', PackageType: 'Standard', Status: 'Active' },
    { MessCardID: 2, StudentID: 4, MealDate: '2026-01-15', PackageType: 'Premium', Status: 'Active' },
  ],
  PUBLIC_APPLICATION: [],
};

function hydrateDBFromApi() {
  try {
    const users = syncGet("/users");
    const floors = syncGet("/floors");
    const students = syncGet("/students");
    const wardens = syncGet("/wardens");
    const admins = syncGet("/admins");
    const accountants = syncGet("/accountants");
    const messManagers = syncGet("/mess-managers");
    const rooms = syncGet("/rooms");
    const applications = syncGet("/applications");
    const payments = syncGet("/payments");
    const messCards = syncGet("/mess");
    const publicApplications = syncGet("/public/applications");

    DB.USER = users;
    DB.FLOOR = floors;
    DB.STUDENT = students.map(s => ({
      StudentID: s.UserID,
      RollNo: s.RollNo,
      Dept: s.Dept,
      Gender: s.Gender,
    }));
    DB.WARDEN = wardens.map(w => ({
      WardenID: w.WardenID,
      Shift: w.Shift,
      AssignedBlock: w.AssignedBlock,
    }));
    DB.ADMIN = admins.map(a => ({
      AdminID: a.AdminID,
      AuthLevel: a.AuthLevel,
    }));
    DB.ACCOUNTANT = accountants.map(a => ({
      AccountantID: a.AccountantID,
      EmployeeNo: a.EmployeeNo,
    }));
    DB.MESS_MANAGER = messManagers.map(m => ({
      ManagerID: m.ManagerID,
      Shift: m.Shift,
    }));
    DB.ROOM = rooms.map(r => ({
      RoomID: r.RoomID,
      RoomNumber: r.RoomNumber,
      FloorID: r.FloorID,
      Capacity: r.Capacity,
      CurrentOccupants: r.CurrentOccupants,
      Status: r.Status,
    }));
    DB.APPLICATION = applications.map(a => ({
      AppID: a.AppID,
      StudentID: a.StudentID,
      WardenID: a.WardenID,
      RoomID: a.RoomID,
      AppDate: a.AppDate,
      RequestedType: a.RequestedType,
      Status: a.Status,
    }));
    DB.FEE_PAYMENT = payments.map(p => ({
      PaymentID: p.PaymentID,
      StudentID: p.StudentID,
      Amount: p.Amount,
      PaymentDate: p.PaymentDate,
      PaymentType: p.PaymentType,
      Status: p.Status,
    }));
    DB.MESS = messCards.map(m => ({
      MessCardID: m.MessCardID,
      StudentID: m.StudentID,
      MealDate: m.MealDate,
      PackageType: m.PackageType,
      Status: m.Status,
    }));
    DB.PUBLIC_APPLICATION = publicApplications.map(a => ({
      ApplicationID: a.ApplicationID,
      Username: a.Username,
      Name: a.Name,
      Email: a.Email,
      ContactNo: a.ContactNo,
      RollNo: a.RollNo,
      Dept: a.Dept,
      Gender: a.Gender,
      RequestedType: a.RequestedType,
      Status: a.Status,
      AssignedRoomID: a.AssignedRoomID,
      ReviewedBy: a.ReviewedBy,
      DecisionAt: a.DecisionAt,
      CreatedAt: a.CreatedAt,
    }));
  } catch (err) {
    console.warn("Using bundled demo data because the Flask API is unavailable:", err.message);
  }
}

hydrateDBFromApi();

/* ---------------------------------------------------------
   Join helpers — small functions standing in for the JOIN
   queries this app would run against MySQL.
   --------------------------------------------------------- */

function userById(id) {
  return DB.USER.find(u => u.UserID === id);
}

function studentFull(studentId) {
  const u = userById(studentId);
  const s = DB.STUDENT.find(s => s.StudentID === studentId);
  return u && s ? { ...u, ...s } : null;
}

function allStudentsFull() {
  return DB.STUDENT.map(s => studentFull(s.StudentID));
}

function roomById(id) {
  return DB.ROOM.find(r => r.RoomID === id);
}

function floorById(id) {
  return DB.FLOOR.find(f => f.FloorID === id);
}

function applicationsFull() {
  return DB.APPLICATION.map(a => ({
    ...a,
    student: studentFull(a.StudentID),
    room: roomById(a.RoomID),
    warden: a.WardenID ? userById(a.WardenID) : null,
  }));
}

function paymentsFull() {
  return DB.FEE_PAYMENT.map(p => ({
    ...p,
    student: studentFull(p.StudentID),
  }));
}

function messFull() {
  return DB.MESS.map(m => ({
    ...m,
    student: studentFull(m.StudentID),
  }));
}

function publicApplicationsFull() {
  return DB.PUBLIC_APPLICATION.map(a => ({
    ...a,
    room: a.AssignedRoomID ? roomById(a.AssignedRoomID) : null,
  }));
}

function roomsFull() {
  return DB.ROOM.map(r => ({
    ...r,
    floor: floorById(r.FloorID),
  }));
}

/* ---------------------------------------------------------
   Current session (demo only — set by login.html)
   --------------------------------------------------------- */

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem('hms_session')) || null;
  } catch {
    return null;
  }
}

function setSession(userId) {
  const u = userById(userId);
  sessionStorage.setItem('hms_session', JSON.stringify(u));
}

function clearSession() {
  sessionStorage.removeItem('hms_session');
}

function setSessionUser(user) {
  sessionStorage.setItem('hms_session', JSON.stringify(user));
}

function requireSession(expectedRole) {
  const s = getSession();
  if (!s || (expectedRole && s.Role !== expectedRole)) {
    window.location.href = '../login.html';
    return null;
  }
  return s;
}

function fmtMoney(n) {
  return 'Rs. ' + Number(n).toLocaleString('en-PK', { minimumFractionDigits: 0 });
}

function fmtDate(d) {
  const dt = new Date(d);
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function setRoomStatus(roomId, status) {
  try { syncPut(`/rooms/${roomId}/status`, { status }); } catch {}
  const room = DB.ROOM.find(r => r.RoomID === roomId);
  if (room) room.Status = status;
}

function decideApplication(appId, status, wardenId) {
  try { syncPut(`/applications/${appId}/decision`, { status, warden_id: wardenId }); } catch {}
  const app = DB.APPLICATION.find(a => a.AppID === appId);
  if (app) {
    app.Status = status;
    app.WardenID = wardenId;
    if (status === 'Approved') {
      const room = DB.ROOM.find(r => r.RoomID === app.RoomID);
      if (room) {
        room.CurrentOccupants += 1;
        if (room.CurrentOccupants >= room.Capacity) {
          room.Status = 'Full';
        }
      }
    }
  }
}

function setPaymentStatus(paymentId, status) {
  try { syncPut(`/payments/${paymentId}/status`, { status }); } catch {}
  const payment = DB.FEE_PAYMENT.find(p => p.PaymentID === paymentId);
  if (payment) payment.Status = status;
}

function setMessStatus(cardId, status) {
  try { syncPut(`/mess/${cardId}/status`, { status }); } catch {}
  const card = DB.MESS.find(m => m.MessCardID === cardId);
  if (card) card.Status = status;
}

function decidePublicApplication(applicationId, status, wardenId, roomId) {
  try { syncPut(`/public/applications/${applicationId}/decision`, { status, warden_id: wardenId, room_id: roomId }); } catch {}
  const app = DB.PUBLIC_APPLICATION.find(a => a.ApplicationID === applicationId);
  if (app) {
    app.Status = status;
    app.ReviewedBy = wardenId;
    app.AssignedRoomID = roomId || null;
  }
}

function deleteStudent(studentId) {
  try { syncDelete(`/students/${studentId}`); } catch {}
  DB.USER = DB.USER.filter(u => u.UserID !== studentId);
  DB.STUDENT = DB.STUDENT.filter(s => s.StudentID !== studentId);
  DB.APPLICATION = DB.APPLICATION.filter(a => a.StudentID !== studentId);
  DB.FEE_PAYMENT = DB.FEE_PAYMENT.filter(p => p.StudentID !== studentId);
  DB.MESS = DB.MESS.filter(m => m.StudentID !== studentId);
}

function submitApplication(data) {
  try { return syncPost("/applications", data); } catch {
    return { message: "Offline mode" };
  }
}

function submitPublicApplication(data) {
  return syncPost("/public/applications", data);
}

function addStudent(student) {
  try {
    const result = syncPost("/students", student);
    if (result && result.student_id) {
      DB.USER.push({
        UserID: result.student_id,
        Username: student.username,
        Name: student.name,
        Email: student.email,
        ContactNo: student.contact_no,
        Role: 'Student',
        CreatedAt: new Date().toISOString().slice(0, 10),
      });
      DB.STUDENT.push({
        StudentID: result.student_id,
        RollNo: student.roll_no,
        Dept: student.dept,
        Gender: student.gender,
      });
    }
    return result;
  } catch (err) {
    throw err;
  }
}
