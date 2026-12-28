import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { NeedsAttention } from './overview/NeedsAttention'

const meta = {
  title: 'Overview/Needs attention',
  component: NeedsAttention,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof NeedsAttention>
export default meta

export const Default: StoryObj<typeof meta> = { args: { freeAgents: 6, onSelect: fn() } }
