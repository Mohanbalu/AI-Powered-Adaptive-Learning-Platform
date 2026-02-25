import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useAuth } from '../context/AuthContext'
import { HiCheckCircle, HiXCircle, HiLightBulb, HiArrowLeft, HiChartBar, HiCode, HiChatAlt } from 'react-icons/hi'
import { SkeletonText, SkeletonCard } from '../components/Skeleton'

export default function AssessmentResults() {
  const { assessmentId } = useParams()
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [assessment, setAssessment] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssessment()
  }, [assessmentId])

  const fetchAssessment = async () => {
    try {
      const docRef = doc(db, 'users', currentUser.uid, 'assessments', assessmentId)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        setAssessment({ id: docSnap.id, ...docSnap.data() })
      }
      setLoading(false)
    } catch (error) {
      console.error('Error fetching assessment:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <SkeletonText width="w-32" height="h-5" className="mb-8" />

        {/* Header Skeleton */}
        <div className="mb-10 text-center">
          <SkeletonText width="w-64" height="h-10" className="mb-2 mx-auto" />
          <SkeletonText width="w-48" height="h-6" className="mx-auto" />
        </div>

        {/* Score Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card text-center animate-pulse">
              <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded mx-auto mb-4"></div>
              <SkeletonText width="w-24" height="h-4" className="mb-2 mx-auto" />
              <SkeletonText width="w-16" height="h-10" className="mx-auto" />
            </div>
          ))}
        </div>

        {/* Strengths Skeleton */}
        <div className="card mb-8 animate-pulse">
          <SkeletonText width="w-32" height="h-6" className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <SkeletonText width="w-full" height="h-4" />
              </div>
            ))}
          </div>
        </div>

        {/* Improvements Skeleton */}
        <div className="card mb-8 animate-pulse">
          <SkeletonText width="w-48" height="h-6" className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <SkeletonText width="w-full" height="h-4" />
              </div>
            ))}
          </div>
        </div>

        {/* Code Submission Skeleton */}
        <div className="card mb-8 animate-pulse">
          <SkeletonText width="w-40" height="h-6" className="mb-6" />
          <div className="space-y-6">
            <div>
              <SkeletonText width="w-24" height="h-4" className="mb-2" />
              <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
            </div>
            <div>
              <SkeletonText width="w-32" height="h-4" className="mb-2" />
              <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!assessment) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <div className="card text-center py-12">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <HiXCircle className="w-10 h-10 text-red-600 dark:text-red-500" />
          </div>
          <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Assessment Not Found</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const evaluation = assessment.evaluation

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center space-x-2 text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 mb-8 transition-colors group"
      >
        <HiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Dashboard</span>
      </button>

      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Assessment Results</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Completed on {new Date(assessment.createdAt).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </div>

      {assessment.type === 'initial' && (
        <div className="card text-center py-10 mb-8 border-t-4 border-t-emerald-500">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-in">
            <HiCheckCircle className="w-10 h-10 text-emerald-600 dark:text-emerald-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Initial Assessment Complete</h2>

          <div className="inline-block p-8 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-inner">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Your Skill Level</p>
            <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600 dark:from-primary-400 dark:to-indigo-400">
              {assessment.skillLevel}
            </p>
          </div>
        </div>
      )}

      {assessment.type === 'programming' && evaluation && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
              <div className="mb-4 text-blue-500">
                <HiChartBar className="w-8 h-8 mx-auto" />
              </div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Logic Score</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white">{evaluation.logic_score}<span className="text-xl text-slate-400">/10</span></p>
            </div>

            <div className="card text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
              <div className="mb-4 text-emerald-500">
                <HiCode className="w-8 h-8 mx-auto" />
              </div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Code Quality</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white">{evaluation.code_score}<span className="text-xl text-slate-400">/10</span></p>
            </div>

            <div className="card text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-purple-500"></div>
              <div className="mb-4 text-purple-500">
                <HiChatAlt className="w-8 h-8 mx-auto" />
              </div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Communication</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white">{evaluation.communication_score}<span className="text-xl text-slate-400">/10</span></p>
            </div>
          </div>

          {evaluation.strengths && evaluation.strengths.length > 0 && (
            <div className="card bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <HiCheckCircle className="w-6 h-6 text-emerald-500" />
                <span>Strengths</span>
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {evaluation.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2 bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span className="text-slate-700 dark:text-slate-300">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.improvements && evaluation.improvements.length > 0 && (
            <div className="card bg-amber-50/50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/30">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <HiLightBulb className="w-6 h-6 text-amber-500" />
                <span>Areas for Improvement</span>
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {evaluation.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start gap-2 bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm">
                    <span className="text-amber-500 mt-0.5">•</span>
                    <span className="text-slate-700 dark:text-slate-300">{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.suggestions && evaluation.suggestions.length > 0 && (
            <div className="card">
              <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Suggestions for Next Steps</h3>
              <ul className="space-y-3">
                {evaluation.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <span className="text-slate-700 dark:text-slate-300">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card">
            <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white flex items-center gap-2">
              <HiCode className="w-6 h-6 text-slate-500" />
              Your Submission
            </h3>

            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-2 text-sm uppercase tracking-wide">Pseudo-Code</h4>
                <pre className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl text-sm overflow-x-auto border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-mono">
                  {assessment.pseudoCode}
                </pre>
              </div>

              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-2 text-sm uppercase tracking-wide">Code ({assessment.language})</h4>
                <pre className="bg-slate-900 text-slate-50 p-6 rounded-xl text-sm overflow-x-auto shadow-inner font-mono">
                  {assessment.code}
                </pre>
              </div>

              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-2 text-sm uppercase tracking-wide">Explanation</h4>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                  <p className="text-slate-700 dark:text-slate-300 italic leading-relaxed">
                    {assessment.explanation}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pb-8">
            <button
              onClick={() => navigate('/assessment/programming')}
              className="btn-primary px-8 py-3 text-lg shadow-lg shadow-primary-500/30"
            >
              Take Another Assessment
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
