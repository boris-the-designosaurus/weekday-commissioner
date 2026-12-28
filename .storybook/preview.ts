import type { Preview } from '@storybook/react-vite'
import '../src/styles.css'

const preview: Preview = {
  globalTypes: {
    theme: { toolbar: { title: 'Color', items: ['light', 'dark'], dynamicTitle: true } },
    typography: { toolbar: { title: 'Typography', items: ['desktop', 'mobile'], dynamicTitle: true } },
  },
  initialGlobals: { theme: 'light', typography: 'desktop' },
  decorators: [(Story, { globals }) => {
    document.documentElement.dataset.wcTheme = globals.theme
    document.documentElement.dataset.wcType = globals.typography
    return Story()
  }],
}
export default preview
