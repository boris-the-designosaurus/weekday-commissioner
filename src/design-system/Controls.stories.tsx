import { Field, PrimaryButton } from './Controls'

export default { title: 'Registration/Controls' }
export const RegistrationField = () => <Field label="Email"><input type="email" placeholder="you@example.com" /></Field>
export const ContinueButton = () => <PrimaryButton>Continue</PrimaryButton>
export const Submitting = () => <PrimaryButton disabled>Submitting…</PrimaryButton>
