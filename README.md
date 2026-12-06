# Bunkroom – Hostel Management System

A web-based Hostel Management System developed using **Spring Boot, Spring Data JPA, MySQL/H2, Bootstrap 5, and JavaScript**. The application helps manage hostel student records, room allocation, fee details, admissions, and reports efficiently.

## Features

- Add new hostel student records.
- View all registered hostel students.
- Search student details using Student ID.
- Update existing student information.
- Delete student records.
- Automatically calculate pending fees (Total Fees − Fees Paid).
- Generate pending fees reports.
- Generate room-wise student reports.
- Generate admission reports based on date range.
- Validate student names and fee details.
- Room allocation with a maximum capacity of 4 students.
- Dropdown selection for room numbers.
- Store student information in the database.
- User-friendly and responsive interface using Bootstrap 5.

## Technologies Used

- Java 17
- Spring Boot
- Spring Data JPA
- Spring Web (REST API)
- MySQL / H2 Database
- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Maven
- IntelliJ IDEA / Eclipse / STS

## System Architecture

The project follows a layered architecture:

1. **Database Layer:** Stores hostel student information in the `HostelStudents` table.
2. **Repository Layer:** `HostelRepository` handles database operations using Spring Data JPA.
3. **Service Layer:** `HostelService` contains business logic and validation.
4. **Controller Layer:** `HostelStudentController` provides REST API endpoints.
5. **Frontend Layer:** Bootstrap 5 and vanilla JavaScript provide the user interface.

## Database Details

**Database Table:** `HostelStudents`

The system stores the following information:

| Field Name | Description |
|---|---|
| Student ID | Unique student identification |
| Student Name | Name of the hostel student |
| Room Number | Allocated hostel room |
| Admission Date | Date of admission |
| Total Fees | Total hostel fees |
| Fees Paid | Amount already paid |
| Pending Fees | Automatically calculated balance |

**Calculation:**

Pending Fees = Total Fees − Fees Paid

## Business Rules and Validation

- Student names should contain only uppercase and lowercase alphabetic characters and spaces between words.
- Room numbers must be selected from a dropdown list.
- Maximum 4 students are allowed per room.
- Fees must be non-negative.
- Fees paid must not exceed total fees.
- Pending fees are calculated automatically by the server.
- Duplicate student records are handled with validation.

## How to Run the Project

**Requirements:**
- JDK 17 or above
- Maven 3.8 or above
- Internet connection for initial dependency downloads

**Steps:**

1. Clone or download the project repository.
2. Open the project in IntelliJ IDEA, Eclipse, or STS.
3. Configure the database if using MySQL.
4. Open the terminal in the project folder.
5. Run the following command:

```bash
mvn spring-boot:run
```

6. Wait until the application starts successfully.
7. Open the browser and visit:

```text
http://localhost:8080
```

**Database Configuration:**

The default configuration uses an embedded H2 database, which stores data in the `data/` folder.

To use MySQL, configure the database username and password and activate the MySQL profile.

## API Endpoints

Base URL: `/api/v1/hostel-students`

| Operation | HTTP Method | Endpoint |
|---|---|---|
| Add Student | POST | `/` |
| Display Students | GET | `/` |
| Get Student by ID | GET | `/{id}` |
| Update Student | PUT | `/{id}` |
| Delete Student | DELETE | `/{id}` |
| Pending Fees Report | GET | `/reports/pending-fees` |
| Room Report | GET | `/reports/room?roomNo=A-101` |
| Admissions Report | GET | `/reports/admissions?start=2026-06-01&end=2026-08-31` |

## Screenshots

Create a folder named `screenshots` in your GitHub repository and upload the following screenshots:

1. **Home Page:** Main Bunkroom Hostel Management System dashboard.
2. **Student Records:** Display all registered hostel students.
3. **Add Student:** Student registration form.
4. **Edit Student:** Update student details.
5. **Validation Error:** Display validation messages for incorrect inputs.
6. **Pending Fees Report:** Display students with pending fees.
7. **Room Report:** Display students allocated to a particular room.
8. **Admissions Report:** Display admission records based on date range.
9. **Database:** MySQL `SELECT * FROM HostelStudents;` output.

## Project Execution

The application provides an easy way to manage hostel student information, room allocation, fee payments, and reports. It reduces manual record-keeping and improves the efficiency of hostel administration.

## Author Details

**Name:** Muktha N U  
**Project Title:** Bunkroom – Hostel Management System  
**Department:** Computer Science and Engineering  
**College:** Alvas Institute of Engineering and Technology

