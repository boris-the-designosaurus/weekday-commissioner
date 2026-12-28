import { useState } from 'react'
import { RegistrationAccountForm, RegistrationFrame, RegistrationWelcome } from './RegistrationFrame'
import { RegistrationActions } from './Controls'
import { expect, fn, userEvent, within } from 'storybook/test'

export default { title: 'Registration/Demo', parameters: { layout: 'fullscreen' } }

const onContinue = fn()

function WelcomeToAccount() {
  const [welcome, setWelcome] = useState(true)
  const [email, setEmail] = useState('patty.monroe@example.com')
  return <div className="site-shell"><div className="device"><RegistrationFrame welcome={welcome} account={!welcome} step={welcome ? 1 : 2} animate={!welcome}>
    {welcome ? <RegistrationWelcome onContinue={() => setWelcome(false)} /> : <main className="screen registration-screen">
      <h1 className="registration-title">Create your account</h1>
      <RegistrationAccountForm email={email} onEmailChange={setEmail} onContinue={onContinue} onGoogle={onContinue} />
      <RegistrationActions onBack={() => setWelcome(true)} />
    </main>}
  </RegistrationFrame></div></div>
}

export const Welcome = { render: () => <WelcomeToAccount /> }
export const PrefilledAccount = {
  ...Welcome,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Sign up' }))
    await expect(canvas.getByLabelText('Email address')).toHaveValue('patty.monroe@example.com')
  },
}
