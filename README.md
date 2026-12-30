# InternTrack — Internship Registration & Tracking Portal (Challenge FS-02)

A full-stack internship recruitment portal built with **React, Tailwind CSS, Node.js, Express.js, and MySQL**. Students can apply for internship tracks with PDF resume uploads and track their application status using a unique generated ID, while recruiters can authenticate, review applications, view/download resumes, and update candidate statuses from a protected admin dashboard.

## Features

- **Student Portal:**
  - Landing page showcasing available internship domains (`Full Stack Development`, `Data Analytics`, `AI/ML`).
  - Validated registration form with `multipart/form-data` PDF resume upload (max 5 MB, verified by extension, MIME type, and `%PDF-` magic header).
  - Automatic unique Application ID generation (`INT-YYYY-XXXXXXXX`) with copy-to-clipboard and direct tracking link.
  - Public application status tracker showing minimal non-sensitive status details with color-coded badges (`Pending`, `Shortlisted`, `Selected`, `Rejected`).
- **Admin Portal:**
  - JWT-authenticated admin login (`bcrypt` password hashing).
  - Live dashboard statistics (`Total`, `Pending`, `Shortlisted`, `Selected`, `Rejected`) sourced from MySQL.
  - Search by student name, email, or application ID, plus domain and status filtering.
  - Student detail modal, inline PDF viewing, secure PDF download, and instant status updates.

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, Multer, `mysql2/promise`, `jsonwebtoken`, `bcrypt`, `dotenv`, `cors`, Nodemon

## Folder Structure

```text
internship-tracking-portal/
├── backend/
│   ├── config/
│   │   ├── constants.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── applicationController.js
│   │   └── healthController.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── healthRoutes.js
│   ├── scripts/
│   │   └── createAdmin.js
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── StudentDetailModal.jsx
│   │   ├── constants/
│   │   │   └── internship.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── AdminLoginPage.jsx
│   │   │   ├── ApplyPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   └── TrackPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## MySQL Database Setup

1. Ensure MySQL Server 8.0+ is running locally.
2. Execute the schema script to create the `internship_portal` database and its `applications` and `admins` tables:

```bash
mysql -u root -p < backend/database/schema.sql
```

## Environment Variable Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=internship_portal

JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=1d

ADMIN_NAME=Portal Admin
ADMIN_EMAIL=admin@internshipportal.local
ADMIN_PASSWORD=ChangeMe123!
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Installation Commands

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Admin Account Creation

Run the seed script from `backend/` after configuring `backend/.env` and initializing MySQL:

```bash
cd backend
npm run seed:admin
```

## Startup Commands

### Backend

```bash
cd backend
npm run dev     # Development (Nodemon)
# or
npm start       # Production
```

Backend runs at `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm run dev     # Development (Vite)
# or
npm run build   # Production build
```

Frontend runs at `http://localhost:5173`.

## API Documentation

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server and MySQL connection check |
| `POST` | `/api/applications` | Public | Submit student application (`multipart/form-data`, file field: `resume`) |
| `GET` | `/api/applications/track/:applicationId` | Public | Track application status (`INT-YYYY-XXXXXXXX`) |
| `POST` | `/api/admin/login` | Public | Authenticate admin and return JWT |
| `GET` | `/api/admin/applications` | JWT | List applications (`?search=`, `?domain=`, `?status=`) |
| `GET` | `/api/admin/applications/:id` | JWT | Retrieve full student details |
| `PATCH` | `/api/admin/applications/:id/status` | JWT | Update status (`Pending`, `Shortlisted`, `Selected`, `Rejected`) |
| `GET` | `/api/admin/stats` | JWT | Retrieve dashboard counts by status and domain |
| `GET` | `/api/admin/applications/:id/resume` | JWT | Stream PDF resume inline or as attachment (`?download=true`) |

## Application Workflow

1. Student visits `/` and selects a domain or clicks **Apply Now** (`/apply`).
2. Student fills in personal/academic details, uploads a PDF resume (<= 5 MB), and submits.
3. Backend validates inputs and PDF magic bytes, stores the record in MySQL with status `Pending`, and returns a unique `INT-YYYY-XXXXXXXX` ID.
4. Student copies the ID and tracks progress anytime on `/track`.
5. Admin signs in at `/admin/login`, reviews candidates on `/admin/dashboard`, inspects resumes, and updates statuses—immediately reflected on `/track`.

## Testing Instructions

1. Start both backend (`npm run dev` in `backend/`) and frontend (`npm run dev` in `frontend/`).
2. Verify `GET http://localhost:5000/api/health` returns `database: "connected"`.
3. Submit an application at `http://localhost:5173/apply`, verify validation errors on invalid fields/non-PDF files, and copy the generated Application ID on success.
4. Track the ID at `http://localhost:5173/track` and confirm it shows `Pending`.
5. Sign in at `http://localhost:5173/admin/login`, verify dashboard statistics, search/filter applications, view/download the PDF resume, and update status to `Shortlisted` or `Selected`.
6. Re-check `/track` to confirm the updated status is reflected immediately.
