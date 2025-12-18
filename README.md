# Java OOD AI Assistant

Full-stack application that provides an AI-powered learning assistant focused on **Java Object-Oriented Design (OOD)** concepts.

## Run locally

The project has two modules that run separately:

### Backend (Spring Boot)

```bash
mvn spring-boot:run "-Dmaven.test.skip=true"
```

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

## Configuration

This project expects sensitive credentials via environment variables (do not commit secrets):

- `MONGODB_URI`
- `MONGODB_DATABASE` (optional)
- `JWT_SECRET`
- `OPENAI_API_KEY` / `OPENAI_API_URL` / `OPENAI_MODEL` (optional, depends on your setup)
- `JDOODLE_CLIENT_ID` / `JDOODLE_CLIENT_SECRET` (optional, only if using code execution)
