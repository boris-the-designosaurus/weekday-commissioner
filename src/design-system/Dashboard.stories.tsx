import type { Meta, StoryObj } from '@storybook/react-vite'
import { Dashboard } from './overview/Dashboard'

const meta = {
  title: 'Overview/Dashboard',
  component: Dashboard,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Dashboard>
export default meta

export const Default: StoryObj<typeof meta> = {}

export const ChatOpen: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open chat' }))
  },
}
