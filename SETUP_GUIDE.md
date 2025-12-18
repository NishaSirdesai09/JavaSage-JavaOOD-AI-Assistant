# Java OOD AI Assistant Complete Setup Guide

## 🎯 Overview

Java OOD AI Assistant is a full-stack AI chatbot application for learning Java Object-Oriented Design concepts with:
- **Backend**: Spring Boot with MongoDB Atlas
- **Frontend**: React with TypeScript and Material-UI
- **Authentication**: JWT with @northeastern.edu email restriction
- **Database**: MongoDB Atlas (Cloud)

---

## 📋 Prerequisites

1. **Java 11+** - `java -version`
2. **Maven** - `mvn -version`
3. **Node.js 16+** - `node -version`
4. **MongoDB Atlas Account** (free tier works)

---

## 🗄️ Step 1: MongoDB Atlas Setup

### Create Database

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up/Login and create a FREE cluster (M0)
3. **Database Access**:
   - Add a database user (save username/password!)
   - Grant "Read and write to any database" permission
4. **Network Access**:
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (0.0.0.0/0) for development
5. **Get Connection String**:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string:
     ```
     mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
     ```

---

## ⚙️ Step 2: Backend Configuration

### 1. Create Environment File

Create a file `env.properties` in the project root with your MongoDB credentials:

```properties
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/Java OOD AI Assistant_db?retryWrites=true&w=majority
MONGODB_DATABASE=Java OOD AI Assistant_db
JWT_SECRET=YourVeryLongSecretKeyForProductionUseAtLeast64Characters
JWT_EXPIRATION=86400000
OPENAI_API_KEY=your-openai-key-optional
```

**Replace**:
- `YOUR_USERNAME` - Your MongoDB username
- `YOUR_PASSWORD` - Your MongoDB password  
- `YOUR_CLUSTER` - Your cluster address from MongoDB Atlas
- `JWT_SECRET` - A long random string (keep it secret!)

### 2. Set Environment Variables

**Windows PowerShell:**
```powershell
$env:MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/Java OOD AI Assistant_db?retryWrites=true&w=majority"
$env:JWT_SECRET="YourSecretKeyHere"
```

**Windows CMD:**
```cmd
set MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/Java OOD AI Assistant_db?retryWrites=true&w=majority
set JWT_SECRET=YourSecretKeyHere
```

**Mac/Linux:**
```bash
export MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/Java OOD AI Assistant_db?retryWrites=true&w=majority"
export JWT_SECRET="YourSecretKeyHere"
```

### 3. Start Backend

```bash
mvn spring-boot:run
```

**Wait for**:
```
============Java OOD AI Assistant Application Started Successfully===================
Tomcat started on port(s): 8080 (http) with context path '/api'
```

---

## 🎨 Step 3: Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Frontend

```bash
npm run dev
```

**You should see**:
```
VITE v5.4.21  ready in 1465 ms
➜  Local:   http://localhost:3000/
```

---

## 🚀 Step 4: Access the Application

1. Open your browser to **http://localhost:3000**
2. You'll be redirected to the login page
3. Click "Register" to create an account
4. **IMPORTANT**: Use a `@northeastern.edu` email address
5. After registration, you'll be automatically logged in
6. Start chatting with Java OOD AI Assistant!

---

## ✅ Test the Setup

### Test Backend (in a new terminal):

```bash
curl http://localhost:8080/api/auth/health
```

Should return: `Auth service is running`

### Test Chat Health:

```bash
curl http://localhost:8080/api/chat/health
```

Should return: `Java OOD AI Assistant Chatbot API is running!`

---

## 🔐 Authentication Flow

1. **Register** with `@northeastern.edu` email
2. System generates JWT token
3. Token is stored in browser localStorage
4. All API requests include: `Authorization: Bearer <token>`
5. Chat routes are protected - requires authentication

---

## 📁 Project Structure

```
project-root/
├── src/main/java/edu/neu/csye6200/
│   ├── controller/       # REST API endpoints
│   │   ├── AuthController.java
│   │   └── ChatbotController.java
│   ├── model/           # MongoDB documents
│   │   ├── User.java
│   │   ├── Session.java
│   │   └── Message.java
│   ├── repository/      # MongoDB repositories
│   ├── service/         # Business logic
│   │   ├── AuthService.java
│   │   └── MessageService.java
│   ├── security/        # JWT utilities
│   │   ├── JwtUtil.java
│   │   ├── JwtRequestFilter.java
│   │   └── CustomUserDetailsService.java
│   └── config/          # Spring configuration
│       └── SecurityConfig.java
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Auth/           # Login/Register
    │   │   ├── Chat/           # Chat interface
    │   │   └── Layout/         # Header
    │   ├── services/           # API calls
    │   ├── store/              # Redux state
    │   └── types/              # TypeScript types
    └── index.html
```

---

## 🐛 Troubleshooting

### Backend won't start

**MongoDB Connection Error**:
```
com.mongodb.MongoTimeoutException
```
**Solution**: Check MongoDB Atlas network access and connection string

**Port 8080 already in use**:
```
Port 8080 is already in use
```
**Solution**: 
```bash
# Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :8080
kill -9 <PID>
```

### Frontend Issues

**Cannot connect to backend**:
- Ensure backend is running on port 8080
- Check browser console for CORS errors
- Verify `VITE_API_BASE_URL` in frontend/.env

**Registration fails**:
- Make sure you're using `@northeastern.edu` email
- Check backend logs for error messages

###Compilation Errors**:
```bash
mvn clean install
mvn spring-boot:run
```

---

## 🔑 Important Security Notes

1. **Never commit** `.env` or `env.properties` files
2. Use strong JWT secrets (64+ characters)
3. MongoDB password should be complex
4. In production, use proper secrets management
5. Enable MongoDB IP whitelist in production

---

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (@northeastern.edu only)
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/health` - Health check

### Chat (Protected - requires JWT)
- `POST /api/chat/session` - Create new chat session
- `POST /api/chat/message` - Send message and get response
- `GET /api/chat/history/{sessionId}` - Get conversation history
- `GET /api/chat/session/{sessionId}` - Get session details
- `PUT /api/chat/session/{sessionId}/end` - End session
- `GET /api/chat/health` - Health check

---

## 🎓 Features Implemented

- ✅ JWT Authentication with @northeastern.edu restriction
- ✅ MongoDB Atlas cloud database
- ✅ Protected routes (frontend & backend)
- ✅ AI-powered chatbot responses
- ✅ Rule-based fallback responses
- ✅ Session management
- ✅ Conversation history
- ✅ Material-UI modern interface
- ✅ Redux state management
- ✅ Password encryption (BCrypt)
- ✅ Auto-login after registration
- ✅ Token persistence (localStorage)

---

## 🚦 Running for Development

**Terminal 1 - Backend:**
```bash
mvn spring-boot:run
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Access**: http://localhost:3000

---

## 📞 Need Help?

1. Check MongoDB Atlas connection
2. Verify environment variables are set
3. Check both backend and frontend logs
4. Ensure ports 8080 and 3000 are free
5. Try `mvn clean install` if compilation fails

---

## 🎉 Success Indicators

✅ Backend shows: "Java OOD AI Assistant Application Started Successfully"  
✅ Frontend shows: "Local: http://localhost:3000/"  
✅ Browser opens the login page  
✅ Can register with @northeastern.edu email  
✅ Can login and access chat  
✅ Chat responds to messages  

Enjoy learning Java OOD with Java OOD AI Assistant! 🚀

