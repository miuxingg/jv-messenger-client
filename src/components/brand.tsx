export function BrandMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 40" className={className}>
      <path fill="#FFFFFF" d="M10 13H26A10 10 0 0 1 36 23V29A10 10 0 0 1 26 39H3Q0 39 0 36V23A10 10 0 0 1 10 13Z" />
      <path transform="rotate(-8 18 13)" fill="#F7D98A" stroke="#F7D98A" strokeWidth="2" strokeLinejoin="round" d="M10 15L8.5 5.5L14 9L18 3L22 9L27.5 5.5L26 15Z" />
      <circle cx="13" cy="25" r="2" fill="#1B3350" />
      <circle cx="23" cy="25" r="2" fill="#1B3350" />
      <path fill="none" stroke="#1B3350" strokeWidth="2" strokeLinecap="round" d="M14.5 30.5Q18 33.5 21.5 30.5" />
    </svg>
  )
}

export function BrandArt({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-5 -44 430 324" className={className}>
      <path fill="#FFFFFF" d="M44 20H206A44 44 0 0 1 250 64V106A44 44 0 0 1 206 150H12Q0 150 0 138V64A44 44 0 0 1 44 20Z" />
      <path fill="#8EC3F3" stroke="#CFE6FB" strokeWidth="10" d="M194 130H376A44 44 0 0 1 420 174V258Q420 270 408 270H194A44 44 0 0 1 150 226V174A44 44 0 0 1 194 130Z" />
      <path transform="rotate(-8 125 20)" fill="#F7D98A" stroke="#F7D98A" strokeWidth="8" strokeLinejoin="round" d="M82 28L74 -16L102 4L125 -28L148 4L176 -16L168 28Z" />
      <g fill="#1B3350">
        <circle cx="100" cy="74" r="6" />
        <circle cx="150" cy="74" r="6" />
        <circle cx="260" cy="190" r="6" />
        <circle cx="310" cy="190" r="6" />
      </g>
      <path fill="none" stroke="#1B3350" strokeWidth="5" strokeLinecap="round" d="M108 94Q125 110 142 94M268 210Q285 226 302 210" />
    </svg>
  )
}
