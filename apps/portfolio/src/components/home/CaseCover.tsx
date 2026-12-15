const streams = [0, 1, 2]
const waveform = Array.from({ length: 51 }, (_, n) =>
  (1.2 + Math.abs(Math.sin(n * .46) * Math.sin(n * .14)) * 48 * Math.sin(n * .062)),
)

export function CaseCover({ slug }: { slug: string }) {
  if (!['intelligent-workspace', 'telliary', 'agent-model-router'].includes(slug)) return null

  return (
    <svg className="case-cover" aria-hidden="true" viewBox="0 0 320 160"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path stroke="var(--line-strong)" d="M11 16h10m-5-5v10m283 123h10m-5-5v10" />
      {slug === 'intelligent-workspace' ? (
        <>
          {streams.map(n => {
            const y = (1 - n) * 38
            const line = `M83 0H119C160 0 149 ${y} 188 ${y}h43`
            return (
              <g key={n} transform={`translate(0 ${38 * n + 42})`}>
                <path d={line} stroke={n === 1 ? 'var(--accent)' : 'currentColor'} />
                <path className="cover-motion task-signal" d={line} pathLength="100"
                  stroke={n === 1 ? 'var(--text)' : 'var(--accent)'} opacity="0"
                  strokeWidth="4" strokeDasharray="4 112" style={{ animationDelay: `${n * 180}ms` }} />
                <rect x="59" y="-9" width="24" height="18" rx="3" />
                <path d="M66 0h10" />
              </g>
            )
          })}
          <g className="cover-motion task-result" stroke="var(--accent)">
            <rect x="231" y="61" width="35" height="38" rx="4" fill="var(--accent-soft)" />
            <path d="M239 72h20m-20 8h20m-20 8h11" />
          </g>
        </>
      ) : slug === 'telliary' ? (
        waveform.map((h, n) => (
          <path key={n} className="cover-motion wave-bar" style={{ animationDelay: `${n * 13}ms` }}
            stroke={n < 27 ? 'var(--accent)' : 'currentColor'} strokeWidth="2.3"
            d={`M${40 + n * 4.8} ${80 - h}v${2 * h}`} />
        ))
      ) : (
        <>
          {streams.map(n => (
            <g key={n} transform={`translate(0 ${42 * n + 38})`}
              className="cover-motion router-branch"
              stroke={n === 0 ? 'var(--accent)' : 'currentColor'}
              fill={n === 0 ? 'var(--accent)' : 'none'}
              style={{ animationDelay: `${(n - 3) * 1200}ms` }}>
              <path fill="none" d={`M90 ${(1 - n) * 42}h15l37 ${(n - 1) * 42}h85`} />
              <circle cx="232" r="6" />
            </g>
          ))}
          <path d="M62 80 76 66 90 80 76 94Z" fill="var(--accent)" stroke="var(--accent)" />
        </>
      )}
    </svg>
  )
}
