#  Hostel Management System — Backend Setup (run this on YOUR laptop)

This Flask app connects to your local MySQL and exposes the API the
frontend talks to. It must run on the same machine as your MySQL server.

## 1. Install dependencies

```
pip install -r requirements.txt
```

## 2. Make sure your database exists

If you haven't already, load the schema:

```
mysql -u root < HostelManagementDB.sql
```

(This is the same schema script you originally wrote — included here
for convenience.)

## 3. Check the connection string in app.py

Open `app.py` and look at the top:

```python
DATABASE_URI = os.environ.get(
    "DATABASE_URI",
    "mysql+pymysql://root:@localhost:3306/HostelManagementDB"
)
```

This assumes: user `root`, no password, port `3306`. If your MySQL
setup uses a password or different port, change this line, e.g.:

```python
"mysql+pymysql://root:yourpassword@localhost:3306/HostelManagementDB"
```

## 4. Run the server

```
python app.py
```

You should see:

```
* Running on http://127.0.0.1:5000
```

Leave this terminal running — it's your live backend.

## 5. Test it's working

Open a second terminal (or your browser) and visit:

```
http://127.0.0.1:5000/api/health
```

You should see `{"status": "ok", "database": "connected"}`. If you see
an error instead, it's almost always the connection string in step 3 —
double check username/password/port against your actual MySQL setup.

## 6. Open the frontend

With the backend still running, open `hostel-frontend-connected/login.html`
in your browser (currently: login + student dashboard are wired up to
real data; the rest of the pages are still on the static demo data —
see chat for next steps on converting them).

## Endpoints available

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | check server + DB connection |
| GET | /api/students | list all students |
| POST | /api/students | add a new student |
| DELETE | /api/students/:id | delete a student |
| GET | /api/rooms | list all rooms |
| PUT | /api/rooms/:id/status | change room status |
| GET | /api/applications | list all applications |
| POST | /api/applications | submit new application |
| PUT | /api/applications/:id/decision | approve/reject (updates room occupancy) |
| GET | /api/payments | list all fee payments |
| PUT | /api/payments/:id/status | update payment status |
| GET | /api/mess | list all mess cards |
| PUT | /api/mess/:id/status | activate/suspend mess card |
| POST | /api/login | check username/password against USER table |

## A note on passwords

This demo checks passwords as plain text, matching how your dummy data
was inserted. A real system would hash passwords (e.g. with `bcrypt`)
before storing or comparing them — worth mentioning if your instructor
asks about security, but out of scope for a course-project demo.
