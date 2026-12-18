/** Renders text with `backtick` spans as inline code. Used for stems, titles and rationales. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith('`') && part.endsWith('`') && part.length > 1 ? (
          <code key={i} className="rounded bg-slate-100 px-1 font-mono text-[0.9em] normal-case whitespace-pre-wrap">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

const FENCE = /\n*```\n?([\s\S]*?)\n?```\n*/

/**
 * Renders a stem: text with `backtick` spans, plus ``` fenced blocks (such as a file's contents)
 * shown as plain preformatted blocks. Each text part is a paragraph that keeps its line breaks.
 */
export function Stem({ text }: { text: string }) {
  return (
    <>
      {text.split(FENCE).map((part, i) =>
        i % 2 === 1 ? (
          <pre key={i} className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 font-mono text-sm leading-relaxed">
            {part}
          </pre>
        ) : part ? (
          <p key={i} className="whitespace-pre-line">
            <Inline text={part} />
          </p>
        ) : null,
      )}
    </>
  )
}

/** A stem on one line for lists: each fenced block becomes " … ". */
export function stemSummary(text: string): string {
  return text.split(FENCE).map((part, i) => (i % 2 === 1 ? ' … ' : part)).join('').replace(/\s+/g, ' ').trim()
}

/** A read-only block of Python. */
export function CodeBlock({ code, children }: { code?: string; children?: React.ReactNode }) {
  return (
    <pre className="rounded-lg bg-code p-4 font-mono text-sm leading-relaxed text-[#e6edf3]">
      {children ?? code}
    </pre>
  )
}
