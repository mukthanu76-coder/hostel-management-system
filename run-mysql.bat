@echo off
REM Edit the password below to match your MySQL root password
set DB_USER=root
set DB_PASSWORD=root
where mvn >nul 2>nul || (echo Maven is not installed & pause & exit /b 1)
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
pause
