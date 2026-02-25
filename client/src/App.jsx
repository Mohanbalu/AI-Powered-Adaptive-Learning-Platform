import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Assessment from './pages/Assessment'
import ProgrammingAssessment from './pages/ProgrammingAssessment'
import AssessmentResults from './pages/AssessmentResults'
import LearningModules from './pages/LearningModules'
import ModuleView from './pages/ModuleView'
import Loading from './components/Loading'

function PrivateRoute({ children }) {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return <Loading />
  }

  return currentUser ? children : <Navigate to="/login" />
}

function PublicRoute({ children }) {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return <Loading />
  }

  return !currentUser ? children : <Navigate to="/dashboard" />
}

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/modules" element={<PrivateRoute><LearningModules /></PrivateRoute>} />
          <Route path="/modules/:moduleId" element={<PrivateRoute><ModuleView /></PrivateRoute>} />
          <Route path="/assessment" element={<PrivateRoute><Assessment /></PrivateRoute>} />
          <Route path="/assessment/programming" element={<PrivateRoute><ProgrammingAssessment /></PrivateRoute>} />
          <Route path="/assessment/results/:assessmentId" element={<PrivateRoute><AssessmentResults /></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
