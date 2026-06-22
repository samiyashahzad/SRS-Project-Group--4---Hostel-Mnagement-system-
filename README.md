# University of Sargodha Hostel Management System

This project has:
- a Flask backend in `hostel-backend`
- a MySQL schema for XAMPP in `hostel-backend/HostelManagementDB.sql`
- a browser frontend in `hostel-frontend-connected`

## Local setup

1. Clone the repo.
2. Create and activate a Python virtual environment inside `hostel-backend`.
3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Start XAMPP MySQL.
5. Import `hostel-backend/HostelManagementDB.sql` into MySQL.
6. Run the Flask backend:

```bash
python app.py
```

7. Open `hostel-frontend-connected/login.html` in a browser.

## Login credentials

Sample credentials are seeded in the database:
- `admin_uos` / `admin123`
- `warden_ali` / `warden123`
- `samiya_shahzad` / `student123`
- `arsheen_zahra` / `student123`
- `accountant_ahmed` / `acc123`
- `mess_babar` / `mess123`

## Notes

- Do not commit the virtual environment folder.
- Teammates should create their own venv after cloning.
- The frontend talks to the backend at `http://127.0.0.1:5000/api`.
