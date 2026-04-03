-- Leases can cover one unit, multiple units, or an entire property (all units on one lease).

CREATE TABLE lease_units (
    lease_id BIGINT NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
    unit_id  BIGINT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
    PRIMARY KEY (lease_id, unit_id)
);

INSERT INTO lease_units (lease_id, unit_id)
SELECT id, unit_id FROM leases;

-- CASCADE drops the foreign key regardless of its generated name.
ALTER TABLE leases DROP COLUMN IF EXISTS unit_id CASCADE;

DROP INDEX IF EXISTS idx_leases_unit_id;

CREATE INDEX IF NOT EXISTS idx_lease_units_unit_id ON lease_units(unit_id);
