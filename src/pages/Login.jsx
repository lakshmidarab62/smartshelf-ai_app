import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { isDemoMode } from '../utils/config'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, signOut, user } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out. Sign in with another account.')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(email, password)
      toast.success('Welcome back to SmartShelf AI!')
      navigate('/dashboard')
    } catch (err) {
      const msg = err.message || 'Login failed'
      if (msg.toLowerCase().includes('email not confirmed')) {
        toast.error('Please confirm your email first (check inbox & spam).')
      } else {
        toast.error(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0F0F1A] px-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute -right-32 bottom-20 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md glass-strong rounded-3xl p-8 glow-purple"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-bg">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">SmartShelf AI</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to manage your smart inventory</p>
          {isDemoMode() && (
            <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              Demo mode: use any email & password (e.g. demo@test.com / 123456)
            </p>
          )}
          {user && (
            <div className="mt-3 rounded-lg bg-purple-500/10 px-3 py-3 text-xs text-purple-200">
              <p className="mb-2">Signed in as {user.email}</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button type="button" size="sm" variant="secondary" onClick={() => navigate('/dashboard')}>
                  Dashboard
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={handleSignOut}>
                  Sign out
                </Button>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" loading={loading} icon={Lock}>
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-purple-400 hover:text-purple-300">
            Create one
          </Link>
          <span className="mx-2">·</span>
          <Link to="/" className="font-medium text-purple-400 hover:text-purple-300">
            Home
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
