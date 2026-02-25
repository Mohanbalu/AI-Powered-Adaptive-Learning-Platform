import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { moduleService } from '../services/api'
import { HiAcademicCap, HiClock, HiCheckCircle, HiLightningBolt, HiBookOpen } from 'react-icons/hi'
import LevelBadge from '../components/LevelBadge'
import { getTopicIcon } from '../utils/iconMap'
import { SkeletonModuleCard, SkeletonText } from '../components/Skeleton'

export default function LearningModules() {
  const { getIdToken, userProfile } = useAuth()
  const [modules, setModules] = useState([])
  const [recommendedModules, setRecommendedModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    fetchData()
  }, [userProfile])

  const fetchData = async () => {
    try {
      const token = await getIdToken()

      // Fetch both user modules and dynamic recommendations
      const [modulesResult, recommendationsResult] = await Promise.all([
        moduleService.getUserModules(token),
        moduleService.getRecommendations(token)
      ])

      setModules(modulesResult.modules || [])
      setRecommendedModules(recommendationsResult.moduleRecommendations || [])
      setLoading(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      setLoading(false)
    }
  }

  const handleGenerateModule = async (topic, difficulty, focusArea) => {
    try {
      setGenerating(true)
      const token = await getIdToken()
      await moduleService.generateModule({ topic, difficulty, focusArea }, token)
      await fetchData()
    } catch (error) {
      console.error('Error generating module:', error)
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {/* Header Skeleton */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <SkeletonText width="w-64" height="h-10" className="mb-2" />
            <SkeletonText width="w-96" height="h-6" />
          </div>
          <SkeletonText width="w-32" height="h-8" />
        </div>

        {/* Your Modules Skeleton */}
        <div className="mb-12">
          <SkeletonText width="w-48" height="h-6" className="mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <SkeletonModuleCard key={i} />
            ))}
          </div>
        </div>

        {/* Recommended Modules Skeleton */}
        <div>
          <SkeletonText width="w-56" height="h-6" className="mb-2" />
          <SkeletonText width="w-80" height="h-5" className="mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonModuleCard key={i} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Learning Modules</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            AI-generated content tailored to your {userProfile?.skillLevel || 'current'} level
          </p>
        </div>
        {userProfile?.skillLevel && <LevelBadge level={userProfile.skillLevel} />}
      </div>

      {modules.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white flex items-center gap-2">
            <HiBookOpen className="w-5 h-5 text-primary-600" />
            Your Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <Link
                key={module.id}
                to={`/modules/${module.id}`}
                className="card group hover:border-primary-400 dark:hover:border-primary-600 transition-colors duration-300 border-l-4 border-l-primary-500"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors line-clamp-1">{module.title}</h3>
                  {module.completed && (
                    <HiCheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                  )}
                </div>

                <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 mb-4">
                  <span className="flex items-center space-x-1">
                    <HiClock className="w-4 h-4" />
                    <span>{module.estimatedTime} min</span>
                  </span>
                  <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700">
                    {module.difficulty}
                  </span>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {module.content?.introduction || 'No description available.'}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-2 flex items-center gap-2 text-slate-900 dark:text-white">
            <HiLightningBolt className="w-6 h-6 text-amber-500" />
            Recommended for You
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            {recommendedModules.length > 0
              ? 'Personalized modules based on your assessments and skill level'
              : 'Complete assessments to get personalized recommendations'}
          </p>
        </div>
        {recommendedModules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendedModules.map((module, index) => (
              <button
                key={index}
                onClick={() => handleGenerateModule(module.topic, module.difficulty, module.focusArea)}
                disabled={generating}
                className={`card text-left relative group disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-shadow duration-300 ${module.recommended ? 'ring-2 ring-amber-400 dark:ring-amber-500/50' : ''
                  }`}
              >
                {module.priority && (
                  <div className="absolute top-4 right-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${module.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                      {module.priority}
                    </span>
                  </div>
                )}

                <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400 transition-colors group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40">
                  {getTopicIcon(module.topic)}
                </div>

                <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">{module.topic}</h3>
                <span className="inline-block text-xs px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full font-medium mb-3">
                  {module.level}
                </span>
                {module.reason && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed line-clamp-3">
                    {module.reason}
                  </p>
                )}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-700 w-full">
                  <span className="text-sm font-medium text-primary-600 dark:text-primary-400 group-hover:underline flex items-center gap-1">
                    Generate Content <span className="text-xs">→</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12 bg-slate-50 dark:bg-slate-800/50 border-dashed border-2 border-slate-300 dark:border-slate-700">
            <HiAcademicCap className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">No recommendations yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
              Complete the initial assessment to let us analyze your skill level and suggest the best learning path.
            </p>
            <Link
              to="/assessment"
              className="btn-primary inline-flex items-center gap-2"
            >
              <HiCheckCircle className="w-5 h-5" />
              <span>Take Initial Assessment</span>
            </Link>
          </div>
        )}

        {generating && (
          <div className="mt-8 text-center animate-fade-in">
            <div className="inline-flex items-center space-x-3 px-6 py-3 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-slate-200 dark:border-slate-700 text-primary-600 dark:text-primary-400">
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-current"></div>
              <span className="font-medium">Generating personalized module with AI...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
