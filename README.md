# Bunkroom – Hostel Management System

## Project Overview

Bunkroom is a web-based Hostel Management System developed using Spring Boot, Spring Data JPA, MySQL/H2, Bootstrap 5, and JavaScript. The application is designed to simplify hostel administration by providing an efficient platform for managing student records, room allocation, admission details, fee payments, and reports.

The system allows hostel administrators to add, view, search, update, and delete student information. It also provides automatic pending fee calculations and different reports to make hostel management easier and more organized.

## Features

- The system allows administrators to add new hostel student records.
- Administrators can view all registered hostel students in a structured table.
- The application provides a search facility to find student details using their unique Student ID.
- Administrators can update existing student information whenever required.
- The system allows administrators to delete student records that are no longer needed.
- The application automatically calculates pending fees by subtracting the amount paid from the total hostel fees.
- The system generates pending fee reports to identify students who have outstanding payments.
- Administrators can generate room-wise reports to view students allocated to a particular room.
- The application provides admission reports based on a selected date range.
- The system validates student names and fee details to prevent incorrect data entry.
- The application allows students to be allocated to rooms with a maximum capacity of four students per room.
- Room numbers are provided through a dropdown list to ensure valid room selection.
- All student information is stored in the database for future reference.
- The application provides a responsive and user-friendly interface using Bootstrap 5.

## Technologies Used

The project uses the following technologies and development tools:

- **Java 17:** Java is used as the primary programming language for developing the application.
- **Spring Boot:** Spring Boot is used to develop the backend application and REST APIs.
- **Spring Data JPA:** Spring Data JPA is used to simplify database operations and manage student records.
- **Spring Web:** Spring Web is used to create RESTful API endpoints for communication between the frontend and backend.
- **MySQL / H2 Database:** The database is used to store hostel student information and fee details.
- **HTML5:** HTML5 is used to create the structure of the web application.
- **CSS3:** CSS3 is used to style the application and improve its appearance.
- **JavaScript:** JavaScript is used to implement frontend functionality, form validation, and API communication.
- **Bootstrap 5:** Bootstrap 5 is used to develop a responsive and user-friendly interface.
- **Maven:** Maven is used to manage project dependencies and build the Spring Boot application.
- **IntelliJ IDEA / Eclipse / STS:** These development environments can be used to develop and execute the project.

## System Architecture

The Bunkroom Hostel Management System follows a layered architecture to separate database operations, business logic, API handling, and frontend functionality.

1. **Database Layer:** This layer stores hostel student information in the `HostelStudents` table.
2. **Repository Layer:** The `HostelRepository` interface handles database operations using Spring Data JPA.
3. **Service Layer:** The `HostelService` class manages business logic, fee calculations, room capacity checks, and validation.
4. **Controller Layer:** The `HostelStudentController` class handles HTTP requests and provides REST API endpoints.
5. **Frontend Layer:** The frontend uses Bootstrap 5, HTML, CSS, and vanilla JavaScript to provide an interactive user interface.

## Database Details

The application uses a database table named `HostelStudents` to store student information and hostel fee details.

The table contains the following fields:

| Field Name | Description |
|---|---|
| Student ID | Stores the unique identification number of each student. |
| Student Name | Stores the full name of the hostel student. |
| Room Number | Stores the room number allocated to the student. |
| Admission Date | Stores the date on which the student joined the hostel. |
| Total Fees | Stores the total hostel fees payable by the student. |
| Fees Paid | Stores the amount already paid by the student. |
| Pending Fees | Represents the remaining hostel fees calculated by the application. |

**Pending Fees Calculation:**

Pending Fees = Total Fees − Fees Paid

The application calculates pending fees automatically on the server, which helps maintain accurate fee records.

## Business Rules and Validation

The application follows specific business rules to maintain accurate student and hostel information.

- Student names must contain only uppercase and lowercase alphabetic characters, with spaces allowed between words.
- Room numbers must be selected from a predefined dropdown list instead of being entered manually.
- Each hostel room can accommodate a maximum of four students.
- The application does not accept negative values for total fees or fees paid.
- The amount paid by a student must not exceed the total hostel fees.
- Pending fees are calculated automatically by the server.
- Duplicate student records are handled through validation to prevent incorrect entries.

## How to Run the Project

### Requirements

The following software and tools are required to execute the project successfully:

- JDK 17 or above must be installed on the system.
- Maven 3.8 or above must be installed to manage project dependencies.
- An internet connection is required for downloading dependencies during the initial build.

### Execution Steps

1. Clone or download the Bunkroom Hostel Management System project from the GitHub repository.
2. Open the downloaded project in IntelliJ IDEA, Eclipse, or Spring Tool Suite.
3. Configure the database connection if you want to use MySQL.
4. Open a terminal in the main project folder.
5. Execute the following Maven command to start the Spring Boot application.

```bash
mvn spring-boot:run
```

6. Wait until the application starts successfully and displays the Spring Boot startup message.
7. Open a web browser and enter the following local application URL.

```text
http://localhost:8080
```

8. After opening the application, users can access the hostel management features through the dashboard.

### Database Configuration

The project uses an embedded H2 database by default, and the database files are stored in the `data/` folder to preserve records after application restarts.

The application also supports MySQL as an alternative database. To use MySQL, configure the database username and password and activate the MySQL profile before starting the application.

## API Endpoints

The application provides REST API endpoints to perform different hostel student management operations.

**Base URL:** `/api/v1/hostel-students`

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

The API supports the creation, retrieval, modification, and deletion of student records. It also provides separate endpoints for generating pending fee reports, room reports, and admission reports.

## Live Demo

The Bunkroom Hostel Management System has been deployed on the Render cloud platform so that users can access the application through the internet.

**Live Application Link:** https://hostel-management-system-qsa0.onrender.com/

Users can visit the live application to explore the hostel management interface and its available features.

## Screenshots

The project screenshots are maintained in the `screenshots` folder of the GitHub repository. These screenshots demonstrate the application's interface and the different operations performed by the system.

The home page screenshot displays the main Bunkroom Hostel Management System dashboard.

The student records screenshot demonstrates how registered hostel students are displayed in a structured table.

The add student screenshot shows the student registration form used to enter student details, room information, admission dates, and fee details.

The edit student screenshot demonstrates how administrators can modify existing student information.

The validation error screenshot displays the messages shown when users enter invalid information.

The pending fees report screenshot demonstrates how the application displays students with outstanding hostel fee payments.

The room report screenshot shows the students allocated to a selected hostel room.

The admissions report screenshot demonstrates how administrators can view admission records within a specified date range.

The database screenshot displays the stored student records using the MySQL query `SELECT * FROM HostelStudents;`.

## Project Execution

The Bunkroom Hostel Management System provides an efficient solution for managing hostel student information, room allocation, fee payments, and admission records. The application uses a layered architecture and REST APIs to connect the frontend with the backend and database.

By automating student record management and fee calculations, the system reduces manual paperwork, improves data accuracy, and makes hostel administration more convenient.

## Conclusion

The Bunkroom Hostel Management System was successfully developed using Java, Spring Boot, Spring Data JPA, MySQL/H2, Bootstrap 5, and JavaScript. The project demonstrates the practical implementation of full-stack web development, database connectivity, REST API development, CRUD operations, and input validation.

The application provides a simple and user-friendly platform for managing hostel activities efficiently. Its deployment on Render also makes the application accessible through a web browser.

## Author Details

**Name:** Muktha N U

**Project Title:** Bunkroom – Hostel Management System

**Department:** Computer Science and Engineering

**College:** Alvas Institute of Engineering and Technology

## Project Screenshots

## 1. Room board
![Roomboard](roomboard.png)

## 2. Add Student
![Addstudent](addstudent.png)

## 3. Resident Ledger
![Residentledger](residentledger.png)
