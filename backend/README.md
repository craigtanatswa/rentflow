# RentFlow Backend

Spring Boot REST API for the RentFlow property rental management system.

## Tech Stack

- **Java 17**
- **Spring Boot 3.2.3**
- **Spring Security + JWT**
- **Spring Data JPA / Hibernate**
- **PostgreSQL**
- **Lombok**
- **Maven**

## Prerequisites

- Java 17+
- Maven 3.8+
- PostgreSQL 14+

## Setup

### 1. Create PostgreSQL database

```sql
CREATE DATABASE rentflow;
```

### 2. Configure database credentials

Edit `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/rentflow
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 3. Run the application

```bash
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Properties
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/properties` | List all properties |
| POST | `/api/properties` | Create property |
| GET | `/api/properties/{id}` | Get property by ID |
| PUT | `/api/properties/{id}` | Update property |
| DELETE | `/api/properties/{id}` | Delete property |

### Units
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/units` | List all units |
| POST | `/api/units` | Create unit |
| GET | `/api/units/{id}` | Get unit by ID |
| GET | `/api/units/property/{id}` | Get units by property |
| PUT | `/api/units/{id}` | Update unit |
| DELETE | `/api/units/{id}` | Delete unit |

### Tenants
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tenants` | List all tenants |
| POST | `/api/tenants` | Register tenant |
| GET | `/api/tenants/{id}` | Get tenant by ID |
| PUT | `/api/tenants/{id}` | Update tenant |
| DELETE | `/api/tenants/{id}` | Delete tenant |

### Leases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leases` | List all leases |
| POST | `/api/leases` | Create lease |
| GET | `/api/leases/{id}` | Get lease by ID |
| GET | `/api/leases/tenant/{id}` | Get leases by tenant |
| PATCH | `/api/leases/{id}/end` | End a lease |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | List all payments |
| POST | `/api/payments` | Record payment |
| GET | `/api/payments/{id}` | Get payment by ID |
| GET | `/api/payments/lease/{id}` | Get payments by lease |

### Maintenance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/maintenance` | List all requests |
| POST | `/api/maintenance` | Create request |
| GET | `/api/maintenance/{id}` | Get request by ID |
| PATCH | `/api/maintenance/{id}/status` | Update status |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Get dashboard statistics |

## Project Structure

```
src/main/java/com/rentflow/
├── RentFlowApplication.java
├── config/
│   ├── SecurityConfig.java
│   └── WebConfig.java
├── controller/
│   ├── AuthController.java
│   ├── DashboardController.java
│   ├── LeaseController.java
│   ├── MaintenanceController.java
│   ├── PaymentController.java
│   ├── PropertyController.java
│   ├── TenantController.java
│   └── UnitController.java
├── dto/
│   ├── request/
│   └── response/
├── entity/
│   ├── Lease.java
│   ├── MaintenanceRequest.java
│   ├── Property.java
│   ├── RentPayment.java
│   ├── Tenant.java
│   ├── Unit.java
│   └── User.java
├── enums/
├── exception/
├── repository/
├── security/
│   ├── JwtAuthenticationFilter.java
│   ├── JwtTokenProvider.java
│   └── UserDetailsServiceImpl.java
└── service/
```

## JWT Authentication

All endpoints except `/api/auth/**` require a valid JWT Bearer token:

```
Authorization: Bearer <your_token>
```
