# VerdeMart 🛒

A cloud-native eco-friendly eCommerce platform built with Docker microservices architecture.

**Course:** Cloud Computing Architecture — Final Project (Application 1)
**Student:** Visha

---

## Architecture

VerdeMart uses a microservices architecture with 4 services behind an nginx API gateway:

| Service | Technology | Port (internal) |
|---|---|---|
| nginx (API Gateway) | nginx | 80 |
| product-service | Node.js + Express + MongoDB | 3001 |
| user-service | Node.js + Express + PostgreSQL | 3002 |
| order-service | Node.js + Express + Redis | 3003 |
| frontend | Static HTML/JS (served by nginx) | — |

**Databases:** MongoDB (products), PostgreSQL (users/auth), Redis (orders/sessions)

---

## Features

- Natural language product search powered by OpenAI GPT-3.5-turbo
- JWT authentication with bcrypt password hashing
- Flash Deals with live countdown timer
- Trending Now & New Arrivals sections
- Wishlist with localStorage persistence
- Eco impact indicators (plastic saved, carbon rating, sustainability grade)
- 35+ products across 6 categories

---

## How to Run

### Prerequisites
- Docker Desktop installed and running
- OpenAI API key (for natural language search)

### Steps

**1. Clone the repo**
```bash
git clone https://github.com/chauhanvisha/VerdeMart.git
cd VerdeMart
```

**2. Set up environment variables**
```bash
cp .env.example .env
# Open .env and replace "your_openai_api_key_here" with a real OpenAI API key
```

**3. Start all services**
```bash
docker compose up -d
```

**4. Open the app**

Go to: [http://localhost](http://localhost)

That's it! All services start automatically.

---

## Stopping the App

```bash
docker compose down
```

---

## Project Structure

```
VerdeMart/
├── docker-compose.yml        # Orchestrates all services
├── nginx/                    # API Gateway config
├── frontend/                 # HTML/JS/CSS frontend
├── product-service/          # Node.js + MongoDB
├── user-service/             # Node.js + PostgreSQL
├── order-service/            # Node.js + Redis
├── db-init/                  # Database initialization scripts
├── seed-products.js          # Seed script for 35+ products
├── .env.example              # Environment variable template
└── README.md
```
