# CivicConnect — Smart Civic Complaint Management System

A full-stack civic complaint management application for the Patiala municipal area.

## Technology
- Frontend: React 18, Vite, React Router, Axios, Leaflet / OpenStreetMap
- Backend: Node.js, Express (ES modules)
- Database: MongoDB with Mongoose
- Authentication: bcryptjs password hashing, JWT in an HTTP-only cookie
- Authorization: backend-enforced `citizen`, `officer`, and `admin` roles
- Uploads: Multer (JPG, PNG, WEBP; maximum 5 MB per image; maximum 5 files per request)

## Requirements
- Node.js 20 or newer (Node 24 is supported)
- npm
- MongoDB Community Server running locally, or a MongoDB connection URI

## 1. Configure the backend

Open a terminal in the project root:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Open `server/.env` and set a private JWT secret. For example, generate one in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`. Do not share the secret or commit `.env`.

The local `.env` should contain:

```dotenv
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/civicconnect
JWT_SECRET=PASTE_YOUR_RANDOM_SECRET_HERE
NODE_ENV=development
```

Start MongoDB before starting the API. On Windows, if MongoDB was installed as a Windows service, check it with:

```powershell
Get-Service MongoDB
```

Start the backend:

```powershell
npm run dev
```

The API starts only after MongoDB connects. Health check: `http://localhost:5000/api/health`.

## 2. Create the first administrator

Public registration always creates a **Citizen**. It cannot create Officer or Admin accounts.

In a separate backend terminal, run:

```powershell
cd server
npm run create-admin
```

Enter the administrator name, email and a strong password when prompted. This script creates an administrator only if that email is not already registered. Do not publish administrator credentials.

After logging in as Admin, use **User Account Management → Add Officer** to create Officer accounts. The admin user-management API always creates an Officer; it does not accept a client-selected role.

## 3. Configure and start the frontend

Open another terminal from the project root:

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

If the API is hosted somewhere else, create `client/.env` using `client/.env.example` and set `VITE_API_URL` to the API base URL.

## 4. Main workflows

### Citizen
1. Register using the public registration page (Citizen role only).
2. Sign in.
3. Submit a complaint with title, description, category, address and a location selected on the map.
4. Upload up to five issue photos.
5. View own complaints, progress, status history, officer details and proof-of-work photos.
6. Edit or delete a complaint only while it is Pending.
7. Submit one 1–5 star feedback rating after a complaint is Resolved.

### Admin
1. Sign in using the administrator created by the setup script.
2. View all complaints and real MongoDB-backed analytics.
3. Assign complaints to active Officer accounts.
4. View actual complaint locations on the GIS map.
5. Create Officer accounts and manage/deactivate accounts.
6. Review officer workloads, resolution counts, average resolution time and feedback.

### Officer
1. Sign in using an account created by an Admin.
2. View only complaints assigned to that Officer.
3. Move a Pending complaint to In Progress or Rejected.
4. Resolve a complaint only after it is In Progress.
5. Add remarks and upload proof-of-work images.
6. Update progress between 0 and 100.

## 5. API overview

All API routes are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public, rate-limited | Register Citizen |
| POST | `/auth/login` | Public, rate-limited | Sign in |
| POST | `/auth/logout` | Public | Clear session cookie |
| GET | `/auth/profile` | Authenticated | Current user |
| PUT | `/auth/profile` | Authenticated | Update own profile |
| POST / GET | `/complaints/citizen` | Citizen | Create/list own complaints |
| PUT / DELETE | `/complaints/citizen/:id` | Citizen | Edit/delete own Pending complaint |
| POST | `/complaints/citizen/:id/feedback` | Citizen | Rate own resolved complaint |
| GET | `/complaints/officer` | Officer | List assigned complaints |
| PUT | `/complaints/officer/:id` | Assigned Officer only | Update status/progress, add remarks/proof |
| GET | `/admin/complaints` | Admin | List all complaints |
| PUT | `/admin/assign/:id` | Admin | Assign an active Officer |
| GET | `/admin/analytics` | Admin | Database-backed analytics |
| GET / POST | `/users` | Admin | List users / create Officer |
| PUT / DELETE | `/users/:id` | Admin | Update status / delete eligible user |

## 6. Security and validation implemented

- Public registration ignores any submitted role and creates Citizens only.
- Admin-created user accounts are always Officers.
- Passwords are hashed with bcryptjs and are excluded from normal database queries and API responses.
- JWT is stored only in an HTTP-only cookie; it is not returned to browser JavaScript or saved in localStorage.
- Backend middleware verifies the session and checks roles.
- Officer complaint updates also verify that the complaint is assigned to the current officer.
- Citizens can only access and change their own complaints.
- Admin user APIs do not return password fields; self-deletion and administrator deletion are blocked.
- Profile, complaint, location, progress and feedback inputs are validated.
- Complaint coordinates are required; there is no silent default location on the backend.
- Uploaded files are limited by size, count, extension and declared MIME type. Upload access requires an authenticated session.
- Login and registration endpoints have a basic in-memory rate limit. For a multi-instance production deployment, replace it with a shared rate-limit store.
- MongoDB must connect successfully before the HTTP server begins listening.

## 7. Important notes / limitations

- This is an educational local-development project, not a production municipal deployment.
- Use HTTPS and `NODE_ENV=production` in a real deployment. The production cookie uses the `Secure` flag.
- The in-memory rate limiter resets when the server restarts and is not shared across multiple server instances.
- Uploaded images are stored on the server filesystem under `server/uploads`; configure persistent storage/backups before deployment.
- The GIS map and geocoding use OpenStreetMap/Nominatim services and require internet access. Follow the Nominatim usage policy for any public deployment.
- Existing accounts created before this security update may have old role assignments. Review them in MongoDB before evaluation. Public registration no longer allows role selection.
- This project does not expose a direct MongoDB DBA console. The `admin` role is the application's system administrator.

## 8. Evaluation test checklist

1. Register a Citizen and confirm the account is created with role `citizen`, even if a modified request tries to submit `role: admin`.
2. Confirm the password field is not present in any profile, user-list or user-update API response.
3. Create two Officers from the Admin dashboard.
4. Submit a complaint as Citizen A and assign it to Officer A.
5. Confirm Officer B cannot update Officer A's complaint (expected HTTP 403).
6. Confirm Citizen B cannot view, edit, delete or rate Citizen A's complaint.
7. Confirm an invalid/missing address or map coordinates is rejected.
8. Confirm an Officer cannot resolve a complaint before starting work.
9. Resolve a complaint, upload proof-of-work, and confirm the Citizen sees the timeline and evidence.
10. Submit feedback once and verify the Admin analytics average changes based on real feedback.
11. Confirm empty dashboards show zero counts rather than sample values.

## Folder structure

```text
civic-connect/
  client/
    src/
      api/
      components/
      context/
      pages/
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
    uploads/
  README.md
```


## 9. Final Evaluation — React Concepts

The implementation and the classroom-topic mapping are documented in [`FINAL_EVALUATION_GUIDE.md`](./FINAL_EVALUATION_GUIDE.md).

The final evaluation version demonstrates:
- React components, JSX, Vite's React transform workflow, and reusable UI components.
- `useState`, `useEffect`, `useContext`, `useCallback`, and `useMemo`.
- Controlled forms, form submission, and React event handling.
- Props through reusable components such as `StatusBadge`, `Sidebar`, and `Navbar`.
- Context API through the shared authentication provider.
- React Router navigation and role-protected routes.
- Axios for the authenticated CivicConnect API and Fetch for the public weather API.
- Loading and error feedback for dashboard data requests.
- Client-side image selection checks that match the server's file count, size, and image-type limits. The server remains responsible for authoritative validation.

The React concepts are integrated into the existing Citizen, Officer, and Admin workflows; they are not separate demonstration pages.
