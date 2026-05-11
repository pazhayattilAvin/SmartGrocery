# AI Smart Grocery System

A full-scale, production-grade AI-Enabled Smart Grocery Shopping System.

## Project Structure
- `backend/`: FastAPI backend with PostgreSQL and AI engine.
- `frontend/`: React frontend with Vite, Tailwind-like custom CSS, Recharts, and Framer Motion.
- `database/`: Full enterprise SQL schema.
- `start.bat`: One-click startup script for Windows.

## Step-by-Step Running Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Python 3.10+**
- **Node.js 18+**
- **PostgreSQL 14+**

### 2. Database Setup
1. Open **pgAdmin** or the `psql` command line tool.
2. Create the database by running:
   ```sql
   CREATE DATABASE smart_grocery;
   ```
3. Update the credentials if necessary:
   Open `backend/.env` and ensure the `DATABASE_URL` matches your PostgreSQL username and password. By default, it expects:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/smart_grocery
   ```
   *(Change `postgres:postgres` to `your_username:your_password` if different)*.

### 3. Backend Setup
Open a new terminal (Command Prompt or PowerShell) and run the following commands:
```bash
# Navigate to the backend directory
cd backend

# (Optional but recommended) Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the database seeding script (creates tables and 6 months of data)
python seed_data.py

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```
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
