# Bunkroom – Hostel Management System (Spring Boot + MySQL)

Layers: MySQL table `HostelStudents` → Spring Data JPA (`HostelRepository`) → Service (`HostelService`) → REST (`HostelStudentController`) → Bootstrap 5 + vanilla JS UI in `src/main/resources/static`.

## Run (needs JDK 17+ and Maven 3.8+, internet for the first dependency download)
1. Open a terminal in this folder and run `run.bat` (Windows) or `./run.sh` (Mac/Linux) - or `mvn spring-boot:run`.
2. Open **http://localhost:8080** in the browser. (Opening `index.html` directly also works now, but the server must be running.)
3. Data is stored in an embedded H2 database in the `data/` folder - no MySQL needed, and records are kept after restart.

**Use MySQL instead:** set `DB_USER` / `DB_PASSWORD` if needed and run `mvn spring-boot:run -Dspring-boot.run.profiles=mysql`.

In IntelliJ/Eclipse/STS: import as an existing Maven project and run `HostelApplication`.
Six demo students are inserted automatically when the table is empty.

## Troubleshooting
- **"Cannot reach the server"**: the backend is not running. Run `run.bat`, wait for `Started HostelApplication`, open http://localhost:8080.
- **`mvn` / `java` not recognised**: install JDK 17+ and Maven, reopen the terminal, check with `java -version` and `mvn -version`.
- **Port 8080 busy**: change `server.port` in `application.properties`, and open that port instead.
- **MySQL**: create nothing manually; edit the password in `run-mysql.bat` and run it. Verify with `SELECT * FROM HostelStudents;`.
- The browser-only demo button in the UI is just a preview; the project data store is the database.

## Endpoints (base `/api/v1/hostel-students`, `/api/hostel-students` also works)
| Operation | HTTP | Path | Status |
|---|---|---|---|
| StudentAdd | POST | `/` (body: DTO) | 201 / 400 / 409 (duplicate) |
| StudentDisplay | GET | `/` | 200 |
| StudentGetById | GET | `/{id}` | 200 / 404 |
| StudentUpdate | PUT | `/{id}` | 200 / 404 |
| StudentDelete | DELETE | `/{id}` | 204 / 404 |
| Pending fees report | GET | `/reports/pending-fees` | 200 |
| Room report | GET | `/reports/room?roomNo=A-101` | 200 |
| Admissions report | GET | `/reports/admissions?start=2026-06-01&end=2026-08-31` | 200 |

Sample body: `{"studentName":"Ravi K","roomNumber":"A-102","admissionDate":"2026-09-01","totalFees":60000,"feesPaid":25000}`
`pendingFees` is calculated by the server (TotalFees − FeesPaid). Validation errors return 400 JSON, missing ids return 404.

## Notes
- An extra column `TotalFees` is stored so PendingFees can be calculated as the spec requires.
- Room format: `A-101` / `B-12`. Business rules: non-negative fees, paid ≤ total, max `hostel.room-capacity` (4) students per room.
- UI needs internet once for Bootstrap/fonts (CDN).
- Screenshots to submit: UI board + ledger, add/edit modal, validation error, pending-fees filter, MySQL `SELECT * FROM HostelStudents;`.
