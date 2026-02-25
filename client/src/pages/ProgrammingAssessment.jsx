import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { assessmentService } from '../services/api'
import Editor from '@monaco-editor/react'
import { useTheme } from '../context/ThemeContext'
import { HiCode, HiLightBulb, HiChatAlt, HiRefresh, HiClock, HiArrowRight, HiArrowLeft, HiCheck } from 'react-icons/hi'
import Loading from '../components/Loading'
import { assessmentStorage } from '../utils/assessmentStorage'

export default function ProgrammingAssessment() {
  const { getIdToken, userProfile } = useAuth()
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const [searchParams] = useSearchParams()
  const questionCount = parseInt(searchParams.get('count')) || 1

  const [phase, setPhase] = useState(1)
  const [loading, setLoading] = useState(false)
  const [fetchingProblem, setFetchingProblem] = useState(true)
  const [error, setError] = useState('')
  const [problems, setProblems] = useState([])
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(null)
  const [timerExpired, setTimerExpired] = useState(false)
  const [submissions, setSubmissions] = useState([])

  const [formData, setFormData] = useState({
    pseudoCode: '',
    language: 'javascript',
    code: '// Write your solution here\n',
    explanation: ''
  })

  const currentProblem = problems[currentProblemIndex]

  // Load saved state on mount
  useEffect(() => {
    const savedState = assessmentStorage.load()
    if (savedState && savedState.questionCount === questionCount) {
      setProblems(savedState.problems || [])
      setCurrentProblemIndex(savedState.currentProblemIndex || 0)
      setTimeRemaining(savedState.timeRemaining)
      setPhase(savedState.phase || 1)
      setFormData(savedState.formData || formData)
      setSubmissions(savedState.submissions || [])
      setFetchingProblem(false)
    } else {
      loadProblems()
    }
  }, [])

  // Save state whenever it changes
  useEffect(() => {
    if (problems.length > 0) {
      assessmentStorage.save({
        questionCount,
        problems,
        currentProblemIndex,
        timeRemaining,
        phase,
        formData,
        submissions
      })
    }
  }, [problems, currentProblemIndex, timeRemaining, phase, formData, submissions])

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setTimerExpired(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining])

  const loadProblems = async () => {
    try {
      setFetchingProblem(true)
      setError('')
      const token = await getIdToken()

      if (questionCount === 1) {
        // Load single problem
        const response = await assessmentService.getNextProblem(token)
        setProblems([response.problem])
        const timeLimitSeconds = (response.problem.timeLimit || 30) * 60
        setTimeRemaining(timeLimitSeconds)
      } else {
        // Load problem set
        const response = await assessmentService.getProblemSet(questionCount, token)
        setProblems(response.problems)
        // Start timer for first problem
        const timeLimitSeconds = (response.problems[0].timeLimit || 30) * 60
        setTimeRemaining(timeLimitSeconds)
      }
    } catch (error) {
      console.error('Error fetching problems:', error)
      setError('Failed to load problems. Please refresh the page.')
    } finally {
      setFetchingProblem(false)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleNextPhase = () => {
    // Validation
    if (phase === 1) {
      if (!formData.pseudoCode.trim() || formData.pseudoCode.trim().length < 20) {
        setError('Please write a meaningful pseudo-code approach (at least 20 characters)')
        return
      }
    }

    if (phase === 2) {
      const codeWithoutComments = formData.code
        .replace(/\/\/.*$/gm, '') // Remove single-line comments
        .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
        .trim()

      if (codeWithoutComments.length < 30) {
        setError('Please write meaningful code (not just comments)')
        return
      }

      // Basic check for common programming constructs
      const hasFunction = /function|=>|\bdef\b|\bfn\b/i.test(formData.code)
      const hasLogic = /if|for|while|switch|map|filter|reduce/i.test(formData.code)

      if (!hasFunction && !hasLogic) {
        setError('Your code should include functions and/or logic structures')
        return
      }
    }

    setError('')
    setPhase(phase + 1)
  }

  const handlePrevPhase = () => {
    setError('')
    setPhase(phase - 1)
  }

  const handleSubmit = async () => {
    if (!formData.explanation.trim() && !timerExpired) {
      setError('Please explain your approach')
      return
    }

    const timeTaken = (currentProblem.timeLimit * 60) - timeRemaining

    // Store current submission
    const submission = {
      problemId: currentProblem.id, // Include problem ID for tracking
      problem: currentProblem.title,
      topic: currentProblem.topic,
      difficulty: currentProblem.difficulty,
      timeLimit: currentProblem.timeLimit,
      timeTaken: Math.floor(timeTaken / 60),
      timedOut: timerExpired,
      ...formData
    }

    const newSubmissions = [...submissions, submission]
    setSubmissions(newSubmissions)

    // Check if there are more problems
    if (currentProblemIndex < problems.length - 1) {
      // Move to next problem
      setCurrentProblemIndex(currentProblemIndex + 1)
      setPhase(1)
      setFormData({
        pseudoCode: '',
        language: 'javascript',
        code: '// Write your solution here\n',
        explanation: ''
      })
      setError('')
      setTimerExpired(false)

      // Start timer for next problem
      const nextProblem = problems[currentProblemIndex + 1]
      const timeLimitSeconds = (nextProblem.timeLimit || 30) * 60
      setTimeRemaining(timeLimitSeconds)
    } else {
      // Submit all assessments
      try {
        setLoading(true)
        const token = await getIdToken()

        // Submit each problem assessment
        const assessmentIds = []
        for (const sub of newSubmissions) {
          const result = await assessmentService.submitProgrammingAssessment(sub, token)
          assessmentIds.push(result.assessmentId)
        }

        // Clear saved state after successful submission
        assessmentStorage.clear()

        // Navigate to results page (show first assessment or a summary)
        navigate(`/assessment/results/${assessmentIds[0]}?multi=true&ids=${assessmentIds.join(',')}`)
      } catch (error) {
        console.error('Submission error:', error)
        setError('Failed to submit assessment. Please try again.')
        setLoading(false)
      }
    }
  }

  // Auto-submit when timer expires
  useEffect(() => {
    if (timerExpired && !loading) {
      handleSubmit()
    }
  }, [timerExpired])

  if (fetchingProblem) {
    return <Loading />
  }

  if (!currentProblem) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center animate-fade-in">
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-4">Failed to load problems</p>
        <button onClick={loadProblems} className="btn-primary">
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Programming Assessment</h1>
            {problems.length > 1 && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Complete {problems.length} problems tailored to your skill level
              </p>
            )}
          </div>
        </div>

        {/* Timer Display */}
        {timeRemaining !== null && (
          <div className={`mb-6 p-5 rounded-2xl border ${timerExpired
            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            : timeRemaining < 300
              ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm'
            }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-full ${timerExpired ? 'bg-red-100 text-red-600' :
                  timeRemaining < 300 ? 'bg-amber-100 text-amber-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                  <HiClock className="w-6 h-6" />
                </div>
                <div>
                  <p className={`text-3xl font-bold font-mono tracking-tight ${timerExpired ? 'text-red-600 dark:text-red-400' :
                    timeRemaining < 300 ? 'text-amber-600 dark:text-amber-400' :
                      'text-slate-900 dark:text-white'
                    }`}>
                    {formatTime(timeRemaining)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {timerExpired ? 'Time Expired!' : 'Time Remaining'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Time Limit: {currentProblem.timeLimit} min
                </p>
                <div className="flex items-center justify-end gap-2 mt-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Difficulty:</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${currentProblem.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' :
                    currentProblem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                    {currentProblem.difficulty}
                  </span>
                </div>
              </div>
            </div>
            {timerExpired && (
              <div className="mt-3 p-3 bg-red-100 dark:bg-red-900/30 rounded-lg text-sm text-red-700 dark:text-red-300 font-medium flex items-center gap-2">
                <HiLightBulb className="w-5 h-5" />
                Time's up! Your assessment will be auto-submitted with current progress.
              </div>
            )}
          </div>
        )}

        {/* Progress Indicator for Multiple Problems */}
        {problems.length > 1 && (
          <div className="mb-6 p-4 bg-slate-100 dark:bg-slate-800/50 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Problem {currentProblemIndex + 1} of {problems.length}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {Math.round(((currentProblemIndex + 1) / problems.length) * 100)}% Complete
              </span>
            </div>
            <div className="flex gap-2">
              {problems.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 flex-1 rounded-full transition-all duration-300 ${index < currentProblemIndex ? 'bg-emerald-500' :
                    index === currentProblemIndex ? 'bg-primary-500' :
                      'bg-slate-300 dark:bg-slate-700'
                    }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Phase Indicators */}
        <div className="card !p-2 mb-6 flex overflow-x-auto">
          <button
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 ${phase >= 1 ? 'text-primary-700 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'text-slate-400'}`}
            onClick={() => phase > 1 && setPhase(1)}
            disabled={phase < 1}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${phase === 1 ? 'bg-primary-600 text-white' : 'bg-primary-200 text-primary-700'}`}>1</div>
            Pseudo-Code
          </button>
          <div className="w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>
          <button
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 ${phase >= 2 ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400'}`}
            onClick={() => phase > 2 && setPhase(2)}
            disabled={phase < 2}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${phase === 2 ? 'bg-blue-600 text-white' : 'bg-blue-200 text-blue-700'}`}>2</div>
            Implementation
          </button>
          <div className="w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>
          <button
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 ${phase >= 3 ? 'text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20' : 'text-slate-400'}`}
            onClick={() => phase > 3 && setPhase(3)}
            disabled={phase < 3}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${phase === 3 ? 'bg-purple-600 text-white' : 'bg-purple-200 text-purple-700'}`}>3</div>
            Explanation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card h-fit sticky top-24">
          <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">{currentProblem.title}</h2>
          <div className="prose prose-slate dark:prose-invert max-w-none mb-6">
            <p className="whitespace-pre-wrap leading-relaxed">{currentProblem.description}</p>
          </div>

          {currentProblem.constraints && currentProblem.constraints.length > 0 && (
            <div className="mb-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
              <h3 className="font-bold mb-3 text-sm uppercase tracking-wide text-slate-500">Constraints</h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 font-mono">
                {currentProblem.constraints.map((constraint, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-slate-400">•</span>
                    {constraint}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-6">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Examples</h3>
            {currentProblem.examples.map((example, index) => (
              <div key={index} className="bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-bold uppercase text-slate-500">
                  Example {index + 1}
                </div>
                <div className="p-4 space-y-2 font-mono text-sm">
                  <div>
                    <span className="text-slate-500 select-none">Input: </span>
                    <span className="text-slate-900 dark:text-white">{example.input}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 select-none">Output: </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{example.output}</span>
                  </div>
                  {example.explanation && (
                    <div className="mt-2 text-slate-500 italic border-l-2 border-slate-300 pl-2">
                            // {example.explanation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {currentProblem.hints && currentProblem.hints.length > 0 && (
            <div className="mt-6">
              <details className="group">
                <summary className="flex items-center gap-2 cursor-pointer p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors select-none">
                  <HiLightBulb className="w-5 h-5" />
                  <span>Need a hint?</span>
                </summary>
                <div className="mt-2 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/30 animate-fade-in">
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {currentProblem.hints.map((hint, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-500 mt-0.5">•</span>
                        {hint}
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </div>
          )}
        </div>

        <div className="card h-fit">
          {error && (
            <div className="mb-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 rounded-lg font-medium">
              {error}
            </div>
          )}

          {phase === 1 && (
            <div className="animate-fade-in">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 flex items-center justify-center">
                  <HiLightBulb className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Phase 1: Pseudo-Code</h3>
                  <p className="text-xs text-slate-500">Plan your approach before coding</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                Write your approach in plain English or pseudo-code. Break down the problem into steps.
              </p>
              <textarea
                value={formData.pseudoCode}
                onChange={(e) => handleChange('pseudoCode', e.target.value)}
                rows="15"
                className="input-field font-mono text-sm leading-relaxed"
                placeholder="1. Create a hash map to store values...&#10;2. Iterate through the array...&#10;3. Check if target - current exists..."
              />
              <div className="mt-6 flex justify-end">
                <button onClick={handleNextPhase} className="btn-primary flex items-center gap-2">
                  <span>Start Coding</span>
                  <HiArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {phase === 2 && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                    <HiCode className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Phase 2: Implementation</h3>
                    <p className="text-xs text-slate-500">Write clean, efficient code</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={formData.language}
                    onChange={(e) => handleChange('language', e.target.value)}
                    className="input-field py-1 px-3 text-sm !mb-0 w-auto"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                  </select>
                </div>
              </div>

              <div className="border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden shadow-sm">
                <Editor
                  height="500px"
                  language={formData.language}
                  value={formData.code}
                  onChange={(value) => handleChange('code', value || '')}
                  theme={isDark ? 'vs-dark' : 'light'}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    padding: { top: 16, bottom: 16 },
                    fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                  }}
                />
              </div>

              <div className="mt-6 flex justify-between">
                <button onClick={handlePrevPhase} className="btn-secondary flex items-center gap-2">
                  <HiArrowLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={handleNextPhase} className="btn-primary flex items-center gap-2">
                  <span>Review & Explain</span>
                  <HiArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {phase === 3 && (
            <div className="animate-fade-in">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center">
                  <HiChatAlt className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Phase 3: Explanation</h3>
                  <p className="text-xs text-slate-500">Explain your complexity analysis</p>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                Explain your solution as if you're in an interview. Discuss Time and Space complexity (Big O).
              </p>

              <textarea
                value={formData.explanation}
                onChange={(e) => handleChange('explanation', e.target.value)}
                rows="15"
                className="input-field font-mono text-sm leading-relaxed"
                placeholder="My solution uses a hash map for O(n) time complexity because...&#10;&#10;Space complexity is O(n) to store the map..."
              />
              <div className="mt-6 flex justify-between">
                <button onClick={handlePrevPhase} className="btn-secondary flex items-center gap-2">
                  <HiArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary flex items-center space-x-2 px-6 shadow-lg shadow-primary-500/20"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                      Submitting...
                    </span>
                  ) : currentProblemIndex < problems.length - 1 ? (
                    <>
                      <span>Next Problem</span>
                      <HiArrowRight className="w-5 h-5" />
                    </>
                  ) : (
                    <>
                      <HiCheck className="w-5 h-5" />
                      <span>Submit Assessment</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
