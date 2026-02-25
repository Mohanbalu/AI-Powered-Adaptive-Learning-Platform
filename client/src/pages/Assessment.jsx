import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { doc, setDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { assessmentService } from '../services/api'
import { HiClipboardCheck, HiCode, HiClock, HiEye, HiAcademicCap, HiLightBulb, HiCheckCircle, HiArrowRight } from 'react-icons/hi'
import LevelBadge from '../components/LevelBadge'

// Helper function to determine difficulty levels based on skill level and question count
function getDifficultyLevelsForUser(skillLevel, count) {
  const levels = {
    'Beginner': {
      1: ['Easy'],
      2: ['Easy', 'Medium'],
      3: ['Easy', 'Medium', 'Hard']
    },
    'Intermediate': {
      1: ['Medium'],
      2: ['Medium', 'Hard'],
      3: ['Easy', 'Medium', 'Hard']
    },
    'Advanced': {
      1: ['Hard'],
      2: ['Medium', 'Hard'],
      3: ['Easy', 'Medium', 'Hard']
    },
    'Expert': {
      1: ['Hard'],
      2: ['Medium', 'Hard'],
      3: ['Easy', 'Medium', 'Hard']
    }
  }

  return levels[skillLevel]?.[count] || ['Medium']
}

export default function Assessment() {
  const { currentUser, userProfile, getIdToken, refreshUserProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [assessments, setAssessments] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [questionCount, setQuestionCount] = useState(1)
  const [formData, setFormData] = useState({
    experience: '',
    dsaKnowledge: '',
    codingFrequency: '',
    preferredLanguage: '',
    goals: '',
    // DSA Questions
    arrayQuestion: '',
    complexityQuestion: '',
    // English Questions
    technicalExplanation: '',
    grammarAnswer: ''
  })

  useEffect(() => {
    if (userProfile?.skillLevel) {
      fetchAssessmentHistory()
    }
  }, [userProfile])

  const fetchAssessmentHistory = async () => {
    try {
      setLoadingHistory(true)
      const token = await getIdToken()
      const result = await assessmentService.getUserAssessments(token)
      setAssessments(result.assessments || [])
    } catch (error) {
      console.error('Error fetching assessments:', error)
    } finally {
      setLoadingHistory(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)
      setError('')

      const token = await getIdToken()
      const result = await assessmentService.submitInitialAssessment(formData, token)

      await setDoc(doc(db, 'users', currentUser.uid), {
        skillLevel: result.skillLevel
      }, { merge: true })

      await refreshUserProfile()

      navigate('/dashboard')
    } catch (error) {
      console.error('Assessment error:', error)
      setError('Failed to submit assessment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (userProfile?.skillLevel) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Assessments</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">Track your progress and view your assessment history</p>
        </div>

        {/* Current Level Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="card text-center hover:scale-105 transition-transform duration-300">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HiAcademicCap className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Current Level</p>
            <div className="flex justify-center"><LevelBadge level={userProfile.skillLevel} /></div>
          </div>

          <div className="card text-center hover:scale-105 transition-transform duration-300">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HiClipboardCheck className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Assessments</p>
            <p className="text-4xl font-bold text-slate-900 dark:text-white">{assessments.length}</p>
          </div>

          <div className="card text-center hover:scale-105 transition-transform duration-300">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HiCode className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Programming Tests</p>
            <p className="text-4xl font-bold text-slate-900 dark:text-white">
              {assessments.filter(a => a.type === 'programming').length}
            </p>
          </div>
        </div>

        {/* Start New Assessment CTA */}
        <div className="card bg-gradient-to-br from-primary-600 to-indigo-700 text-white mb-10 overflow-hidden relative shadow-xl shadow-primary-900/20 border-none">
          {/* Background Pattern */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-900/40 rounded-full translate-y-32 -translate-x-32 blur-3xl"></div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold mb-3">Ready for your next challenge?</h3>
              <p className="text-indigo-100 text-lg">Take a programming assessment to test your coding skills</p>
            </div>

            {/* Question Count Selector */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 mb-8 w-full max-w-lg">
              <label className="block text-sm font-bold mb-6 text-center text-white uppercase tracking-wider">
                How many problems would you like to solve?
              </label>
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((count) => (
                  <button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    className={`py-4 px-2 rounded-xl transition-all duration-300 flex flex-col items-center justify-center ${questionCount === count
                        ? 'bg-white text-primary-700 shadow-lg scale-105 ring-2 ring-white/50'
                        : 'bg-indigo-900/40 text-indigo-200 hover:bg-indigo-900/60 hover:text-white border border-indigo-500/30'
                      }`}
                  >
                    <span className="text-3xl font-bold mb-1">{count}</span>
                    <span className="text-xs font-medium uppercase tracking-wide">
                      {count === 1 ? 'Problem' : 'Problems'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Difficulty Preview */}
              <div className="mt-6 pt-6 border-t border-white/10 text-center">
                <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-3">Estimated Difficulty</p>
                <div className="flex justify-center gap-2 flex-wrap">
                  {getDifficultyLevelsForUser(userProfile.skillLevel, questionCount).map((difficulty, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm ${difficulty === 'Easy' ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-400/30' :
                          difficulty === 'Medium' ? 'bg-amber-400/20 text-amber-100 border border-amber-400/30' :
                            'bg-rose-400/20 text-rose-100 border border-rose-400/30'
                        }`}
                    >
                      {difficulty}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate(`/assessment/programming?count=${questionCount}`)}
              className="px-10 py-4 bg-white text-primary-700 font-bold text-lg rounded-xl hover:bg-indigo-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center gap-2"
            >
              <span>Start Assessment</span>
              <HiArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Assessment History */}
        <div className="card">
          <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white flex items-center gap-2">
            <HiClock className="w-6 h-6 text-slate-400" />
            Assessment History
          </h2>

          {loadingHistory ? (
            <div className="flex justify-center py-12">
              <div className="relative w-12 h-12">
                <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-200 dark:border-slate-700 rounded-full"></div>
                <div className="absolute top-0 left-0 w-full h-full border-4 border-primary-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
            </div>
          ) : assessments.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <HiClipboardCheck className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No assessments yet</h3>
              <p className="text-slate-500 dark:text-slate-400">Complete your first assessment to see your history.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {assessments.map((assessment) => (
                <div
                  key={assessment.id}
                  className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl hover:border-primary-300 dark:hover:border-primary-700/50 transition-all duration-200 hover:shadow-md"
                >
                  <div className="flex-1 mb-4 sm:mb-0">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`p-2 rounded-lg ${assessment.type === 'initial' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'}`}>
                        {assessment.type === 'initial' ? <HiAcademicCap className="w-5 h-5" /> : <HiCode className="w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                          {assessment.type === 'initial'
                            ? 'Initial Assessment'
                            : assessment.problem || 'Coding Challenge'
                          }
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <HiClock className="w-3 h-3" />
                          {new Date(assessment.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {assessment.type === 'programming' && assessment.evaluation ? (
                        <>
                          <div className="flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded border border-blue-100 dark:border-blue-800">
                            <span>Logic:</span>
                            <span className="text-blue-600 dark:text-blue-400">{assessment.evaluation.logic_score}/10</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded border border-emerald-100 dark:border-emerald-800">
                            <span>Code:</span>
                            <span className="text-emerald-600 dark:text-emerald-400">{assessment.evaluation.code_score}/10</span>
                          </div>
                        </>
                      ) : assessment.type === 'initial' ? (
                        <div className="px-2 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded border border-primary-100 dark:border-primary-800 text-xs font-bold uppercase tracking-wider">
                          Level: {assessment.skillLevel}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/assessment/results/${assessment.id}`)}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 text-slate-600 dark:text-slate-300 font-bold text-sm bg-slate-100 dark:bg-slate-700/50 rounded-lg hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 dark:hover:text-primary-400 transition-colors"
                  >
                    <span>Result</span>
                    <HiArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">Initial Skill Assessment</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Complete this comprehensive assessment to help us understand your current skill level and personalize your learning journey.
        </p>
      </div>

      <div className="card shadow-xl">
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center flex-shrink-0 text-red-600 dark:text-red-200 font-bold">!</div>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Section 1: Background */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-700">
              <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center text-sm">1</span>
              Background Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Programming Experience
                </label>
                <div className="relative">
                  <select
                    name="experience"
                    required
                    value={formData.experience}
                    onChange={handleChange}
                    className="input-field appearance-none"
                  >
                    <option value="">Select your experience</option>
                    <option value="none">No experience</option>
                    <option value="beginner">Less than 1 year</option>
                    <option value="intermediate">1-3 years</option>
                    <option value="advanced">3+ years</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  DSA Knowledge
                </label>
                <div className="relative">
                  <select
                    name="dsaKnowledge"
                    required
                    value={formData.dsaKnowledge}
                    onChange={handleChange}
                    className="input-field appearance-none"
                  >
                    <option value="">Select your level</option>
                    <option value="none">Never studied</option>
                    <option value="basic">Basic (arrays, strings)</option>
                    <option value="intermediate">Intermediate (trees, graphs, DP basics)</option>
                    <option value="advanced">Advanced (complex DP, advanced graphs)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Practice Frequency
                </label>
                <div className="relative">
                  <select
                    name="codingFrequency"
                    required
                    value={formData.codingFrequency}
                    onChange={handleChange}
                    className="input-field appearance-none"
                  >
                    <option value="">Select frequency</option>
                    <option value="rarely">Rarely or never</option>
                    <option value="weekly">Few times a week</option>
                    <option value="daily">Daily</option>
                    <option value="multiple">Multiple times daily</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Preferred Language
                </label>
                <div className="relative">
                  <select
                    name="preferredLanguage"
                    required
                    value={formData.preferredLanguage}
                    onChange={handleChange}
                    className="input-field appearance-none"
                  >
                    <option value="">Select language</option>
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="other">Other</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Your Learning Goals
                </label>
                <textarea
                  name="goals"
                  required
                  value={formData.goals}
                  onChange={handleChange}
                  rows="3"
                  className="input-field"
                  placeholder="What do you want to achieve? (e.g., prepare for interviews, improve problem-solving, learn DSA...)"
                />
              </div>
            </div>
          </div>

          {/* Section 2: DSA Questions */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-700">
              <span className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center text-sm">2</span>
              Technical Assesment
            </h2>

            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3 leading-relaxed">
                  1. Explain how you would find duplicate elements in an array. What approach would you use?
                </label>
                <textarea
                  name="arrayQuestion"
                  required
                  value={formData.arrayQuestion}
                  onChange={handleChange}
                  rows="4"
                  className="input-field bg-white dark:bg-slate-800"
                  placeholder="Describe your approach step by step..."
                />
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3 leading-relaxed">
                  2. What is the time complexity of binary search? Explain why.
                </label>
                <textarea
                  name="complexityQuestion"
                  required
                  value={formData.complexityQuestion}
                  onChange={handleChange}
                  rows="4"
                  className="input-field bg-white dark:bg-slate-800"
                  placeholder="Explain the time complexity and reasoning..."
                />
              </div>
            </div>
          </div>

          {/* Section 3: Communication Skills */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-700">
              <span className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center text-sm">3</span>
              Thinking & Communication
            </h2>

            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3 leading-relaxed">
                  3. Explain what an API is to someone who is not technical.
                </label>
                <textarea
                  name="technicalExplanation"
                  required
                  value={formData.technicalExplanation}
                  onChange={handleChange}
                  rows="4"
                  className="input-field bg-white dark:bg-slate-800"
                  placeholder="Write your explanation in simple, clear English..."
                />
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3 leading-relaxed">
                  4. Complete this sentence with proper grammar: "If I _____ (know) about this earlier, I _____ (prepare) better."
                </label>
                <input
                  type="text"
                  name="grammarAnswer"
                  required
                  value={formData.grammarAnswer}
                  onChange={handleChange}
                  className="input-field bg-white dark:bg-slate-800"
                  placeholder="Your answer..."
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 text-lg shadow-xl shadow-primary-500/20"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                  Evaluating your response...
                </span>
              ) : 'Submit Evaluation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
