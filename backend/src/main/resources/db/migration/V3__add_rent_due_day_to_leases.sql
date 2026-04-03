-- Add rent_due_day to leases: day of month rent is due (1–28, defaults to 1st)
ALTER TABLE leases
    ADD COLUMN rent_due_day INT NOT NULL DEFAULT 1
        CONSTRAINT chk_rent_due_day CHECK (rent_due_day BETWEEN 1 AND 28);
