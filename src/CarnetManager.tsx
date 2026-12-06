import { useMemo, useState } from "react";
import {
  actorProfiles,
  ValidationAvatar,
  validationStyles,
  type ActorId,
  type ProfilePhotos,
  type ValidationStatus,
} from "./Avatar";
import { dateLabel, normalize, type Role } from "./caliel";
import { Button, Card, field, Heading, Icon, InlineError, Notice, outOfScope } from "./ui";

export type CarnetValidation = {
  actorId: ActorId;
  status: ValidationStatus;
  date?: string;
};

export type CarnetItem = {
  id: string;
  title: string;
  category: "Informations générales" | "Documents réglementaires" | "Suivi & fiches";
  target: string;
  dateKind: "le" | "pour le" | "aucune";
  date: string;
  visible: boolean;
  description: string;
  validations: CarnetValidation[];
};

export const initialCarnetItems: CarnetItem[] = [
  {
    id: "couverture",
    title: "Couverture",
    category: "Informations générales",
    target: "Tous les acteurs",
    dateKind: "le",
    date: "2026-07-24",
    visible: true,
    description:
      "Page de présentation du carnet créé pour la période du 01/09/2026 au 30/09/2027 · Master 2 Informatique CIM.",
    validations: [{ actorId: "school", status: "validated", date: "2026-07-24" }],
  },
  {
    id: "formation",
    title: "Formation",
    category: "Informations générales",
    target: "Apprenant",
    dateKind: "le",
    date: "2026-09-01",
    visible: true,
    description:
      "Master 2 Informatique – Conception Infographique et Multimédia (CIM) · CFA Université Lyon · Campus Berges du Rhône.",
    validations: [
      { actorId: "learner", status: "validated", date: "2026-09-01" },
      { actorId: "pedago", status: "validated", date: "2026-09-01" },
    ],
  },
  {
    id: "entreprise",
    title: "Entreprise",
    category: "Informations générales",
    target: "Apprenant",
    dateKind: "pour le",
    date: "2026-12-10",
    visible: true,
    description:
      "Entreprise d’accueil non encore renseignée. Complétez la raison sociale, l’adresse et le maître d’apprentissage en mode édition.",
    validations: [
      { actorId: "learner", status: "overdue" },
      { actorId: "tutor", status: "pending" },
    ],
  },
  {
    id: "reglement-interieur",
    title: "Règlement intérieur",
    category: "Documents réglementaires",
    target: "Trinôme et responsable pédagogique",
    dateKind: "le",
    date: "2026-09-01",
    visible: true,
    description:
      "Règlement intérieur du centre de formation applicable pour l’année universitaire 2026/2027.",
    validations: [
      { actorId: "school", status: "validated", date: "2026-09-01" },
      { actorId: "tutor", status: "validated", date: "2026-09-01" },
      { actorId: "pedago", status: "validated", date: "2026-09-01" },
      { actorId: "learner", status: "validated", date: "2026-09-01" },
    ],
  },
  {
    id: "charte-assiduite",
    title: "Charte d’assiduité",
    category: "Documents réglementaires",
    target: "Pôle alternance et apprenant",
    dateKind: "le",
    date: "2026-06-20",
    visible: true,
    description:
      "Engagements de présence en cours et en entreprise, règles de justification d’absence.",
    validations: [
      { actorId: "pole", status: "validated", date: "2026-06-20" },
      { actorId: "learner", status: "validated", date: "2026-06-20" },
    ],
  },
  {
    id: "aides",
    title: "Aides aux apprentis",
    category: "Documents réglementaires",
    target: "Apprenant",
    dateKind: "le",
    date: "2026-07-01",
    visible: true,
    description:
      "Informations sur les aides financières : logement, permis B, transport et accompagnement social.",
    validations: [{ actorId: "learner", status: "validated", date: "2026-07-01" }],
  },
  {
    id: "discrimination-harcelement",
    title: "Discrimination et harcèlement sexuel",
    category: "Documents réglementaires",
    target: "Apprenant",
    dateKind: "le",
    date: "2026-07-01",
    visible: true,
    description:
      "Dispositif d’écoute, cellules de signalement et contacts référents de l’université.",
    validations: [{ actorId: "learner", status: "validated", date: "2026-07-01" }],
  },
  {
    id: "mobilite-internationale",
    title: "Mobilité internationale",
    category: "Documents réglementaires",
    target: "Apprenant",
    dateKind: "le",
    date: "2026-07-01",
    visible: true,
    description:
      "Modalités et démarches pour réaliser une période de mobilité internationale pendant l’alternance.",
    validations: [{ actorId: "learner", status: "validated", date: "2026-07-01" }],
  },
  {
    id: "missions-cfa",
    title: "Missions du CFA",
    category: "Documents réglementaires",
    target: "Tous les acteurs",
    dateKind: "le",
    date: "2026-07-01",
    visible: true,
    description:
      "Présentation des missions d’accompagnement pédagogique, administratif et relation entreprise du CFA.",
    validations: [{ actorId: "pole", status: "validated", date: "2026-07-01" }],
  },
  {
    id: "rappel-obligations",
    title: "Rappel des obligations",
    category: "Documents réglementaires",
    target: "Apprenant et maître d’apprentissage",
    dateKind: "le",
    date: "2026-07-01",
    visible: true,
    description:
      "Obligations réciproques de l’alternant, de l’entreprise d’accueil et du CFA tout au long du contrat.",
    validations: [
      { actorId: "learner", status: "validated", date: "2026-07-01" },
      { actorId: "tutor", status: "pending" },
    ],
  },
  {
    id: "conges-apprentis",
    title: "Congés des apprentis",
    category: "Documents réglementaires",
    target: "Maître d’apprentissage",
    dateKind: "le",
    date: "2026-07-01",
    visible: true,
    description: "Règles relatives aux congés payés et aux congés pour préparation aux examens.",
    validations: [{ actorId: "tutor", status: "validated", date: "2026-07-01" }],
  },
  {
    id: "guide-mise-en-route",
    title: "Guide de mise en route des apprentis",
    category: "Documents réglementaires",
    target: "Apprenant",
    dateKind: "le",
    date: "2026-09-01",
    visible: true,
    description:
      "Étapes clés de démarrage : prise en main de Caliel, planning des visites et premiers bilans.",
    validations: [{ actorId: "learner", status: "validated", date: "2026-09-01" }],
  },
  {
    id: "fiche-environnement",
    title: "Fiche Environnement",
    category: "Suivi & fiches",
    target: "Apprenant et maître d’apprentissage",
    dateKind: "pour le",
    date: "2026-11-28",
    visible: true,
    description:
      "Présentation du contexte de travail, des outils utilisés et des missions confiées en début de contrat.",
    validations: [
      { actorId: "learner", status: "validated", date: "2026-11-25" },
      { actorId: "school", status: "validated", date: "2026-11-27" },
      { actorId: "tutor", status: "overdue" },
    ],
  },
];

const roleToActor: Record<Role, ActorId> = {
  learner: "learner",
  tutor: "tutor",
  school: "school",
  admin: "pedago",
  hr: "hr",
};

const allActors: ActorId[] = ["learner", "tutor", "school", "pedago", "pole", "hr"];

export function overallItemStatus(item: CarnetItem): ValidationStatus {
  const active = item.validations.filter((v) => v.status !== "none");
  if (!active.length) return "none";
  if (active.some((v) => v.status === "overdue")) return "overdue";
  if (active.some((v) => v.status === "pending")) return "pending";
  return "validated";
}

function summarizeChanges(original: CarnetItem[], draft: CarnetItem[]) {
  const summary: string[] = [];
  const origMap = new Map(original.map((item) => [item.id, item]));
  const draftMap = new Map(draft.map((item) => [item.id, item]));
  const added = draft.filter((item) => !origMap.has(item.id));
  const removed = original.filter((item) => !draftMap.has(item.id));
  const modified = draft.filter((item) => {
    const prev = origMap.get(item.id);
    return prev && JSON.stringify(prev) !== JSON.stringify(item);
  });
  const orderChanged =
    original.length === draft.length &&
    original.some((item, index) => draft[index]?.id !== item.id);

  if (added.length) {
    summary.push(
      `${added.length} rubrique${added.length > 1 ? "s" : ""} ajoutée${added.length > 1 ? "s" : ""} (${added.map((i) => i.title || "Sans titre").join(", ")})`,
    );
  }
  if (modified.length) {
    summary.push(
      `${modified.length} rubrique${modified.length > 1 ? "s" : ""} modifiée${modified.length > 1 ? "s" : ""} (${modified.map((i) => i.title || "Sans titre").join(", ")})`,
    );
  }
  if (removed.length) {
    summary.push(
      `${removed.length} rubrique${removed.length > 1 ? "s" : ""} supprimée${removed.length > 1 ? "s" : ""} (${removed.map((i) => i.title).join(", ")})`,
    );
  }
  if (orderChanged) {
    summary.push("Ordre d’affichage de la liste du carnet réorganisé");
  }
  return summary;
}

export default function CarnetManager({
  items,
  onSaveItems,
  role,
  learnerName,
  promotion,
  photos,
  initialItemId,
  initialEditMode = false,
  onBack,
  backLabel = "Retour",
}: {
  items: CarnetItem[];
  onSaveItems: (next: CarnetItem[], reason: string) => void;
  role: Role;
  learnerName: string;
  promotion: string;
  photos: ProfilePhotos;
  initialItemId?: string;
  initialEditMode?: boolean;
  onBack: () => void;
  backLabel?: string;
}) {
  const [editMode, setEditMode] = useState(initialEditMode);
  const [draft, setDraft] = useState<CarnetItem[]>(items);
  const [selectedId, setSelectedId] = useState<string>(initialItemId ?? items[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ValidationStatus>("all");
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [validationError, setValidationError] = useState("");

  const currentActor = roleToActor[role];
  const activeList = editMode ? draft : items;
  const selected = activeList.find((item) => item.id === selectedId) ?? activeList[0];
  const changes = useMemo(
    () => (editMode ? summarizeChanges(items, draft) : []),
    [editMode, items, draft],
  );
  const hasChanges = changes.length > 0;

  const filteredList = useMemo(
    () =>
      activeList.filter((item) => {
        if (!editMode && !item.visible) return false;
        if (query && !normalize(item.title).includes(normalize(query))) return false;
        if (statusFilter !== "all" && overallItemStatus(item) !== statusFilter) return false;
        return true;
      }),
    [activeList, editMode, query, statusFilter],
  );

  const enterEditMode = () => {
    setDraft(
      items.map((item) => ({ ...item, validations: item.validations.map((v) => ({ ...v })) })),
    );
    setEditMode(true);
    setNotice("");
    setValidationError("");
  };

  const updateSelected = (patch: Partial<CarnetItem>) => {
    if (!selected) return;
    setValidationError("");
    setDraft((current) =>
      current.map((item) => (item.id === selected.id ? { ...item, ...patch } : item)),
    );
  };

  const moveItem = (id: string, direction: -1 | 1) => {
    setDraft((current) => {
      const index = current.findIndex((item) => item.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const copy = [...current];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy;
    });
  };

  const addItem = () => {
    const id = `rubrique-${Date.now()}`;
    const created: CarnetItem = {
      id,
      title: "Nouvelle rubrique du carnet",
      category: "Suivi & fiches",
      target: "Apprenant et tuteur",
      dateKind: "pour le",
      date: "2026-12-18",
      visible: true,
      description: "Décrivez les attendus ou les informations de cette rubrique.",
      validations: [
        { actorId: "learner", status: "pending" },
        { actorId: "tutor", status: "pending" },
      ],
    };
    setDraft((current) => [...current, created]);
    setSelectedId(id);
    setStatusFilter("all");
    setQuery("");
    setValidationError("");
  };

  const toggleActorValidation = (actorId: ActorId) => {
    if (!selected) return;
    const exists = selected.validations.some((v) => v.actorId === actorId);
    const next = exists
      ? selected.validations.filter((v) => v.actorId !== actorId)
      : [...selected.validations, { actorId, status: "pending" as ValidationStatus }];
    updateSelected({ validations: next });
  };

  const setActorStatus = (actorId: ActorId, status: ValidationStatus) => {
    if (!selected) return;
    const next = selected.validations.map((v) =>
      v.actorId === actorId
        ? {
            ...v,
            status,
            date: status === "validated" ? "2026-12-02" : undefined,
          }
        : v,
    );
    updateSelected({ validations: next });
  };

  const requestSave = () => {
    const emptyTitle = draft.find((item) => !item.title.trim());
    if (emptyTitle) {
      setSelectedId(emptyTitle.id);
      setValidationError("Chaque rubrique doit avoir un titre avant l’enregistrement.");
      return;
    }
    if (!hasChanges) {
      setEditMode(false);
      setNotice("Aucune modification à enregistrer. Retour en mode consultation.");
      return;
    }
    setConfirmSave(true);
  };

  const commitSave = () => {
    const cleaned = draft.map((item) => ({
      ...item,
      title: item.title.trim(),
      target: item.target.trim() || "Tous les acteurs",
      description: item.description.trim(),
    }));
    onSaveItems(cleaned, `${changes.length} changement(s) dans la gestion du carnet`);
    setEditMode(false);
    setConfirmSave(false);
    setNotice("Modifications enregistrées dans le carnet.");
  };

  const handleCancelEdit = () => {
    if (hasChanges) {
      setConfirmDiscard(true);
    } else {
      setEditMode(false);
      setValidationError("");
    }
  };

  const handleValidateOwnItem = (item: CarnetItem) => {
    const next = items.map((entry) =>
      entry.id === item.id
        ? {
            ...entry,
            validations: entry.validations.map((v) =>
              v.actorId === currentActor
                ? { ...v, status: "validated" as const, date: "2026-12-02" }
                : v,
            ),
          }
        : entry,
    );
    onSaveItems(next, `Visa enregistré sur « ${item.title} »`);
    setNotice(
      `Votre visa a été enregistré sur « ${item.title} ». Le cercle autour de votre photo est maintenant vert.`,
    );
  };

  const ownValidation = selected?.validations.find((v) => v.actorId === currentActor);
  const canQuickValidate =
    !editMode &&
    selected &&
    ownValidation &&
    (ownValidation.status === "pending" || ownValidation.status === "overdue");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px]">
          <button type="button" onClick={onBack} className="font-bold text-[#5e8370]">
            ‹ {backLabel}
          </button>
          <span className="mx-3 text-[#5f6b76]">/</span>
          <span className="text-[#5f6b76]">Gestion du carnet</span>
        </p>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-bold ${
            editMode ? "bg-[#fdf0d5] text-[#8a5300]" : "bg-[#eaf1ed] text-[#3f5a4c]"
          }`}
        >
          <span className={`size-2 rounded-full ${editMode ? "bg-[#d97706]" : "bg-[#1e7a3a]"}`} />
          {editMode
            ? hasChanges
              ? `Mode édition · ${changes.length} changement(s) non enregistré(s)`
              : "Mode édition actif"
            : "Mode consultation"}
        </span>
      </div>

      <Card className="p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={outOfScope}
              title="Modifier ma photo de profil"
              className="group relative rounded-full focus-visible:outline-2"
            >
              <ValidationAvatar
                actorId={currentActor}
                photo={photos[currentActor]}
                status={
                  items.some((i) =>
                    i.validations.some((v) => v.actorId === currentActor && v.status === "overdue"),
                  )
                    ? "overdue"
                    : items.some((i) =>
                          i.validations.some(
                            (v) => v.actorId === currentActor && v.status === "pending",
                          ),
                        )
                      ? "pending"
                      : "validated"
                }
                size="lg"
                showDot
              />
            </button>
            <div>
              <Heading
                title="Gestion du carnet"
                description={`${learnerName} · ${promotion} · ${items.filter((i) => i.visible).length} rubriques actives`}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
            <Button variant="quiet" onClick={outOfScope} className="px-4 py-2 text-[13px]">
              <span className="inline-flex items-center gap-2">
                <Icon name="user" size={16} />
                Photo de profil
              </span>
            </Button>
            {!editMode ? (
              <Button onClick={enterEditMode} className="px-4 py-2 text-[13px]">
                <span className="inline-flex items-center gap-2">
                  <Icon name="edit" size={14} />
                  Modifier le carnet
                </span>
              </Button>
            ) : (
              <>
                <Button
                  variant="quiet"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 text-[13px]"
                >
                  Annuler
                </Button>
                <Button onClick={requestSave} className="px-4 py-2 text-[13px]">
                  Enregistrer les modifications
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#eef0f2] pt-4 text-[12px] text-[#5f6b76]">
          <span className="font-bold text-[#1f2933]">Statut des cercles de validation :</span>
          {(["validated", "pending", "overdue", "none"] as ValidationStatus[]).map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`size-3 rounded-full border-2 bg-white ${
                  status === "validated"
                    ? "border-[#1e7a3a]"
                    : status === "pending"
                      ? "border-[#d97706]"
                      : status === "overdue"
                        ? "border-[#b42318]"
                        : "border-[#9aa5b1]"
                }`}
              />
              {validationStyles[status].label}
            </span>
          ))}
        </div>
      </Card>

      {editMode && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e6c200] bg-[#fff8e1] px-4 py-3 text-[13px] text-[#8a5300]"
        >
          <div className="flex items-center gap-2.5">
            <Icon name="info" size={18} />
            <span>
              <strong>Mode édition actif :</strong> réorganisez la liste du carnet à gauche ou
              modifiez la rubrique sélectionnée à droite. Une confirmation vous sera demandée avant
              l’enregistrement.
            </span>
          </div>
        </div>
      )}

      {notice && <Notice>{notice}</Notice>}
      {validationError && <InlineError id="carnet-manager-error">{validationError}</InlineError>}

      <div className="grid items-start gap-5 lg:grid-cols-[400px_1fr]">
        {/* Persistent Carnet List — kept visible at all times */}
        <Card className="overflow-hidden">
          <div className="space-y-3 border-b border-[#dde2e6] bg-[#fafbfb] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold">Liste du carnet ({filteredList.length})</h2>
              {editMode && (
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-md bg-[#eaf1ed] px-2.5 py-1 text-[12px] font-bold text-[#3f5a4c] hover:bg-[#dce8e1]"
                >
                  + Ajouter une rubrique
                </button>
              )}
            </div>
            <label className="flex h-9 items-center gap-2 rounded-md border border-[#dde2e6] bg-white px-3">
              <Icon name="search" size={16} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filtrer les rubriques…"
                aria-label="Filtrer les rubriques du carnet"
                className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#5f6b76]"
              />
            </label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par statut">
              {(
                [
                  ["all", "Toutes"],
                  ["pending", "À viser"],
                  ["overdue", "En retard"],
                  ["validated", "Validées"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={`rounded-full px-2.5 py-1 text-[12px] font-bold transition-colors ${
                    statusFilter === value
                      ? "bg-[#5e8370] text-white"
                      : "bg-white text-[#5f6b76] ring-1 ring-[#dde2e6] hover:bg-[#f4f6f7]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <ul className="max-h-[640px] divide-y divide-[#eef0f2] overflow-y-auto">
            {filteredList.map((item, idx) => {
              const itemStatus = overallItemStatus(item);
              const style = validationStyles[itemStatus];
              const isSelected = selected?.id === item.id;
              const fullIndex = activeList.findIndex((entry) => entry.id === item.id);
              return (
                <li
                  key={item.id}
                  className={`transition-colors ${
                    isSelected ? "bg-[#eaf1ed]/75" : "bg-white hover:bg-[#fafbfb]"
                  } ${!item.visible ? "opacity-60" : ""}`}
                >
                  <div className="flex items-start gap-2.5 p-3.5">
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 size-2.5 shrink-0 rounded-full ${style.dot}`}
                          />
                          <span className="text-[14px] leading-5 font-bold text-[#1f2933]">
                            {idx + 1}. {item.title || "Rubrique sans titre"}
                          </span>
                        </span>
                        {!item.visible && (
                          <span className="rounded bg-[#eef0f2] px-1.5 py-0.5 text-[10px] font-bold text-[#4b5563]">
                            Masquée
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-4 text-[12px] text-[#5f6b76]">
                        <span>Cible : {item.target}</span>
                        {item.dateKind !== "aucune" && item.date && (
                          <span>
                            · {item.dateKind} {dateLabel(item.date)}
                          </span>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.validations.length ? (
                            item.validations.map((v) => (
                              <ValidationAvatar
                                key={v.actorId}
                                actorId={v.actorId}
                                photo={photos[v.actorId]}
                                status={v.status}
                                size="sm"
                              />
                            ))
                          ) : (
                            <span className="text-[11px] text-[#5f6b76]">Aucun visa requis</span>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${style.badge}`}
                        >
                          {style.shortLabel}
                        </span>
                      </div>
                    </button>

                    {editMode && (
                      <div className="flex shrink-0 flex-col items-end gap-1 border-l border-[#eef0f2] pl-2">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            aria-label={`Monter ${item.title}`}
                            disabled={fullIndex <= 0}
                            onClick={() => moveItem(item.id, -1)}
                            className="flex size-7 items-center justify-center rounded border border-[#dde2e6] bg-white text-[12px] font-bold hover:bg-[#f4f6f7] disabled:opacity-40"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            aria-label={`Descendre ${item.title}`}
                            disabled={fullIndex >= activeList.length - 1}
                            onClick={() => moveItem(item.id, 1)}
                            className="flex size-7 items-center justify-center rounded border border-[#dde2e6] bg-white text-[12px] font-bold hover:bg-[#f4f6f7] disabled:opacity-40"
                          >
                            ↓
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((current) =>
                              current.map((entry) =>
                                entry.id === item.id
                                  ? { ...entry, visible: !entry.visible }
                                  : entry,
                              ),
                            )
                          }
                          className="rounded px-1.5 py-0.5 text-[11px] font-bold text-[#5e8370] hover:bg-[#eaf1ed]"
                        >
                          {item.visible ? "Masquer" : "Afficher"}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
            {!filteredList.length && (
              <li className="p-6 text-center text-[13px] text-[#5f6b76]">
                Aucune rubrique ne correspond à ce filtre.
              </li>
            )}
          </ul>
        </Card>

        {/* Detail / Editor Panel */}
        {selected ? (
          <Card className="p-6">
            {!editMode ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#eef0f2] pb-4">
                  <div>
                    <p className="text-[11px] font-bold tracking-[.05em] text-[#5e8370]">
                      {selected.category.toUpperCase()}
                    </p>
                    <h2 className="mt-1 text-[22px] font-bold">{selected.title}</h2>
                    <p className="mt-1 text-[13px] text-[#5f6b76]">
                      Cible : <strong>{selected.target}</strong>
                      {selected.dateKind !== "aucune" && selected.date && (
                        <>
                          {" "}
                          · {selected.dateKind === "pour le" ? "Échéance :" : "Publié le"}{" "}
                          <strong>{dateLabel(selected.date)}</strong>
                        </>
                      )}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[12px] font-bold ${validationStyles[overallItemStatus(selected)].badge}`}
                  >
                    {validationStyles[overallItemStatus(selected)].label}
                  </span>
                </div>

                <div>
                  <h3 className="text-[14px] font-bold text-[#1f2933]">Contenu de la rubrique</h3>
                  <p className="mt-2 whitespace-pre-wrap text-[14px] leading-6 text-[#1f2933]">
                    {selected.description}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[14px] font-bold text-[#1f2933]">
                      Suivi des validations par acteur
                    </h3>
                    <button
                      type="button"
                      onClick={outOfScope}
                      className="text-[12px] font-bold text-[#5e8370] hover:underline"
                    >
                      Personnaliser ma photo ›
                    </button>
                  </div>
                  <ul className="mt-3 divide-y divide-[#eef0f2] rounded-lg border border-[#dde2e6]">
                    {selected.validations.map((v) => {
                      const profile = actorProfiles[v.actorId];
                      const style = validationStyles[v.status];
                      return (
                        <li
                          key={v.actorId}
                          className="flex flex-wrap items-center gap-3.5 px-4 py-3"
                        >
                          <ValidationAvatar
                            actorId={v.actorId}
                            photo={photos[v.actorId]}
                            status={v.status}
                            size="lg"
                            showDot
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-bold">
                              {profile.name}
                              {v.actorId === currentActor && (
                                <span className="ml-2 rounded bg-[#eaf1ed] px-1.5 py-0.5 text-[11px] text-[#3f5a4c]">
                                  Vous
                                </span>
                              )}
                            </p>
                            <p className="text-[12px] text-[#5f6b76]">
                              {profile.roleTitle}
                              {v.date ? ` · Visé le ${dateLabel(v.date)}` : ""}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${style.badge}`}
                          >
                            {style.label}
                          </span>
                        </li>
                      );
                    })}
                    {!selected.validations.length && (
                      <li className="px-4 py-4 text-[13px] text-[#5f6b76]">
                        Aucun visa individuel requis pour cette rubrique.
                      </li>
                    )}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dde2e6] pt-4">
                  <Button variant="quiet" onClick={enterEditMode}>
                    Modifier cette rubrique
                  </Button>
                  {canQuickValidate && (
                    <Button onClick={() => handleValidateOwnItem(selected)}>
                      Viser cette rubrique
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef0f2] pb-4">
                  <div>
                    <p className="text-[11px] font-bold tracking-[.05em] text-[#8a5300]">
                      ÉDITION DE LA RUBRIQUE
                    </p>
                    <h2 className="mt-1 text-[20px] font-bold">
                      {selected.title || "Nouvelle rubrique"}
                    </h2>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f4f6f7] px-3 py-1.5 text-[13px] font-bold">
                    <input
                      type="checkbox"
                      checked={selected.visible}
                      onChange={(event) => updateSelected({ visible: event.target.checked })}
                      className="size-4 accent-[#5e8370]"
                    />
                    Afficher dans le carnet
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-[14px] font-bold sm:col-span-2">
                    Titre de la rubrique *
                    <input
                      value={selected.title}
                      onChange={(event) => updateSelected({ title: event.target.value })}
                      className={`${field} mt-1`}
                    />
                  </label>
                  <label className="block text-[14px] font-bold">
                    Catégorie
                    <select
                      value={selected.category}
                      onChange={(event) =>
                        updateSelected({
                          category: event.target.value as CarnetItem["category"],
                        })
                      }
                      className={`${field} mt-1`}
                    >
                      <option>Informations générales</option>
                      <option>Documents réglementaires</option>
                      <option>Suivi & fiches</option>
                    </select>
                  </label>
                  <label className="block text-[14px] font-bold">
                    Cible
                    <input
                      value={selected.target}
                      onChange={(event) => updateSelected({ target: event.target.value })}
                      className={`${field} mt-1`}
                    />
                  </label>
                  <label className="block text-[14px] font-bold">
                    Type de date
                    <select
                      value={selected.dateKind}
                      onChange={(event) =>
                        updateSelected({
                          dateKind: event.target.value as CarnetItem["dateKind"],
                        })
                      }
                      className={`${field} mt-1`}
                    >
                      <option value="le">Date de publication (« le »)</option>
                      <option value="pour le">Échéance (« pour le »)</option>
                      <option value="aucune">Aucune date</option>
                    </select>
                  </label>
                  {selected.dateKind !== "aucune" && (
                    <label className="block text-[14px] font-bold">
                      Date
                      <input
                        type="date"
                        value={selected.date}
                        onChange={(event) => updateSelected({ date: event.target.value })}
                        className={`${field} mt-1`}
                      />
                    </label>
                  )}
                </div>

                <label className="block text-[14px] font-bold">
                  Contenu / informations affichées
                  <textarea
                    rows={4}
                    value={selected.description}
                    onChange={(event) => updateSelected({ description: event.target.value })}
                    className={`${field} mt-1 resize-y`}
                  />
                </label>

                <div className="space-y-3 rounded-lg border border-[#dde2e6] bg-[#fafbfb] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[14px] font-bold">Intervenants et cercles de validation</h3>
                    <span className="text-[12px] text-[#5f6b76]">
                      La couleur du cercle s’adapte automatiquement au statut
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {allActors.map((actorId) => {
                      const profile = actorProfiles[actorId];
                      const entry = selected.validations.find((v) => v.actorId === actorId);
                      return (
                        <div
                          key={actorId}
                          className="flex flex-wrap items-center gap-3 rounded-lg border border-[#dde2e6] bg-white px-3.5 py-2.5"
                        >
                          <label className="flex min-w-[200px] flex-1 cursor-pointer items-center gap-3">
                            <input
                              type="checkbox"
                              checked={!!entry}
                              onChange={() => toggleActorValidation(actorId)}
                              className="size-4 accent-[#5e8370]"
                            />
                            <ValidationAvatar
                              actorId={actorId}
                              photo={photos[actorId]}
                              status={entry?.status ?? "none"}
                              size="md"
                              showDot={!!entry}
                            />
                            <span>
                              <b className="block text-[13px]">{profile.name}</b>
                              <small className="text-[#5f6b76]">{profile.roleTitle}</small>
                            </span>
                          </label>
                          {entry && (
                            <select
                              aria-label={`Statut de validation pour ${profile.name}`}
                              value={entry.status}
                              onChange={(event) =>
                                setActorStatus(actorId, event.target.value as ValidationStatus)
                              }
                              className="h-9 rounded-md border border-[#dde2e6] bg-white px-2.5 text-[13px] font-bold"
                            >
                              <option value="validated">Validé / Visé (Vert)</option>
                              <option value="pending">En attente (Orange)</option>
                              <option value="overdue">En retard (Rouge)</option>
                              <option value="none">Non sollicité (Gris)</option>
                            </select>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ergonomic button placement: destructive isolated on left, cancel + primary save on right */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dde2e6] pt-5">
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selected.id)}
                    disabled={draft.length <= 1}
                    className="rounded-md border border-[#f3c7c2] bg-white px-4 py-2 text-[13px] font-bold text-[#b42318] hover:bg-[#fde8e6] disabled:opacity-40"
                  >
                    Supprimer cette rubrique
                  </button>
                  <div className="flex flex-wrap gap-2.5">
                    <Button variant="quiet" onClick={handleCancelEdit}>
                      Annuler
                    </Button>
                    <Button onClick={requestSave}>Enregistrer les modifications</Button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        ) : (
          <Card className="p-6 text-[14px] text-[#5f6b76]">
            Sélectionnez une rubrique dans la liste du carnet pour afficher son contenu.
          </Card>
        )}
      </div>

      {/* Alert before save */}
      {confirmSave && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2933]/45 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-save-title"
        >
          <div className="w-full max-w-[500px] overflow-hidden rounded-[12px] border border-[#dde2e6] bg-white shadow-2xl">
            <div className="border-b border-[#dde2e6] px-6 py-4">
              <h2 id="confirm-save-title" className="text-[18px] font-bold">
                Confirmer l’enregistrement du carnet ?
              </h2>
            </div>
            <div className="space-y-4 p-6">
              <p className="text-[14px] text-[#1f2933]">
                Vérifiez les modifications ci-dessous avant de valider. Elles seront immédiatement
                visibles dans le carnet pour les interlocuteurs autorisés.
              </p>
              <ul className="list-disc space-y-1.5 rounded-lg bg-[#f4f6f7] py-3 pl-8 pr-4 text-[13px] text-[#1f2933]">
                {changes.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#dde2e6] bg-[#f4f6f7] px-6 py-4">
              <Button variant="quiet" onClick={() => setConfirmSave(false)}>
                Revenir à l’édition
              </Button>
              <Button onClick={commitSave}>Confirmer et enregistrer</Button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved changes alert on Cancel */}
      {confirmDiscard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2933]/45 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-discard-title"
        >
          <div className="w-full max-w-[460px] overflow-hidden rounded-[12px] border border-[#dde2e6] bg-white shadow-2xl">
            <div className="border-b border-[#dde2e6] px-6 py-4">
              <h2 id="confirm-discard-title" className="text-[18px] font-bold">
                Quitter sans enregistrer ?
              </h2>
            </div>
            <div className="p-6 text-[14px] text-[#1f2933]">
              Vous avez {changes.length} modification(s) en cours dans la gestion du carnet. Si vous
              annulez maintenant, elles seront perdues.
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#dde2e6] bg-[#f4f6f7] px-6 py-4">
              <Button variant="quiet" onClick={() => setConfirmDiscard(false)}>
                Continuer l’édition
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setConfirmDiscard(false);
                  setEditMode(false);
                  setDraft(items);
                  setValidationError("");
                }}
              >
                Abandonner les modifications
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete single item */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2933]/45 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
        >
          <div className="w-full max-w-[440px] overflow-hidden rounded-[12px] border border-[#dde2e6] bg-white shadow-2xl">
            <div className="border-b border-[#dde2e6] px-6 py-4">
              <h2 id="confirm-delete-title" className="text-[18px] font-bold">
                Supprimer cette rubrique ?
              </h2>
            </div>
            <div className="p-6 text-[14px] text-[#1f2933]">
              La rubrique sera retirée du brouillon d’édition. La suppression ne sera définitive
              qu’après l’enregistrement du carnet.
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#dde2e6] bg-[#f4f6f7] px-6 py-4">
              <Button variant="quiet" onClick={() => setConfirmDeleteId(null)}>
                Annuler
              </Button>
              <button
                type="button"
                onClick={() => {
                  const next = draft.filter((entry) => entry.id !== confirmDeleteId);
                  setDraft(next);
                  setSelectedId(next[0]?.id ?? "");
                  setConfirmDeleteId(null);
                }}
                className="rounded-md border border-[#b42318] bg-[#b42318] px-4 py-2 text-[14px] font-bold text-white hover:bg-[#911d14]"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
