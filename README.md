# RentFlow

A production-ready SaaS application for property rental workflow management — designed to help landlords digitize the rental process and eliminate manual tracking via notebooks, Excel, or WhatsApp.

## Projects

| Directory | Description |
|-----------|-------------|
| `rentflow-backend/` | Spring Boot REST API |
| `rentflow-frontend/` | Next.js SaaS dashboard |

## Core Workflow

```
1. Landlord registers → creates a Property
2. Property gets Units added (with rent amounts)
3. Tenant is registered in the system
4. Tenant is assigned to a Unit via a Lease
5. Monthly Rent Payments are recorded against the Lease
6. Dashboard displays live statistics on occupancy and collections
7. Maintenance Requests are tracked per property/unit
```

## Quick Start

### Backend

```bash
cd rentflow-backend
# Configure your database in src/main/resources/application.properties
mvn spring-boot:run
```

### Frontend

```bash
cd rentflow-frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

## Data Model

```
User (ADMIN | LANDLORD | MANAGER)
  └── Property
        └── Unit (VACANT | OCCUPIED)
              └── Lease (ACTIVE | ENDED)
                    ├── Tenant
                    └── RentPayment (PAID | PENDING)
Property
  └── MaintenanceRequest (OPEN | IN_PROGRESS | RESOLVED)
```

## Environment Requirements

- Java 17+
- Node.js 18+
- PostgreSQL 14+
