# PlantPal Backend

Node.js backend API with Express, Prisma ORM, and MySQL.

## Setup Instructions

### 1. Start MySQL with Docker

From the project root (`PlantPal/`):

```bash
docker-compose up -d
```

This starts a MySQL 8.0 container on port 3306.

### 2. Install Dependencies

```bash
cd Backend
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

The default `.env` values match the Docker MySQL credentials. If using a different MySQL setup, update `DATABASE_URL` accordingly.

### 4. Run Prisma Migrations

Generate Prisma Client and create database tables:

```bash
npm run prisma:generate
npm run prisma:migrate
```

When prompted for a migration name, enter something like `init`.

### 5. Start the Backend Server

```bash
npm run dev
```

The API will be available at http://localhost:5174.

Test the health endpoint:
```bash
curl http://localhost:5174/api/health
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  - Body: `{ username, email, password, fullName? }`
  - Returns: `{ success, data: { user, token } }`

- `POST /api/auth/login` - Login
  - Body: `{ email, password }`
  - Returns: `{ success, data: { user, token } }`

- `GET /api/auth/me` - Get current user (requires Bearer token)
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ success, data: { user } }`

- `POST /api/auth/logout` - Logout (client removes token)

### Health Check

- `GET /api/health` - Server status

## Database Management

- View database in Prisma Studio:
  ```bash
  npm run prisma:studio
  ```

- Create a new migration after schema changes:
  ```bash
  npm run prisma:migrate
  ```

## Troubleshooting

- **Connection refused**: Make sure Docker MySQL is running (`docker-compose ps`).
- **Prisma errors**: Run `npm run prisma:generate` after any schema changes.
- **Port 3306 in use**: Stop other MySQL instances or change the port in `docker-compose.yml`.

## Next Steps

- Add more models to `prisma/schema.prisma` (Plant, UserPlant, WateringLog)
- Implement protected routes with JWT middleware
- Add input validation (e.g., express-validator)
- Add API documentation (e.g., Swagger)
