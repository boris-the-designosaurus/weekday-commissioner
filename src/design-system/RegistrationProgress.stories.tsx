import { useState, type ReactNode } from 'react'
import { RegistrationProgress } from './RegistrationProgress'

export default { title: 'Registration/Progress indicator', parameters: { layout: 'fullscreen' } }

function KickPreview({ render, aspectRatio, width = 'min(270px, 63.75vw)' }: { render: (replay: number) => ReactNode; aspectRatio: string; width?: string }) {
  const [replay, setReplay] = useState(0)
  return <div style={{ display: 'grid', placeContent: 'center', justifyItems: 'center', minHeight: '100dvh', background: '#fff', gap: 24 }}>
    <div style={{ width, aspectRatio }}>
      {render(replay)}
    </div>
    <button type="button" onClick={() => setReplay(count => count + 1)}>Replay kick</button>
  </div>
}

export function SlowKick() {
  return <KickPreview aspectRatio="167 / 35" render={replay => <RegistrationProgress key={replay} />} />
}

function BouncingKick() {
  const [step, setStep] = useState(2)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return <RegistrationProgress diminishing step={reducedMotion ? 6 : step} animate={!reducedMotion}
    onLand={() => setStep(previous => Math.min(previous + 1, 6))} />
}

export function DiminishingBounces() {
  return <KickPreview width="min(405px, 95.625vw)" aspectRatio="167 / 35" render={replay => <BouncingKick key={replay} />} />
}
