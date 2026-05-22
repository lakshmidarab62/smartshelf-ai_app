import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../supabase/client'
import { isDemoMode } from '../utils/config'
import {
  getDemoSession,
  demoSignUp,
  demoSignIn,
  demoSignOut,
  seedDemoProducts,
} from '../services/demoService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const demo = isDemoMode()

  useEffect(() => {
    if (demo) {
      const u = getDemoSession()
      setUser(u)
      setSession(u ? { user: u } : null)
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      setUser(s?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setUser(s?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [demo])

  const signUp = async (email, password) => {
    if (demo) {
      const { user: u } = await demoSignUp(email, password)
      setUser(u)
      setSession({ user: u })
      seedDemoProducts(u.id)
      return { user: u }
    }
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    return data
  }

  const signIn = async (email, password) => {
    if (demo) {
      const { user: u } = await demoSignIn(email, password)
      setUser(u)
      setSession({ user: u })
      return { user: u }
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    if (demo) {
      await demoSignOut()
      setUser(null)
      setSession(null)
      return
    }
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signUp, signIn, signOut, isDemoMode: demo }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
