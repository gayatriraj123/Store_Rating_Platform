export function Input({ label, type = 'text', placeholder, value, onChange, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={props.id} className="text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`rounded-lg border border-border bg-input px-3 py-2 text-foreground shadow-sm shadow-slate-200/60 placeholder:text-slate-400 transition-all duration-200 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 ${className}`}
        {...props}
      />
    </div>
  )
}
