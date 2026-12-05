# Stage 1: Build the Spring Boot application
FROM maven:3.9.9-eclipse-temurin-17 AS build

WORKDIR /app

# Copy project files
COPY pom.xml .
COPY src ./src

# Build executable JAR
RUN mvn clean package -DskipTests

# Stage 2: Run the application
FROM eclipse-temurin:17-jre

WORKDIR /app

# Copy generated JAR
COPY --from=build /app/target/*.jar app.jar

# Create data directory for H2 database
RUN mkdir -p /app/data

# Expose Spring Boot port
EXPOSE 8080

# Persist database data
VOLUME ["/app/data"]

# Start application
ENTRYPOINT ["java", "-jar", "app.jar"]
