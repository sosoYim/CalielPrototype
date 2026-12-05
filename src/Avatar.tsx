export type ActorId = "learner" | "tutor" | "school" | "pedago" | "pole" | "hr";

export type ValidationStatus = "validated" | "pending" | "overdue" | "none";

export type ActorProfile = {
  id: ActorId;
  name: string;
  roleTitle: string;
  initials: string;
  bg: string;
  text: string;
};

export const actorProfiles: Record<ActorId, ActorProfile> = {
  learner: {
    id: "learner",
    name: "Manon Clair",
    roleTitle: "Apprenante",
    initials: "MC",
    bg: "#5e8370",
    text: "#ffffff",
  },
  tutor: {
    id: "tutor",
    name: "Mohamed-Lamine Messai",
    roleTitle: "Maître d’apprentissage",
    initials: "MM",
    bg: "#3f5a4c",
    text: "#ffffff",
  },
  school: {
    id: "school",
    name: "Sabrina Nardone",
    roleTitle: "Référente alternance",
    initials: "SN",
    bg: "#1f4fb8",
    text: "#ffffff",
  },
  pedago: {
    id: "pedago",
    name: "Laetitia Bartoli",
    roleTitle: "Responsable pédagogique",
    initials: "LB",
    bg: "#6d4c9f",
    text: "#ffffff",
  },
  pole: {
    id: "pole",
    name: "Delphine Balvet",
    roleTitle: "Pôle alternance",
    initials: "DB",
    bg: "#0f766e",
    text: "#ffffff",
  },
  hr: {
    id: "hr",
    name: "Service RH",
    roleTitle: "RH entreprise",
    initials: "RH",
    bg: "#4b5563",
    text: "#ffffff",
  },
};

export const validationStyles: Record<
  ValidationStatus,
  {
    label: string;
    shortLabel: string;
    ring: string;
    dot: string;
    badge: string;
  }
> = {
  validated: {
    label: "Validé / Visé",
    shortLabel: "Validé",
    ring: "ring-[#1e7a3a]",
    dot: "bg-[#1e7a3a]",
    badge: "bg-[#e3f3e8] text-[#1e7a3a]",
  },
  pending: {
    label: "En attente de visa",
    shortLabel: "En attente",
    ring: "ring-[#d97706]",
    dot: "bg-[#d97706]",
    badge: "bg-[#fdf0d5] text-[#8a5300]",
  },
  overdue: {
    label: "Action requise / En retard",
    shortLabel: "En retard",
    ring: "ring-[#b42318]",
    dot: "bg-[#b42318]",
    badge: "bg-[#fde8e6] text-[#b42318]",
  },
  none: {
    label: "Non sollicité",
    shortLabel: "Non requis",
    ring: "ring-[#cbd2d9]",
    dot: "bg-[#9aa5b1]",
    badge: "bg-[#eef0f2] text-[#4b5563]",
  },
};

function makeIllustratedAvatar(
  bg: string,
  shirt: string,
  skin: string,
  hair: string,
  accent: string,
) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <rect width="96" height="96" fill="${bg}"/>
    <circle cx="48" cy="40" r="22" fill="${hair}"/>
    <path d="M18 96c2-18 14-29 30-29s28 11 30 29z" fill="${shirt}"/>
    <circle cx="48" cy="44" r="17" fill="${skin}"/>
    <path d="M31 41c2-12 10-18 19-18 10 0 16 6 17 17-5-5-11-7-18-7-8 0-14 3-18 8z" fill="${hair}"/>
    <circle cx="42" cy="45" r="2" fill="#1f2933"/>
    <circle cx="54" cy="45" r="2" fill="#1f2933"/>
    <path d="M43 52c2.5 2.5 7.5 2.5 10 0" stroke="#9c5a45" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="20" r="6" fill="${accent}" opacity="0.35"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const presetAvatars: { id: string; label: string; src: string }[] = [
  {
    id: "sage",
    label: "Portrait sauge",
    src: makeIllustratedAvatar("#eaf1ed", "#3f5a4c", "#f3c7a7", "#3d2b1f", "#5e8370"),
  },
  {
    id: "sky",
    label: "Portrait azur",
    src: makeIllustratedAvatar("#e6edfb", "#1f4fb8", "#e8b48e", "#2b211a", "#60a5fa"),
  },
  {
    id: "warm",
    label: "Portrait ocre",
    src: makeIllustratedAvatar("#fdf0d5", "#8a5300", "#c98b63", "#1f1916", "#f59e0b"),
  },
  {
    id: "plum",
    label: "Portrait prune",
    src: makeIllustratedAvatar("#f3e8ff", "#6d4c9f", "#f6d1b6", "#5c3824", "#a855f7"),
  },
];

export type ProfilePhotos = Partial<Record<ActorId, string>>;

export const initialProfilePhotos: ProfilePhotos = {
  learner: presetAvatars[0].src,
  tutor: presetAvatars[1].src,
  school: presetAvatars[2].src,
  pedago: presetAvatars[3].src,
};

export function ValidationAvatar({
  actorId,
  photo,
  status = "none",
  size = "md",
  showRing = true,
  showDot = false,
  title,
}: {
  actorId: ActorId;
  photo?: string;
  status?: ValidationStatus;
  size?: "sm" | "md" | "lg" | "xl";
  showRing?: boolean;
  showDot?: boolean;
  title?: string;
}) {
  const profile = actorProfiles[actorId];
  const style = validationStyles[status];
  const dims = {
    sm: "size-7 text-[11px]",
    md: "size-9 text-[12px]",
    lg: "size-11 text-[14px]",
    xl: "size-16 text-[20px]",
  }[size];
  const ringWidth = size === "xl" ? "ring-[4px] ring-offset-2" : "ring-[2.5px] ring-offset-2";
  const tooltip = title ?? `${profile.name} (${profile.roleTitle}) · ${style.label}`;
  return (
    <span
      title={tooltip}
      aria-label={tooltip}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-white ring-offset-white ${showRing ? `${ringWidth} ${style.ring}` : ""} ${dims}`}
    >
      {photo ? (
        <img src={photo} alt={profile.name} className="size-full rounded-full object-cover" />
      ) : (
        <span
          className="flex size-full items-center justify-center rounded-full font-bold"
          style={{ backgroundColor: profile.bg, color: profile.text }}
        >
          {profile.initials}
        </span>
      )}
      {showDot && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white ${style.dot}`}
        />
      )}
    </span>
  );
}
