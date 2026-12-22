import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import NotFound, { metadata } from './not-found'

it('tells the visitor, links home and stays out of search results', () => {
  render(<NotFound />)
  expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Back to the postcard' })).toHaveAttribute('href', '/')
  expect(metadata.robots).toEqual({ index: false })
  expect(metadata.alternates).toEqual({ canonical: null })
})
