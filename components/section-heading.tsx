export function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string
  title: string
  text?: string
}) {
  return (
    <div className="mx-auto mb-14 max-w-3xl text-center">
      <span className="inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.2em] text-primary">
        <span className="h-px w-8 bg-primary" />
        {eyebrow}
        <span className="h-px w-8 bg-primary" />
      </span>
      <h2 className="mt-4 text-balance font-serif text-3xl font-bold md:text-4xl lg:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  )
}
