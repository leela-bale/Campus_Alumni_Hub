# 🎓 Alumni Management & Engagement Portal

A comprehensive full-stack web application built with the MERN stack (MongoDB, Express, React, Node.js) to bridge the gap between educational institutions, their alumni, and current students.

---

## 📋 Table of Contents
- [Prerequisites](#-prerequisites)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Detailed Setup](#-detailed-setup)
- [Environment Configuration](#-environment-configuration)
- [Features](#-features)
- [Troubleshooting](#-troubleshooting)

---

## 🛠 Prerequisites

Before you begin, ensure you have the following installed on your system:

| Tool | Version (Recommended) | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v18.x` or higher | JavaScript Runtime |
| **npm** | `v9.x` or higher | Package Manager |
| **MongoDB** | `v6.0` or higher | Database |
| **Git** | `Latest` | Version Control |

> **Note:** This project uses `mongodb-memory-server` as a fallback, but a local or cloud MongoDB instance is highly recommended for data persistence.

---

## 📂 Project Structure

```text
alumni/
├── backend/            # Express.js Server & MongoDB Models
│   ├── src/
│   │   ├── controllers/# Business Logic
│   │   ├── models/     # Database Schemas
│   │   └── index.js    # Server Entry Point
│   └── .env.example    # Template for backend config
├── frontend/           # React.js (Vite) Application
│   ├── src/
│   │   ├── pages/      # View Components
│   │   └── services/   # API Communication
│   └── vite.config.js  # Frontend Build Config
└── package.json        # Root scripts for easy management
```

---

## 🚀 Quick Start

From the root directory, run these commands to get up and running instantly:

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Setup environment variables:**
   - Copy `backend/.env.example` to `backend/.env`
   - (Optional) Customize the values in `.env`

3. **Seed the database (Initial Data):**
   ```bash
   npm run seed
   ```

4. **Start the application:**
   ```bash
   # Opens both frontend (5173) and backend (5000)
   npm start
   ```

---

## ⚙️ Detailed Setup

### 1. Backend Configuration
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/alumni_db
JWT_SECRET=your_random_secret_key_here
JWT_EXPIRES_IN=7d
```

### 2. Frontend Configuration
```bash
cd frontend
npm install
```
The frontend is pre-configured to communicate with the backend on port 5000.

---

## ✨ Features

- **Auth:** Secure Login/Register with JWT & Role-based access (Admin, Alumni, Student).
- **Directory:** Searchable community list with responsive year-wise filtering.
- **Career:** Job board for alumni to post and students to apply.
- **Events:** Coordination for upcoming events and reports for past ones.
- **Gallery:** Interactive image viewer with zoom and download features for event reports.
- **Profiles:** Dynamic profile updates with real-time avatar reflection.
- **Analytics:** Admin dashboard for participation rates and demographics.

---

## 🛡 Best Practices for Portability

- **Lock Files:** Always commit `package-lock.json`. It ensures everyone installs the exact same version of dependencies.
- **Environment Variables:** Never commit `.env`. Use `.env.example` to share the required structure without leaking secrets.
- **Node Version:** Use an LTS version of Node.js to avoid compatibility issues with modern ES Modules.
- **OS Specifics:** Use cross-platform commands in `package.json` (e.g., avoid `rm -rf`, use `rimraf` if needed).

---

## ❓ Troubleshooting

**Q: Login returns 500 error.**
- Ensure MongoDB is running.
- Check if `JWT_SECRET` is defined in `backend/.env`.
- Run `npm run seed` to ensure the Admin user exists.

**Q: Port 5173 or 5000 is already in use.**
- Check for stale Node processes using `netstat -ano | findstr :5000`.
- Kill the process using `taskkill /F /PID <PID>` (Windows) or `kill -9 <PID>` (Mac/Linux).

**Q: Images not loading.**
- Ensure the `backend/uploads` directory exists and has correct permissions.

---

Built with ❤️ by the Alumni Portal Team.
