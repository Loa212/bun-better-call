.PHONY: help db-up db-down db-reset migrate setup

# Display available make commands
help:
	@echo "Available commands:"
	@echo "  make help     - Show this help message"
	@echo "  make up       - Start the PostgreSQL service"
	@echo "  make down     - Stop the PostgreSQL container"
	@echo "  make reset    - Remove all containers and volumes"
	@echo "  make migrate  - Apply all migration files"
	@echo "  make setup    - Start DB and apply migrations"

# Start the PostgreSQL service defined in docker-compose.yml
up:
	docker compose up -d postgres

# Stop the PostgreSQL container but keep the volume
down:
	docker compose stop postgres

# Remove all Compose-managed containers & volumes (database included)
reset:
	docker compose down -v

# Apply all migration files in order
migrate:
	# Wait for Postgres to be ready
	@echo "Waiting for PostgreSQL to be ready..."
	@until docker exec bun-better-call-postgres-1 pg_isready -U postgres; do \
		sleep 1; \
	done
	@echo "PostgreSQL is ready."

   # Apply initial migrations
	@for file in $$(ls better-auth_migrations/*.sql | sort); do \
		echo "Applying $$file"; \
		docker exec -i bun-better-call-postgres-1 psql -U postgres -d todos < $$file; \
	done

# Setup: start DB and apply migrations
setup: up migrate
