// Send only the creative brief. Registration details and invitees stay out of the prompt.
export async function coachIdeas(brief: unknown, key?: string) {
  if (!key) return { ideas: [] }
  if (typeof brief !== 'string' || brief.length > 140) return { error: 'Enter a shorter theme.' }
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'Suggest three original, friendly, short kickball team names and matching badge designs. Return JSON {"ideas":[{"name":"...","mark":0,"color":0}]}. Name at most 32 characters. Choose mark index from 0 waves, 1 lightning, 2 mountain, 3 sun, 4 flame, 5 crown and color index from 0 navy, 1 purple, 2 red, 3 green, 4 charcoal, 5 pink.',
        },
        { role: 'user', content: brief || 'Friday nights at East Beach' },
      ],
    }),
  })
  if (!response.ok) throw Error('Suggestions unavailable')
  const data = JSON.parse((await response.json()).choices[0].message.content)
  return {
    ideas: data.ideas
      .filter(
        (i: any) =>
          typeof i?.name === 'string' &&
          i.name.trim() &&
          i.name.length <= 32 &&
          [i.mark, i.color].every((v) => Number.isInteger(v) && v >= 0 && v < 6),
      )
      .slice(0, 3),
  }
}
