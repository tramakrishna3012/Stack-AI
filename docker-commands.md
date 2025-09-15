# Build and run with Docker Compose
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Access the application:
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:8000
# - API Documentation: http://localhost:8000/docs

# Development commands:
# Build specific service
docker-compose build backend
docker-compose build frontend

# Run database migrations
docker-compose exec backend alembic upgrade head