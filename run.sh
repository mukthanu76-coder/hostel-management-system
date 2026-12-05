#!/bin/sh
command -v java >/dev/null || { echo "Java 17+ is not installed"; exit 1; }
command -v mvn >/dev/null || { echo "Maven is not installed"; exit 1; }
echo "Starting Bunkroom on http://localhost:8080 (wait for 'Started HostelApplication')"
mvn spring-boot:run
