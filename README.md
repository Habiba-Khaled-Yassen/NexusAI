## Live Demo

Frontend: https://giu-nexus-72uh.vercel.app
Backend API: https://giu-nexus-phi.vercel.app


# GIU-Nexus-

## GIU Nexus — AI-Powered Career & Talent Platform

GIU Nexus is a full-stack web application that connects university students with internships and jobs, while giving recruiters a smarter way to discover the right candidates. The platform integrates real AI capabilities powered by the Hugging Face Inference API for skill extraction, job classification, and personalized job recommendations.

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Database | MongoDB (via Mongoose)            |
| Backend  | Express.js on Node.js             |
| Frontend | React.js (Vite)                   |

## Project Structure

```
GIU-Nexus-/
├── backend/        # Express API, controllers, models, routes, services
└── client/         # React frontend (Vite + Tailwind CSS)
```

## Getting Started

### Backend
```bash
cd backend
npm install
# create .env from .env.example and fill in values
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

## Environment Variables

See `.env.example` for all required variables:
- `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`
- `HF_TOKEN` — Hugging Face API token
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`

## AI Features

- **Skill Extraction** — NER via `dslim/bert-base-NER` extracts technologies from user bio
- **Job Category Classification** — Zero-shot via `facebook/bart-large-mnli` auto-assigns category on job creation
- **Job Recommendations** — Embeddings via `sentence-transformers/all-MiniLM-L6-v2` ranks jobs by cosine similarity to user skills

## Course

Software Engineering — Spring 2026, German International University

## Contributors

- [Mariam EmadEldin Mohamed](https://github.com/Mari121177/GIU-Nexus-/commits?author=Mari121177)
- [Hana Esam](https://github.com/Mari121177/GIU-Nexus-/commits?author=HanaEsam)
- [Malk Okasha](https://github.com/Mari121177/GIU-Nexus-/commits?author=malk-o)
- [Habiba Khaled](https://github.com/Mari121177/GIU-Nexus-/commits?author=Habiba-Khaled-Yassen)
- [Adala Hussein](https://github.com/Mari121177/GIU-Nexus-/commits?author=Adala-hussein)