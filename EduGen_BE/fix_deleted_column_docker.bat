@echo off
REM Script to add deleted column using Docker
REM Use this if you're running PostgreSQL via Docker

echo ========================================
echo Adding 'deleted' column via Docker
echo ========================================
echo.

REM Check if Docker is running
docker ps >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Docker is not running or not installed!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

REM Try to find PostgreSQL container
echo Checking for PostgreSQL container...
docker ps -a | findstr /i "postgres edugen" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: PostgreSQL container not found!
    echo Please check if your PostgreSQL container is running.
    echo Container names to look for: postgres, edugen-postgres, etc.
    pause
    exit /b 1
)

REM Get container name (try common names)
set CONTAINER_NAME=
for /f "tokens=1" %%i in ('docker ps -a --format "{{.Names}}" ^| findstr /i "postgres edugen"') do (
    set CONTAINER_NAME=%%i
    goto :found
)

:found
if "%CONTAINER_NAME%"=="" (
    echo ERROR: Could not find PostgreSQL container automatically.
    echo Please specify the container name manually.
    set /p CONTAINER_NAME="Enter PostgreSQL container name: "
)

echo Using container: %CONTAINER_NAME%
echo.

REM First, drop column if exists (to fix previous failed attempts)
echo Dropping existing column if any...
docker exec -i %CONTAINER_NAME% psql -U postgres -d edugen_db -c "ALTER TABLE account DROP COLUMN IF EXISTS deleted;" >nul 2>&1

REM Execute SQL via Docker to add column with DEFAULT
echo Executing SQL to add 'deleted' column with DEFAULT...
docker exec -i %CONTAINER_NAME% psql -U postgres -d edugen_db -c "DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'account' AND column_name = 'deleted') THEN ALTER TABLE account ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE; RAISE NOTICE 'Column deleted added successfully'; ELSE RAISE NOTICE 'Column deleted already exists'; END IF; END $$;"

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
    echo 1. Container name is correct
    echo 2. Database name is 'edugen_db'
    echo 3. User has permission
    echo.
)

pause

