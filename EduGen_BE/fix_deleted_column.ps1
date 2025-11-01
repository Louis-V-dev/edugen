# PowerShell script to add deleted column to account table
# Run this script with: .\fix_deleted_column.ps1

$env:PGPASSWORD = "postgres"
psql -h localhost -U postgres -d edugen_db -c "ALTER TABLE account ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;"

Write-Host "Column 'deleted' has been added to account table (if it didn't exist)."
Write-Host "You can now restart your Spring Boot application."

