import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BookPopup } from './BookPopup'
import DECK from './bookDeck.json'

afterEach(cleanup)
function showNote() {
  render(<BookPopup />)
  fireEvent.click(screen.getByRole('button', { name: 'Open Ankita’s social media book' }))
}
function openBook() {
  showNote()
  fireEvent.click(screen.getByRole('button', { name: /^OPEN$/ }))
  fireEvent.animationEnd(screen.getByTestId('book-cover'))
}
function finishTurn() { fireEvent.animationEnd(screen.getByTestId('book-turn')) }

describe('Ankita’s deck book', () => {
  it('shows the introduction before OPEN starts the book', () => {
    showNote()
    expect(screen.getByText('A little context before you dive in.')).toBeInTheDocument()
    expect(screen.getByText('Love Love')).toBeInTheDocument()
    expect(screen.queryByTestId('animated-book')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /^OPEN$/ }))
    expect(screen.getByTestId('book-cover')).toBeInTheDocument()
    expect(document.querySelector('video')).toBeNull()
  })
  it('turns through every deck page in order and stops at the end', () => {
    openBook()
    expect(DECK).toHaveLength(11)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    for (let index = 0; index < 11; index++) {
      expect(screen.getByRole('status')).toHaveTextContent(`Page ${index + 1} of 11`)
      expect(screen.getByRole('status')).toHaveTextContent(DECK[index]!.title)
      if (index < 10) {
        fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
        expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
        finishTurn()
      }
    }
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    finishTurn()
    expect(screen.getByRole('status')).toHaveTextContent('Page 10 of 11')
  })
  it('supports direct page selection, reading and restarting', () => {
    openBook()
    fireEvent.change(screen.getByRole('combobox', { name: 'Go to page' }), { target: { value: '10' } })
    finishTurn()
    fireEvent.click(screen.getByRole('button', { name: 'Enlarge page' }))
    expect(screen.getByRole('img', { name: 'Deck page 11: Let’s build a strong social presence' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'workwithankitabawa@gmail.com' })).toHaveAttribute('href', 'mailto:workwithankitabawa@gmail.com')
    fireEvent.click(screen.getByRole('button', { name: 'Back to book' }))
    fireEvent.click(screen.getByRole('button', { name: 'Open it again' }))
    fireEvent.animationEnd(screen.getByTestId('book-cover'))
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 11')
  })
})
