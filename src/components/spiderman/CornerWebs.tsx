export default function CornerWebs() {
  const path = (
    <g stroke="var(--web)" strokeWidth="1">
      <path d="M0 0 L220 0" />
      <path d="M0 0 L0 220" />
      <path d="M0 0 L60 4" />
      <path d="M0 0 L120 14" />
      <path d="M0 0 L175 45" />
      <path d="M0 0 L205 90" />
      <path d="M0 0 L4 60" />
      <path d="M0 0 L14 120" />
      <path d="M0 0 L45 175" />
      <path d="M0 0 L90 205" />
      <path d="M8 14 Q40 6 60 4 Q100 9 120 14 Q152 24 175 45 Q195 65 205 90 Q210 145 205 175" />
      <path d="M22 40 Q60 26 95 32 Q140 40 165 70 Q182 100 178 140" />
      <path d="M44 78 Q75 66 100 72 Q130 82 145 108 Q155 130 150 155" />
    </g>
  );
  return (
    <>
      <svg className="sm-corner-web tl" viewBox="0 0 220 220" fill="none">
        {path}
      </svg>
      <svg className="sm-corner-web tr" viewBox="0 0 220 220" fill="none">
        {path}
      </svg>
    </>
  );
}
