-- Script to fix deleted column when table already has data
-- This script handles the case where account table has existing records

-- Step 1: Drop the column if it exists (in case previous attempt failed)
ALTER TABLE account DROP COLUMN IF EXISTS deleted;

-- Step 2: Add column with DEFAULT value (allows existing records to get default value)
ALTER TABLE account ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE;

-- Step 3: Update any existing NULL values (shouldn't be needed with DEFAULT, but just in case)
UPDATE account SET deleted = FALSE WHERE deleted IS NULL;

-- Verify
SELECT column_name, data_type, column_default, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'account' AND column_name = 'deleted';

