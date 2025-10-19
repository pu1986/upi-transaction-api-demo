# UPI Transaction API Demo

This is a **mock UPI transaction API** built as a demo for banking/fintech integration tasks.
It is intended for **testing and learning purposes only**. **No real money is involved.**

---

## Features

* Initiate UPI transactions (payer → payee)
* Poll transaction status
* Retry on failure (max 3 retries)
* Activity logging
* JWT-based authentication
* Admin report endpoint

---

## Tech Stack

* **Backend:** Node.js, Express, Sequelize (PostgreSQL)
* **Frontend:** React, Vite
* **Messaging:** Kafka (for event-driven transaction flow)
* **Security:** JWT, Helmet, rate-limiting

---

## Prerequisites

* Node.js v22+
* PostgreSQL
* Kafka & Zookeeper (optional for event flow simulation)

---

## Backend Setup

1. Navigate to backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Configure `.env` file:

```
PORT=4000
DB_HOST=localhost
DB_USER=<your_db_user>
DB_PASS=<your_db_password>
DB_NAME=<your_db_name>
JWT_SECRET=<your_secret>
```

4. Seed the admin user:

```bash
node src/seedAdmin.js
```

5. Run backend:

```bash
npm run dev
```

---

## Frontend Setup

1. Navigate to frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Run frontend:

```bash
npm run dev
```

---

## Demo Credentials

* **Email:** `admin@example.com`
* **Password:** `password`

---

## Notes for Reviewer

### Mock Environment Only

* This is a sandbox; no actual money transfer occurs.

### Testing Flow

1. Login with the seeded admin account.
2. Initiate transactions using frontend.
3. Poll status and observe logs.
4. Retry logic and idempotency are implemented for transaction simulation.

### API Endpoints

| Method | Endpoint                                | Description                       |
| ------ | --------------------------------------- | --------------------------------- |
| POST   | `/auth/login`                           | Login and get JWT token           |
| POST   | `/api/v1/upi/transactions`              | Initiate a transaction            |
| GET    | `/api/v1/upi/transactions/:id`          | Check transaction status          |
| POST   | `/api/v1/upi/transactions/:id/callback` | Simulate callback for testing     |
| GET    | `/api/v1/admin/reports`                 | Fetch admin report (requires JWT) |

### Important

* Ensure backend is running before frontend.
* Kafka consumer simulates event-driven t
