# ESP32 Fingerprint Attendance System Architecture

## 1. System Overview
This project is a real-time attendance platform where an ESP32 reads fingerprint matches from a fingerprint sensor and sends the matched fingerprint ID to a Node.js backend. The backend maps that ID to a student, writes attendance to MongoDB, and the React dashboard displays attendance metrics and live scan activity.

At a high level:
- Hardware side: fingerprint sensing and match detection.
- Transport side: HTTP JSON request from ESP32 to backend.
- Backend side: validation, student lookup, duplicate prevention, attendance persistence, and reporting APIs.
- Frontend side: polling/reporting UI and demo calendar visualization.

## 2. Physical and Runtime Components

### 2.1 ESP32 + Fingerprint Sensor Layer
- Main firmware file in root: ESP32_ATTENDANCE_FINAL.ino.
- Sensor communication:
  - RX2 pin: 16
  - TX2 pin: 17
  - Serial line: 57600 baud
- Library stack on device:
  - Adafruit_Fingerprint for sensor operations.
  - WiFi for network access.
  - HTTPClient for REST calls.
  - ArduinoJson for payload formatting/parsing.

### 2.2 Backend Service Layer (Node + Express)
- Entry point: backend/server.js
- Database driver: Mongoose
- API modules:
  - backend/routes/attendance.js
  - backend/routes/student.js
  - backend/routes/reports.js
- Data models:
  - backend/models/Student.js
  - backend/models/Attendance.js
  - backend/models/StudentAttendanceHistory.js

### 2.3 Frontend Layer (React + Vite)
- API client: frontend/src/api/axiosConfig.js
- Dashboard live and summary UI: frontend/src/components/Dashboard.jsx
- Calendar demo panel: frontend/src/components/CalendarView.jsx
- Student-level history modal: frontend/src/components/AttendanceModal.jsx

## 3. Core Data Model and Relationships

### 3.1 Student Collection
A Student document stores identity and mapping data:
- name
- rollNumber (unique)
- fingerprintId (unique)
- department/semester/status and profile fields

Critical mapping rule:
- fingerprintId in Student is the bridge between hardware scan result and student identity.

### 3.2 Attendance Collection
One Attendance document represents one student on one date:
- studentId (ObjectId reference to Student)
- date (normalized start of day)
- timeScanned
- status in [Present, Late, Absent]

Duplicate prevention:
- Compound unique index on studentId + date ensures one attendance entry per student per day.

### 3.3 StudentAttendanceHistory Collection
Stores a precomputed timeline per student:
- studentId (unique)
- generatedFrom, generatedTo
- days[] with status, date, holiday flag, optional scan time

Usage pattern:
- For some student history/report calls, backend first tries this precomputed history and falls back to Attendance records if not found.

## 4. End-to-End Attendance Write Flow (Hardware to Database)

### 4.1 Finger Capture and Matching on Device
1. ESP32 loop waits for finger image.
2. Sensor converts image and performs fast search against enrolled templates.
3. On match, sensor returns fingerprint ID (finger.fingerID).
4. Device prints confidence and proceeds to API call.

### 4.2 HTTP Call from ESP32
Device sends POST to:
- /api/attendance/mark

Payload:
- { "fingerprintId": <integer> }

Target URL composition in firmware:
- http://<serverIP>:<serverPort>/api/attendance/mark

### 4.3 Backend Request Handling
In backend/routes/attendance.js, /mark flow is:
1. Validate fingerprintId is integer.
2. Find student by Student.fingerprintId.
3. Compute today at 00:00:00 local time.
4. Check existing Attendance record for same student and date.
5. If already marked, return 400 duplicate message.
6. If not marked, create Attendance with status=Present and current scan time.
7. Return success response with student details and attendance metadata.

### 4.4 Persistence Guarantees
Duplicate protection exists at two layers:
- Application check before insert.
- Mongo unique index on (studentId, date) for final safety.

## 5. Backend Read and Reporting Flows

### 5.1 Today Attendance Feed
- Endpoint: GET /api/attendance/today
- Returns today records with student name/roll via populate.
- Sorted by latest scan time.

### 5.2 Student History
- Endpoint: GET /api/attendance/history/:rollNumber
- Attempts StudentAttendanceHistory first.
- Falls back to recent Attendance documents if history document not available.

### 5.3 Dashboard and Reports
Reports route provides multiple analytics endpoints including:
- dashboard summary
- attendance by date range
- student performance
- student day details
- today summary
- trends chart
- live feed

Important counting behavior currently in reports:
- Present and Late are treated as separate status buckets where used.
- Some summaries use class size assumptions (for example fixed 60 in today summary), while others use active student count.

## 6. Frontend Data Consumption Flow

### 6.1 API Base URL Resolution
frontend/src/api/axiosConfig.js uses:
- VITE_API_URL env var if present.
- Else fallback: http://127.0.0.1:3000/api

### 6.2 Dashboard Runtime Behavior
Dashboard component fetches:
- /reports/today-summary
- /reports/trends-chart
- /reports/live-feed

It refreshes stats/live feed periodically and renders:
- Present Today
- Absent Today
- Class Health
- Recent fingerprint scans

### 6.3 Calendar Panel Behavior (Current Demo Mode)
CalendarView is intentionally static demo logic right now:
- No backend API calls.
- Deterministic mock values generated per date.
- Enforced rule in UI logic:
  - absent = 60 - present
  - late is always less than or equal to present
- This keeps calendar useful for demo without coupling to live attendance stream.

## 7. Network and Port Topology

### 7.1 Typical Local Setup
- Frontend dev server: 5173
- Backend API server: configurable by PORT in backend .env
- ESP32 posts directly to backend IP/port on local network

### 7.2 Critical Port Alignment
The frontend fallback API URL is 3000, while backend code default fallback is 8080 when PORT is not set.

Recommended alignment:
- Set backend PORT=3000
- Set frontend VITE_API_URL=http://127.0.0.1:3000/api
- Set ESP32 serverPort=3000 and serverIP to machine LAN IP

## 8. Attendance Status Semantics

Current write path behavior:
- ESP32 mark endpoint writes status as Present.
- Late/Absent status values are supported by schema/reporting, but not generated by current ESP32 mark logic directly.

Implication:
- Late and Absent values shown in analytics depend on additional data handling/report logic or precomputed history data, not only direct scan writes.

## 9. Error and Resilience Points

### 9.1 Hardware/Network Layer
- WiFi connection fail blocks posting.
- Device checks WL_CONNECTED before sending request.

### 9.2 API Layer
- Validation errors return 400.
- Unknown fingerprintId returns 404.
- Duplicate same-day scan returns 400.
- Server errors return 500.

### 9.3 Data Layer
- Unique index prevents duplicate attendance rows for same student/date.

## 10. Security and Operational Notes
- CORS is currently permissive (origin *), appropriate for early development but should be restricted for production.
- ESP32 currently contains plain WiFi credentials and backend address in firmware; production deployments should externalize or secure provisioning.
- Route-level authentication is not currently enforced in shown code.

## 11. Sequence of a Successful Attendance Event
1. Student places finger on sensor.
2. Sensor matches template and returns fingerprintId.
3. ESP32 sends POST /api/attendance/mark with fingerprintId.
4. Backend validates payload and resolves student record.
5. Backend checks duplicate for today.
6. Backend inserts Attendance(status=Present, timeScanned=now).
7. Dashboard polling picks up updated live feed and summary stats.
8. User sees new scan in frontend.

## 12. Practical Integration Checklist
- Ensure fingerprint templates enrolled in sensor map correctly to Student.fingerprintId values.
- Ensure backend reachable from ESP32 via LAN IP and port.
- Ensure MongoDB connected before scan traffic starts.
- Ensure frontend API base URL points to same backend instance.
- Keep calendar in demo mode unless you intentionally migrate it to real report endpoints.
