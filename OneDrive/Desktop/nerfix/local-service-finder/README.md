# Local Service Finder with Verified Reviews & Price Transparency

A full-stack web application connecting users with trusted local service providers.

## Tech Stack
- **Frontend**: React.js (with React Router, Axios, Tailwind CSS)
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT

## Project Structure
```
local-service-finder/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── index.js
│   ├── schema.sql
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── context/
    │   ├── services/
    │   └── App.jsx
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js >= 18
- PostgreSQL >= 14

### 1. Database Setup
```bash
# Create database
psql -U postgres -c "CREATE DATABASE local_service_finder;"

# Run schema
psql -U postgres -d local_service_finder -f backend/schema.sql
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your DB credentials and JWT secret

npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Default Admin Account
After running the schema seed, login with:
- Email: `admin@localservice.com`
- Password: `admin123`

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user or provider
- `POST /api/auth/login` - Login

### Services
- `GET /api/services/categories` - List categories
- `GET /api/services/providers` - List providers (with filters)
- `GET /api/services/providers/:id` - Provider profile

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my` - User's bookings
- `PATCH /api/bookings/:id/status` - Update booking status

### Reviews
- `POST /api/reviews` - Submit review (completed bookings only)
- `GET /api/reviews/provider/:id` - Provider reviews

### Admin
- `GET /api/admin/providers` - All providers
- `PATCH /api/admin/providers/:id/verify` - Verify provider
- `GET /api/admin/users` - All users
- `GET /api/admin/bookings` - All bookings
