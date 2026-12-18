// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ITEMS } from '../content/bank'
import { Inline, Stem, stemSummary } from './Inline'

const fenced = ITEMS.filter((i) => i.stem.includes('```'))

describe('Inline', () => {
  it('keeps repeated spaces in code spans', () => {
    const { container } = render(<Inline text="`a  =  1`" />)
    expect(container.querySelector('code')!.className).toContain('whitespace-pre-wrap')
    expect(container.querySelector('code')!.textContent).toBe('a  =  1')
  })
})

describe('Stem', () => {
  it('renders fenced blocks as preformatted blocks, with no stray backticks', () => {
    expect(fenced.length).toBeGreaterThan(0)
    for (const item of fenced) {
      const { container, unmount } = render(<Stem text={item.stem} />)
      expect(container.querySelector('pre'), item.id).not.toBeNull()
      expect(container.textContent, item.id).not.toContain('`')
      unmount()
    }
  })

  it('summarises fenced blocks as an ellipsis on one line', () => {
    expect(stemSummary('The file contains:\n\n```\na\nb\n```\n\nWhat is printed?')).toBe('The file contains: … What is printed?')
  })
})
