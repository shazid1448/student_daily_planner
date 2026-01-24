Student Daily Planner (Option A: Separate HTML & PHP)
====================================================

Structure:
- /html  -> pure frontend HTML pages
- /php   -> backend PHP scripts (login, CRUD, etc.)
- /assets/css/style.css
- /assets/js/app.js
- create_tables.sql

Main features:
- Register & login
- Dashboard with digital clock, date, mini calendar
- Notes (add/delete, loaded via AJAX)
- Teacher list (add/delete)
- Class routine (add/delete)
- Tasks (add, mark done, delete)
- Session-based auth, checked by /php/auth_check.php and JS.

How to run:
1. Copy this folder into your web root (e.g. htdocs/student_daily_planner_optionA).
2. Import create_tables.sql into phpMyAdmin.
3. Update php/db.php with your MySQL credentials if needed.
4. Open http://localhost/student_daily_planner_optionA/html/index.html
