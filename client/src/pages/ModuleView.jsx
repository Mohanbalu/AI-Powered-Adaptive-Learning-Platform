import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { moduleService } from '../services/api'
import { HiArrowLeft, HiCheckCircle, HiClock, HiLightBulb, HiCode, HiSparkles, HiArrowRight } from 'react-icons/hi'
import ReactMarkdown from 'react-markdown'
import { getTopicIcon } from '../utils/iconMap'
import { SkeletonText, SkeletonButton } from '../components/Skeleton'

export default function ModuleView() {
  const { moduleId } = useParams()
  const { getIdToken } = useAuth()
  const navigate = useNavigate()
  const [module, setModule] = useState(null)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    fetchModule()
  }, [moduleId])

  const fetchModule = async () => {
    try {
      const token = await getIdToken()
      const result = await moduleService.getModule(moduleId, token)
      setModule(result)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching module:', error)
      setLoading(false)
    }
  }

  const handleMarkComplete = async () => {
    try {
      setCompleting(true)
      const token = await getIdToken()
      await moduleService.markComplete(moduleId, token)
      setModule({ ...module, completed: true })
    } catch (error) {
      console.error('Error marking complete:', error)
    } finally {
      setCompleting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <SkeletonText width="w-32" height="h-5" className="mb-6" />

        {/* Module Header Skeleton */}
        <div className="card mb-8 animate-pulse">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-14 h-14 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
              <div className="flex-1">
                <SkeletonText width="w-3/4" height="h-8" className="mb-2" />
                <div className="flex gap-4">
                  <SkeletonText width="w-24" height="h-4" />
                  <SkeletonText width="w-20" height="h-4" />
                  <SkeletonText width="w-20" height="h-4" />
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
            <SkeletonText width="w-full" height="h-5" className="mb-2" />
            <SkeletonText width="w-5/6" height="h-5" />
          </div>
        </div>

        {/* Core Concepts Skeleton */}
        <div className="card mb-8 animate-pulse">
          <SkeletonText width="w-48" height="h-6" className="mb-6" />
          <div className="space-y-3">
            <SkeletonText width="w-full" height="h-4" />
            <SkeletonText width="w-full" height="h-4" />
            <SkeletonText width="w-4/5" height="h-4" />
            <SkeletonText width="w-full" height="h-4" />
            <SkeletonText width="w-3/4" height="h-4" />
          </div>
        </div>

        {/* Key Takeaways Skeleton */}
        <div className="card mb-8 animate-pulse">
          <SkeletonText width="w-40" height="h-6" className="mb-6" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <div className="w-5 h-5 bg-slate-200 dark:bg-slate-700 rounded"></div>
                <SkeletonText width="w-full" height="h-4" />
              </div>
            ))}
          </div>
        </div>

        {/* Examples Skeleton */}
        <div className="card mb-8 animate-pulse">
          <SkeletonText width="w-32" height="h-6" className="mb-6" />
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i}>
                <SkeletonText width="w-48" height="h-5" className="mb-3" />
                <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-xl mb-4"></div>
                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <SkeletonText width="w-full" height="h-4" className="mb-2" />
                  <SkeletonText width="w-4/5" height="h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complete Button Skeleton */}
        <div className="flex justify-center pb-8">
          <SkeletonButton className="w-64 h-12" />
        </div>
      </div>
    )
  }

  if (!module) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <div className="card text-center py-12">
          <p className="text-xl mb-4 text-slate-900 dark:text-white">Module not found</p>
          <button onClick={() => navigate('/modules')} className="btn-primary">
            Back to Modules
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <button
        onClick={() => navigate('/modules')}
        className="flex items-center space-x-2 text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6 transition-colors group"
      >
        <HiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Modules</span>
      </button>

      <div className="card mb-8 border-l-4 border-l-primary-600">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400 hidden sm:block">
              {getTopicIcon(module.topic)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{module.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                <span className="flex items-center space-x-1">
                  <HiClock className="w-4 h-4" />
                  <span>{module.estimatedTime} minutes</span>
                </span>
                <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 uppercase tracking-wide">
                  {module.difficulty}
                </span>
                <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 uppercase tracking-wide">
                  {module.focusArea}
                </span>
              </div>
            </div>
          </div>

          {module.completed && (
            <div className="flex flex-col items-center text-emerald-600 dark:text-emerald-500 animate-fade-in">
              <HiCheckCircle className="w-8 h-8 flex-shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider mt-1">Completed</span>
            </div>
          )}
        </div>

        <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-700 pt-6">
          {module.content?.introduction}
        </p>
      </div>

      <div className="card mb-8">
        <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white flex items-center gap-2">
          <HiSparkles className="w-6 h-6 text-amber-500" />
          Core Concepts
        </h2>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <ReactMarkdown>{module.content?.coreConcepts}</ReactMarkdown>
        </div>
      </div>

      {module.content?.keyPoints && module.content.keyPoints.length > 0 && (
        <div className="card mb-8 bg-amber-50/50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/30">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2 text-slate-900 dark:text-white">
            <HiLightBulb className="w-7 h-7 text-amber-500" />
            <span>Key Takeaways</span>
          </h2>
          <ul className="space-y-3">
            {module.content.keyPoints.map((point, index) => (
              <li key={index} className="flex items-start space-x-3 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                <span className="text-amber-500 mt-1 flex-shrink-0">
                  <HiLightBulb className="w-5 h-5" />
                </span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {module.examples && module.examples.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2 text-slate-900 dark:text-white">
            <HiCode className="w-7 h-7 text-indigo-600" />
            <span>Examples</span>
          </h2>
          <div className="space-y-8">
            {module.examples.map((example, index) => (
              <div key={index} className="group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-lg text-sm font-bold">
                    Example {index + 1}
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{example.title}</h3>
                </div>

                <div className="relative">
                  <div className="absolute top-0 right-0 px-3 py-1 bg-slate-700 text-slate-300 text-xs rounded-bl-lg rounded-tr-lg font-mono">
                    Code
                  </div>
                  <pre className="bg-slate-900 text-slate-50 p-6 rounded-xl overflow-x-auto mb-4 shadow-inner font-mono text-sm leading-relaxed border border-slate-700">
                    <code>{example.code}</code>
                  </pre>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border-l-4 border-indigo-500">
                  <p className="text-slate-600 dark:text-slate-400 italic">
                    <span className="font-semibold text-slate-900 dark:text-slate-200 not-italic block mb-1">Explanation:</span>
                    {example.explanation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {module.exercises && module.exercises.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Practice Exercises</h2>
          <div className="space-y-4">
            {module.exercises.map((exercise, index) => (
              <div key={index} className="border border-slate-200 dark:border-slate-700 rounded-xl p-5">
                <div className="flex items-center space-x-3 mb-3">
                  <span className="font-bold text-slate-900 dark:text-white">Exercise {index + 1}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${exercise.difficulty === 'easy' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                    exercise.difficulty === 'medium' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                      'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
                    }`}>
                    {exercise.difficulty}
                  </span>
                </div>
                <p className="mb-4 text-slate-700 dark:text-slate-300 font-medium">{exercise.question}</p>
                <details className="group">
                  <summary className="cursor-pointer text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-1 select-none">
                    <span>Show hint</span>
                    <HiArrowRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                  </summary>
                  <div className="mt-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-400 animate-fade-in">
                    <span className="font-bold block mb-1 text-slate-700 dark:text-slate-300">Hint:</span>
                    {exercise.hint}
                  </div>
                </details>
              </div>
            ))}
          </div>
        </div>
      )}

      {module.content?.tips && module.content.tips.length > 0 && (
        <div className="card mb-8 bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2 text-slate-900 dark:text-white">
            <HiLightBulb className="w-7 h-7 text-blue-600" />
            <span>Pro Tips</span>
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {module.content.tips.map((tip, index) => (
              <li key={index} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm flex items-start space-x-3">
                <span className="text-blue-600 mt-1 flex-shrink-0">
                  <HiLightBulb className="w-5 h-5" />
                </span>
                <span className="text-slate-700 dark:text-slate-300">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {module.content?.nextSteps && module.content.nextSteps.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Next Steps</h2>
          <ul className="space-y-3">
            {module.content.nextSteps.map((step, index) => (
              <li key={index} className="flex items-center space-x-3 text-slate-700 dark:text-slate-300">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {index + 1}
                </div>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!module.completed && (
        <div className="flex justify-center pb-8">
          <button
            onClick={handleMarkComplete}
            disabled={completing}
            className="btn-primary flex items-center space-x-2 px-8 py-3 text-lg"
          >
            <HiCheckCircle className="w-6 h-6" />
            <span>{completing ? 'Marking Complete...' : 'Mark Module as Complete'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
