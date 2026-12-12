/** Two hand-drawn strokes. Animate with drawPaths(el.querySelectorAll('path')). */
export function HandUnderline({ className = '' }: { className?: string }) {
  return (
    <svg className={`ul ${className}`} viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden>
      <path d="M3 9 C 30 3, 55 15, 86 8 S 142 4, 197 9" />
      <path d="M12 19 C 46 14, 82 23, 122 17 S 168 15, 190 19" />
    </svg>
  )
}
