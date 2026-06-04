export function Button({ children, onClick, className = '', variant = 'primary', ...props }) {
  const baseClass = 'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]'
  const variants = {
    primary: 'bg-gradient-to-r from-primary to-sky-400 text-primary-foreground shadow-md shadow-blue-500/12 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/16',
    secondary: 'bg-secondary text-secondary-foreground shadow-md shadow-teal-500/12 hover:-translate-y-0.5 hover:bg-teal-300 hover:shadow-lg hover:shadow-teal-500/16',
    outline: 'border border-border bg-white text-foreground shadow-sm shadow-slate-200/70 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-blue-50/70 hover:text-primary',
    danger: 'bg-red-500 text-white shadow-md shadow-red-500/12 hover:-translate-y-0.5 hover:bg-red-400 hover:shadow-lg hover:shadow-red-500/16',
  }

  return (
    <button
      className={`${baseClass} ${variants[variant]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  )
}
