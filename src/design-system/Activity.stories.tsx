import type { Meta, StoryObj } from '@storybook/react-vite'
import { Activity } from './overview/Activity'

const meta = {
  title: 'Overview/Activity',
  component: Activity,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Activity>
export default meta

export const Default: StoryObj<typeof meta> = {}
