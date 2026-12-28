import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export function PrimaryButton({ children, type = 'button', trailingIcon, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { trailingIcon?: ReactNode }) {
  return <button {...props} className="primary-button" type={type}><span>{children}</span>{trailingIcon ?? <ChevronRight aria-hidden size={22} />}</button>
}

export function Field({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
  const [error, setError] = useState('')
  const validationMessage = (control: EventTarget) =>
    control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement
      ? control.validationMessage : ''
  return <label className={error ? 'field has-error' : 'field'}
    onInvalid={event => {
      event.preventDefault()
      const control = event.target
      setError(validationMessage(control))
      if (control instanceof HTMLElement && control === control.closest('form')?.querySelector('input:invalid, select:invalid, textarea:invalid')) {
        control.focus()
      }
    }}
    onInput={event => { if (error) setError(validationMessage(event.target)) }}>
    <span>{label}{optional && <small>Optional</small>}</span>
    {children}
    {error && <span className="field-error" role="alert"><img src="/registration/field-error.svg" alt="" />{error}</span>}
  </label>
}

export function RegistrationBack({ onBack, disabled }: { onBack: () => void; disabled?: boolean }) {
  return <button type="button" className="wc-subtle-button wc-registration-back" onClick={onBack} disabled={disabled}>
    <img src="/registration/back-chevron.svg" alt="" />Back
  </button>
}

export function RegistrationActions({ onBack, submitLabel, disabled = false }: {
  onBack: () => void; submitLabel?: string; disabled?: boolean
}) {
  return <div className="wc-registration-actions">
    <RegistrationBack onBack={onBack} disabled={disabled} />
    {submitLabel && <button type="submit" className="wc-registration-solid-button" disabled={disabled}>
      {submitLabel}<img src="/registration/continue-chevron.svg" alt="" />
    </button>}
  </div>
}
