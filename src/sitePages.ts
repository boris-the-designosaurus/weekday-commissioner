export const sitePagesKey = 'wc.spring27.website.pages'
export type SitePage = { id: string; title: string; body: string; published: boolean; updated: number }

export function readPages(): SitePage[] {
  return JSON.parse(localStorage.getItem(sitePagesKey) || '[]')
}
