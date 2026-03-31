-- Add company/agency/alias name for document exports
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name VARCHAR(255);
