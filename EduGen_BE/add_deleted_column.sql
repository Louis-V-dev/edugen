-- Script to add 'deleted' column to account table
-- Run this script in your PostgreSQL database if the column doesn't exist

-- Check if column exists before adding (PostgreSQL 9.1+)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'account' 
        AND column_name = 'deleted'
    ) THEN
        ALTER TABLE account ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE;
        RAISE NOTICE 'Column deleted has been added to account table';
    ELSE
        RAISE NOTICE 'Column deleted already exists in account table';
    END IF;
END $$;

