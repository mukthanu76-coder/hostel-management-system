@echo off
where java >nul 2>nul || (echo Java is not installed. Install JDK 17 or newer from https://adoptium.net & pause & exit /b 1)
where mvn >nul 2>nul || (echo Maven is not installed. Install from https://maven.apache.org/download.cgi and add it to PATH & pause & exit /b 1)
echo Starting Bunkroom on http://localhost:8080  (first run downloads dependencies, wait for "Started HostelApplication")
mvn spring-boot:run
pause
