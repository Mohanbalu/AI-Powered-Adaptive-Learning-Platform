// Session storage utility for programming assessment state
const STORAGE_KEY = 'programming_assessment_state'

export const assessmentStorage = {
  save: (state) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...state,
        savedAt: Date.now()
      }))
    } catch (error) {
      console.error('Failed to save assessment state:', error)
    }
  },
  
  load: () => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (!saved) return null
      
      const state = JSON.parse(saved)
      const timeSinceSave = (Date.now() - state.savedAt) / 1000
      
      // Adjust timer for time passed while away
      if (state.timeRemaining) {
        state.timeRemaining = Math.max(0, state.timeRemaining - Math.floor(timeSinceSave))
      }
      
      return state
    } catch (error) {
      console.error('Failed to load assessment state:', error)
      return null
    }
  },
  
  clear: () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear assessment state:', error)
    }
  }
}
