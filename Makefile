# Makefile for PPT Generator Enterprise

# Default target
.DEFAULT_GOAL := help

# Variables
DOCKER_COMPOSE := docker-compose
DOCKER_COMPOSE_FILE := docker-compose.yml
FRONTEND_DIR := apps/frontend
BACKEND_DIR := apps/backend

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
NC := \033[0m # No Color

.PHONY: help setup install dev build test lint clean docker-build docker-up docker-down docker-logs status

help: ## Show this help message
	@echo "$(BLUE)PPT Generator Enterprise - Available Commands$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "$(GREEN)%-20s$(NC) %s\n", $$1, $$2}'

setup: ## Initial project setup
	@echo "$(BLUE)Setting up project...$(NC)"
	@echo "$(YELLOW)Installing root dependencies...$(NC)"
	npm install
	@echo "$(YELLOW)Installing frontend dependencies...$(NC)"
	cd $(FRONTEND_DIR) && npm install
	@echo "$(YELLOW)Setting up Python virtual environment...$(NC)"
	cd $(BACKEND_DIR) && python -m venv venv
	@echo "$(YELLOW)Installing backend dependencies...$(NC)"
	cd $(BACKEND_DIR) && ./venv/Scripts/activate && pip install -r requirements.txt
	@echo "$(YELLOW)Copying environment files...$(NC)"
	cp $(FRONTEND_DIR)/.env.example $(FRONTEND_DIR)/.env 2>/dev/null || true
	cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env 2>/dev/null || true
	@echo "$(GREEN)Setup complete!$(NC)"

install: ## Install all dependencies
	@echo "$(BLUE)Installing dependencies...$(NC)"
	npm install
	cd $(FRONTEND_DIR) && npm install
	cd $(BACKEND_DIR) && pip install -r requirements.txt

dev: ## Start development servers
	@echo "$(BLUE)Starting development servers...$(NC)"
	npm run dev

dev-frontend: ## Start only frontend development server
	@echo "$(BLUE)Starting frontend development server...$(NC)"
	cd $(FRONTEND_DIR) && npm run dev

dev-backend: ## Start only backend development server
	@echo "$(BLUE)Starting backend development server...$(NC)"
	cd $(BACKEND_DIR) && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

build: ## Build applications
	@echo "$(BLUE)Building applications...$(NC)"
	npm run build

test: ## Run all tests
	@echo "$(BLUE)Running tests...$(NC)"
	npm run test

test-frontend: ## Run frontend tests
	@echo "$(BLUE)Running frontend tests...$(NC)"
	cd $(FRONTEND_DIR) && npm test

test-backend: ## Run backend tests
	@echo "$(BLUE)Running backend tests...$(NC)"
	cd $(BACKEND_DIR) && python -m pytest

lint: ## Lint all code
	@echo "$(BLUE)Linting code...$(NC)"
	npm run lint

lint-frontend: ## Lint frontend code
	@echo "$(BLUE)Linting frontend code...$(NC)"
	cd $(FRONTEND_DIR) && npm run lint

lint-backend: ## Lint backend code
	@echo "$(BLUE)Linting backend code...$(NC)"
	cd $(BACKEND_DIR) && python -m flake8 .

format: ## Format all code
	@echo "$(BLUE)Formatting code...$(NC)"
	cd $(FRONTEND_DIR) && npm run lint:fix
	cd $(BACKEND_DIR) && python -m black . && python -m isort .

clean: ## Clean build artifacts and dependencies
	@echo "$(BLUE)Cleaning up...$(NC)"
	npm run clean
	rm -rf node_modules
	rm -rf $(FRONTEND_DIR)/node_modules
	rm -rf $(FRONTEND_DIR)/dist
	cd $(BACKEND_DIR) && find . -type d -name __pycache__ -delete
	cd $(BACKEND_DIR) && find . -name "*.pyc" -delete

docker-build: ## Build Docker containers
	@echo "$(BLUE)Building Docker containers...$(NC)"
	$(DOCKER_COMPOSE) build

docker-up: ## Start Docker services
	@echo "$(BLUE)Starting Docker services...$(NC)"
	$(DOCKER_COMPOSE) up -d

docker-down: ## Stop Docker services
	@echo "$(BLUE)Stopping Docker services...$(NC)"
	$(DOCKER_COMPOSE) down

docker-logs: ## View Docker logs
	@echo "$(BLUE)Viewing Docker logs...$(NC)"
	$(DOCKER_COMPOSE) logs -f

docker-restart: ## Restart Docker services
	@echo "$(BLUE)Restarting Docker services...$(NC)"
	$(DOCKER_COMPOSE) restart

docker-clean: ## Clean Docker containers and volumes
	@echo "$(BLUE)Cleaning Docker containers and volumes...$(NC)"
	$(DOCKER_COMPOSE) down -v --rmi all --remove-orphans

status: ## Show service status
	@echo "$(BLUE)Service Status:$(NC)"
	@echo "$(YELLOW)Docker Services:$(NC)"
	@$(DOCKER_COMPOSE) ps || echo "Docker services not running"
	@echo ""
	@echo "$(YELLOW)Port Status:$(NC)"
	@echo "Frontend (3000): $$(curl -s -o /dev/null -w "%%{http_code}" http://localhost:3000 2>/dev/null || echo "Not accessible")"
	@echo "Backend (8000):  $$(curl -s -o /dev/null -w "%%{http_code}" http://localhost:8000/health 2>/dev/null || echo "Not accessible")"
	@echo "Database (5432): $$(nc -z localhost 5432 >/dev/null 2>&1 && echo "Connected" || echo "Not accessible")"
	@echo "Redis (6379):    $$(nc -z localhost 6379 >/dev/null 2>&1 && echo "Connected" || echo "Not accessible")"

db-migrate: ## Run database migrations
	@echo "$(BLUE)Running database migrations...$(NC)"
	cd $(BACKEND_DIR) && python -m alembic upgrade head

db-reset: ## Reset database (WARNING: This will delete all data)
	@echo "$(RED)WARNING: This will delete all database data!$(NC)"
	@read -p "Are you sure? (y/N): " confirm && [ "$$confirm" = "y" ]
	$(DOCKER_COMPOSE) stop postgres
	$(DOCKER_COMPOSE) rm -f postgres
	docker volume rm $$(docker volume ls -q | grep postgres) 2>/dev/null || true
	$(DOCKER_COMPOSE) up -d postgres
	sleep 5
	$(MAKE) db-migrate

logs: ## View application logs
	@echo "$(BLUE)Viewing application logs...$(NC)"
	tail -f $(BACKEND_DIR)/*.log 2>/dev/null || echo "No log files found"

init: ## Initialize a new installation
	@echo "$(BLUE)Initializing PPT Generator Enterprise...$(NC)"
	$(MAKE) setup
	$(MAKE) docker-build
	$(MAKE) docker-up
	@echo "$(GREEN)Initialization complete!$(NC)"
	@echo "$(YELLOW)Frontend: http://localhost:3000$(NC)"
	@echo "$(YELLOW)Backend API: http://localhost:8000$(NC)"
	@echo "$(YELLOW)API Docs: http://localhost:8000/docs$(NC)"