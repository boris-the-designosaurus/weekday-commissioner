import type { Meta, StoryObj } from '@storybook/react-vite'
import { SummaryCard } from './SummaryCard'

import { seasonMetrics } from './overview/Dashboard'

const meta = { title: 'Overview/Summary', component: SummaryCard, parameters: { layout: 'centered' } } satisfies Meta<typeof SummaryCard>
export default meta
export const Season: StoryObj<typeof meta> = {
  args: { metrics: seasonMetrics },
}
