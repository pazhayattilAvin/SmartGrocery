# 🛒 AI Smart Grocery System

SmartGrocery helps a household plan a shopping trip, track what is already in the kitchen and review spending and food waste. The React interface connects to a FastAPI backend with PostgreSQL storage.

[![Python](https://img.shields.io/badge/Python-3.10+-blue)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.2+-cyan)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-336791)](https://www.postgresql.org/)

## Screenshots

These views use the project’s sample household and grocery records. The React interface and FastAPI server ran locally against SQLite, with a date conversion in the local seed script to handle SQLite timestamps.

| Household dashboard | Grocery shop | Virtual inventory |
| --- | --- | --- |
| ![Household dashboard](dashboard.jpg) | ![Grocery shop](shop.jpg) | ![Virtual inventory](inventory.jpg) |

Check the inventory before buying groceries, review orders after shopping and use the budget page to track spending.

## 🌟 Features

- **🧠 AI Predictions** - Knows when you'll run out before you do
- **📊 Waste Analytics** - Track and reduce household food waste  
- **💰 Budget Intelligence** - Smart spending insights and anomaly detection
- **🍽️ Recipe Generator** - Cook from what you already have at home
- **👨‍👩‍👧 Family Groups** - Manage household budgets and grocery shopping
- **📦 Inventory Management** - Track what you have and when you'll run out
- **🛍️ Price Comparisons** - Find the best deals across stores
- **📱 Beautiful UI** - Modern, responsive interface with Framer Motion animations

## 📁 Project Structure

```
smart_grocery/
├── backend/                   # FastAPI REST API
│   ├── main.py               # Entry point
│   ├── config.py             # Configuration
│   ├── database.py           # Database setup
│   ├── auth.py               # Authentication & JWT
│   ├── models/               # SQLAlchemy ORM models
│   ├── routers/              # API endpoints
│   ├── schemas/              # Pydantic schemas
│   ├── seed_data.py          # Sample data generator
│   └── requirements.txt      # Python dependencies
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API client
│   │   ├── context/          # React context
│   │   └── App.jsx           # Main App
│   ├── index.html
│   └── package.json          # Node dependencies
├── database/
│   └── schema.sql            # Full SQL schema
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+** ([Download](https://www.python.org/))
- **Node.js 18+** ([Download](https://nodejs.org/))
- **PostgreSQL 14+** ([Download](https://www.postgresql.org/))

### Option 1: Automated Setup (Windows)
Double-click `start.bat` - it will handle everything!

### Option 2: Manual Setup

#### 1. Clone & Navigate
```bash
git clone https://github.com/pazhayattilAvin/SmartGrocery.git
cd SmartGrocery
```

#### 2. Database Setup
```bash
# Create the database
psql -U postgres -c "CREATE DATABASE smart_grocery;"
```

#### 3. Backend Setup
```bash
cd backend

# Create virtual environment (optional)
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env with your PostgreSQL credentials:
# DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/smart_grocery

# Seed the database with sample data
python seed_data.py

# Start the backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 4. Frontend Setup (New Terminal)
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🌐 Access the Application

| Component | URL | Credentials |
|-----------|-----|-------------|
| Frontend | http://localhost:5173 | demo@smartgrocery.com / password123 |
| API Docs | http://localhost:8000/api/docs | Same |
| API ReDoc | http://localhost:8000/api/redoc | Same |

## 🔑 Demo Account
- **Email**: `demo@smartgrocery.com`
- **Password**: `password123`

## 📚 API Documentation

The API follows REST conventions with OpenAPI documentation:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

### Main Endpoints
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login user
- `GET /api/products` - List grocery items
- `GET /api/inventory` - User's inventory
- `POST /api/orders` - Create order
- `GET /api/ai/suggestions` - AI recommendations
- `GET /api/waste/analytics` - Waste analytics
- `GET /api/budget/insights` - Budget analysis

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI 0.136+
- **Server**: Uvicorn
- **Database**: PostgreSQL 14+
- **ORM**: SQLAlchemy 2.0+
- **Authentication**: JWT with python-jose
- **API Docs**: OpenAPI/Swagger

### Frontend
- **Framework**: React 19.2+
- **Bundler**: Vite
- **Styling**: Custom CSS + Tailwind principles
- **Charts**: Recharts 3.8+
- **Animations**: Framer Motion 12.38+
- **State**: TanStack React Query 5.99+
- **HTTP**: Axios 1.15+
- **Routing**: React Router 7.14+

## 📊 Database Schema

The system uses 18+ tables including:
- Users & Authentication
- User Profiles
- Categories & Grocery Items
- Inventory & Orders
- Price Comparisons
- Budgets & Waste Logs
- Recipes & Notifications
- Family Groups

See `database/schema.sql` for full schema.

## 🔐 Environment Variables

Create `.env` files in both backend and frontend:

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/smart_grocery
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api
```

## 🚢 Deployment

### Frontend (GitHub Pages/Vercel)
```bash
npm run build
# Deploy the dist/ folder
```

### Backend (Heroku/Railway/Render)
```bash
# Ensure Procfile exists with:
# web: uvicorn main:app --host 0.0.0.0 --port $PORT
git push heroku main
```

## 📝 Sample Data

Run `python seed_data.py` to generate:
- 10+ demo users
- 50+ grocery items
- 159 orders with history
- 6 months of realistic data
- Budget logs & waste tracking

## 🐛 Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env`
- Ensure database exists: `psql -l`

### Backend Not Connecting
- Kill existing process: `lsof -ti:8000 | xargs kill -9`
- Restart: `uvicorn main:app --reload --port 8000`

### Frontend Build Issues
- Clear cache: `rm -rf node_modules && npm install`
- Rebuild: `npm run build`

## 📄 License

This project is private - contact the author for usage rights.

## 👤 Author

**pazhayattilAvin**  
GitHub: [@pazhayattilAvin](https://github.com/pazhayattilAvin)

## 🤝 Contributing

Pull requests welcome! For major changes, please open an issue first.

---

Made with ❤️ using FastAPI + React
> The backend should now be running at `http://localhost:8000`.

### 4. Frontend Setup
Open a **new** terminal (Command Prompt or PowerShell) and run:
```bash
# Navigate to the frontend directory
cd frontend

# Install Node modules
npm install

# Start the Vite development server
npm run dev
```
> The frontend should now be running at `http://localhost:5173`.

### 5. Accessing the Application
1. Open your browser and go to: **http://localhost:5173**
2. Log in using the demo account credentials:
   - **Email:** `demo@smartgrocery.com`
   - **Password:** `password123`

---

## Alternative: Using the One-Click Script (Windows)

If you have already set up the database (`CREATE DATABASE smart_grocery;`), you can simply double-click the **`start.bat`** file located in the root folder. It will:
1. Install Python dependencies.
2. Seed the database.
3. Start the FastAPI server in a new window.
4. Start the React frontend in another new window.

## Important URLs
- **Frontend App:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **Swagger Documentation:** http://localhost:8000/api/docs
