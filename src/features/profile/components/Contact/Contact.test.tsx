import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { site } from '@/config/site'
import { Contact } from './Contact'

it('is the #contact section with the email, profiles and a CV link that states its type and size', () => {
  render(<Contact />)
  expect(screen.getByRole('region', { name: /say hello/i })).toHaveAttribute('id', 'contact')
  expect(screen.getByRole('link', { name: site.email })).toHaveAttribute('href', `mailto:${site.email}`)
  expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', site.github)
  expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', site.linkedin)
  expect(screen.getByRole('link', { name: `CV (PDF, ${site.cv.sizeKb} kB)` })).toHaveAttribute('href', site.cv.href)
})
