import { Fragment } from 'react'

/** An address that, when it must wrap, wraps before the @ or after a slash. */
export function BreakableAddress({ children }: { children: string }) {
  return children.split(/(?=@)|(?<=\/)/).map((part, i) => (
    <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>
  ))
}
