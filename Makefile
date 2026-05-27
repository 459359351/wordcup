export PATH := $(HOME)/.local/bin:$(PATH)
export UV_CACHE_DIR := $(CURDIR)/.uv-cache

.PHONY: setup lint typecheck test build ci dev down backend-dev frontend-dev db-migrate

setup:
	cd backend && uv sync
	cd frontend && npm install

lint:
	cd backend && uv run ruff check .
	cd frontend && npm run lint

typecheck:
	cd backend && uv run mypy app tests
	cd frontend && npm run typecheck

test:
	cd backend && uv run pytest
	cd frontend && npm test

build:
	cd frontend && npm run build

ci: lint typecheck test build

dev:
	docker compose up --build

down:
	docker compose down

backend-dev:
	cd backend && uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

frontend-dev:
	cd frontend && npm run dev

db-migrate:
	cd backend && uv run alembic upgrade head
