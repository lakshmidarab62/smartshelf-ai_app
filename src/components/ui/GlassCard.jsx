import { motion } from 'framer-motion'

export default function GlassCard({
  children,
  className = '',
  hover = false,
  onClick,
  ...props
}) {
  const Component = hover || onClick ? motion.div : 'div'
  const motionProps =
    hover || onClick
      ? {
          whileHover: { y: -2, boxShadow: '0 0 50px rgba(139, 92, 246, 0.2)' },
          transition: { duration: 0.2 },
        }
      : {}

  return (
    <Component
      className={`glass rounded-2xl p-5 glow-purple ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  )
}
