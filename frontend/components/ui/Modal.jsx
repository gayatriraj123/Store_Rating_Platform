import { Button } from './Button'

export function Modal({ isOpen, title, children, onClose, onConfirm, confirmText = 'Confirm', cancelText = 'Cancel' }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="animate-fade-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-popover p-6 shadow-xl shadow-slate-950/12">
        <h2 className="mb-5 border-b border-border pb-4 text-2xl font-bold text-foreground">
          {title}
        </h2>
        <div className="mb-6 space-y-4">
          {children}
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} className="h-11 px-5">
            {cancelText}
          </Button>
          {onConfirm && (
            <Button variant="primary" onClick={onConfirm} className="h-11 px-5">
              {confirmText}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
