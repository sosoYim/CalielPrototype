export type Status =
  | "Brouillon"
  | "À compléter"
  | "À viser"
  | "En attente"
  | "Terminé"
  | "Information";
export const outOfScope = () =>
  window.alert("Cette fonctionnalité ne fait pas partie des améliorations prévues.");
export const field =
  "min-h-10 w-full rounded-md border border-[#dde2e6] bg-white px-3 py-2 text-[14px]";

const A = "/assets/";
export const icons = {
  home: `${A}594d5.svg`,
  book: `${A}d11b6.svg`,
  file: `${A}7fba1.svg`,
  message: `${A}5779c.svg`,
  avatar: `${A}54986.svg`,
  search: `${A}28410.svg`,
  bell: `${A}a4950.svg`,
  help: `${A}36c28.svg`,
  chevron: `${A}f8730.svg`,
  document: `${A}b3a0a.svg`,
  clock: `${A}7cca0.svg`,
  calendar: `${A}3b359.svg`,
  clip: `${A}15988.svg`,
  info: `${A}fd890.svg`,
  user: `${A}7c1f3.svg`,
  check: `${A}5e681.svg`,
  checkWhite: `${A}c05b0.svg`,
  checkSmall: `${A}f6fc9.svg`,
  upload: `${A}bc62a.svg`,
  edit: `${A}2d32a.svg`,
  lock: `${A}46243.svg`,
  arrow: `${A}40ebb.svg`,
  success: `${A}e03b4.svg`,
  notify: `${A}d0d6f.svg`,
};

export function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return <img alt="" src={icons[name]} width={size} height={size} className="shrink-0" />;
}

export function StatusBadge({ children }: { children: Status }) {
  const styles: Record<Status, string> = {
    Brouillon: "bg-[#e6edfb] text-[#1f4fb8]",
    "À compléter": "bg-[#fdf0d5] text-[#8a5300]",
    "À viser": "bg-[#fdf0d5] text-[#8a5300]",
    "En attente": "bg-[#eef0f2] text-[#4b5563]",
    Terminé: "bg-[#e3f3e8] text-[#1e7a3a]",
    Information: "bg-[#e6edfb] text-[#1f4fb8]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold whitespace-nowrap ${styles[children]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const variants = {
    primary: "border-[#5e8370] bg-[#5e8370] text-white hover:bg-[#4e725f]",
    secondary: "border-[#5e8370] bg-white text-[#5e8370] hover:bg-[#eaf1ed]",
    quiet: "border-[#dde2e6] bg-white text-[#1f2933] hover:bg-[#f4f6f7]",
  };
  return (
    <button
      type={type}
      onClick={onClick ?? (type === "button" ? outOfScope : undefined)}
      disabled={disabled}
      className={`rounded-md border px-5 py-2.5 text-[14px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-[10px] border border-[#dde2e6] bg-white ${className}`}>
      {children}
    </section>
  );
}

export function TaskRow({
  title,
  detail,
  status,
  action,
  onClick,
  clock = false,
}: {
  title: string;
  detail: string;
  status: Status;
  action?: string;
  onClick?: () => void;
  clock?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick ?? outOfScope}
      className="grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-2 border-t border-[#dde2e6] px-4 py-3.5 text-left transition-colors hover:bg-[#fafbfb] md:grid-cols-[40px_1fr_auto_auto] md:gap-3 md:px-5"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-[#f4f6f7]">
        <Icon name={clock ? "clock" : "document"} />
      </span>
      <span>
        <strong className="block text-[15px]">{title}</strong>
        <small className="text-[13px] text-[#5f6b76]">{detail}</small>
      </span>
      <StatusBadge>{status}</StatusBadge>
      {action && (
        <span className="hidden min-w-[120px] rounded-md border border-[#5e8370] px-4 py-2 text-center text-[13px] font-bold text-[#5e8370] md:block">
          {action}
        </span>
      )}
    </button>
  );
}

export function Heading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="text-[28px] font-bold">{title}</h1>
      {description && <p className="mt-1 text-[15px] text-[#5f6b76]">{description}</p>}
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="rounded-lg bg-[#e3f3e8] px-4 py-3 text-[14px] text-[#1e6032]">
      {children}
    </p>
  );
}

export function InlineError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-1 text-[13px] font-bold text-[#b42318]">
      {children}
    </p>
  );
}
