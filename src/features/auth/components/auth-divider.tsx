export interface AuthDividerProps {
  label?: string;
}

export function AuthDivider({ label = "OR" }: AuthDividerProps) {
  return (
    <div className="relative my-6 flex items-center" role="separator">
      <div className="flex-1 border-t border-border" />
      <span className="px-3 text-[11px] font-semibold tracking-[0.16em] uppercase text-subtle">
        {label}
      </span>
      <div className="flex-1 border-t border-border" />
    </div>
  );
}
