# Zyra — Counselor Student Action Center

![Counselor Student Action Center Dashboard](./dashboard.png)

A full-stack feature that gives a counselor a focused view of a student's tasks, messages, and urgency level — with the ability to update task status in real time.


---

## Setup & run

**Requirements:** Node.js 18+

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd zyra-counselor

# 2. Start the backend (runs on :3001)
cd backend
npm install
npm run dev

# 3. In a new terminal, start the frontend (runs on :3000)
cd frontend
npm install
npm run dev

# 4. Open http://localhost:3000
```

The Vite dev server proxies `/students` and `/tasks` to `localhost:3001`, so no CORS config is needed in development.

---

## API contract

### GET `/students/:id/action-center`

Returns all data needed to render the action center for a given student.

**Response `200`**

```json
{
  "student": {
    "id": "stu_001",
    "name": "Maya Patel",
    "email": "maya.patel@school.edu",
    "grade": 11,
    "gpa": 3.2,
    "counselorId": "csl_001",
    "enrollmentStatus": "at_risk"
  },
  "tasks": [ ...Task[] ],
  "messages": [ ...Message[] ],
  "unreadMessageCount": 2,
  "urgencyLevel": "high"
}
```

**Error responses**

| Status | Condition |
|--------|-----------|
| `404`  | Student ID not found |

---

### PATCH `/tasks/:taskId/status`

Updates the status of a single task.

**Request body**

```json
{ "status": "todo" | "in_progress" | "completed" }
```

**Response `200`** — returns the updated task object.

**Error responses**

| Status | Condition |
|--------|-----------|
| `400`  | Missing or invalid `status` value |
| `404`  | Task ID not found |

All error responses include a `requestId` field for traceability:
```json
{ "error": "Task not found", "requestId": "uuid-v4" }
```

---

## Architecture note

The project is split into two standalone apps: `backend/` (Express + TypeScript) and `frontend/` (Vite + React + TypeScript). They share the same type contract, with types defined separately in each app to avoid coupling — in a real codebase, these would live in a shared package.

**Backend** is intentionally thin: no service layer or repository pattern at this scale. Routes import from `mockData.ts` directly. The `app` instance is exported from `index.ts` separately from the `listen` call so integration tests can import it without starting a server.

**Frontend** data flow: `App` renders `ActionCenter`, which calls `useActionCenter` — a custom hook that wraps `useQuery` for the GET and `useMutation` for the PATCH. Zustand holds one small piece of client state: the set of task IDs currently being updated, used to disable the status select during an in-flight request.

**Urgency level** is computed on the backend from real data signals: a student is `high` urgency if they have overdue tasks, or both urgent open tasks and 2+ unread messages. This is more useful to a counselor than a static field.

---

## Performance decisions & tradeoffs (Task 2)

**React Query caching** — the action center response is cached under `["actionCenter", studentId]`. Navigating away and back does not re-fetch (uses stale data while revalidating). This keeps the UI snappy and reduces backend load.

**Optimistic task status update** — when a counselor changes a task status, the UI updates immediately without waiting for the server. If the PATCH fails, React Query rolls back to the previous cache snapshot automatically. The tradeoff: a brief inconsistency if the server rejects the update, but this is rare and the rollback is instant.

**In-memory data** — using a module-level array as the "database" means mutations (PATCH) are lost on server restart. This is intentional for a mock — in production this would be a MongoDB write with the updated `updatedAt` timestamp.

**No debounce on status select** — each change fires a PATCH immediately. With a real backend this could cause rapid successive requests if a user toggles quickly. A short debounce (150–200ms) would be the right fix before going to production.

**Request logging** — every request logs `[METHOD] /path → status in Xms` to stdout. In production this would go to a structured logger (e.g. `pino`) and be shipped to a log aggregator.

**requestId on errors** — every error response includes a UUID `requestId`. This lets a frontend engineer copy the ID from the network tab and search backend logs to find the exact error context, without any guessing.

---

## Running tests

```bash
# Backend (7 integration tests)
cd backend && npm test

# Frontend (5 component tests)
cd frontend && npm test
```
