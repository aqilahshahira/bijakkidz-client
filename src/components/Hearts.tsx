// Five hearts: full ones are red, empty ones are outlines. The label is for screen readers.
export default function Hearts({ hearts, max = 5, size = 'text-2xl' }: { hearts: number; max?: number; size?: string }) {
  return (
    <span role="img" aria-label={`${hearts} of ${max} hearts`} className={`inline-flex gap-0.5 ${size} leading-none`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < hearts ? 'text-coral' : 'text-ink/30'}>
          {i < hearts ? '♥' : '♡'}
        </span>
      ))}
    </span>
  );
}
