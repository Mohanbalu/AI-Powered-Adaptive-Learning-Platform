# SkillForge AI - Adaptive Learning Platform

A production-ready AI-powered adaptive learning platform for Data Structures & Algorithms (DSA) and technical interview preparation. Built with React, Node.js, Firebase, and OpenAI GPT-4.

## Project Overview

SkillForge AI is an intelligent learning platform that adapts to each student's skill level and provides personalized feedback through AI evaluation. The platform features a 3-phase programming assessment model that evaluates logic, code quality, and communication skills.

### Key Features

- **User Authentication**: Secure email/password and Google OAuth authentication via Firebase
- **Comprehensive Initial Assessment**: Multi-section evaluation covering:
  - Programming experience and background
  - Data Structures & Algorithms knowledge with practical questions
  - English grammar and technical communication evaluation
  - AI-powered skill level determination (Beginner/Intermediate/Advanced)
- **AI-Powered Learning Modules**: 
  - Dynamic content generation for DSA, Development, and Communication skills
  - Personalized modules with examples, exercises, and tips
  - Track completed modules and learning progress
- **Intelligent Recommendation System**:
  - Analyzes user performance and identifies weak areas
  - Suggests personalized learning paths
  - Priority-based recommendations (high/medium/low)
- **3-Phase Programming Assessment**:
  - Phase 1: Pseudo-code approach
  - Phase 2: Code implementation with Monaco Editor
  - Phase 3: Solution explanation
- **AI Feedback Engine**: Comprehensive evaluation using OpenAI GPT-4
  - Logic score, Code quality score, Communication score
  - Detailed strengths, improvements, and actionable suggestions
- **Progress Dashboard**: 
  - Visual tracking with performance charts
  - Score breakdowns and trend analysis
  - Personalized recommendations display
- **Dark/Light Theme**: User-customizable interface
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Frontend
- **React 18** with Vite for fast builds
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Monaco Editor** for code editing
- **Recharts** for data visualization
- **Firebase SDK** for authentication
- **Axios** for API calls

### Backend
- **Node.js** with Express.js
- **Firebase Admin SDK** for authentication and Firestore
- **OpenAI API** (GPT-4) for AI evaluation
- **ES6 Modules** for modern JavaScript

### Database & Services
- **Firebase Authentication** for user management
- **Firebase Firestore** for data storage
- **OpenAI GPT-4** for intelligent assessment evaluation

## Project Architecture

```
skillforge-ai/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Loading.jsx
│   │   │   └── LevelBadge.jsx
│   │   ├── pages/             # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Assessment.jsx
│   │   │   ├── ProgrammingAssessment.jsx
│   │   │   ├── AssessmentResults.jsx
│   │   │   ├── LearningModules.jsx
│   │   │   └── ModuleView.jsx
│   │   ├── context/           # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── services/          # External service integrations
│   │   │   ├── firebase.js
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── serv├── assessmentController.js
│   │   └── moduleController.js
│   ├── routes/                # API routes
│   │   ├── assessment.js
│   │   └── module.js
│   ├── middleware/            # Custom middleware
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── services/              # Business logic
│   │   └── moduleGenerato        # Custom middleware
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── firebase.js            # Firebase Admin setup
│   ├── openai.js              # OpenAI integration
│   ├── server.js              # Main server file
│   └── package.json
│
└── README.md
```

## Database Structure

### Firestore Collections

```
users/
  {uid}/
    - name: string
    - email: string
    - skillLevel: string (Beginner/Intermediate/Advanced)
    - createdAt: timestamp
    
    assessments/
      {assessmentId}/
        - type: string (initial/programming)
        - createdAt: timestamp
        
        # For initial assessments:
        - experience: string
        - arrayQuestion: string
        - complexityQuestion: string
        - technicalExplanation: string
        - grammarAnswer: string
        - skillLevel: string
        - dsaScore: number
        - communicationScore: number
        - strengths: array
        - weaknesses: array
        
        # For programming assessments:
        - problem: string
        - pseudoCode: string
        - language: string
        - code: string
        - explanation: string
        - evaluation:
            - logic_score: number (0-10)
            - code_score: number (0-10)
            - communication_score: number (0-10)
            - strengths: array
            - improvements: array
            - suggestions: array
    
    modules/
      {moduleId}/
        - title: string
        - topic: string
        - difficulty: string (beginner/intermediate/advanced)
        - focusArea: string (dsa/development/communication/english)
        - content:
            - introduction: string
            - coreConcepts: string (markdown)
            - keyPoints: array
            - tips: array
            - nextSteps: array
        - examples: array
        - exercises: array
        - estimatedTime: number (minutes)
        - completed: boolean
        - completedAt: timestamp
        - createdAt: timestamp (0-10)
            - communication_score: number (0-10)
            - strengths: array
            - improvements: array
            - suggestions: array
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Firebase account
- OpenAI API account

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable **Authentication** and activate **Email/Password** sign-in method
4. Create a **Firestore Database** in production mode
5. Update Firestore rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      match /assessments/{assessmentId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

6. Go to **Project Settings** > **Service Accounts**
7. Click **Generate New Private Key** and download the JSON file
8. Get your web app configuration from **Project Settings** > **General**

### 2. OpenAI Setup

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an API key from the API keys section
3. Ensure you have access to GPT-4 or adjust the model in `server/openai.js`

### 3. Client Setup

```bash
cd client
npm install
```

Create `.env` file in the `client` directory:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Server Setup

```bash
cd server
npm install
```

Create `.env` file in the `server` directory:

```env
PORT=5000
OPENAI_API_KEY=sk-your_openai_api_key
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key\n-----END PRIVATE KEY-----\n"
```

**Important**: For `FIREBASE_PRIVATE_KEY`, copy the entire private key from the downloaded JSON file, including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines. Keep the newlines as `\n`.

## Running the Application

### Development Mode

**Terminal 1 - Start the backend server:**
```bash
cd server
node server.js
```

Server will run on `http://localhost:5000`

**Terminal 2 - Start the frontend:**
```bash
cd client
npm run dev
| GET | `/api/modules/recommendations` | Get personalized recommendations | Yes |
| POST | `/api/modules/generate` | Generate AI learning module | Yes |
| GET | `/api/modules/user` | Get user's learning modules | Yes |
| GET | `/api/modules/:moduleId` | Get specific module | Yes |
| POST | `/api/modules/:moduleId/complete` | Mark module as complete | Yes |
```

Client will run on `http://localhost:3000`

### Production Build
,
  "arrayQuestion": "I would use a hash map to store...",
  "complexityQuestion": "O(log n) because it divides the search space...",
  "technicalExplanation": "An API is like a waiter in a restaurant...",
  "grammarAnswer": "had known, would have prepared"
**Build the client:**
```bash
cd client
npm run build
```

The production-ready files will be in `client/dist/`

## API Endpoints

### Authentication
All protected routes require a valid Firebase ID token in the Authorization header:
```
Authorization: Bearer <firebase_id_token>
```

### Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Health check | No |
| POST | `/api/assessment/initial` | Submit initial assessment | Yes |
| POST | `/api/assessment/programming` | Submit programming assessment | Yes |
| GET | `/api/assessment/user` | Get user's assessments | Yes |
| GET | `/api/assessment/:assessmentId` | Get specific assessment | Yes |

### Request/Response Examples

**POST /api/assessment/initial**
```json
{
  "experience": "intermediate",
  "dsaKnowledge": "intermediate",
  "codingFrequency": "daily",
  "preferredLanguage": "javascript",
  "goals": "Prepare for FAANG interviews"
}
```

Response:
```json
{
  "success": true,
  "assessmentId": "abc123",
  "skillLevel": "Intermediate"
} (with practical questions)
- Coding practice frequency
- Technical communication skills
- English grammar proficiency
- Learning goals

Output: 
- Classification as Beginner, Intermediate, or Advanced
- DSA Score (0-10)
- Communication Score (0-10)
- Specific strengths and weaknesses

### Learning Module Generation

The AI creates personalized learning content including:
- Comprehensive explanations (300-500 words)
- Code examples with explanations
- Practice exercises (easy/medium/hard)
- Pro tips and common pitfalls
- Next steps for progression

Focus areas supported:
- **DSA**: Algorithms, data structures, problem-solving patterns
- **Development**: JavaScript, Python, frameworks, best practices
- **Communication**: Technical explanation, interview skills
- **English**: Grammar, vocabulary, professional communication
{
  "problem": "Two Sum",
  "pseudoCode": "Use hash map to store...",
  "language": "javascript",
  "code": "function twoSum(nums, target) {...}",
  "explanation": "My solution uses..."
}
```

Response:
```json
{
  "success": true,
  "assessmentId": "def456",
  "evaluation": {
    "logic_score": 8,
    "code_score": 9,
    "communication_score": 7,
    "strengths": ["Clear algorithm", "Optimal time complexity"],
    "improvements": ["Add edge case handling", "Improve variable naming"],
    "suggestions": ["Practice explaining time/space complexity"]
  }
}
```

## AI Evaluation System

### Initial Assessment Evaluation

The AI analyzes:

### Recommendation Engine

Analyzes user performance to identify:
- Weak areas requiring attention
- Suggested topics for improvement
- Priority levels (high/medium/low)
- Personalized learning paths

Recommendations adapt based on:
- Recent assessment scores
- Skill level progression
- Performance trcode execution and automated test cases
- [ ] Add voice-based interview simulation
- [ ] Create structured learning paths (30-day, 60-day plans)
- [ ] Add peer comparison anonymously
- [ ] Implement spaced repetition algorithm
- [ ] Add video explanations integration
- [ ] Support more programming languages (Java, C++, Go, Rust)
- [ ] Add real-time collaborative coding sessions
- [ ] Integrate with LeetCode/HackerRank APIs
- [ ] Create mobile applications (React Native)
- [ ] Add gamification (badges, streaks, achievements)
- [ ] Implement AI coding mentor chatbot
- [ ] Add resume and LinkedIn profile optimization
- [ ] Create company-specific interview prep track

1. **Logic Score (0-10)**
   - Correctness of approach
   - Algorithm choice
   - Edge case handling

2. **Code Score (0-10)**
   - Code quality and readability
   - Efficiency
   - Proper syntax and conventions

3. **Communication Score (0-10)**
   - Clarity of explanation
   - Articulation of thought process
   - Understanding demonstration

The AI provides:
- Specific strengths
- Areas for improvement
- Actionable suggestions

## Security Considerations

- Firebase ID tokens are verified on the backend for all protected routes
- OpenAI API key is stored securely in server environment variables
- User data is protected by Firestore security rules
- CORS is configured appropriately
- Sensitive configuration is stored in `.env` files (not committed to version control)

## Future Improvements

- [ ] Add more programming problems with varying difficulty
- [ ] Implement problem recommendation based on skill level
- [ ] Add code execution and test case validation
- [ ] Create learning paths and study plans
- [ ] Add peer comparison and leaderboards
- [ ] Implement spaced repetition for problem review
- [ ] Add video explanations for solutions
- [ ] Support more programming languages (Java, C++, Go)
- [ ] Add mock interview simulation mode
- [ ] Integrate with LeetCode/HackerRank APIs
- [ ] Create mobile applications (React Native)
- [ ] Add real-time collaborative coding sessions

## Troubleshooting

### Common Issues

**Issue**: "Firebase: Error (auth/invalid-api-key)"
- **Solution**: Double-check your Firebase configuration in client `.env`

**Issue**: "OpenAI API error: Insufficient quota"
- **Solution**: Check your OpenAI account billing and usage limits

**Issue**: "Token verification failed"
- **Solution**: Ensure Firebase Admin credentials are correctly set in server `.env`

**Issue**: CORS errors
- **Solution**: Verify the Vite proxy configuration in `vite.config.js`

## Contributing

This is a college project, but suggestions and improvements are welcome!

## License

MIT License - Feel free to use this project for educational purposes.

## Contact

For questions or support, please open an issue in the repository.

---

**Built with passion for education and AI-powered learning**
