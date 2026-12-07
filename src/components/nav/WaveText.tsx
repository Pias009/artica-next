/**
 * A nav word split into letters so it can move like a wave (globals.css: .wave-text): pointed at, its letters ripple
 * up one after another; and every few seconds a band of light runs through all the nav words in reading order.
 * `start` is how many letters come before this word in the bar, so that light travels across the whole nav as one.
 * Screen readers get the plain word; the letters are hidden from them.
 */
export function WaveText({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <span className="wave-text">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="wave-text__letters">
        {Array.from(text).map((ch, i) => (
          <span key={i} style={{ "--i": i, "--g": start + i } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}
