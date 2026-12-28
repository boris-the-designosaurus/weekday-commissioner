import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Sidebar } from './overview/Sidebar'

const meta = {
  title: 'Overview/Sidebar',
  component: Sidebar,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Sidebar>
export default meta

export const Default: StoryObj<typeof meta> = { args: { onNavigate: fn() } }
