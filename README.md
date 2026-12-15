# VeloRail – Java Full Stack Project

## Excel Training Requirements Covered
- Build a full-stack application.
- Develop Spring Boot REST APIs.
- Implement frontend functionality.
- Integrate frontend, backend and database.
- Understand Docker fundamentals.
- Deploy frontend and backend.
- Test and review the deployment.

## Technical Requirements
- Java 17+
- Maven 3.9+
- MySQL 8+
- Docker Desktop (Docker Compose)
- Git and GitHub

## Running Locally Without Docker

1. Start MySQL and configure the `velorail` database.
2. Update `backend/src/main/resources/application.properties` if required.
3. Open a terminal and navigate to the backend folder:
   `cd backend`
4. Start the Spring Boot application:
   `mvn spring-boot:run`
5. Serve the frontend using VS Code Live Server.
6. Verify the backend using:
   `http://localhost:8080/api/health`

## Running With Docker

From the project root, execute:

`docker compose up --build`

- Backend: `http://localhost:8080/api/health`
- Frontend: Serve using Live Server or deploy as a static website.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/admin/trains` | Add trains |
| GET | `/api/trains` | Retrieve trains |
| GET | `/api/trains/search` | Search trains |
| POST | `/api/bookings` | Create ticket booking |
| GET | `/api/bookings` | View bookings |
| POST | `/api/bookings/{id}/cancel` | Cancel booking |
| POST | `/api/groups` | Create group booking |
| POST | `/api/exchanges` | Request seat exchange |
| POST | `/api/exchanges/{id}/respond` | Accept or reject exchange |
| POST | `/api/payments/{bookingId}/demo-success` | Simulate payment success |

## Member Task Distribution

### Member 1 – Backend Development and Database Integration

**Responsibilities:**
- Develop the Spring Boot backend using Java 17.
- Design Train, Booking and related entity models.
- Implement repositories and service classes.
- Develop train management and search REST APIs.
- Implement individual ticket booking and cancellation.
- Handle seat allocation and FIFO waiting-list promotion.
- Configure MySQL database connectivity.
- Support backend integration and API testing.

**Major Deliverables:**
- Train management and search.
- Individual ticket booking.
- Seat allocation and cancellation.
- Waiting-list management.
- Database integration.

### Member 2 – Frontend Development and Smart Features

**Responsibilities:**
- Design and develop the frontend using HTML, CSS and JavaScript.
- Implement user-facing pages and navigation.
- Integrate frontend with Spring Boot REST APIs.
- Develop group booking functionality.
- Implement equal fare splitting and group discounts.
- Develop smart seat exchange functionality.
- Integrate simulated payment functionality.
- Handle frontend validation and error messages.
- Assist with deployment and end-to-end testing.

**Major Deliverables:**
- Responsive frontend.
- Group booking and fare splitting.
- Smart seat exchange.
- Payment status integration.
- Frontend-backend integration.

### Responsibilities Shared by Both Members

- GitHub repository management and code integration.
- API testing and debugging.
- Docker configuration and testing.
- Frontend and backend deployment.
- Database connectivity verification.
- Final project testing, documentation and presentation.

## Suggested Development Workflow

| Phase | Activities |
|---|---|
| Phase 1 | Project setup, environment configuration and database connection |
| Phase 2 | Backend API development and frontend design |
| Phase 3 | Group booking and smart seat exchange implementation |
| Phase 4 | Frontend-backend integration |
| Phase 5 | API testing, debugging and validation |
| Phase 6 | Docker configuration and cloud deployment |
| Phase 7 | Final deployment verification and documentation |

## Cloud Deployment Outline

1. Push the complete project to GitHub.
2. Configure a managed MySQL-compatible cloud database.
3. Deploy the Spring Boot backend using Docker on a cloud hosting platform.
4. Configure database environment variables:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_NAME`
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `PORT`
5. Configure the frontend API base URL to point to the deployed backend.
6. Deploy the frontend using Vercel.
7. Configure CORS to allow the deployed frontend domain.
8. Verify the backend health endpoint and test all major application features.

## Important Project Limitations

VeloRail is an academic full-stack MVP and is not connected to the official Indian Railways reservation system.

- It does not access live railway inventory.
- Payment functionality is simulated; no real money is collected.
- Seat availability and waiting-list management use simplified logic.
- It is not intended for real-world passenger reservations.

Future improvements could include secure authentication, role-based access control, journey-date-specific inventory, stronger transaction management, payment gateway integration, audit logs and enhanced data privacy.

## Final Project Outcome

Both members collaboratively developed VeloRail as a Java Full Stack application, covering backend development, frontend implementation, database integration, smart booking features, API integration, testing and cloud deployment.
