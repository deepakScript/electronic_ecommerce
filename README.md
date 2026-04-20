🛒 EcomX — Scalable E-commerce Platform
A modern, production-ready full-stack e-commerce application built with React, Node.js, Drizzle ORM, and Redis, designed for scalability, performance, and clean architecture.

🚀 Features

🔐 Authentication & Security
- JWT Authentication (Access + Refresh Tokens)
- HTTP-only cookies
- Role-Based Access Control (Admin/User)
- Email verification with OTP
- Rate limiting (Redis-based)
- Zod validation


🛍️ Core E-commerce Features
- Product management (CRUD)
- Category-based filtering
- Advanced search (Elasticsearch)
- Inventory tracking
- Cart system (persistent with Redis)
- Order management & tracking

 ⚡ Performance
- Redis caching layer
- Optimized DB queries (Drizzle ORM)
- Pagination & filtering
- Scalable modular architecture

 📢 Admin Features
- Manage products, users, and orders
- Ads & banner management
- Analytics-ready structure

🧾 Logging & Monitoring
- Structured logging (Winston/Pino)
- Centralized error handling

Tech Stack

| Layer    | Technology               |
| -------- | ------------------------ |
| Frontend | React                    |
| Backend  | Node.js, Express         |
| Database | PostgreSQL (Drizzle ORM) |
| Cache    | Redis                    |
| Search   | Elasticsearch            |
| Auth     | JWT                      |




⚙️ Installation & Setup

1️⃣ Clone the repository

git clone https://github.com/your-username/ecomx.git
cd ecomx

2️⃣ Setup Backend

cd backend
npm install


Create `.env` file:

Run server:
npm run dev


3️⃣ Setup Frontend
cd frontend
npm install
npm run dev


🔐 Security Practices
* Input validation using Zod
* Rate limiting (Redis)
* Secure cookies
* Protected routes with middleware


## 🧪 Testing
npm run test


🐳 Docker (Optional)
docker-compose up --build


 🚀 Deployment
- Frontend: Vercel / Netlify
- Backend: AWS / VPS / Railway
- DB: PostgreSQL / NeonDB
- Cache: Redis Cloud


 🤝 Contributing
1. Fork the repo
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

License
MIT License

Author
Deepak Chhantyal
