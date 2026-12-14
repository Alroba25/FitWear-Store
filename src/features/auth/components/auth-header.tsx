export interface AuthHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
}

export function AuthHeader({ eyebrow, title, description }: AuthHeaderProps) {
  return (
    <div className="mb-7">
      {eyebrow ? (
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-heading sm:text-[2.125rem]">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
    </div>
  );
}
