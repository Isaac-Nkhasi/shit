-- Add feedback column to reports table for PRL feedback
ALTER TABLE reports ADD COLUMN IF NOT EXISTS feedback TEXT;

-- Update the setup.sql file for future use with this column