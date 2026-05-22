import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles,
  Bell,
  Brain,
  BarChart3,
  Shield,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'

const features = [
  {
    icon: Bell,
    title: 'Smart Expiry Alerts',
    desc: 'Browser notifications at 10, 5, and 1 day before expiry.',
  },
  {
    icon: Brain,
    title: 'Gemini AI Tips',
    desc: 'Storage, usage ideas, and prevention tips for every product.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    desc: 'Beautiful charts for categories, expiry, and low stock.',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc: 'Supabase auth — your inventory belongs only to you.',
  },
]

export default function Landing() {
  const { user, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F0F1A]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F1A] overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-purple-600/15 blur-[120px]" />
        <div className="absolute right-1/4 bottom-0 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[100px]" />
      </div>

      <nav className="relative flex items-center justify-between px-6 py-5 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">SmartShelf AI</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-slate-400 sm:inline">
                {user.email}
              </span>
              <Link to="/dashboard">
                <Button variant="secondary">Dashboard</Button>
              </Link>
              <Button variant="ghost" onClick={signOut}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link to="/signup">
                <Button icon={ArrowRight}>Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="relative px-6 py-16 text-center lg:py-24 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="mb-4 inline-block rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1 text-sm text-purple-300">
            AI-Powered Inventory Management
          </span>
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Never waste food or medicine again with{' '}
            <span className="gradient-text">SmartShelf AI</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Track medicines, groceries, cosmetics, snacks & daily essentials. Get
            expiry alerts, AI tips, and beautiful analytics — all in one premium
            dashboard.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" icon={ArrowRight}>
                Start Free
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="secondary">
                Sign In
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 pb-24 lg:px-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 glow-purple"
            >
              <div className="mb-4 inline-flex rounded-xl bg-purple-500/20 p-3">
                <f.icon className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="mb-2 font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
