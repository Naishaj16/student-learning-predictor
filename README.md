# LearnWise AI — Student Learning Difficulty Predictor

> *Understand learning. Identify challenges. Help every student grow.*

LearnWise AI is a full-stack EdTech web application designed to help students, teachers, and administrators identify learning difficulties early, pinpoint weak subjects and topics, and provide timely academic support.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide React, React Router
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** PostgreSQL (configured via environment variables)
- **Future ML Integration:** Python, FastAPI, Scikit-learn (modular architecture ready)

## Project Structure

```text
student-learning-predictor/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Update .env with your PostgreSQL credentials
npm install
npm run dev
```

Health check endpoint: `GET http://localhost:5050/api/health`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.
