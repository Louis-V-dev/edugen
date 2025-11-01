@echo off
REM Batch script to add deleted column to account table
REM Run this script: fix_deleted_column.bat

echo ========================================
echo Adding 'deleted' column to account table
echo ========================================
echo.

REM Set PostgreSQL password (change if different)
set PGPASSWORD=postgres

REM Try to find psql in common locations
set PSQL_PATH=
where psql >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set PSQL_PATH=psql
) else (
    if exist "C:\Program Files\PostgreSQL\15\bin\psql.exe" (
        set PSQL_PATH="C:\Program Files\PostgreSQL\15\bin\psql.exe"
    ) else if exist "C:\Program Files\PostgreSQL\14\bin\psql.exe" (
        set PSQL_PATH="C:\Program Files\PostgreSQL\14\bin\psql.exe"
    ) else if exist "C:\Program Files\PostgreSQL\13\bin\psql.exe" (
        set PSQL_PATH="C:\Program Files\PostgreSQL\13\bin\psql.exe"
    ) else (
        echo ERROR: psql command not found!
        echo Please make sure PostgreSQL is installed and psql is in your PATH.
        echo.
        echo Alternatively, you can run this SQL manually in pgAdmin or psql:
        echo.
        echo ALTER TABLE account ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;
        echo.
        pause
        exit /b 1
    )
)

echo Connecting to PostgreSQL...
echo Database: edugen_db
echo User: postgres
echo.

REM First, drop column if exists (to fix previous failed attempts)
echo Dropping existing column if any...
%PSQL_PATH% -h localhost -U postgres -d edugen_db -c "ALTER TABLE account DROP COLUMN IF EXISTS deleted;" >nul 2>&1

REM Check if column exists and add with DEFAULT
echo Adding deleted column with DEFAULT value...
%PSQL_PATH% -h localhost -U postgres -d edugen_db -c "DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'account' AND column_name = 'deleted') THEN ALTER TABLE account ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE; RAISE NOTICE 'Column deleted added successfully'; ELSE RAISE NOTICE 'Column deleted already exists'; END IF; END $$;"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS!
    echo ========================================
    echo Column 'deleted' has been added to account table.
    echo You can now restart your Spring Boot application.
    echo.
) else (
    echo.
    echo ========================================
    echo ERROR occurred!
    echo ========================================
    echo Please check:
    echo 1. PostgreSQL is running
    echo 2. Database 'edugen_db' exists
    echo 3. User 'postgres' has permission
    echo 4. Password is correct (currently: postgres)
    echo.
    echo You can also run this SQL manually:
    echo ALTER TABLE account ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;
    echo.
)

pause

