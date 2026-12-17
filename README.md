# CareerTrack – Job Application Tracker

CareerTrack is a full-stack web application designed to help job seekers manage their job applications, track companies, and maintain interview preparation notes in one place.

The application uses a React frontend and a Node.js/Express backend with an SQLite database.

## Live Demo

- **Frontend:** https://career-track-khaki.vercel.app/
- **Backend API:** https://careertrack-backend-3xmi.onrender.com
- **GitHub Repository:** https://github.com/sayalimahale352003-hash/CareerTrack

## Features

### 1. Job Applications
- Add new job applications.
- View all job applications.
- Edit existing application details.
- Delete applications.
- Track application status.

### 2. Company Management
- Add company details.
- View saved companies.
- Update company information.
- Delete companies.

### 3. Interview Notes
- Add interview preparation notes.
- View saved notes.
- Edit existing notes.
- Delete notes.
- Associate notes with job applications.

### 4. Additional Features
- React-based user interface.
- Form validation.
- Backend API integration.
- Loading and error handling.
- SQLite database for data storage.

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- SQLite
- REST API
- CORS
- dotenv

**Tools**
- Visual Studio Code
- Git and GitHub
- Postman
- Vercel
- Render

## Project Structure

```text
CareerTrack/
│
├── backend/
│   ├── db.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## API Endpoints

The backend provides REST API endpoints for three resources.

### Applications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Get all applications |
| GET | `/api/applications/:id` | Get application by ID |
| POST | `/api/applications` | Add application |
| PUT | `/api/applications/:id` | Update application |
| DELETE | `/api/applications/:id` | Delete application |

### Companies

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/companies` | Get all companies |
| POST | `/api/companies` | Add company |
| PUT | `/api/companies/:id` | Update company |
| DELETE | `/api/companies/:id` | Delete company |

### Interview Notes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | Get all notes |
| POST | `/api/notes` | Add note |
| PUT | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |

## Installation and Setup

### Prerequisites

- Node.js and npm
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/sayalimahale352003-hash/CareerTrack.git
```

### Step 2: Open the Project

```bash
cd CareerTrack/CareerTrack
```

### Step 3: Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
NODE_ENV=development
```

Start the backend:

```bash
npm start
```

Backend runs at:

`http://localhost:5000`

### Step 4: Setup Frontend

Open another terminal:

```bash
cd CareerTrack/CareerTrack/frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Deployment

The application is deployed using:

- **Vercel:** React frontend hosting.
- **Render:** Node.js and Express backend hosting.
- **GitHub:** Source code repository.

The frontend communicates with the deployed backend through the configured API URL.

## Learning Outcomes

Through this project, I gained practical experience in:

- Developing a full-stack web application.
- Building REST APIs using Express.js.
- Integrating React with a backend API.
- Performing CRUD operations.
- Working with SQLite databases.
- Managing source code using Git and GitHub.
- Deploying frontend and backend applications.

## Author

**Sayali Mahale**

M.Tech – Computer Engineering

GitHub: https://github.com/sayalimahale352003-hash
