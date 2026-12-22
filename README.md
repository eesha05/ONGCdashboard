# Training Intelligence and Management System (ONGC)

An enterprise training analytics and management dashboard built for **Oil and Natural Gas Corporation Ltd. (ONGC)** that transforms Excel-based training and nomination records (`AMC_Training_Nomiantion_Plan_Demo.xlsx`) into an interactive, role-secured web application.

## Technology Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Recharts, Framer Motion, Lucide React, SheetJS (`xlsx`)
- **Backend**: Node.js, Express, `bcryptjs`, `jsonwebtoken`, SheetJS (`xlsx`)
- **Data Source**: `AMC_Training_Nomiantion_Plan_Demo.xlsx` (seeded into `backend/data/db.json` without modifying the original workbook)

## Demo Credentials
| Role | Corporate Email | Passcode | Access |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@ongc.co.in` | `admin123` | Full access (Logistics, Participant, Master Roster, Employee Directory, Add New Training) |
| **User** | `user@ongc.co.in` | `user123` | Read-only access (Logistics Analytics, Participant Analytics, Master Roster) |

## Running Locally
1. **Start the Backend**:
   ```powershell
   cd backend
   npm install
   node server.js
   ```
   Backend runs on `http://localhost:8000`.

2. **Start the Frontend** (in a second terminal):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`.
