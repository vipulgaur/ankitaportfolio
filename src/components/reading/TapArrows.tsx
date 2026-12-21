// The arrow a page shows on the half the pointer is over (see useTapTurn).
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './TapArrows.css'

export function TapArrows({ back, next }: { back: boolean; next: boolean }) {
  return (
    <span className="tap-arrows" aria-hidden>
      {back && <span className="tap-arrow tap-arrow-back"><i><ChevronLeft size={20} /></i></span>}
      {next && <span className="tap-arrow tap-arrow-next"><i><ChevronRight size={20} /></i></span>}
    </span>
  )
}
