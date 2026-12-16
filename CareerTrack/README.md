
# CareerTrack - Internship and Job Application Tracker

CareerTrack is a full-stack web application that helps students organize internship and job applications.

## Features

- Add, view, update and delete applications.
- Manage company information.
- Save interview notes.
- Dashboard with application statistics.
- Form validation.
- Loading and error states.
- REST API with SQLite database.

## Technologies

Frontend:
- React
- Vite
- CSS

Backend:
- Node.js
- Express.js
- SQLite

## Run Locally

### Backend

Open a terminal:

```bash
cd backend
npm install
npm run dev
```

Backend URL:
http://localhost:5000

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:
http://localhost:5173

## API Endpoints

### Applications
- GET /api/applications
- GET /api/applications/:id
- POST /api/applications
- PUT /api/applications/:id
- DELETE /api/applications/:id

### Companies
- GET /api/companies
- POST /api/companies
- PUT /api/companies/:id
- DELETE /api/companies/:id

### Interview Notes
- GET /api/notes
- POST /api/notes
- PUT /api/notes/:id
- DELETE /api/notes/:id
