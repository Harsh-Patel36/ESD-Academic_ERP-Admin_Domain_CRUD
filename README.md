# Academic ERP — Topic 5.1: Student Domain CRUD

**Course:** CSE 513-B (Enterprise Software Development)  
**Specification:** Academic ERP — Topic 5.1 (Student Domain CRUD)  
**Tech Stack:** Java 17 + Spring Boot 3.2.5 · React 19 (Vite) · MySQL 8 · Google OAuth 2.0 + JWT RBAC

---

## 1. Project Structure

```text
Project/
├── backend/                  # Spring Boot REST API (Controller -> Service -> Repository)
│   ├── src/main/java/com/iiitb/erp/
│   │   ├── config/           # SecurityConfig (CORS + RBAC), DataInitializer
│   │   ├── controller/       # AuthController, DomainController, HealthController
│   │   ├── dto/              # DomainRequest/Response, StudentResponse, Auth DTOs
│   │   ├── entity/           # Domain, Student, Department, Employee, Role
│   │   ├── exception/        # ApiError, custom 4xx exceptions, GlobalExceptionHandler
│   │   ├── repository/       # JpaRepository interfaces
│   │   ├── security/         # GoogleTokenVerifier, JwtService, JwtAuthenticationFilter, 401/403 JSON handlers
│   │   └── service/          # AuthService, DomainService (@Transactional)
│   ├── src/main/resources/application.properties
│   ├── src/test/java/com/iiitb/erp/DomainApiIntegrationTest.java
│   ├── .env.example
│   └── pom.xml
├── frontend/                 # React SPA (Vite)
│   ├── src/
│   │   ├── api/client.js     # Fetch wrapper & ApiClientError parser
│   │   ├── auth/             # loadGoogle.js, GoogleSignInButton.jsx
│   │   ├── components/       # Navbar, DomainFormModal, StudentListPanel, AccessDeniedPanel, ErrorBanner
│   │   ├── pages/            # LoginPage, DashboardPage
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
├── database/                 # MySQL DDL, constraints, and seed scripts
│   ├── create_erp_domain.sql
│   ├── alter_erp_domain.sql
│   └── insert_erp_domain.sql
├── docs/
│   └── Database_Design_Topic_5_1.pdf
└── README.md
```

---

## 2. Setup & Run Instructions

### Step 1: Initialize MySQL Database
Run the three SQL scripts in order using MySQL CLI or MySQL Workbench:

```sql
SOURCE database/create_erp_domain.sql;
SOURCE database/alter_erp_domain.sql;
SOURCE database/insert_erp_domain.sql;
```

Or from PowerShell:
```powershell
mysql -u root -p < database\create_erp_domain.sql
mysql -u root -p < database\alter_erp_domain.sql
mysql -u root -p < database\insert_erp_domain.sql
```

> **Admin Email Setup in DB:** In `insert_erp_domain.sql`, Employee #1 (`admin.erp@iiitb.ac.in`) is assigned to department `1` (`Admin`). Replace it with your first Google Gmail account (or pass `ADMIN_EMAIL=your.admin@gmail.com` to the backend):
> ```sql
> USE academic_erp;
> UPDATE Employees SET email = 'your.admin@gmail.com' WHERE employee_id = 1;
> ```

---

### Step 2: Configure Google Cloud OAuth 2.0 Credentials
1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **Credentials**.
2. Configure the **OAuth consent screen** (External, Testing mode) and add **two separate Google Gmail accounts** as Test Users:
   - **Account 1 (Admin):** Added to `Employees` (`Admin` department) or `ADMIN_EMAIL`.
   - **Account 2 (Normal User):** Any other Gmail account (not in `Admin` department).
3. Create an **OAuth Client ID** (`Web application`):
   - **Authorized JavaScript origins:** `http://localhost:5173`
   - **Authorized redirect URIs:** `http://localhost:5173`
4. Copy the generated **Client ID** and **Client Secret**.

---

### Step 3: Run the Spring Boot Backend
Set environment variables (or edit `backend/src/main/resources/application.properties`):

```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET="your-client-secret"
$env:ADMIN_EMAIL="your.admin@gmail.com"
mvn spring-boot:run
```

Backend runs at **`http://localhost:8080`**.  
Verify automated integration tests (runs with H2 MySQL-mode without needing external MySQL):
```powershell
mvn test
```

---

### Step 4: Run the React Frontend
Create `frontend/.env.local` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:8080
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

Install dependencies and launch Vite dev server:
```powershell
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 3. Demo Test Script (Normal & Exception Flows)

### A. Normal Flow (Admin Role)
1. **Google Login (Admin):** Click **Sign in with Google** and choose your Admin Gmail account.
   - Verify navbar displays your name, email, `ADMIN` badge, and **Logout** button.
2. **Read Domains with Capacity:** Verify seeded domains appear with enrolled counts (`4 / 60`, `3 / 120`, `2 / 60`, `1 / 45`, `0 / 30`).
3. **View Students by Domain:** Click **MTech CSE (2026)** → **View Students**.
   - Verify 4 students (`MT2026013`, `MT2026034`, `MT2026090`, `MT2026123`) appear with roll number, full name, email, CGPA, total credits, and graduation year.
4. **Create Domain (`201 Created`):** Click **+ Create Domain**, enter `MTech VLSI`, batch `2026`, capacity `40`, qualification `B.Tech in ECE / EEE`, and submit.
   - Verify success banner and new row showing `0 / 40`.
5. **Update Domain (`200 OK`):** Click **Edit** on `MTech VLSI`, change capacity to `45`, and save.
6. **Delete Empty Domain (`200 OK`):** Click **Delete** on `MTech VLSI` (0 enrolled students) and confirm.
7. **Logout (`200 OK`):** Click **Logout** to revoke the session token.

---

### B. Exception Flow & RBAC Test Cases (All Return Structured JSON, Never `500`)

Every error returns `{ "timestamp", "status", "error", "message", "path", "fieldErrors" }`:

| # | Scenario | Action / Request | Expected HTTP Status | Expected Behavior |
|---|---|---|---|---|
| 1 | **Unauthenticated Access** | Call `GET /api/domains` without `Authorization` header | **`401 Unauthorized`** | `JsonAuthenticationEntryPoint` returns `"Authentication required..."` |
| 2 | **Logged-out Token Reuse** | Call `POST /api/auth/logout`, then `GET /api/auth/me` with old JWT | **`401 Unauthorized`** | `JwtService` jti blacklist rejects revoked token |
| 3 | **Invalid Google Token** | `POST /api/auth/google` with fake/expired `idToken` | **`401 Unauthorized`** | `GoogleTokenVerifier` rejects signature/audience/expiry |
| 4 | **Normal User RBAC Block** | Sign in with **2nd Gmail** (`NORMAL_USER`), view UI & click **Verify 403 Forbidden** (or `POST / PUT / DELETE /api/domains`, `GET /api/domains/1/students`) | **`403 Forbidden`** | UI shows **Access Denied / Unauthorized Role** view; backend returns `403 Forbidden` |
| 5 | **Blank Fields / Capacity <= 0** | Create domain with blank `program`/`batch`/`qualification` or `capacity: 0` | **`400 Bad Request`** | `@Valid` triggers `MethodArgumentNotValidException` with `fieldErrors` |
| 6 | **Capacity Below Enrolled** | Edit `MTech CSE` (4 students enrolled) and set `capacity: 2` | **`400 Bad Request`** | `BadRequestException`: `"Cannot reduce capacity to 2 because 4 student(s) are currently enrolled."` |
| 7 | **Malformed JSON / Bad ID** | Send invalid JSON or `GET /api/domains/abc` | **`400 Bad Request`** | `HttpMessageNotReadableException` / `MethodArgumentTypeMismatchException` |
| 8 | **Non-existent Domain ID** | `GET /api/domains/9999/students` or `PUT/DELETE /api/domains/9999` | **`404 Not Found`** | `ResourceNotFoundException`: `"Domain not found with id: 9999"` |
| 9 | **Duplicate `(program, batch)`** | Create domain with `program: "MTech CSE"`, `batch: "2026"` | **`409 Conflict`** | `ConflictException` + `uk_domains_program_batch` unique constraint |
| 10 | **Delete Non-Empty Domain** | Click **Delete** on `MTech CSE (2026)` (has 4 students) | **`409 Conflict`** | `ConflictException` + `fk_students_domain ON DELETE RESTRICT` |

---

## 4. Code Change Map for Viva Voce

### Scenario 1: Adding a New Field to `Domains` (e.g., `credits_required`)
1. **Database (`database/`):** Add column `credits_required INT` in `create_erp_domain.sql` (and `ALTER TABLE` if modifying live DB).
2. **Entity (`backend/.../entity/Domain.java`):** Add `@Column(name = "credits_required") private Integer creditsRequired;` + getter/setter.
3. **DTOs (`backend/.../dto/DomainRequest.java`, `DomainResponse.java`):** Add field & Bean Validation annotations (`@Min`, `@NotNull`).
4. **Service (`backend/.../service/DomainService.java`):** Map field in `createDomain()`, `updateDomain()`, and `toDomainResponse()`.
5. **Frontend (`frontend/src/components/DomainFormModal.jsx`, `DashboardPage.jsx`):** Add controlled input state + table column.

### Scenario 2: Adding a New Validation Rule (e.g., `batch` must be a 4-digit year `2020–2099`)
1. **Request DTO (`backend/.../dto/DomainRequest.java`):** Add `@Pattern(regexp = "^20[2-9]\\d$", message = "...")` on `batch` (for field-level validation -> `400`).
2. **Service (`backend/.../service/DomainService.java`):** Add cross-field / DB-dependent business rule checks (throwing `BadRequestException` -> `400` or `ConflictException` -> `409`).
3. **Exception Handler (`backend/.../exception/GlobalExceptionHandler.java`):** Already handles `MethodArgumentNotValidException`, `BadRequestException`, and `ConflictException` automatically.
4. **Frontend (`frontend/src/components/DomainFormModal.jsx`):** `ErrorBanner` and `fieldErrors.batch` automatically render the returned message.

### Scenario 3: Adding a New Endpoint or Role (e.g., `FACULTY` role or `GET /api/departments`)
1. **Role Enum (`backend/.../entity/Role.java`):** Add `FACULTY`.
2. **Role Assignment (`backend/.../service/AuthService.java`):** Update `buildAuthResponse()` to check `employee.getDepartment().getName()` for `"Faculty"`.
3. **Security Rules (`backend/.../config/SecurityConfig.java`):** Add `requestMatchers(...).hasRole("FACULTY")` or `.hasAnyRole("ADMIN", "FACULTY")`.
4. **Controller & Service (`backend/.../controller/`, `service/`):** Create new `@RestController` / `@Service` / `@Repository` methods with `@PreAuthorize`.
5. **Frontend (`frontend/src/api/client.js`, `App.jsx`, `DashboardPage.jsx`):** Add API client method and role-based UI route/panel.
