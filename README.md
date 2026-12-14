# CivicConnect — Smart Civic Issue & GIS Management Portal (Patiala)

A full-stack **MERN** web application built to streamline municipal complaint reporting, real-time status tracking, and field verification across **Patiala**.

## Tech Stack
* **Frontend:** React (Vite), Context API (`AuthContext`), Leaflet / OpenStreetMap (`MapPicker`, `AdminComplaintMap`), Axios, Lucide Icons
* **Backend:** Node.js, Express.js, MongoDB & Mongoose
* **Authentication & Uploads:** JWT role-based access control (`Citizen`, `Officer`, `Admin`) and Multer multipart image uploads

## Core Features
* **Citizen Dashboard:** Pin exact issue locations on an interactive Patiala map, upload issue photos, track resolution timelines, and submit post-resolution feedback ratings.
* **Officer Dashboard:** Filter assigned municipal complaints by category/status, post official remarks, update progress percentages, and upload proof-of-work photos.
* **Admin Dashboard:** Monitor city-wide GIS heatmaps/pins, manage complaint routing, and oversee municipal service metrics.

## Local Setup

1. **Backend (`civic-connect/server`):** Run `npm install`, copy `.env.example` to `.env` (configure `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`), then run `npm run dev`.
2. **Frontend (`civic-connect/client`):** Run `npm install`, then run `npm run dev`.

## Team Members & Contributions

| Name | GitHub | Assigned Module |
| :--- | :--- | :--- |
| **Aashwit Kumar** | `@Aashwit15` | Full-Stack Architecture, JWT Authentication (`AuthContext`), Citizen Profile & Integration |
 | *Aaryan* | @aaryan2651 | Officer & Admin GIS Dashboards, Map Pin Visualization & Status Analytics |
 | *Anjali* | @anjali2519 | Citizen Complaint Submission, Multer Photo Uploads & Resolution Feedback Flow |
