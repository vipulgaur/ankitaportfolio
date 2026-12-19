import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMAIL, TEMPLATES } from '../../content/site'
import { WorkWithAnkita } from './WorkWithAnkita'

afterEach(cleanup)
const body = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' })
const copying = (writeText: () => Promise<void>) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

describe('Work with Ankita', () => {
  it('gives every option its own letter and keeps edits apart', () => {
    render(<WorkWithAnkita />)
    for (const t of TEMPLATES) {
      fireEvent.click(screen.getByRole('tab', { name: new RegExp(t.label.replace(/[/]/g, '.')) }))
      expect(body().value).toBe(t.body)
    }
    fireEvent.change(body(), { target: { value: 'Q&A\nsecond line' } })
    const mail = new URL(screen.getByRole<HTMLAnchorElement>('link', { name: 'Open email app' }).href)
    expect(mail.pathname).toBe(EMAIL)
    expect(new URLSearchParams(mail.search).get('body')).toBe('Q&A\r\nsecond line')
    fireEvent.click(screen.getAllByRole('tab')[0]!)
    expect(body().value).toBe(TEMPLATES[0]!.body)
    fireEvent.click(screen.getAllByRole('tab')[3]!)
    expect(body().value).toBe('Q&A\nsecond line')
  })
  it('says Copied only when it was', async () => {
    const write = vi.fn(() => Promise.resolve())
    copying(write)
    render(<WorkWithAnkita />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    fireEvent.click(screen.getByRole('button', { name: 'Copy template' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied.'))
    expect(write).toHaveBeenCalledWith(expect.stringContaining(TEMPLATES[0]!.body))
  })
  it('selects the text to copy by hand when the browser refuses', async () => {
    copying(() => Promise.reject(new Error('denied')))
    render(<WorkWithAnkita />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy template' }))
    const text = await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'Template to copy' })
    await waitFor(() => expect(text).toHaveFocus())
    expect(text.selectionEnd! - text.selectionStart!).toBe(text.value.length)
    expect(screen.getByRole('status')).not.toHaveTextContent('Copied.')
  })
})
