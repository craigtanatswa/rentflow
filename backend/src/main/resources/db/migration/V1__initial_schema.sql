-- ============================================================
-- V1 — Initial schema for RentFlow
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(50)  NOT NULL,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);

CREATE TABLE IF NOT EXISTS properties (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    address    VARCHAR(255) NOT NULL,
    owner_id   BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS units (
    id          BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    unit_number VARCHAR(255) NOT NULL,
    rent_amount NUMERIC(10, 2) NOT NULL,
    status      VARCHAR(50) NOT NULL DEFAULT 'VACANT'
);

CREATE TABLE IF NOT EXISTS tenants (
    id         BIGSERIAL PRIMARY KEY,
    full_name  VARCHAR(255) NOT NULL,
    phone      VARCHAR(255) NOT NULL,
    email      VARCHAR(255),
    id_number  VARCHAR(255) UNIQUE,
    created_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leases (
    id           BIGSERIAL PRIMARY KEY,
    tenant_id    BIGINT NOT NULL REFERENCES tenants(id),
    unit_id      BIGINT NOT NULL REFERENCES units(id),
    start_date   DATE NOT NULL,
    end_date     DATE,
    monthly_rent NUMERIC(10, 2) NOT NULL,
    status       VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at   TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rent_payments (
    id             BIGSERIAL PRIMARY KEY,
    lease_id       BIGINT NOT NULL REFERENCES leases(id),
    amount         NUMERIC(10, 2) NOT NULL,
    payment_date   DATE NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    notes          TEXT,
    created_at     TIMESTAMP
);

CREATE TABLE IF NOT EXISTS maintenance_requests (
    id                BIGSERIAL PRIMARY KEY,
    property_id       BIGINT NOT NULL REFERENCES properties(id),
    unit_id           BIGINT REFERENCES units(id),
    tenant_id         BIGINT REFERENCES tenants(id),
    issue_description TEXT NOT NULL,
    status            VARCHAR(50) NOT NULL DEFAULT 'OPEN',
    created_at        TIMESTAMP,
    updated_at        TIMESTAMP
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_properties_owner_id     ON properties(owner_id);
CREATE INDEX IF NOT EXISTS idx_units_property_id       ON units(property_id);
CREATE INDEX IF NOT EXISTS idx_units_status            ON units(status);
CREATE INDEX IF NOT EXISTS idx_leases_tenant_id        ON leases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_leases_unit_id          ON leases(unit_id);
CREATE INDEX IF NOT EXISTS idx_leases_status           ON leases(status);
CREATE INDEX IF NOT EXISTS idx_rent_payments_lease_id  ON rent_payments(lease_id);
CREATE INDEX IF NOT EXISTS idx_rent_payments_date      ON rent_payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_rent_payments_status    ON rent_payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_maintenance_property_id ON maintenance_requests(property_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_status      ON maintenance_requests(status);
