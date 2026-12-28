import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'
import { gamesInProgress, GameDay, type GameDayProps } from './overview/GameDay'

const meta = {
  title: 'Overview/Game day',
  component: GameDay,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof GameDay>
export default meta

export const Default: StoryObj<typeof meta> = {}

export const Results: StoryObj<typeof meta> = {
  args: { games: gamesInProgress },
  render: function InteractiveResults(args) {
    const [, updateArgs] = useArgs<GameDayProps>()
    return <GameDay {...args} onFinalize={(game, result) =>
      updateArgs({ games: args.games?.map(item => item === game ? { ...item, result } : item) })
    } />
  },
}

export const EnterFinalScore: StoryObj<typeof meta> = {
  ...Results,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Awaiting score' }))
    await userEvent.type(canvas.getByRole('spinbutton', { name: 'Home · Ball Busters' }), '7')
    await userEvent.type(canvas.getByRole('spinbutton', { name: 'Away · The Pregame' }), '0')
    await userEvent.click(canvas.getByRole('button', { name: 'Mark final' }))
    await expect(await canvas.findByText('Final · 7–0')).toBeVisible()
  },
}
