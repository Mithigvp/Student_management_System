# Student Management System (College Management Portal)

A full stack web application with **login, roles (Admin / Student)**, student records, courses, departments,
announcements, notifications, contact messages, reports and more.
Built with **React (Vite)**, **Node.js**, **Express.js** and **MongoDB Atlas (Mongoose)**.

> Version 2 upgrades the original mini project (student CRUD) into a role-based college portal.
> All version 1 features still work, now behind the Admin login.

## Features

**Public website:** Home, About, Contact (messages saved in MongoDB), Login, Registration, Forgot / Reset password.

**Authentication and security**
- Registration (always creates a *Student*; a role sent by the browser is ignored), login, logout
- Passwords hashed with **bcryptjs**; **JWT** stored in an **HTTP-only cookie** ("Remember me" = 30-day cookie)
- Forgot password with a secure, expiring (30 min) token. Only a hash of the token is stored, and the answer is the same whether or not the email exists
- Login / register / password-reset / contact **rate limiting**
- Role checks on **both** the React routes and every backend API (`protect`, `authorize` middleware)
- Deactivated accounts cannot log in, and an existing session stops working immediately

**Admin portal** (`/admin/...`)
- Dashboard: 7 live cards, 4 charts (by course, by department, active vs inactive, monthly registrations), recent students, latest messages, recent activity, notifications, quick actions
- Manage Students: add (optionally with a login account), edit, delete (confirmation), details, **search, 5 filters, sorting, pagination, CSV export**
- Manage Users: activate / deactivate accounts
- Manage Courses (assign students, cannot delete a course that still has students) and Departments (assign courses, view students)
- Announcements: draft / publish, announcement date, send to all students, a course or a department. Students get a notification
- Contact Messages: read, mark as read, delete
- Reports and Analytics, Activity Logs, Admin Profile, Settings (change password, logout)

**Student portal** (`/student/...`)
- Dashboard (welcome, student ID, course, department, semester, enrollment date, status, announcements, notifications)
- My Profile (edit phone, address, date of birth), Academic Details, Announcements, Notifications (mark as read), Change Password
- A student can only ever read or change **their own** data

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router DOM, CSS3, Fetch API, Hooks (`useState`, `useEffect`, `useContext`) |
| Backend | Node.js, Express.js, REST API, CORS, cookie-parser, express-rate-limit |
| Security | bcryptjs, jsonwebtoken |
| Database | MongoDB Atlas, Mongoose |
| Tools | VS Code, Postman, Git, GitHub, npm |

No chart / toast / HTTP library was added on purpose: the charts, toast notifications and API helper are small
hand-written components, so the project needs fewer packages and is easier to explain in a viva.

## Folder Structure

```
student-management-system/
├── backend/
│   ├── config/db.js
│   ├── models/        User, Student, Course, Department, Announcement, Notification, Contact, ActivityLog
│   ├── controllers/   auth, student, course, department, announcement, notification, contact, profile, admin
│   ├── routes/        auth, public, me, students, courses, departments, announcements, notifications, contact, admin
│   ├── middleware/    authMiddleware (protect / authorize), rateLimiters, errorMiddleware
│   ├── utils/         token, validators, activity (logs + notifications), announcements, httpError, asyncHandler
│   ├── scripts/       createAdmin.js, seedBasics.js
│   ├── server.js  package.json  .env.example
├── frontend/
│   ├── src/
│   │   ├── context/    AuthContext, ToastContext
│   │   ├── layouts/    PublicLayout, AdminLayout, StudentLayout, DashboardLayout
│   │   ├── components/ Navbar, Sidebar, Footer, ProtectedRoute, Modal, ConfirmDialog, Pagination, Charts,
│   │   │               StudentForm, StudentTable, SearchBar, DashboardCard, PasswordInput,
│   │   │               ProfileEditor, ChangePasswordForm
│   │   ├── pages/      (public) Home About Contact · auth/ Login Register ForgotPassword ResetPassword
│   │   │               admin/ ...14 pages · student/ ...5 pages · Notifications
│   │   ├── services/   api.js (fetch helper), authService, studentService, adminService, portalService
│   │   ├── utils/format.js · App.jsx · App.css · main.jsx
│   ├── .env.example  index.html  vite.config.js  package.json
├── postman/Student-Management-API.postman_collection.json
├── documentation/   PROJECT-REPORT.md (v1) · VIVA-QUESTIONS.md (v1) · FEATURES-AND-VIVA.md (v2) · FEATURE-CHECKLIST.md
└── README.md
```

## Setup (VS Code, two terminals)

**Requirements:** Node.js 18+, a free MongoDB Atlas account.

### 1. MongoDB Atlas
1. Sign up at https://www.mongodb.com/cloud/atlas and create a project.
2. **Build a Database** -> free **M0** -> Create.
3. **Database Access** -> add a database user (username + password, read and write).
4. **Network Access** -> add your IP (or `0.0.0.0/0` for development only).
5. **Connect** -> **Drivers** -> copy the connection string and replace `<username>` / `<password>`
   (URL-encode special characters in the password, e.g. `@` -> `%40`).

The database is `student_management_db`; collections are created automatically.

### 2. Backend (terminal 1)
```bash
cd backend
npm install
```
Edit `backend/.env` (see `.env.example`):

| Variable | Meaning |
|----------|---------|
| `PORT` | API port (5000) |
| `MONGO_URI` | your Atlas connection string |
| `JWT_SECRET` | long random string. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL`, `FRONTEND_URL` | `http://localhost:5173` (CORS and password-reset link) |

The server **refuses to start** if `JWT_SECRET` is missing, too short, or still the placeholder.

```bash
npm run create-admin -- "Your Name" you@example.com YourPassword123   # first admin account (one time)
npm run seed-basics        # optional: sample departments and courses for the registration page
npm run dev
```
Expected output: `MongoDB Connected: ...` and `Server running on http://localhost:5000`.
Check http://localhost:5000 -> `{"success":true,"message":"Student Management API is running"}`.

> **There is no way to become an admin from the website** (by design). The first admin is created with
> `npm run create-admin`. Passwords need 8+ characters with a letter and a number.

### 3. Frontend (terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 . `frontend/.env` holds `VITE_API_URL=http://localhost:5000/api`
(restart `npm run dev` after changing it).

Production check: `npm run build` (output in `frontend/dist`).

### 4. First run (suggested demo order)
1. Login as the admin -> **Manage Departments** -> add a department -> **Manage Courses** -> add a course (or run `npm run seed-basics`).
2. Log out -> **Register** as a student -> login -> explore the Student portal.
3. Login as admin -> **Announcements** -> publish one -> the student sees it and gets a notification.
4. Send a message from the **Contact** page -> read it in **Contact Messages**.

**Forgot password:** this project has no email service. The reset link is **printed in the backend terminal**
(`[PASSWORD RESET] Link for ...`). In production, send it by email (e.g. Nodemailer).

## Pages and routes

| Area | Routes |
|------|--------|
| Public | `/` `/about` `/contact` `/login` `/register` `/forgot-password` `/reset-password/:token` |
| Admin only | `/admin/dashboard` `/admin/students` `/admin/students/add` `/admin/students/:id` `/admin/students/:id/edit` `/admin/users` `/admin/courses` `/admin/departments` `/admin/announcements` `/admin/messages` `/admin/reports` `/admin/activity` `/admin/notifications` `/admin/profile` `/admin/settings` |
| Student only | `/student/dashboard` `/student/profile` `/student/academic-details` `/student/announcements` `/student/notifications` `/student/change-password` |

Unauthenticated visitors are sent to `/login`; a logged-in user opening the wrong area is redirected to their own dashboard.

## API documentation

Base URL `http://localhost:5000/api`. Auth = HTTP-only cookie (Postman also accepts `Authorization: Bearer <jwt>`).
Errors: `{ "success": false, "message": "..." }` with 400 validation, 401 not logged in, 403 wrong role / deactivated, 404 not found, 409 duplicate / in use, 429 rate limited.

| Access | Method | Endpoint | Purpose |
|--------|--------|----------|---------|
| Public | POST | `/auth/register` | Student registration (role is always `student`) |
| Public | POST | `/auth/login` | Login (sets cookie) |
| Public | POST | `/auth/forgot-password` | Request reset link (same answer for any email) |
| Public | POST | `/auth/reset-password/:token` | Set a new password |
| Public | POST | `/contact` | Send a contact message |
| Public | GET | `/public/courses`, `/public/departments` | Registration dropdowns |
| Logged in | POST | `/auth/logout` | Clear cookie |
| Logged in | GET | `/auth/me` | Current user |
| Logged in | PUT | `/auth/change-password` | Change own password |
| Logged in | GET / PUT | `/me/profile` | Own profile (only permitted fields editable) |
| Logged in | GET | `/notifications`, `/notifications/unread-count` | Own notifications |
| Logged in | PATCH | `/notifications/read-all`, `/notifications/:id/read` | Mark as read |
| Student | GET | `/me/dashboard`, `/me/academic`, `/me/announcements` | Student portal data |
| Admin | GET POST | `/students` | List (`keyword, course, department, semester, gender, status, sort, order, page, limit`) / create |
| Admin | GET | `/students/stats`, `/students/search`, `/students/filters`, `/students/export` | Stats, search, dropdown values, CSV |
| Admin | GET PUT DELETE | `/students/:id` | One student |
| Admin | GET POST | `/courses` · GET PUT DELETE `/courses/:id` · POST `/courses/:id/assign` | Courses |
| Admin | GET POST | `/departments` · GET PUT DELETE `/departments/:id` · PUT `/departments/:id/courses` | Departments |
| Admin | GET POST | `/announcements` · PUT DELETE `/announcements/:id` | Announcements |
| Admin | GET | `/contact`, `/contact/:id` · PATCH `/contact/:id/read` · DELETE `/contact/:id` | Contact messages |
| Admin | GET | `/admin/stats`, `/admin/reports`, `/admin/activity`, `/admin/users` | Dashboard, reports, logs, users |
| Admin | PATCH | `/admin/users/:id/status` | Activate / deactivate an account |

## Postman testing

1. Import `postman/Student-Management-API.postman_collection.json`.
2. Set the collection variables `adminEmail` and `adminPassword` to your admin account.
3. Right-click the collection -> **Run collection**. Folders run in order: public -> admin -> student -> authorization (403 checks) -> cleanup.
   Every request has automatic tests for the status code and key response fields. Login uses the HTTP-only cookie, which Postman stores automatically.
4. Login is limited to 10 attempts / 15 minutes; one full run uses about 6 logins, so wait before running again.

The cleanup folder deletes the test data it created (`PM Test Department`, `PM Test Course`, students `PMSTU1` / `PMSTU2`).

## Security notes

- Passwords: bcrypt (cost 10), never returned by the API (`select: false`, `toSafeJSON`).
- JWT in an HTTP-only cookie (JavaScript cannot read it); `secure` + `sameSite: none` in production. The user is reloaded from MongoDB on every request.
- The role comes from the database, never from the request. `role`, `isActive`, `student` link can not be changed through the profile endpoint.
- Students are found through `req.user`, never through an ID in the URL, so one student can not open another student's data.
- Input validated on the server (Mongoose schemas + explicit checks); search text is regex-escaped; CSV cells are protected against formula injection; JSON body limit 100 kb.
- Never commit `.env` (already in `.gitignore`).
- Not implemented: profile picture upload (optional in the brief; skipped because secure file upload needs extra packages and storage) and a real email service.

## Git / GitHub

```bash
git init
git status               # .env must NOT be listed
git add .
git commit -m "Student Management System v2"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## Documentation

- `documentation/FEATURES-AND-VIVA.md` - explanation of every new feature, a presentation script and viva questions
- `documentation/FEATURE-CHECKLIST.md` - what is implemented and how far it has been verified
- `documentation/PROJECT-REPORT.md`, `VIVA-QUESTIONS.md` - the original version 1 report and questions
