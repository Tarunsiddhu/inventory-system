# StockFlow — Inventory & Order Management System

A full-stack inventory and order management system built with **FastAPI**, **React**, and **PostgreSQL**, fully containerized with **Docker**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.12 + FastAPI |
| Frontend | React 18 + React Router |
| Database | PostgreSQL 16 |
| Containerization | Docker + Docker Compose |
| Frontend Host | Vercel / Netlify |
| Backend Host | Render / Railway |

---

## Features

- **Product Management** — CRUD with unique SKUs, stock tracking, and low-stock alerts
- **Customer Management** — Create/delete customers with unique email enforcement
- **Order Management** — Multi-item orders with automatic stock deduction and total calculation
- **Business Rules** — Inventory validation, insufficient-stock rejection, stock restoration on order cancellation
- **Dashboard** — Live stats: total products, customers, orders, revenue, and low-stock alerts

---

## Quick Start (Docker)

### Prerequisites
- Docker & Docker Compose installed

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/inventory-system.git
cd inventory-system
```

### 2. Create your `.env` file
```bash
cp .env.example .env
# Edit .env and set a secure POSTGRES_PASSWORD
```

### 3. Build and run
```bash
docker compose up --build
```

### 4. Access the app
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs (Swagger):** http://localhost:8000/docs

---

## API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers` | Create customer |
| GET | `/customers` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders` | Create order |
| GET | `/orders` | List all orders |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Summary stats |

---

## Deployment Guide

### Backend — Render

1. Push your code to GitHub
2. Go to [Render](https://render.com) → New → Web Service
3. Connect your GitHub repo and select the `backend/` folder
4. Set the following:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variable:
   - `DATABASE_URL` — your PostgreSQL connection string (Render provides a free PostgreSQL service)
6. Deploy. Note your public backend URL.

### Backend — Railway

1. Go to [Railway](https://railway.app) → New Project → Deploy from GitHub
2. Add a PostgreSQL plugin
3. Set `DATABASE_URL` from the plugin's connection string
4. Deploy the backend service pointing to `backend/`

### Frontend — Vercel

1. Go to [Vercel](https://vercel.com) → New Project → Import GitHub repo
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   - `REACT_APP_API_URL` = your deployed backend URL (e.g., `https://your-app.onrender.com`)
4. Deploy

### Frontend — Netlify

1. Go to [Netlify](https://netlify.com) → Add new site → Import from GitHub
2. Set **Base directory** to `frontend`, **Build command** to `npm run build`, **Publish directory** to `frontend/build`
3. Add environment variable:
   - `REACT_APP_API_URL` = your deployed backend URL
4. Deploy. Add a `_redirects` file in `frontend/public`:
   ```
   /* /index.html 200
   ```

---

## Docker Hub

Build and push the backend image:
```bash
# Build
docker build -t YOUR_DOCKERHUB_USERNAME/stockflow-backend:latest ./backend

# Push
docker login
docker push YOUR_DOCKERHUB_USERNAME/stockflow-backend:latest
```

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── main.py          # FastAPI app + all routes
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── crud.py          # Database operations
│   ├── database.py      # DB connection setup
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── index.css
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   └── Orders.js
│   │   └── utils/api.js
│   ├── public/index.html
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Business Rules Implemented

- ✅ Product SKU must be unique
- ✅ Customer email must be unique
- ✅ Product quantity cannot be negative
- ✅ Orders rejected if inventory is insufficient
- ✅ Creating an order automatically reduces stock
- ✅ Cancelling an order restores stock
- ✅ Total order amount calculated automatically by backend
- ✅ Proper HTTP status codes and error messages
- ✅ Request validation via Pydantic
