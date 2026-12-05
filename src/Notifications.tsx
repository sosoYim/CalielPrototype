import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./ui";

const categories = {
  message: { label: "Communication", icon: "message", size: 20, tone: "bg-[#e6edfb]" },
  report: { label: "Formulaire", icon: "document", size: 20, tone: "bg-[#eaf1ed]" },
  visit: { label: "Visite de suivi", icon: "calendar", size: 18, tone: "bg-[#fff0cf]" },
  evaluation: { label: "Compétences", icon: "book", size: 20, tone: "bg-[#eaf1ed]" },
  absence: { label: "Présence", icon: "clock", size: 20, tone: "bg-[#fff0cf]" },
  invitation: { label: "Interlocuteurs", icon: "user", size: 16, tone: "bg-[#eaf1ed]" },
  administration: { label: "Administration", icon: "file", size: 20, tone: "bg-[#eaf1ed]" },
  account: { label: "Compte", icon: "info", size: 20, tone: "bg-[#f4f6f7]" },
} as const;

export type NotificationItem = {
  id: string;
  category: keyof typeof categories;
  title: string;
  description: string;
  read?: boolean;
  open: () => void;
};

export default function Notifications({
  items,
  markRead,
}: {
  items: NotificationItem[];
  markRead: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const unread = items.filter((item) => !item.read);
  const groups = [
    { label: "Nouveautés", items: unread },
    { label: "Déjà lues", items: items.filter((item) => item.read) },
  ];
  const unreadLabel = unread.length
    ? `${unread.length} notification${unread.length === 1 ? " non lue" : "s non lues"}`
    : "Aucune notification non lue";

  useEffect(() => {
    if (!open) return;
    const closeWhenOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", closeWhenOutside);
    document.addEventListener("focusin", closeWhenOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", closeWhenOutside);
      document.removeEventListener("focusin", closeWhenOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        aria-label="Notifications"
        aria-describedby={`${id}-unread`}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((current) => !current)}
        className={`relative flex size-10 items-center justify-center rounded-full transition-colors ${open ? "bg-[#eaf1ed] ring-1 ring-[#5e8370]" : "bg-[#f4f6f7] hover:bg-[#eaf1ed]"}`}
      >
        <Icon name="bell" />
        {!!unread.length && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#b42318] px-1 text-[11px] font-bold text-white"
          >
            {unread.length > 99 ? "99+" : unread.length}
          </span>
        )}
      </button>
      <span id={`${id}-unread`} className="sr-only">
        {unreadLabel}
      </span>
      <section
        id={`${id}-panel`}
        aria-labelledby={`${id}-title`}
        hidden={!open}
        className="absolute right-0 top-full mt-3 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-[10px] border border-[#dde2e6] bg-white shadow-xl"
      >
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b border-[#dde2e6] px-4 py-3">
          <div>
            <h2 id={`${id}-title`} className="text-[16px] font-bold">
              Notifications
            </h2>
            <p className="mt-0.5 text-[12px] text-[#5f6b76]">Mises à jour et rappels</p>
          </div>
          {!!items.length && (
            <button
              type="button"
              aria-disabled={!unread.length}
              onClick={() => {
                if (unread.length) markRead(unread.map(({ id }) => id));
              }}
              className="rounded text-[12px] font-bold text-[#3f5a4c] hover:underline aria-disabled:cursor-default aria-disabled:text-[#5f6b76] aria-disabled:no-underline"
            >
              Tout marquer comme lu
            </button>
          )}
        </div>
        {items.length ? (
          <div className="max-h-[min(26rem,calc(100dvh-9rem))] overflow-y-auto overscroll-contain">
            {groups.map(
              ({ label, items }) =>
                !!items.length && (
                  <div key={label}>
                    <h3 className="border-y border-[#eef0f2] bg-[#f4f6f7] px-4 py-1.5 text-[11px] font-bold tracking-wide text-[#5f6b76]">
                      {label}
                    </h3>
                    <ul aria-label={label} className="divide-y divide-[#eef0f2]">
                      {items.map((item) => {
                        const category = categories[item.category];
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                if (!item.read) markRead([item.id]);
                                setOpen(false);
                                trigger.current?.focus();
                                item.open();
                              }}
                              className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#eaf1ed] focus-visible:outline-offset-[-2px] ${item.read ? "bg-white" : "bg-[#f7faf8]"}`}
                            >
                              <span
                                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${category.tone}`}
                              >
                                <Icon name={category.icon} size={category.size} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#5f6b76]">
                                  {category.label}
                                  {!item.read && (
                                    <>
                                      <span
                                        aria-hidden="true"
                                        className="size-1.5 rounded-full bg-[#5e8370]"
                                      />
                                      <span className="sr-only">Non lue</span>
                                    </>
                                  )}
                                </span>
                                <span className="mt-0.5 block wrap-anywhere text-[14px] leading-5 font-bold">
                                  {item.title}
                                </span>
                                <span className="mt-0.5 block wrap-anywhere text-[12px] leading-4 text-[#5f6b76]">
                                  {item.description}
                                </span>
                              </span>
                              <Icon name="chevron" size={16} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ),
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3 px-4 py-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#f4f6f7]">
              <Icon name="bell" />
            </span>
            <p className="text-[13px] text-[#5f6b76]">
              Vous n’avez pas de notification pour le moment.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
