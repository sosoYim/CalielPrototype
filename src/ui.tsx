import { useEffect, useState } from "react";

export type Status =
  | "Brouillon"
  | "À compléter"
  | "À viser"
  | "En attente"
  | "Terminé"
  | "Information"
  | "Visé"
  | "Publié"
  | "Archivé"
  | "Actif"
  | "Active"
  | "Configurée"
  | "Disponible"
  | "Publiée"
  | "À lire"
  | "À jour"
  | "Visite à venir"
  | "Enregistrée";

const THEME_KEY = "caliel-theme";
function initialDark() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
  } catch {
    // stockage indisponible : on suit le réglage du système
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(initialDark);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // préférence non mémorisée, sans conséquence
    }
  }, [dark]);
  return (
    <button
      type="button"
      onClick={() => setDark((value) => !value)}
      aria-pressed={dark}
      aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      title={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f4f6f7] text-[#1f2933]"
    >
      {dark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  );
}

const OUT_OF_SCOPE_EVENT = "caliel:out-of-scope";
export const outOfScope = () => window.dispatchEvent(new CustomEvent(OUT_OF_SCOPE_EVENT));

export function OutOfScopeToast() {
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const show = () => setVisible((count) => count + 1);
    window.addEventListener(OUT_OF_SCOPE_EVENT, show);
    return () => window.removeEventListener(OUT_OF_SCOPE_EVENT, show);
  }, []);
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(0), 3500);
    return () => window.clearTimeout(timer);
  }, [visible]);
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      {!!visible && (
        <div
          key={visible}
          className="page-enter pointer-events-auto flex max-w-[520px] items-start gap-3 rounded-lg bg-[#1f2933] px-4 py-3 text-[14px] text-white shadow-lg"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[12px] font-bold"
          >
            i
          </span>
          <p>
            <b className="block">Hors périmètre du prototype</b>
            <span className="text-[13px] text-white/80">
              Cette fonctionnalité n’est pas couverte par la démonstration.
            </span>
          </p>
          <button
            type="button"
            onClick={() => setVisible(0)}
            aria-label="Fermer le message"
            className="ml-2 text-[16px] leading-none text-white/70 hover:text-white"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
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
  return <img alt="" src={icons[name]} width={size} height={size} className="ui-icon shrink-0" />;
}

export function StatusBadge({ children }: { children: Status }) {
  const styles: Record<Status, string> = {
    Brouillon: "bg-[#e6edfb] text-[#1f4fb8]",
    "À compléter": "bg-[#fdf0d5] text-[#8a5300]",
    "À viser": "bg-[#fdf0d5] text-[#8a5300]",
    "En attente": "bg-[#eef0f2] text-[#4b5563]",
    Terminé: "bg-[#e3f3e8] text-[#1e7a3a]",
    Information: "bg-[#e6edfb] text-[#1f4fb8]",
    Visé: "bg-[#e3f3e8] text-[#1e7a3a]",
    Publié: "bg-[#e3f3e8] text-[#1e7a3a]",
    Archivé: "bg-[#eef0f2] text-[#4b5563]",
    Actif: "bg-[#e3f3e8] text-[#1e7a3a]",
    Active: "bg-[#e3f3e8] text-[#1e7a3a]",
    Configurée: "bg-[#e3f3e8] text-[#1e7a3a]",
    Disponible: "bg-[#e6edfb] text-[#1f4fb8]",
    Publiée: "bg-[#e3f3e8] text-[#1e7a3a]",
    "À lire": "bg-[#fdf0d5] text-[#8a5300]",
    "À jour": "bg-[#e3f3e8] text-[#1e7a3a]",
    "Visite à venir": "bg-[#e6edfb] text-[#1f4fb8]",
    Enregistrée: "bg-[#eef0f2] text-[#4b5563]",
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
      className="group grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-2 border-t border-[#dde2e6] px-4 py-3.5 text-left transition-colors hover:bg-[#f6f8f7] md:grid-cols-[40px_1fr_auto_auto] md:gap-3 md:px-5"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-[#f4f6f7] transition-colors group-hover:bg-[#eaf1ed]">
        <Icon name={clock ? "clock" : "document"} />
      </span>
      <span>
        <strong className="block text-[15px] group-hover:text-[#3f5a4c]">{title}</strong>
        <small className="text-[13px] text-[#5f6b76]">{detail}</small>
      </span>
      <StatusBadge>{status}</StatusBadge>
      {action && (
        <span className="hidden min-w-[120px] rounded-md border border-[#5e8370] px-4 py-2 text-center text-[13px] font-bold text-[#5e8370] transition-colors group-hover:bg-[#5e8370] group-hover:text-white md:block">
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
