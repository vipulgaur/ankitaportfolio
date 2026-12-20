// Ankita's own logo, the A and P sharing one stroke and a yellow full stop, redrawn
// from the picture she supplied as outlines, so it is sharp at any size. The box is
// cut to the letters: 682 x 490.
export function Logo({ className, label = 'Ankita Pahwa' }: { className?: string; /** Empty where her name stands next to it. */ label?: string }) {
  return (
    <svg viewBox="171 267 682 490" className={className} data-logo {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <path className="logo-a" fill="#00a9c0" d="M171 757V747.5C209.7 743.6 228.3 710.5 241.5 678L408 267H426L523.5 510C503 513.5 484 519.5 464.3 525.2L396 352.7L266 682.5C252 718 255 745 299 747.5V757Z" />
      <path
        className="logo-p"
        fill="#00a9c0"
        d="M347 696.8C353.9 639.7 389.6 596.3 439.8 569.3C507.8 532.9 583.4 534.8 655 534.8C739.4 534.8 787.9 486.9 787.9 409C787.9 336.4 748.7 288 680 288H621V503.2C600.6 503.2 580.5 503.9 560.5 505.3V326C560.5 295 541.5 278 512 276.8V267H686C783.5 267 853 315.7 853 405C853 506.9 764.1 556.6 655 556.6H600C551.6 556.4 485.4 567.7 440 592.1C392.6 617.5 367.6 648.7 349 696.8ZM669.5 757H512V747.3C552.2 747.3 560.5 720.2 560.5 690V590C580.5 588 600.5 587.4 621 587.4V690C621 716.4 626 747.3 669.5 747.3Z"
      />
      <circle className="logo-dot" fill="#e3b201" cx="739.2" cy="725" r="32" />
    </svg>
  )
}
