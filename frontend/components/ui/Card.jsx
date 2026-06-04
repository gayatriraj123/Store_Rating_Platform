export function Card({ children, className = '' }) {
  return (
    <div className={`animate-fade-in rounded-xl border border-border bg-card p-6 shadow-sm shadow-slate-200/60 transition-all duration-200 hover:shadow-md hover:shadow-slate-200/70
     ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '' }) {
  return (
    <h2 className={`text-xl font-bold text-foreground ${className}`}>
      {children}
    </h2>
  )
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={className}>
      {children}
    </div>
  )
}
