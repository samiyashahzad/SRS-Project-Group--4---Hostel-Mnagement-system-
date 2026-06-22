"""
 Hostel Management System — Backend API
==============================================

This is a Flask web server that sits between your frontend (HTML/JS)
and your MySQL database. It exposes REST endpoints like:

    GET  /api/students        -> list all students
    POST /api/students        -> add a new student
    PUT  /api/applications/5  -> approve/reject application #5

The frontend calls these with fetch(), this file runs the actual SQL
against your HostelManagementDB, and sends back JSON.

HOW TO RUN:
    1. pip install -r requirements.txt
    2. Edit DATABASE_URI below (or set it via .env) to match your MySQL setup
    3. python app.py
    4. Server runs at http://127.0.0.1:5000
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
import os

# =========================================================
# 1. CONFIG — EDIT THIS LINE TO MATCH YOUR SETUP
# =========================================================
# Format: mysql+pymysql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
#
# Your earlier script used: mysql+pymysql://root:@localhost:3306/HostelManagementDB
# (root user, no password, default port). Change this if yours differs.

DATABASE_URI = os.environ.get(
    "DATABASE_URI",
    "mysql+pymysql://root:@localhost:3306/HostelManagementDB"
)

app = Flask(__name__)
CORS(app)  # allows your frontend (opened as a file or on another port) to call this API

engine = create_engine(DATABASE_URI, pool_pre_ping=True)


def ensure_public_application_table():
    """Create the admissions queue table if it does not exist yet."""
    with engine.begin() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS HOSTEL_APPLICATION (
                ApplicationID INT AUTO_INCREMENT PRIMARY KEY,
                Username VARCHAR(50) NOT NULL,
                Password VARCHAR(255) NOT NULL,
                Name VARCHAR(100) NOT NULL,
                Email VARCHAR(100) NOT NULL,
                ContactNo VARCHAR(15) NOT NULL,
                RollNo VARCHAR(20) NOT NULL,
                Dept VARCHAR(50) NOT NULL,
                Gender ENUM('Male','Female','Other') NOT NULL,
                RequestedType ENUM('Single','Double','Quad') NOT NULL,
                Status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
                AssignedRoomID INT NULL,
                ReviewedBy INT NULL,
                DecisionAt TIMESTAMP NULL,
                CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """))


ensure_public_application_table()


# =========================================================
# 2. HELPERS
# =========================================================

def run_query(sql, params=None, fetch=True):
    """Run a SQL statement. Returns list of dict rows if fetch=True."""
    with engine.connect() as conn:
        result = conn.execute(text(sql), params or {})
        if fetch:
            rows = result.mappings().all()
            return [dict(row) for row in rows]
        conn.commit()
        return result.rowcount


def error_response(e, code=500):
    return jsonify({"error": str(e)}), code


# =========================================================
# 3. HEALTH CHECK
# =========================================================

@app.route("/api/health", methods=["GET"])
def health():
    """Quick check that the server is up and DB is reachable."""
    try:
        run_query("SELECT 1 AS ok")
        return jsonify({"status": "ok", "database": "connected"})
    except SQLAlchemyError as e:
        return error_response(e, 500)


# =========================================================
# 4. LOOKUP TABLES
# =========================================================

@app.route("/api/users", methods=["GET"])
def get_users():
    """Return all rows from USER so the legacy frontend can build joins locally."""
    try:
        rows = run_query("""
            SELECT UserID, Username, Name, Email, ContactNo, Role, CreatedAt
            FROM USER
            ORDER BY UserID
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/floors", methods=["GET"])
def get_floors():
    try:
        rows = run_query("""
            SELECT FloorID, FloorNumber
            FROM FLOOR
            ORDER BY FloorNumber
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/wardens", methods=["GET"])
def get_wardens():
    try:
        rows = run_query("""
            SELECT w.WardenID, w.Shift, w.AssignedBlock,
                   u.Username, u.Name, u.Email, u.ContactNo, u.Role
            FROM WARDEN w
            JOIN USER u ON u.UserID = w.WardenID
            ORDER BY w.WardenID
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/admins", methods=["GET"])
def get_admins():
    try:
        rows = run_query("""
            SELECT a.AdminID, a.AuthLevel,
                   u.Username, u.Name, u.Email, u.ContactNo, u.Role
            FROM ADMIN a
            JOIN USER u ON u.UserID = a.AdminID
            ORDER BY a.AdminID
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/accountants", methods=["GET"])
def get_accountants():
    try:
        rows = run_query("""
            SELECT a.AccountantID, a.EmployeeNo,
                   u.Username, u.Name, u.Email, u.ContactNo, u.Role
            FROM ACCOUNTANT a
            JOIN USER u ON u.UserID = a.AccountantID
            ORDER BY a.AccountantID
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/mess-managers", methods=["GET"])
def get_mess_managers():
    try:
        rows = run_query("""
            SELECT m.ManagerID, m.Shift,
                   u.Username, u.Name, u.Email, u.ContactNo, u.Role
            FROM MESS_MANAGER m
            JOIN USER u ON u.UserID = m.ManagerID
            ORDER BY m.ManagerID
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


# =========================================================
# 5. STUDENTS
# =========================================================

@app.route("/api/students", methods=["GET"])
def get_students():
    """List all students, joined with their USER info."""
    try:
        rows = run_query("""
            SELECT u.UserID, u.Username, u.Name, u.Email, u.ContactNo,
                   s.RollNo, s.Dept, s.Gender
            FROM USER u
            JOIN STUDENT s ON s.StudentID = u.UserID
            ORDER BY u.UserID
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/students", methods=["POST"])
def add_student():
    """
    Add a new student. This writes to BOTH the USER table (supertype)
    and STUDENT table (subtype), since that's how your schema splits it.

    Expected JSON body:
    {
        "username": "fatima_noor",
        "password": "student123",
        "name": "Fatima Noor",
        "email": "fatima@gmail.com",
        "contact_no": "03001234567",
        "roll_no": "BSAI51S25R020",
        "dept": "Artificial Intelligence",
        "gender": "Female"
    }
    """
    data = request.get_json()

    required = ["username", "password", "name", "email", "contact_no", "roll_no", "dept", "gender"]
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    try:
        with engine.connect() as conn:
            # Step 1: insert into USER (supertype) and get the new UserID
            result = conn.execute(text("""
                INSERT INTO USER (Username, Password, Name, Email, ContactNo, Role)
                VALUES (:username, :password, :name, :email, :contact_no, 'Student')
            """), data)
            new_user_id = result.lastrowid

            # Step 2: insert into STUDENT (subtype) using that same ID
            conn.execute(text("""
                INSERT INTO STUDENT (StudentID, RollNo, Dept, Gender)
                VALUES (:student_id, :roll_no, :dept, :gender)
            """), {**data, "student_id": new_user_id})

            conn.commit()

        return jsonify({"message": "Student added", "student_id": new_user_id}), 201

    except SQLAlchemyError as e:
        return error_response(e, 400)


@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    """Delete a student. ON DELETE CASCADE in your schema cleans up STUDENT,
    APPLICATION, FEE_PAYMENT, and MESS rows automatically."""
    try:
        affected = run_query(
            "DELETE FROM USER WHERE UserID = :id AND Role = 'Student'",
            {"id": student_id}, fetch=False
        )
        if affected == 0:
            return jsonify({"error": "Student not found"}), 404
        return jsonify({"message": "Student deleted"})
    except SQLAlchemyError as e:
        return error_response(e, 400)


# =========================================================
# 6. ROOMS
# =========================================================

@app.route("/api/rooms", methods=["GET"])
def get_rooms():
    try:
        rows = run_query("""
            SELECT r.RoomID, r.RoomNumber, r.Capacity, r.CurrentOccupants, r.Status,
                   f.FloorID, f.FloorNumber
            FROM ROOM r
            JOIN FLOOR f ON f.FloorID = r.FloorID
            ORDER BY f.FloorNumber, r.RoomNumber
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/rooms/<int:room_id>/status", methods=["PUT"])
def update_room_status(room_id):
    """Body: { "status": "Available" | "Full" | "Maintenance" }"""
    data = request.get_json()
    status = data.get("status")
    if status not in ("Available", "Full", "Maintenance"):
        return jsonify({"error": "Invalid status"}), 400
    try:
        affected = run_query(
            "UPDATE ROOM SET Status = :status WHERE RoomID = :id",
            {"status": status, "id": room_id}, fetch=False
        )
        if affected == 0:
            return jsonify({"error": "Room not found"}), 404
        return jsonify({"message": "Room status updated"})
    except SQLAlchemyError as e:
        return error_response(e, 400)


# =========================================================
# 7. APPLICATIONS
# =========================================================

@app.route("/api/applications", methods=["GET"])
def get_applications():
    try:
        rows = run_query("""
            SELECT a.AppID, a.AppDate, a.RequestedType, a.Status,
                   a.StudentID, su.Name AS StudentName, st.RollNo,
                   a.RoomID, r.RoomNumber,
                   a.WardenID, wu.Name AS WardenName
            FROM APPLICATION a
            JOIN USER su ON su.UserID = a.StudentID
            JOIN STUDENT st ON st.StudentID = a.StudentID
            LEFT JOIN ROOM r ON r.RoomID = a.RoomID
            LEFT JOIN USER wu ON wu.UserID = a.WardenID
            ORDER BY a.AppDate DESC
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/applications", methods=["POST"])
def create_application():
    """
    Body:
    { "student_id": 3, "room_id": 2, "app_date": "2026-06-22", "requested_type": "Double" }
    """
    data = request.get_json()
    required = ["student_id", "room_id", "app_date", "requested_type"]
    if any(not data.get(f) for f in required):
        return jsonify({"error": "Missing required fields"}), 400
    try:
        with engine.connect() as conn:
            result = conn.execute(text("""
                INSERT INTO APPLICATION (StudentID, RoomID, AppDate, RequestedType, Status)
                VALUES (:student_id, :room_id, :app_date, :requested_type, 'Pending')
            """), data)
            conn.commit()
            return jsonify({"message": "Application submitted", "app_id": result.lastrowid}), 201
    except SQLAlchemyError as e:
        return error_response(e, 400)


@app.route("/api/public/applications", methods=["GET"])
def get_public_applications():
    """Admissions queue for new hostel applicants."""
    try:
        rows = run_query("""
            SELECT p.ApplicationID, p.Username, p.Name, p.Email, p.ContactNo,
                   p.RollNo, p.Dept, p.Gender, p.RequestedType, p.Status,
                   p.AssignedRoomID, r.RoomNumber, p.ReviewedBy, wu.Name AS ReviewerName,
                   p.DecisionAt, p.CreatedAt
            FROM HOSTEL_APPLICATION p
            LEFT JOIN ROOM r ON r.RoomID = p.AssignedRoomID
            LEFT JOIN USER wu ON wu.UserID = p.ReviewedBy
            ORDER BY p.CreatedAt DESC
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/public/applications", methods=["POST"])
def create_public_application():
    """Create a new hostel admissions request before the user account exists."""
    data = request.get_json()
    required = ["username", "password", "name", "email", "contact_no", "roll_no", "dept", "gender", "requested_type"]
    if any(not data.get(f) for f in required):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        with engine.connect() as conn:
            result = conn.execute(text("""
                INSERT INTO HOSTEL_APPLICATION
                (Username, Password, Name, Email, ContactNo, RollNo, Dept, Gender, RequestedType, Status)
                VALUES
                (:username, :password, :name, :email, :contact_no, :roll_no, :dept, :gender, :requested_type, 'Pending')
            """), data)
            conn.commit()
            return jsonify({"message": "Application submitted", "application_id": result.lastrowid}), 201
    except SQLAlchemyError as e:
        return error_response(e, 400)


@app.route("/api/public/applications/<int:application_id>/decision", methods=["PUT"])
def decide_public_application(application_id):
    """
    Warden approves or rejects a new hostel applicant.
    On approval this creates the USER, STUDENT, and APPLICATION records.
    Body: { "status": "Approved" | "Rejected", "warden_id": 2, "room_id": 4 }
    """
    data = request.get_json()
    status = data.get("status")
    warden_id = data.get("warden_id")
    room_id = data.get("room_id")

    if status not in ("Approved", "Rejected"):
        return jsonify({"error": "status must be Approved or Rejected"}), 400

    try:
        with engine.connect() as conn:
            applicant = conn.execute(
                text("SELECT * FROM HOSTEL_APPLICATION WHERE ApplicationID = :id FOR UPDATE"),
                {"id": application_id}
            ).mappings().first()

            if not applicant:
                conn.rollback()
                return jsonify({"error": "Application not found"}), 404

            if applicant["Status"] != "Pending":
                conn.rollback()
                return jsonify({"error": "Application already decided"}), 400

            if status == "Rejected":
                conn.execute(text("""
                    UPDATE HOSTEL_APPLICATION
                    SET Status = 'Rejected', ReviewedBy = :warden_id, DecisionAt = NOW()
                    WHERE ApplicationID = :id
                """), {"warden_id": warden_id, "id": application_id})
                conn.commit()
                return jsonify({"message": "Application rejected"})

            if not room_id:
                conn.rollback()
                return jsonify({"error": "room_id is required when approving"}), 400

            room = conn.execute(
                text("SELECT RoomID, Capacity, CurrentOccupants, Status FROM ROOM WHERE RoomID = :id FOR UPDATE"),
                {"id": room_id}
            ).mappings().first()

            if not room:
                conn.rollback()
                return jsonify({"error": "Room not found"}), 404

            if room["CurrentOccupants"] >= room["Capacity"]:
                conn.rollback()
                return jsonify({"error": "Selected room is already full"}), 400

            user_result = conn.execute(text("""
                INSERT INTO USER (Username, Password, Name, Email, ContactNo, Role)
                VALUES (:username, :password, :name, :email, :contact_no, 'Student')
            """), {
                "username": applicant["Username"],
                "password": applicant["Password"],
                "name": applicant["Name"],
                "email": applicant["Email"],
                "contact_no": applicant["ContactNo"],
            })
            new_user_id = user_result.lastrowid

            conn.execute(text("""
                INSERT INTO STUDENT (StudentID, RollNo, Dept, Gender)
                VALUES (:student_id, :roll_no, :dept, :gender)
            """), {
                "student_id": new_user_id,
                "roll_no": applicant["RollNo"],
                "dept": applicant["Dept"],
                "gender": applicant["Gender"],
            })

            conn.execute(text("""
                INSERT INTO APPLICATION (StudentID, WardenID, RoomID, AppDate, RequestedType, Status)
                VALUES (:student_id, :warden_id, :room_id, CURDATE(), :requested_type, 'Approved')
            """), {
                "student_id": new_user_id,
                "warden_id": warden_id,
                "room_id": room_id,
                "requested_type": applicant["RequestedType"],
            })

            new_occupants = room["CurrentOccupants"] + 1
            new_status = "Full" if new_occupants >= room["Capacity"] else "Available"
            conn.execute(text("""
                UPDATE ROOM SET CurrentOccupants = :occ, Status = :status
                WHERE RoomID = :id
            """), {"occ": new_occupants, "status": new_status, "id": room_id})

            conn.execute(text("""
                UPDATE HOSTEL_APPLICATION
                SET Status = 'Approved',
                    AssignedRoomID = :room_id,
                    ReviewedBy = :warden_id,
                    DecisionAt = NOW()
                WHERE ApplicationID = :id
            """), {"room_id": room_id, "warden_id": warden_id, "id": application_id})

            conn.commit()
            return jsonify({"message": "Application approved", "student_id": new_user_id, "room_id": room_id})
    except SQLAlchemyError as e:
        return error_response(e, 400)


@app.route("/api/applications/<int:app_id>/decision", methods=["PUT"])
def decide_application(app_id):
    """
    Approve or reject an application. Body: { "status": "Approved", "warden_id": 2 }

    On approval, this also increments ROOM.CurrentOccupants and flips
    ROOM.Status to 'Full' if it just hit capacity — same logic as the
    transaction block commented in your original SQL script.
    """
    data = request.get_json()
    status = data.get("status")
    warden_id = data.get("warden_id")

    if status not in ("Approved", "Rejected"):
        return jsonify({"error": "status must be Approved or Rejected"}), 400

    try:
        with engine.connect() as conn:
            # Lock the application + room row for the duration of this transaction
            app_row = conn.execute(
                text("SELECT RoomID, Status FROM APPLICATION WHERE AppID = :id FOR UPDATE"),
                {"id": app_id}
            ).mappings().first()

            if not app_row:
                conn.rollback()
                return jsonify({"error": "Application not found"}), 404

            if app_row["Status"] != "Pending":
                conn.rollback()
                return jsonify({"error": "Application already decided"}), 400

            conn.execute(text("""
                UPDATE APPLICATION SET Status = :status, WardenID = :warden_id
                WHERE AppID = :id
            """), {"status": status, "warden_id": warden_id, "id": app_id})

            if status == "Approved":
                room = conn.execute(
                    text("SELECT Capacity, CurrentOccupants FROM ROOM WHERE RoomID = :id FOR UPDATE"),
                    {"id": app_row["RoomID"]}
                ).mappings().first()

                new_occupants = room["CurrentOccupants"] + 1
                new_status = "Full" if new_occupants >= room["Capacity"] else "Available"

                conn.execute(text("""
                    UPDATE ROOM SET CurrentOccupants = :occ, Status = :status
                    WHERE RoomID = :id
                """), {"occ": new_occupants, "status": new_status, "id": app_row["RoomID"]})

            conn.commit()
            return jsonify({"message": f"Application {status.lower()}"})

    except SQLAlchemyError as e:
        return error_response(e, 400)


# =========================================================
# 8. FEE PAYMENTS
# =========================================================

@app.route("/api/payments", methods=["GET"])
def get_payments():
    try:
        rows = run_query("""
            SELECT p.PaymentID, p.Amount, p.PaymentDate, p.PaymentType, p.Status,
                   p.StudentID, u.Name AS StudentName, s.RollNo
            FROM FEE_PAYMENT p
            JOIN USER u ON u.UserID = p.StudentID
            JOIN STUDENT s ON s.StudentID = p.StudentID
            ORDER BY p.PaymentDate DESC
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/payments/<int:payment_id>/status", methods=["PUT"])
def update_payment_status(payment_id):
    """Body: { "status": "Paid" | "Unpaid" | "Pending" }"""
    data = request.get_json()
    status = data.get("status")
    if status not in ("Paid", "Unpaid", "Pending"):
        return jsonify({"error": "Invalid status"}), 400
    try:
        affected = run_query(
            "UPDATE FEE_PAYMENT SET Status = :status WHERE PaymentID = :id",
            {"status": status, "id": payment_id}, fetch=False
        )
        if affected == 0:
            return jsonify({"error": "Payment not found"}), 404
        return jsonify({"message": "Payment status updated"})
    except SQLAlchemyError as e:
        return error_response(e, 400)


# =========================================================
# 9. MESS CARDS
# =========================================================

@app.route("/api/mess", methods=["GET"])
def get_mess_cards():
    try:
        rows = run_query("""
            SELECT m.MessCardID, m.MealDate, m.PackageType, m.Status,
                   m.StudentID, u.Name AS StudentName, s.RollNo
            FROM MESS m
            JOIN USER u ON u.UserID = m.StudentID
            JOIN STUDENT s ON s.StudentID = m.StudentID
            ORDER BY m.MealDate DESC
        """)
        return jsonify(rows)
    except SQLAlchemyError as e:
        return error_response(e)


@app.route("/api/mess/<int:card_id>/status", methods=["PUT"])
def update_mess_status(card_id):
    """Body: { "status": "Active" | "Suspended" }"""
    data = request.get_json()
    status = data.get("status")
    if status not in ("Active", "Suspended"):
        return jsonify({"error": "Invalid status"}), 400
    try:
        affected = run_query(
            "UPDATE MESS SET Status = :status WHERE MessCardID = :id",
            {"status": status, "id": card_id}, fetch=False
        )
        if affected == 0:
            return jsonify({"error": "Mess card not found"}), 404
        return jsonify({"message": "Mess card status updated"})
    except SQLAlchemyError as e:
        return error_response(e, 400)


# =========================================================
# 10. AUTH (simple login — matches Username + Password directly)
# =========================================================

@app.route("/api/login", methods=["POST"])
def login():
    """
    Body: { "username": "samiya_shahzad", "password": "student123" }

    NOTE: This compares the password as plain text, matching how your
    dummy data was inserted (e.g. 'student123' stored directly). This is
    fine for a course project demo. A production system would hash
    passwords (e.g. with bcrypt) before ever storing or comparing them —
    worth mentioning if your instructor asks about security.
    """
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    try:
        rows = run_query(
            "SELECT UserID, Username, Name, Email, Role FROM USER WHERE Username = :u AND Password = :p",
            {"u": username, "p": password}
        )
        if not rows:
            return jsonify({"error": "Invalid username or password"}), 401
        return jsonify(rows[0])
    except SQLAlchemyError as e:
        return error_response(e)


# =========================================================
# 11. RUN
# =========================================================

if __name__ == "__main__":
    app.run(debug=True, port=5000)
