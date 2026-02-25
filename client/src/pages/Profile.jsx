import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { doc, updateDoc, collection, query, getDocs } from 'firebase/firestore'
import { db } from '../services/firebase'
import { HiUser, HiMail, HiCalendar, HiPencil, HiX, HiCheck, HiAcademicCap, HiChartBar } from 'react-icons/hi'
import LevelBadge from '../components/LevelBadge'

export default function Profile() {
  const { currentUser, userProfile, refreshUserProfile } = useAuth()
  const [isEditingName, setIsEditingName] = useState(false)
  const [isEditingGoals, setIsEditingGoals] = useState(false)
  const [name, setName] = useState(userProfile?.name || '')
  const [goals, setGoals] = useState(userProfile?.goals || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [scores, setScores] = useState({
    dsaScore: 0,
    communicationScore: 0
  })

  useEffect(() => {
    fetchAssessmentScores()
  }, [currentUser])

  const fetchAssessmentScores = async () => {
    try {
      const q = query(collection(db, 'users', currentUser.uid, 'assessments'))
      const snapshot = await getDocs(q)
      const assessments = snapshot.docs.map(doc => doc.data())

      const programmingAssessments = assessments.filter(a => a.type === 'programming' && a.evaluation)

      if (programmingAssessments.length > 0) {
        const avgLogic = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.logic_score || 0), 0) / programmingAssessments.length
        const avgCommunication = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.communication_score || 0), 0) / programmingAssessments.length

        setScores({
          dsaScore: parseFloat(avgLogic.toFixed(1)),
          communicationScore: parseFloat(avgCommunication.toFixed(1))
        })
      }
    } catch (error) {
      console.error('Error fetching assessment scores:', error)
    }
  }

  const handleSaveName = async () => {
    try {
      setLoading(true)
      setError('')

      await updateDoc(doc(db, 'users', currentUser.uid), {
        name,
        updatedAt: new Date().toISOString()
      })

      await refreshUserProfile()
      setIsEditingName(false)
    } catch (error) {
      console.error('Error updating name:', error)
      setError('Failed to update name')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveGoals = async () => {
    try {
      setLoading(true)
      setError('')

      await updateDoc(doc(db, 'users', currentUser.uid), {
        goals,
        updatedAt: new Date().toISOString()
      })

      await refreshUserProfile()
      setIsEditingGoals(false)
    } catch (error) {
      console.error('Error updating goals:', error)
      setError('Failed to update goals')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelName = () => {
    setName(userProfile?.name || '')
    setIsEditingName(false)
    setError('')
  }

  const handleCancelGoals = () => {
    setGoals(userProfile?.goals || '')
    setIsEditingGoals(false)
    setError('')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">My Profile</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">Manage your account information and learning preferences</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg font-medium flex items-center gap-2 animate-fade-in">
          <HiX className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Personal Info */}
        <div className="space-y-6">
          <div className="card h-full">
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-primary-500/30 mb-4">
                {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : <HiUser />}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{userProfile?.name || 'User'}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{currentUser?.email}</p>
              <div className="mt-3">
                <LevelBadge level={userProfile?.skillLevel} />
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Display Name</label>
                  {!isEditingName && (
                    <button onClick={() => setIsEditingName(true)} className="text-primary-600 hover:text-primary-700 dark:text-primary-400">
                      <HiPencil className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {isEditingName ? (
                  <div className="animate-fade-in">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field mb-2 text-sm"
                      placeholder="Enter name"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleSaveName} disabled={loading} className="px-3 py-1 bg-primary-600 text-white rounded text-xs font-bold">Save</button>
                      <button onClick={handleCancelName} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded text-xs font-bold">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-800 dark:text-slate-200 font-medium">{userProfile?.name || 'Not set'}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Joined</label>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                  <HiCalendar className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium">
                    {userProfile?.createdAt
                      ? new Date(userProfile.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
                      : 'Recently joined'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Learning Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skills Analysis */}
          <div className="card">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <HiChartBar className="w-5 h-5 text-indigo-500" />
              Skill Analysis
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-end mb-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300">DSA Score</label>
                  <span className="text-2xl font-bold text-blue-600">{scores.dsaScore}<span className="text-sm text-slate-400 font-normal">/10</span></span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${scores.dsaScore * 10}%` }}></div>
                </div>
                <p className="text-xs text-slate-500 mt-2">Based on your problem solving assessments</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-end mb-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Communication</label>
                  <span className="text-2xl font-bold text-purple-600">{scores.communicationScore}<span className="text-sm text-slate-400 font-normal">/10</span></span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-purple-600 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${scores.communicationScore * 10}%` }}></div>
                </div>
                <p className="text-xs text-slate-500 mt-2">Based on your technical explanations</p>
              </div>
            </div>
          </div>

          {/* Learning Goals */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <HiAcademicCap className="w-5 h-5 text-amber-500" />
                Learning Goals
              </h3>
              {!isEditingGoals && (
                <button onClick={() => setIsEditingGoals(true)} className="text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium text-sm flex items-center gap-1">
                  <HiPencil className="w-4 h-4" /> Edit
                </button>
              )}
            </div>

            {isEditingGoals ? (
              <div className="animate-fade-in">
                <textarea
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  rows="4"
                  className="input-field mb-3"
                  placeholder="What do you want to achieve?"
                />
                <div className="flex gap-3">
                  <button onClick={handleSaveGoals} disabled={loading} className="btn-primary py-1.5 px-4 text-sm">Save Goals</button>
                  <button onClick={handleCancelGoals} className="btn-secondary py-1.5 px-4 text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700">
                {userProfile?.goals ? (
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed italic">
                    "{userProfile.goals}"
                  </p>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-slate-500 dark:text-slate-400 mb-2">No learning goals set yet.</p>
                    <button onClick={() => setIsEditingGoals(true)} className="text-primary-600 font-medium text-sm hover:underline">Add Goals</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
