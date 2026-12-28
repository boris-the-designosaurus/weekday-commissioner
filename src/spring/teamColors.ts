function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Pick the higher WCAG contrast ratio for each opaque surface independently.
function ink(light: number) {
  return 1.05 / (light + 0.05) >= (light + 0.05) / 0.05 ? '#fff' : '#000'
}

function channels(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
}

export function shirtPreviewColors(hex: string) {
  const shirt = channels(hex)
  const light = luminance(shirt)
  // Deepen the team color unless the shirt is already close to black.
  const backdrop = shirt.map((channel) =>
    Math.round(light < 0.065 ? channel + (255 - channel) * 0.22 : channel * 0.58),
  )
  return {
    backgroundColor: 'rgb(' + backdrop.join(', ') + ')',
    color: ink(luminance(backdrop)),
    '--shirt-ink': ink(light),
  }
}

export function teamColors(hex: string) {
  const rgb = channels(hex)
  const light = luminance(rgb)
  const target = light < 0.08 ? 255 : 0
  const bubble = rgb.map((channel) => Math.round(channel + (target - channel) * 0.16))
  return {
    color: ink(light),
    backgroundColor: hex,
    '--quote-surface': 'rgb(' + bubble.join(', ') + ')',
    '--quote-ink': ink(luminance(bubble)),
  }
}
