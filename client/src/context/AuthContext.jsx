import { createContext, useContext, useState, useEffect } from 'react'
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup,
  GoogleAuthProvider,
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from '../services/firebase'

const AuthContext = createContext({})

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userProfile, setUserProfile] = useState(null)

  async function signup(email, password, name) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user
    
    try {
      await setDoc(doc(db, 'users', user.uid), {
        name,
        email,
        createdAt: new Date().toISOString(),
        skillLevel: null
      })
    } catch (error) {
      console.error('Error creating user profile:', error.message)
      // User authentication still works even if Firestore fails
    }
    
    return userCredential
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider()
    const userCredential = await signInWithPopup(auth, provider)
    const user = userCredential.user
    
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          name: user.displayName,
          email: user.email,
          createdAt: new Date().toISOString(),
          skillLevel: null
        })
      }
    } catch (error) {
      console.error('Error accessing user profile:', error.message)
      // User authentication still works even if Firestore fails
    }
    
    return userCredential
  }

  function logout() {
    return signOut(auth)
  }

  async function getIdToken() {
    if (currentUser) {
      return await currentUser.getIdToken()
    }
    return null
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid))
          if (userDoc.exists()) {
            const userData = userDoc.data()
            // If createdAt is missing, add it from Firebase Auth metadata
            if (!userData.createdAt) {
              const updatedData = {
                ...userData,
                createdAt: user.metadata.creationTime,
                updatedAt: new Date().toISOString()
              }
              // Update Firestore with createdAt
              await setDoc(doc(db, 'users', user.uid), updatedData, { merge: true })
              setUserProfile(updatedData)
            } else {
              setUserProfile(userData)
            }
          } else {
            // Create user document if it doesn't exist
            const newUserData = {
              name: user.displayName || user.email?.split('@')[0],
              email: user.email,
              createdAt: user.metadata.creationTime,
              skillLevel: null
            }
            await setDoc(doc(db, 'users', user.uid), newUserData)
            setUserProfile(newUserData)
          }
        } catch (error) {
          console.error('Error fetching user profile:', error.message)
          console.warn('⚠️ Firestore not configured. Please set up Firestore database and security rules.')
          // Set basic profile from auth data
          setUserProfile({
            name: user.displayName || user.email?.split('@')[0],
            email: user.email,
            createdAt: user.metadata.creationTime,
            skillLevel: null
          })
        }
      } else {
        setUserProfile(null)
      }
      
      setLoading(false)
    })

    return unsubscribe
  }, [])

  // Prevent race condition with refresh lock
  const refreshLockRef = { current: false }
  
  const refreshUserProfile = async () => {
    if (!currentUser || refreshLockRef.current) return
    
    refreshLockRef.current = true
    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid))
      if (userDoc.exists()) {
        const userData = userDoc.data()
        // If createdAt is missing, add it from Firebase Auth metadata
        if (!userData.createdAt) {
          const updatedData = {
            ...userData,
            createdAt: currentUser.metadata.creationTime,
            updatedAt: new Date().toISOString()
          }
          await setDoc(doc(db, 'users', currentUser.uid), updatedData, { merge: true })
          setUserProfile(updatedData)
        } else {
          setUserProfile(userData)
        }
      }
    } catch (error) {
      console.error('Error refreshing user profile:', error.message)
    } finally {
      refreshLockRef.current = false
    }
  }

  const value = {
    currentUser,
    userProfile,
    signup,
    login,
    signInWithGoogle,
    logout,
    getIdToken,
    refreshUserProfile,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
