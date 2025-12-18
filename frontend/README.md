# Java OOD AI Assistant Frontend

React + TypeScript frontend application for Java OOD AI Assistant AI Chatbot.

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Tech Stack

- React 18
- TypeScript
- Material-UI (MUI)
- Redux Toolkit
- Axios
- React Router

## Project Structure

```
src/
├── components/    # React components
├── services/      # API services
├── store/         # Redux store
├── types/         # TypeScript types
└── utils/         # Utility functions
```

## Development

The app runs on `http://localhost:3000` and proxies API calls to `http://localhost:8080/api`

### Running the Project
 
The project consists of a backend (Spring Boot) and frontend (React) that need to be run separately in different terminals.
NOTE: bash or powershell both works
 
#### Quick Start Commands
 
**Backend:**
```bash
mvn spring-boot:run "-Dmaven.test.skip=true"
```
 
**Frontend:**
```bash
npm run dev
```
 
#### Detailed Setup Instructions
 
**Terminal 1 (Backend):**
```bash
cd .\final-project-final-project-team-2\
mvn spring-boot:run "-Dmaven.test.skip=true"
```
 
**Terminal 2 (Frontend):**
```bash
cd .\final-project-final-project-team-2\
cd frontend
npm run dev
```
 

