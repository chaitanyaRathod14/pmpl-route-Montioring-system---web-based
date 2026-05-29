# 🚌 PMPL Route Monitoring System

**Pune Mahanagar Parivahan Mahamandal Ltd. — Bus Lane Enforcement Portal**

A full-stack web application for monitoring PMPL bus lanes and automatically generating challans when private vehicles intrude into bus lanes, detected via IoT sensors (Tinkercad simulation).

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React CRA, React Router v6, Socket.IO Client |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Real-time | Socket.IO (WebSockets) |
| Email | Nodemailer (Gmail) |
| Auth | JWT (JSON Web Tokens) + bcryptjs |

---

## 📁 Project Structure

```
pmpl-system/
├── backend/
│   ├── models/
│   │   ├── User.js          # Admin & User schema
│   │   └── Challan.js       # Challan schema
│   ├── routes/
│   │   ├── auth.js          # Login, Register, /me
│   │   ├── challan.js       # Intrusion, Approve, Reject, Pay
│   │   ├── admin.js         # Stats, All users, All challans
│   │   └── vehicle.js       # Vehicle search
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly
│   ├── utils/
│   │   └── email.js         # Nodemailer challan/welcome emails
│   ├── server.js            # Express + Socket.IO server
│   ├── seed.js              # Demo account seeder
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.js    # JWT auth state
    │   │   └── SocketContext.js  # WebSocket state
    │   ├── components/
    │   │   ├── Layout.js         # Sidebar navigation
    │   │   └── NotificationOverlay.js  # Live alerts
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── AdminDashboard.js
    │   │   ├── AdminChallans.js  # Approve/Reject workflow
    │   │   ├── AdminSimulator.js # Tinkercad IoT simulator
    │   │   ├── AdminUsers.js
    │   │   ├── UserDashboard.js
    │   │   └── UserChallans.js   # Pay challans
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── .env.example
    └── package.json
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- Gmail account (for email notifications)

### 1. Clone & Install

```bash
# Backend
cd pmpl-system/backend
npm install
cp .env.example .env
# Edit .env with your values

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2. Configure Backend `.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pmpl_db
JWT_SECRET=your_secret_key_here
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password    # See Gmail App Passwords below
CLIENT_URL=http://localhost:3000
IOT_API_KEY=PMPL_IOT_2024
```

### 3. Configure Frontend `.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 4. Seed Demo Accounts

```bash
cd backend
node seed.js
```

### 5. Start Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

Open `http://localhost:3000`

---

## 👤 Demo Accounts

| Role | Email | Password | Details |
|------|-------|----------|---------|
| 🛡️ Admin (Police Officer) | admin@pmpl.com | Admin@123 | Badge: PNP-2024-001 |
| 🚗 Vehicle Owner | user@pmpl.com | User@123 | Vehicle: MH12AB1234 |
| 🚗 Vehicle Owner 2 | user2@pmpl.com | User@123 | Vehicle: MH14CD5678 |

---

## 🔄 Complete System Flow

```
Tinkercad Sensor → POST /api/challans/intrusion
        ↓
   MongoDB: Challan created (status: pending)
        ↓
   Socket.IO → Admin Room: "new-intrusion-alert"
        ↓
   Admin sees live popup alert on dashboard
        ↓
   Admin Reviews → Approve / Reject
        ↓ (on approve)
   Challan status: "approved"
   Socket.IO → User Room: "challan-approved"
   Email sent to vehicle owner
        ↓
   User sees challan on portal
   User pays → status: "paid"
```

---

## 🔌 Tinkercad / IoT Integration

### Arduino Code Snippet (for Tinkercad)

When your sensor detects a vehicle in the bus lane, send this HTTP POST:

```
POST http://YOUR_SERVER_IP:5000/api/challans/intrusion
Content-Type: application/json

{
  "vehicleNumber": "MH12AB1234",
  "route": "Route 1 - Swargate to Katraj",
  "busStop": "Swargate Bus Stop",
  "sensorId": "SENSOR-01",
  "signal": "HIGH",
  "duration": 5,
  "apiKey": "PMPL_IOT_2024"
}
```

**API Key:** `PMPL_IOT_2024` (configurable in `.env` as `IOT_API_KEY`)

### Tinkercad Simulator (Built-in)
Admin portal → **IoT Simulator** tab lets you:
- Manually trigger intrusions with custom vehicle numbers
- Configure route, bus stop, sensor ID
- Enable auto-mode (fires every 8 seconds)
- Watch real-time system log
- See WebSocket alerts appear live

---

## 📧 Gmail Setup (App Password)

1. Go to Google Account → Security
2. Enable 2-Step Verification
3. Go to App Passwords → Generate for "Mail"
4. Use the 16-character password in `EMAIL_PASS`

---

## 🛡️ API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register admin/user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | JWT | Get current user |

### Challans
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/challans/intrusion` | API Key | IoT sensor trigger |
| POST | `/api/challans/simulate` | Admin JWT | Tinkercad simulation |
| GET | `/api/challans` | JWT | Get challans (role-filtered) |
| GET | `/api/challans/pending` | Admin JWT | Pending challans |
| PUT | `/api/challans/:id/approve` | Admin JWT | Approve + send email |
| PUT | `/api/challans/:id/reject` | Admin JWT | Reject challan |
| PUT | `/api/challans/:id/pay` | User JWT | Mark as paid |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin JWT | Dashboard statistics |
| GET | `/api/admin/users` | Admin JWT | All registered users |
| GET | `/api/admin/challans/all` | Admin JWT | All challans with filter |

### Vehicles
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/vehicles/search?q=MH12` | Admin JWT | Search by vehicle number |

---

## ⚡ WebSocket Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `join-admin` | Client→Server | Join admin notification room |
| `join-user` | Client→Server | Join user-specific room |
| `vehicle-lane-intrusion` | Client→Server | Manual IoT trigger |
| `new-intrusion-alert` | Server→Admin | Live alert with challan details |
| `challan-approved` | Server→User | Notifies user of approved challan |

---

## 🎨 Features Summary

### Admin Portal
- ✅ Login/Register as Police Officer
- ✅ Live dashboard with statistics
- ✅ Real-time WebSocket alerts for intrusions
- ✅ Review pending challans (Approve/Reject)
- ✅ Set custom fine amount per challan
- ✅ Add officer remarks
- ✅ View all challans with status filtering
- ✅ View all registered vehicle owners
- ✅ IoT Simulator with system log

### User Portal
- ✅ Login/Register as Vehicle Owner
- ✅ Dashboard with vehicle info & challan summary
- ✅ Real-time notification when challan is approved
- ✅ View all issued challans
- ✅ Challan detail modal
- ✅ Mark challans as paid
- ✅ Receive email notification with challan details

### Email Notifications
- ✅ Welcome email on registration
- ✅ Detailed challan email on approval (HTML template)
- ✅ Shows fine amount, location, date/time, officer info

---

## 🔐 Security

- JWT tokens (7-day expiry)
- bcrypt password hashing (12 rounds)
- Role-based route protection
- IoT endpoint protected with API key
- Users can only see their own approved challans

---

*PMPL Route Monitoring System — Pune, Maharashtra*
