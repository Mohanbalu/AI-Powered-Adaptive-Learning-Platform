import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { db } from '../services/firebase'
import { moduleService } from '../services/api'
import LevelBadge from '../components/LevelBadge'

import { HiClipboardList, HiTrendingUp, HiAcademicCap, HiChartBar, HiLightningBolt, HiCode, HiSparkles, HiFire, HiStar, HiBadgeCheck } from 'react-icons/hi'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'

export default function Dashboard() {
  const { currentUser, userProfile, getIdToken } = useAuth()
  const navigate = useNavigate()
  const [assessments, setAssessments] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    avgLogic: 0,
    avgCode: 0,
    avgCommunication: 0
  })

  useEffect(() => {
    fetchAssessments()
    fetchRecommendations()
  }, [currentUser])

  const fetchAssessments = async () => {
    try {
      const q = query(
        collection(db, 'users', currentUser.uid, 'assessments'),
        orderBy('createdAt', 'desc'),
        limit(10)
      )

      const snapshot = await getDocs(q)
      const assessmentData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))

      setAssessments(assessmentData)

      const programmingAssessments = assessmentData.filter(a => a.type === 'programming' && a.evaluation)

      if (programmingAssessments.length > 0) {
        const avgLogic = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.logic_score || 0), 0) / programmingAssessments.length
        const avgCode = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.code_score || 0), 0) / programmingAssessments.length
        const avgCommunication = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.communication_score || 0), 0) / programmingAssessments.length

        setStats({
          total: assessmentData.length,
          avgLogic: avgLogic.toFixed(1),
          avgCode: avgCode.toFixed(1),
          avgCommunication: avgCommunication.toFixed(1)
        })
      } else {
        setStats({
          total: assessmentData.length,
          avgLogic: 0,
          avgCode: 0,
          avgCommunication: 0
        })
      }

      setLoading(false)
    } catch (error) {
      console.error('Error fetching assessments:', error)
      setLoading(false)
    }
  }

  const fetchRecommendations = async () => {
    try {
      const token = await getIdToken()
      const result = await moduleService.getRecommendations(token)
      setRecommendations(result.recommendations || [])
    } catch (error) {
      console.error('Error fetching recommendations:', error)
    }
  }

  const chartData = assessments
    .filter(a => a.type === 'programming' && a.evaluation)
    .reverse()
    .slice(0, 5)
    .map((a, index) => ({
      name: `Test ${index + 1}`,
      Logic: a.evaluation.logic_score || 0,
      Code: a.evaluation.code_score || 0,
      Communication: a.evaluation.communication_score || 0
    }))

  // Gamification Logic
  const xp = (assessments.length * 50) + (parseFloat(stats.avgLogic || 0) * 10) + (parseFloat(stats.avgCode || 0) * 10)
  const nextLevelXp = 500
  const progress = Math.min((xp / nextLevelXp) * 100, 100)

  const achievements = [
    { id: 'starter', name: 'Fast Starter', icon: HiLightningBolt, unlocked: assessments.length > 0, desc: 'Complete first assessment' },
    { id: 'logic', name: 'Logic Master', icon: HiAcademicCap, unlocked: parseFloat(stats.avgLogic) >= 8, desc: 'Avg Logic Score > 8' },
    { id: 'clean', name: 'Clean Coder', icon: HiCode, unlocked: parseFloat(stats.avgCode) >= 8, desc: 'Avg Code Score > 8' },
    { id: 'streak', name: 'Consistent', icon: HiFire, unlocked: assessments.length >= 3, desc: 'Complete 3+ assessments' },
  ]

  const radarData = [
    { subject: 'Logic', A: parseFloat(stats.avgLogic || 0), fullMark: 10 },
    { subject: 'Code Quality', A: parseFloat(stats.avgCode || 0), fullMark: 10 },
    { subject: 'Communication', A: parseFloat(stats.avgCommunication || 0), fullMark: 10 },
    { subject: 'Consistency', A: Math.min(assessments.length * 2, 10), fullMark: 10 },
    { subject: 'Speed', A: assessments.length > 0 ? Math.min((assessments.length / 2) * 2, 10) : 0, fullMark: 10 },
    { subject: 'Knowledge', A: userProfile?.skillLevel === 'Expert' ? 9 : userProfile?.skillLevel === 'Advanced' ? 7 : userProfile?.skillLevel === 'Intermediate' ? 5 : 3, fullMark: 10 },
  ]

  // Dynamic Daily Challenge - rotates through our problems database
  const problemIds = [
    'array-two-sum',
    'array-best-time-stock',
    'array-contains-duplicate',
    'string-valid-anagram',
    'string-valid-palindrome',
    'linkedlist-reverse',
    'array-max-subarray',
    'array-product-except-self',
    'string-group-anagrams',
    'tree-max-depth',
    'tree-invert',
    'dp-climbing-stairs',
    'dp-house-robber',
    'graph-number-islands',
    'array-3sum',
    'string-longest-substring',
    'tree-level-order',
    'array-merge-intervals',
    'dp-coin-change',
    'linkedlist-merge-sorted',
    'stack-valid-parentheses',
    'tree-validate-bst',
    'graph-clone-graph',
    'backtrack-word-search',
    'string-longest-palindrome',
    'array-container-water'
  ]

  const problemTitles = {
    'array-two-sum': { title: 'Two Sum', difficulty: 'Easy', topic: 'Arrays' },
    'array-best-time-stock': { title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', topic: 'Arrays' },
    'array-contains-duplicate': { title: 'Contains Duplicate', difficulty: 'Easy', topic: 'Arrays' },
    'string-valid-anagram': { title: 'Valid Anagram', difficulty: 'Easy', topic: 'Strings' },
    'string-valid-palindrome': { title: 'Valid Palindrome', difficulty: 'Easy', topic: 'Strings' },
    'linkedlist-reverse': { title: 'Reverse Linked List', difficulty: 'Easy', topic: 'Linked Lists' },
    'array-max-subarray': { title: 'Maximum Subarray', difficulty: 'Medium', topic: 'Arrays' },
    'array-product-except-self': { title: 'Product of Array Except Self', difficulty: 'Medium', topic: 'Arrays' },
    'string-group-anagrams': { title: 'Group Anagrams', difficulty: 'Medium', topic: 'Strings' },
    'tree-max-depth': { title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', topic: 'Trees' },
    'tree-invert': { title: 'Invert Binary Tree', difficulty: 'Easy', topic: 'Trees' },
    'dp-climbing-stairs': { title: 'Climbing Stairs', difficulty: 'Easy', topic: 'Dynamic Programming' },
    'dp-house-robber': { title: 'House Robber', difficulty: 'Medium', topic: 'Dynamic Programming' },
    'graph-number-islands': { title: 'Number of Islands', difficulty: 'Medium', topic: 'Graphs' },
    'array-3sum': { title: '3Sum', difficulty: 'Medium', topic: 'Arrays' },
    'string-longest-substring': { title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', topic: 'Strings' },
    'tree-level-order': { title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', topic: 'Trees' },
    'array-merge-intervals': { title: 'Merge Intervals', difficulty: 'Medium', topic: 'Arrays' },
    'dp-coin-change': { title: 'Coin Change', difficulty: 'Medium', topic: 'Dynamic Programming' },
    'linkedlist-merge-sorted': { title: 'Merge Two Sorted Lists', difficulty: 'Easy', topic: 'Linked Lists' },
    'stack-valid-parentheses': { title: 'Valid Parentheses', difficulty: 'Easy', topic: 'Stack' },
    'tree-validate-bst': { title: 'Validate Binary Search Tree', difficulty: 'Medium', topic: 'Trees' },
    'graph-clone-graph': { title: 'Clone Graph', difficulty: 'Medium', topic: 'Graphs' },
    'backtrack-word-search': { title: 'Word Search', difficulty: 'Medium', topic: 'Backtracking' },
    'string-longest-palindrome': { title: 'Longest Palindromic Substring', difficulty: 'Medium', topic: 'Strings' },
    'array-container-water': { title: 'Container With Most Water', difficulty: 'Medium', topic: 'Arrays' }
  }

  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  const dailyProblemId = problemIds[dayOfYear % problemIds.length]
  const dailyChallenge = problemTitles[dailyProblemId]

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {/* Header Skeleton */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="h-10 w-64 bg-slate-200 dark:bg-slate-700 rounded-lg mb-2 animate-pulse"></div>
            <div className="h-6 w-48 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
          </div>
          <div className="h-12 w-52 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          <div className="lg:col-span-2 space-y-8">
            {/* Stats Grid Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card p-4 animate-pulse">
                  <div className="flex justify-between items-start mb-2">
                    <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                    <div className="w-9 h-9 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                  </div>
                  <div className="h-8 w-12 bg-slate-200 dark:bg-slate-700 rounded mb-1"></div>
                  <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                </div>
              ))}
            </div>

            {/* Chart Skeleton */}
            <div className="card animate-pulse">
              <div className="flex items-center justify-between mb-6">
                <div className="h-6 w-40 bg-slate-200 dark:bg-slate-700 rounded"></div>
                <div className="flex gap-4">
                  <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                  <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                </div>
              </div>
              <div className="h-[350px] bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            </div>

            {/* Mastery Progress & Achievements Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card bg-slate-200 dark:bg-slate-700 animate-pulse">
                <div className="h-48"></div>
              </div>
              <div className="card animate-pulse">
                <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-4"></div>
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-2">
                      <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded mb-1"></div>
                        <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Skill Dimensions & Daily Challenge Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card animate-pulse">
                <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-4"></div>
                <div className="h-[300px] bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
              </div>
              <div className="card bg-slate-200 dark:bg-slate-700 animate-pulse">
                <div className="h-[380px]"></div>
              </div>
            </div>
          </div>

          {/* Sidebar Skeleton */}
          <div className="space-y-6">
            {/* Recommended Focus Skeleton */}
            <div className="card animate-pulse">
              <div className="h-6 w-40 bg-slate-200 dark:bg-slate-700 rounded mb-6"></div>
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                    <div className="flex justify-between mb-2">
                      <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                    </div>
                    <div className="h-4 w-full bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
                    <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-700 rounded mb-3"></div>
                    <div className="flex gap-2">
                      <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      <div className="h-6 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity Skeleton */}
            <div className="card animate-pulse">
              <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-6"></div>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3">
                    <div>
                      <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
                      <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                    </div>
                    <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">
            Welcome back, {userProfile?.name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">Track your progress and mastery.</p>
        </div>
        <Link to="/assessment" className="btn-primary flex items-center gap-2 shadow-lg shadow-primary-500/20">
          <HiClipboardList className="w-5 h-5" />
          <span>Start New Assessment</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="lg:col-span-2 space-y-8">

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Status</p>
                <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg text-primary-600 dark:text-primary-400">
                  <HiAcademicCap className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="mb-1"><LevelBadge level={userProfile?.skillLevel} /></div>
                <p className="text-xs text-slate-400">Current Level</p>
              </div>
            </div>

            <div className="card p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Assessments</p>
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                  <HiClipboardList className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
                <p className="text-xs text-slate-400">Total Completed</p>
              </div>
            </div>

            <div className="card p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg Logic</p>
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
                  <HiChartBar className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.avgLogic || '-'}</p>
                <p className="text-xs text-slate-400">Score Average</p>
              </div>
            </div>

            <div className="card p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg Code</p>
                <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg text-violet-600 dark:text-violet-400">
                  <HiCode className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.avgCode || '-'}</p>
                <p className="text-xs text-slate-400">Code Quality</p>
              </div>
            </div>
          </div>

          {/* Chart Section */}
          {chartData.length > 0 && (
            <div className="card relative overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Performance Trend</h2>
                <div className="flex gap-4 text-sm">
                  <span className="flex items-center gap-1 text-primary-600"><span className="w-2 h-2 rounded-full bg-primary-600"></span> Logic</span>
                  <span className="flex items-center gap-1 text-emerald-500"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Code</span>
                </div>
              </div>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorLogic" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorCode" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} domain={[0, 10]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgb(30, 41, 59)', border: 'none', borderRadius: '0.5rem', color: '#fff' }}
                    />
                    <Area type="monotone" dataKey="Logic" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorLogic)" />
                    <Area type="monotone" dataKey="Code" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorCode)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {!chartData.length && assessments.some(a => a.type === 'initial') && (
            <div className="card text-center bg-gradient-to-br from-primary-600 to-indigo-800 text-white border-none shadow-xl shadow-primary-900/20">
              <div className="bg-white/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <HiCode className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Ready to Code?</h3>
              <p className="text-indigo-100 mb-8 max-w-lg mx-auto text-lg">
                You've completed your initial assessment. Take a programming challenge to benchmark your actual coding skills.
              </p>
              <Link to="/assessment/programming" className="inline-flex items-center space-x-2 bg-white text-primary-700 px-8 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-lg">
                <HiClipboardList className="w-5 h-5" />
                <span>Start Programming Assessment</span>
              </Link>
            </div>
          )}

          {/* Gamification / Mastery Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* XP & Progress */}
            <div className="card bg-gradient-to-br from-slate-900 to-slate-800 text-white border-slate-700 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>

              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400">
                  <HiSparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Mastery Progress</h3>
                  <p className="text-xs text-slate-400">Road to {userProfile?.skillLevel === 'Beginner' ? 'Intermediate' : userProfile?.skillLevel === 'Intermediate' ? 'Advanced' : 'Expert'}</p>
                </div>
              </div>

              <div className="mb-6 relative z-10">
                <div className="flex justify-between text-sm mb-2 font-medium">
                  <span className="text-slate-300">Current XP</span>
                  <span className="text-primary-400 font-bold">{Math.round(xp)} <span className="text-slate-500 font-normal">/ {nextLevelXp}</span></span>
                </div>
                <div className="w-full bg-slate-700/50 rounded-full h-3 backdrop-blur-sm border border-slate-600/50">
                  <div
                    className="bg-gradient-to-r from-primary-600 to-indigo-500 h-2.5 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-primary-500/30 relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30 animate-pulse"></div>
                  </div>
                </div>
              </div>

              <div className="text-center relative z-10">
                <p className="text-xs text-slate-400 italic">
                  "Consistency is the key to mastery. Keep pushing!"
                </p>
              </div>
            </div>

            {/* Achievements */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HiBadgeCheck className="w-5 h-5 text-primary-500" />
                  Achievements
                </h3>
              </div>
              <div className="space-y-3">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`flex items-center gap-3 p-2 rounded-lg border transition-all ${achievement.unlocked
                      ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-900/30'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 opacity-60'
                      }`}
                  >
                    <div className={`p-2 rounded-full flex-shrink-0 ${achievement.unlocked ? 'bg-gradient-to-br from-primary-500 to-indigo-600 text-white shadow-md' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                      }`}>
                      <achievement.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${achievement.unlocked ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                        {achievement.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-500">
                        {achievement.desc}
                      </p>
                    </div>
                    {achievement.unlocked && <HiBadgeCheck className="w-5 h-5 text-primary-500 ml-auto" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skill Dimensions & Daily Challenge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Skill Dimensions */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HiChartBar className="w-5 h-5 text-indigo-500" />
                  Skill Dimensions
                </h3>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
                    <Radar
                      name="My Skills"
                      dataKey="A"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      fill="#4f46e5"
                      fillOpacity={0.3}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgb(30, 41, 59)', border: 'none', borderRadius: '0.5rem', color: '#fff' }}
                      itemStyle={{ color: '#818cf8' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Daily Challenge */}
            <div className="card bg-gradient-to-br from-indigo-600 to-purple-700 text-white flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -mr-20 -mt-20"></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-black/10 rounded-full blur-2xl -ml-20 -mb-20"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4 opacity-90">
                  <HiLightningBolt className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">Daily Challenge</span>
                </div>
                <h3 className="text-2xl font-bold mb-2">{dailyChallenge.title}</h3>
                <p className="text-indigo-100 text-sm mb-4">
                  Challenge yourself with today's coding problem. Test your skills!
                </p>
                <div className="flex gap-2 mb-6">
                  <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">{dailyChallenge.difficulty}</span>
                  <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">{dailyChallenge.topic}</span>
                </div>
              </div>

              <Link to={`/assessment/programming?problem=${dailyProblemId}`} className="block">
                <button className="relative z-10 w-full py-3 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors shadow-lg">
                  Solve Now
                </button>
              </Link>
            </div>
          </div>
        </div>
        <div className="space-y-6">

          {/* Recommendation Focus */}
          {recommendations.length > 0 && (
            <div className="card bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-100 dark:border-amber-900/50">
              <h2 className="text-xl font-bold mb-6 flex items-center space-x-2 text-amber-900 dark:text-amber-100">
                <HiLightningBolt className="w-6 h-6 text-amber-500" />
                <span>Recommended Focus</span>
              </h2>
              <div className="space-y-4">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="bg-white/60 dark:bg-black/20 p-4 rounded-xl border border-amber-200/50 dark:border-amber-800/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-800 dark:text-slate-200">{rec.area}</h3>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${rec.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                        rec.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' :
                          'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 leading-relaxed">{rec.reason}</p>
                    <div className="flex flex-wrap gap-2">
                      {rec.topics && rec.topics.slice(0, 3).map((topic, i) => (
                        <span key={i} className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-md text-xs font-medium">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-amber-200/50 dark:border-amber-900/30 text-center">
                <Link to="/modules" className="text-amber-700 dark:text-amber-400 font-semibold text-sm hover:underline">
                  View All Learning Modules &rarr;
                </Link>
              </div>
            </div>
          )}

          {/* Recent Activity */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Activity</h2>
            </div>
            {assessments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-400 text-sm">No activity recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {assessments.slice(0, 5).map((assessment) => (
                  <Link
                    key={assessment.id}
                    to={`/assessment/results/${assessment.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"
                  >
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {assessment.type === 'initial' ? 'Initial Assessment' : 'Programming Challenge'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(assessment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {assessment.evaluation && (
                      <div className="flex gap-2 text-xs font-medium text-slate-400">
                        {assessment.type === 'programming' ? (
                          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">Score: {(assessment.evaluation.logic_score + assessment.evaluation.code_score) / 2}</span>
                        ) : (
                          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">Completed</span>
                        )}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>


        </div>
      </div>
    </div>
  )
}
