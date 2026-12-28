import { useId, type CSSProperties } from 'react'
import './registration-progress.css'

const labels = ['Welcome', 'Create your account', 'Complete your profile', 'Choose a role', 'Team preferences', 'Confirmation']
const originalMarkers = [5.77, 36.19, 66.68, 96.93, 126.91, 157.33]
const arch = "M0,16.55c1.76-3.46,4.33-6.37,7.13-9.01,2.84-2.6,5.98-4.95,9.74-6.46,1.88-.73,3.96-1.24,6.22-1.04,2.26.13,4.56,1.45,6,3.22,1.47,1.78,2.25,3.83,2.8,5.82.57,2.01.76,4.01.94,6l-4.67.13c-.02-1.76-.04-3.55-.36-5.21-.3-1.66-.79-3.26-1.64-4.47-.85-1.2-1.99-2.06-3.51-2.3-1.5-.27-3.21-.06-4.88.44-3.37,1.02-6.57,2.97-9.48,5.22-2.88,2.28-5.61,4.91-7.56,8.04l-.73-.39Z"

// The preview gives each hop 50% more travel while retaining the same decay.
const decay = 0.8
const diminishingMarkers = originalMarkers.map((_, index) =>
  originalMarkers[0] + 1.5 * (originalMarkers[5] - originalMarkers[0]) * (1 - decay ** index) / (1 - decay ** 5))

export function RegistrationProgress({ step = 3, animate = true, diminishing = false, label, onLand }: {
  step?: number; label?: string; animate?: boolean; diminishing?: boolean; onLand?: () => void
}) {
  const id = useId()
  const current = step - 1
  const kicking = animate && current > 0
  const markers = diminishing ? diminishingMarkers : originalMarkers
  function hopGeometry(index: number) {
    const width = (markers[index + 1] - markers[index]) / 30.49
    const height = diminishing ? width : 1
    const transform = `translate(${markers[index]} 14.72) scale(${width} ${height}) translate(-36.19 -14.72)`
    return { width, height, transform }
  }
  const hop = kicking ? hopGeometry(current - 1) : undefined
  const flight = hop?.transform
  const red = `url(#${id}-red)`
  return <svg key={step} viewBox={diminishing ? "-6 -30 251.25 52.5" : "-2 -13 167.5 35"} width="100%" height="100%" role="img"
    style={diminishing ? { '--wc-registration-kick-duration': `calc(var(--bounce-duration, 0.98s) * ${decay ** Math.max(0, current - 1)})` } as CSSProperties : undefined}
    aria-label={label ?? `Registration step ${step} of ${markers.length}: ${labels[current]}`}>
    <defs>
      <linearGradient id={id + '-red'} x1="32.94" y1="8.87" x2="-1.56" y2="8.23" gradientUnits="userSpaceOnUse">
        <stop stopColor="#e34432" /><stop offset="1" stopColor="#e34432" stopOpacity=".5" />
      </linearGradient>
      <linearGradient id={id + '-gray'} x1="32.94" y1="8.87" x2="-1.56" y2="8.23" gradientUnits="userSpaceOnUse">
        <stop stopColor="#727272" /><stop offset="1" stopColor="#e9eaea" />
      </linearGradient>
      <clipPath id={id + '-flight'}><path className="kick-travel" d="M0 -40 H-170 V40 H0 Z" /></clipPath>
    </defs>
    <rect x={diminishing ? -6 : -2} y={diminishing ? -30 : -13} width="100%" height="100%" fill="white" />
    {markers.slice(0, -1).map((x, i) => {
      const complete = i < current && !(kicking && i === current - 1)
      return <path key={x} d={arch} transform={diminishing ? hopGeometry(i).transform + " translate(35.15 0)" : `translate(${x - 1.04} 0)`}
        fill={complete ? red : `url(#${id}-gray)`} opacity={complete ? 1 : .3} />
    })}
    {kicking && <g transform={flight}><g clipPath={`url(#${id}-flight)`}>
      <path d={arch} fill={red} transform="translate(35.15 0)" />
    </g></g>}
    {markers.map((x, i) => <circle key={x} cx={x} cy="14.72" r="5.27" stroke="white"
      fill={i < current || (i === current && !kicking) ? '#e34432' : '#e2e2e2'} />)}
    {kicking && <g transform={flight}><g className="kick-travel"><g className="kick-y">
      <g transform={diminishing && hop ? `scale(${1 / hop.width} ${1 / hop.height})` : undefined}>
      <circle onAnimationEnd={onLand} className="kick-shape" r="4.95" fill="#e34432" stroke="white" />
    </g></g></g></g>}
  </svg>
}
