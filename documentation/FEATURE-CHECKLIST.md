# Feature Checklist (honest status)

**How to read this.** "Code complete" means the code is written and wired up. "Checked" means what could be
verified *without a database or `npm install`* in the environment where the code was produced:

- every backend file passes `node --check`; every `require()` path resolves; every controller function used by a route exists
- the whole frontend bundles with esbuild (all imports and named exports resolve; JSX is valid)
- every service function imported by a page exists

**Not yet done by anyone: running the app against MongoDB Atlas, `npm run build` with Vite, and clicking
through the pages in a browser.** That is the "Final testing" step and it must be done on your computer.
Use the Postman collection (129 requests with automatic tests) and the manual checklist at the bottom.
Please do not write "Pass" in the project report until you have actually seen it pass.

## Implementation status

| # | Feature | Code complete | Checked |
|---|---------|:---:|:---:|
| 1 | Registration (Student role forced, duplicate email / student ID, hashed password, toast) | yes | static |
| 2 | Login (show/hide password, remember me, validation, loading, role redirect, JWT cookie) | yes | static |
| 3 | Forgot / reset password (hashed, 30-minute token, same answer for every email) | yes | static |
| 4 | Logout, session restore, session-expiry handling | yes | static |
| 5 | Role-based routes (React) and role middleware (API) | yes | static |
| 6 | Admin dashboard: 7 cards, 4 charts, recent students / messages / activity, notifications, quick actions | yes | static |
| 7 | Student dashboard | yes | static |
| 8 | Student management: CRUD, search, 5 filters, sorting, pagination, CSV export, confirm delete | yes | static |
| 9 | Courses: CRUD, search, assign students, delete blocked while students are assigned | yes | static |
| 10 | Departments: CRUD, view details/students, assign courses, delete blocked while in use | yes | static |
| 11 | Announcements: CRUD, draft/publish, date, audience (all / course / department), notifications | yes | static |
| 12 | Notifications: list, unread badge, mark one / all as read | yes | static |
| 13 | Contact: public form -> MongoDB; admin list, read, mark read, delete | yes | static |
| 14 | Profile (admin + student), change password, account activate / deactivate | yes | static |
| 15 | Reports and analytics, activity logs | yes | static |
| 16 | Rate limiting (login, register, reset, contact), CORS with credentials, env-based secrets | yes | static |
| 17 | Responsive navy / sky theme, separate Admin and Student navigation, mobile menu | yes | not viewed in a browser |
| 18 | `.env.example` files, `create-admin` and `seed-basics` scripts, README, Postman collection | yes | collection JSON validated |

## Not implemented (and why)

- **Profile picture upload.** The brief says "if implemented securely". Secure upload needs file-type checks, size limits and
  storage (multer + disk/cloud). It was left out rather than done insecurely.
- **Sending real emails.** The reset link is printed in the backend terminal. A real project would use Nodemailer or a mail API.
- **Recharts / React Toastify / Axios / icon packages.** Listed as optional. Charts, toasts and the fetch helper are small custom
  components, and emoji are used as icons, so there are no extra dependencies.

## Manual test checklist (do this once, then fill your report)

- [ ] `npm run create-admin` works, `npm run dev` shows "MongoDB Connected"
- [ ] Register a student -> in Atlas the `users` document has a long `$2a$...` password (not your password)
- [ ] Register request with `"role":"admin"` (Postman) still creates a student
- [ ] Admin login -> `/admin/dashboard`; student login -> `/student/dashboard`
- [ ] Logged in as student, open `/admin/dashboard` in the address bar -> you are sent back to the student dashboard
- [ ] Logged in as student, call `GET /api/students` in Postman -> 403
- [ ] Logged out, open `/student/profile` -> redirected to `/login`
- [ ] Add / edit / delete a student; search; each filter; sort a column; change page; export CSV and open it
- [ ] Add a course; try to delete it while a student uses it -> blocked with a message
- [ ] Publish an announcement -> student sees it and the bell shows a number; mark as read
- [ ] Contact form -> appears in Admin > Contact Messages; mark as read; delete
- [ ] Student: edit phone / address; change password; login with the new password
- [ ] Admin: deactivate a student -> that student can no longer log in
- [ ] Forgot password -> copy the link from the backend terminal -> set a new password -> login
- [ ] Resize the browser to phone width: menu button, tables become cards
- [ ] `cd frontend && npm run build` finishes without errors
