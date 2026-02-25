import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { HiUser, HiMail, HiCalendar, HiPencil, HiX, HiCheck } from 'react-icons/hi'
import LevelBadge from './LevelBadge'

export default function UserProfile() {
  const { currentUser, userProfile, refreshUserProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(userProfile?.name || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    try {
      setLoading(true)
      setError('')

      await updateDoc(doc(db, 'users', currentUser.uid), {
        name,
        updatedAt: new Date().toISOString()
      })

      await refreshUserProfile()
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating profile:', error)
      setError('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setName(userProfile?.name || '')
    setIsEditing(false)
    setError('')
  }

  return (
    <div className="card h-full">
      <div className="flex items-start justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center space-x-2 text-slate-900 dark:text-white">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg text-primary-600 dark:text-primary-400">
            <HiUser className="w-5 h-5" />
          </div>
          <span>Profile Details</span>
        </h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Edit Profile"
          >
            <HiPencil className="w-5 h-5" />
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            Name
          </label>
          {isEditing ? (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Enter your name"
            />
          ) : (
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {userProfile?.name || 'Not set'}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="flex items-center space-x-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            <HiMail className="w-3 h-3" />
            <span>Email</span>
          </label>
          <p className="text-slate-700 dark:text-slate-300 font-medium">{currentUser?.email}</p>
        </div>

        {/* Skill Level */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Current Skill Level
          </label>
          <LevelBadge level={userProfile?.skillLevel} />
        </div>

        {/* Member Since */}
        <div>
          <label className="flex items-center space-x-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            <HiCalendar className="w-3 h-3" />
            <span>Member Since</span>
          </label>
          <p className="text-slate-700 dark:text-slate-300 font-medium">
            {userProfile?.createdAt
              ? new Date(userProfile.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })
              : 'Recently joined'
            }
          </p>
        </div>

        {/* Edit Actions */}
        {isEditing && (
          <div className="flex space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleSave}
              disabled={loading || !name.trim()}
              className="btn-primary flex items-center space-x-2 py-2 px-4 shadow-md"
            >
              <HiCheck className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save'}</span>
            </button>
            <button
              onClick={handleCancel}
              disabled={loading}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center space-x-2 font-medium"
            >
              <HiX className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
