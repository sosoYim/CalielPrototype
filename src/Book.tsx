import { useState } from "react";
import {
  ValidationAvatar,
  type ActorId,
  type ProfilePhotos,
  type ValidationStatus,
} from "./Avatar";
import {
  type Absence,
  type Evaluation,
  type Invitation,
  type Learner,
  type Role,
  type Visit,
  blockProgress,
  blocks,
  dateLabel,
  periodLabels,
  reportTitle,
  resultsFor,
  roles,
  visitPeriod,
  visitTitle,
} from "./caliel";
import {
  Button,
  Card,
  field,
  Icon,
  InlineError,
  Notice,
  outOfScope,
  StatusBadge,
  TaskRow,
} from "./ui";

export type BookTab =
  | "Synthèse"
  | "Formulaires et bilans"
  | "Compétences"
  | "Documents"
  | "Interlocuteurs"
  | "Présence"
  | "Historique";
const tabs: BookTab[] = [
  "Synthèse",
  "Formulaires et bilans",
  "Compétences",
  "Documents",
  "Interlocuteurs",
  "Présence",
  "Historique",
];
const invitationRoles = {
  "Tuteur entreprise": "Consulter ce carnet et contribuer aux formulaires attribués.",
  "Référent école": "Consulter ce carnet et renseigner les suivis attribués.",
  "RH entreprise": "Consulter les informations de suivi autorisées de ce carnet.",
};

function download(name: string, content: string) {
  const address = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(address), 1000);
}

export default function Book({
  learner,
  role,
  tab,
  onTab,
  evaluation,
  visit,
  invitations,
  absences,
  onInvite,
  onVisit,
  onBack,
  backLabel,
  onReport,
  onFormDetail,
  submitted,
  reportNote,
  onTutorReport,
  reportSnapshot,
  photos,
  learnerValidationStatus,
  onOpenCarnetManager,
}: {
  learner: Learner;
  role: Role;
  tab: BookTab;
  onTab: (tab: BookTab) => void;
  evaluation?: Evaluation;
  visit?: Visit;
  invitations: Invitation[];
  absences: Absence[];
  onInvite: (item: Invitation) => void;
  onVisit: () => void;
  onBack: () => void;
  backLabel: string;
  onReport: () => void;
  onFormDetail: (item: "past" | "balance") => void;
  submitted: boolean;
  reportNote?: string;
  onTutorReport?: () => void;
  reportSnapshot: string;
  photos: ProfilePhotos;
  learnerValidationStatus: ValidationStatus;
  onOpenCarnetManager: (itemId?: string, startInEditMode?: boolean) => void;
}) {
  const [block, setBlock] = useState<number | null>(null);
  const [period, setPeriod] = useState<1 | 2>(2);
  const [document, setDocument] = useState<"contract" | "report" | null>(null);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState("");
  const [invitedRole, setInvitedRole] = useState<keyof typeof invitationRoles | "">("");
  const [inviteError, setInviteError] = useState("");
  const [notice, setNotice] = useState("");
  const canInvite = role === "school";
  const canOpenReport = role === "learner" && learner.id === "manon";
  const canManage = role === "learner" || role === "school" || role === "admin";
  const people = [
    {
      pole: "APPRENANT",
      name: learner.name,
      detail: `Alternant · ${learner.promotion}`,
      actorId: (learner.id === "manon" ? "learner" : undefined) as ActorId | undefined,
    },
    {
      pole: "ÉCOLE / CFA",
      name: roles.school.name,
      detail: "Référente alternance · Campus Berges du Rhône",
      actorId: "school" as ActorId,
    },
    ...(learner.id === "manon"
      ? [
          {
            pole: "ENTREPRISE",
            name: roles.tutor.name,
            detail: "Tuteur entreprise",
            actorId: "tutor" as ActorId,
          },
        ]
      : []),
  ];
  const contractText = `${learner.name}\n${learner.promotion}\n${learner.contract}\nUniversité Lyon · Campus Berges du Rhône\nDu 01/09/2026 au 30/09/2027`;
  const documentName = document === "report" ? reportTitle : "Contrat d’alternance";
  const documentText = document === "report" ? reportSnapshot : contractText;
  const selectTab = (next: BookTab) => {
    setBlock(null);
    setDocument(null);
    setInviting(false);
    setNotice("");
    onTab(next);
  };
  const openInvite = () => {
    if (!canInvite) return outOfScope();
    selectTab("Interlocuteurs");
    setInviting(true);
  };

  const peopleList = (
    <div className="mt-3 space-y-3">
      {[
        ...people,
        ...invitations.map((item) => [
          "AUTRES PROFILS",
          item.email,
          `${item.role} · Invitation en attente d’activation`,
        ]),
      ].map((entry) => {
        const pole = Array.isArray(entry) ? entry[0] : entry.pole;
        const name = Array.isArray(entry) ? entry[1] : entry.name;
        const detail = Array.isArray(entry) ? entry[2] : entry.detail;
        const actorId = Array.isArray(entry) ? undefined : entry.actorId;
        return (
          <div className="flex items-center gap-3" key={`${pole}:${name}`}>
            {actorId ? (
              <ValidationAvatar
                actorId={actorId}
                photo={photos[actorId]}
                status={actorId === "learner" ? learnerValidationStatus : "validated"}
                size="md"
              />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#eaf1ed]">
                <Icon name="user" size={16} />
              </span>
            )}
            <span>
              <small className="block text-[10px] font-bold text-[#5f6b76]">{pole}</small>
              <b className="block break-all text-[14px]">{name}</b>
              <small className="text-[#5f6b76]">{detail}</small>
            </span>
          </div>
        );
      })}
      {!invitations.length && (
        <p className="text-[13px] text-[#5f6b76]">
          Autres profils : aucun intervenant supplémentaire invité.
        </p>
      )}
    </div>
  );

  const blockCards = (compact: boolean) => (
    <div className={compact ? "mt-3 space-y-2" : "mt-4 grid gap-3 md:grid-cols-3"}>
      {blocks.map(({ title }, i) => {
        const { total, evaluated, acquired } = blockProgress(i, evaluation);
        const count = learner.id === "manon" ? evaluated : 0;
        return (
          <button
            type="button"
            key={title}
            onClick={() => {
              selectTab("Compétences");
              setBlock(i);
            }}
            className={`w-full rounded-md text-left hover:bg-[#f4f6f7] ${compact ? "py-1" : "border border-[#dde2e6] p-4"}`}
          >
            <b className="flex items-center justify-between gap-1 text-[13px]">
              Bloc {i + 1} · {title}
              <Icon name="chevron" size={16} />
            </b>
            <div className="my-2 h-2 rounded bg-[#eef0f2]">
              <div
                className="h-2 rounded bg-[#5e8370]"
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
            <small className="text-[#5f6b76]">
              {count} critères évalués sur {total} · {learner.id === "manon" ? acquired : 0} acquis
            </small>
          </button>
        );
      })}
    </div>
  );

  const visitRow = learner.visit ? (
    <TaskRow
      title={visitTitle}
      detail={`${visit ? dateLabel(visit.date) : "12/12/2026"} · ${visitPeriod}${visit ? " · Compte rendu enregistré, visa en attente" : " · Compte rendu attribué à l’école"}`}
      status={visit || role !== "school" ? "En attente" : "À compléter"}
      action={
        role === "school"
          ? visit
            ? "Consulter / modifier"
            : "Renseigner"
          : visit
            ? "Voir le compte rendu"
            : "Voir l’état"
      }
      onClick={onVisit}
    />
  ) : (
    <p className="px-6 py-4 text-[14px] text-[#5f6b76]">
      Aucun compte rendu de visite n’est attribué à ce carnet.
    </p>
  );

  return (
    <div className="space-y-5">
      <p className="text-[13px]">
        <button type="button" onClick={onBack} className="font-bold text-[#5e8370]">
          {backLabel}
        </button>
        <span className="mx-3 text-[#5f6b76]">/</span>
        <span className="text-[#5f6b76]">{role === "learner" ? "Mon carnet" : learner.name}</span>
      </p>
      <Card className="flex flex-wrap items-center gap-5 p-6">
        {learner.id === "manon" ? (
          <button
            type="button"
            onClick={outOfScope}
            title="Modifier la photo de profil"
            className="rounded-full"
          >
            <ValidationAvatar
              actorId="learner"
              photo={photos.learner}
              status={learnerValidationStatus}
              size="xl"
              showDot
            />
          </button>
        ) : (
          <div className="flex size-16 items-center justify-center rounded-full bg-[#5e8370] text-[20px] font-bold text-white">
            {learner.name
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </div>
        )}
        <div className="min-w-[200px] flex-1">
          <h1 className="text-[24px] font-bold">Carnet de {learner.name}</h1>
          <p className="text-[14px] text-[#5f6b76]">
            Informatique – Conception Infographique et Multimédia · {learner.promotion}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge children="Actif" />
            <span className="text-[13px] text-[#5f6b76]">
              Carnet actif du 01/09/2026 au 30/09/2027
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="quiet"
            onClick={
              role === "tutor"
                ? outOfScope
                : () =>
                    download(
                      `carnet-${learner.id}.txt`,
                      `${contractText}\n\nInterlocuteurs\n${people.map(({ name, detail }) => `${name} — ${detail}`).join("\n")}`,
                    )
            }
          >
            Exporter le carnet
          </Button>
          {canManage && (
            <Button variant="primary" onClick={() => onOpenCarnetManager()}>
              Gérer le carnet
            </Button>
          )}
        </div>
      </Card>
      <nav
        aria-label="Rubriques du carnet"
        className="flex gap-6 overflow-x-auto border-b border-[#dde2e6] text-[14px] text-[#5f6b76]"
      >
        {tabs.map((name) => (
          <button
            type="button"
            key={name}
            aria-current={tab === name ? "page" : undefined}
            onClick={() => selectTab(name)}
            className={`whitespace-nowrap pb-3 ${tab === name ? "border-b-[3px] border-[#5e8370] font-bold text-[#3f5a4c]" : ""}`}
          >
            {name}
          </button>
        ))}
      </nav>
      {tab === "Synthèse" && (
        <>
          {learner.id === "manon" && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#fff0cf] px-4 py-3 text-[14px] text-[#8a5300]">
              <Icon name="info" size={20} />1 information manquante : l’entreprise d’accueil n’est
              pas renseignée dans votre carnet.
              <button
                type="button"
                className="ml-auto font-bold underline-offset-2 hover:underline"
                onClick={() => (canManage ? onOpenCarnetManager("entreprise", true) : outOfScope())}
              >
                Renseigner l’entreprise
              </button>
            </div>
          )}
          <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <Card className="p-6">
                <div className="flex flex-wrap justify-between gap-2">
                  <h2 className="font-bold">Interlocuteurs</h2>
                  {canInvite && (
                    <button
                      type="button"
                      className="text-[13px] font-bold text-[#5e8370]"
                      onClick={openInvite}
                    >
                      + Inviter un intervenant
                    </button>
                  )}
                </div>
                {peopleList}
              </Card>
              <Card className="overflow-hidden">
                <div className="flex flex-wrap justify-between gap-2 px-6 py-4">
                  <h2 className="font-bold">État du suivi</h2>
                  <button
                    type="button"
                    className="text-[13px] font-bold text-[#5e8370]"
                    onClick={() => selectTab("Formulaires et bilans")}
                  >
                    Tous les formulaires ›
                  </button>
                </div>
                {learner.id === "manon" ? (
                  <>
                    <TaskRow
                      title="Rapport périodique d’activité n°1"
                      detail="Visé par le tuteur et l’école"
                      status="Terminé"
                      onClick={() => onFormDetail("past")}
                    />
                    <TaskRow
                      title={reportTitle}
                      detail={
                        reportNote ??
                        (submitted ? "Visa attendu : tuteur entreprise" : "À compléter · avant le 05/12")
                      }
                      status={submitted ? "En attente" : "Brouillon"}
                      onClick={canOpenReport ? onReport : onTutorReport}
                    />
                    <TaskRow
                      title="Bilan d’alternance"
                      detail="Visa attendu : tuteur entreprise"
                      status="En attente"
                      onClick={() => onFormDetail("balance")}
                    />
                  </>
                ) : (
                  <p className="px-6 pb-4 text-[14px] text-[#5f6b76]">
                    Aucun formulaire disponible pour ce carnet.
                  </p>
                )}
              </Card>
            </div>
            <div className="space-y-5">
              <Card className="p-6">
                <h2 className="font-bold">Contrat et formation</h2>
                <dl className="mt-4 space-y-3 text-[13px]">
                  {[
                    ["Type", learner.contract],
                    ["Période", "01/09/2026 → 30/09/2027"],
                    ["Formation", learner.promotion],
                    ["Centre", "Université Lyon · Campus Berges du Rhône"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[#5f6b76]">{label}</dt>
                      <dd className="font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
              <Card className="p-6">
                <h2 className="font-bold">Compétences par bloc</h2>
                {blockCards(true)}
              </Card>
            </div>
          </div>
        </>
      )}
      {tab === "Compétences" &&
        (block === null ? (
          <Card className="p-6">
            <h2 className="text-[20px] font-bold">Compétences par bloc</h2>
            <p className="mt-1 text-[14px] text-[#5f6b76]">
              Les critères évalués et les critères acquis sont comptés séparément.
            </p>
            {blockCards(false)}
          </Card>
        ) : (
          <Card className="p-6">
            <button
              type="button"
              onClick={() => setBlock(null)}
              className="mb-4 text-[14px] font-bold text-[#5e8370]"
            >
              ‹ Retour aux blocs
            </button>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-[20px] font-bold">
                Bloc {block + 1} · {blocks[block].title}
              </h2>
              <label className="text-[13px] font-bold">
                Historique par période
                <select
                  className={`${field} mt-1`}
                  value={period}
                  onChange={(event) => setPeriod(event.target.value === "1" ? 1 : 2)}
                >
                  <option value={2}>{periodLabels[2]}</option>
                  <option value={1}>{periodLabels[1]}</option>
                </select>
              </label>
            </div>
            <ul className="mt-4 divide-y divide-[#dde2e6]">
              {resultsFor(block, evaluation).map(({ name, first, second }) => {
                const result = learner.id !== "manon" ? "" : period === 1 ? first : second?.level;
                return (
                  <li className="flex flex-wrap justify-between gap-2 py-3" key={name}>
                    <div>
                      <b>{name}</b>
                      {result && (
                        <p className="text-[13px] text-[#5f6b76]">
                          Évaluateur : {roles.tutor.name}
                        </p>
                      )}
                      {result && period === 2 && second?.comment && (
                        <p className="mt-1 text-[14px]">{second.comment}</p>
                      )}
                    </div>
                    <span
                      className={`self-start rounded-full px-3 py-1 text-[12px] font-bold ${result === "Acquis" ? "bg-[#e3f3e8] text-[#1e6032]" : "bg-[#f4f6f7] text-[#5f6b76]"}`}
                    >
                      {result || "Non évalué"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      {tab === "Documents" && (
        <Card className="overflow-hidden">
          {document ? (
            <div className="space-y-4 p-6">
              <button
                type="button"
                onClick={() => setDocument(null)}
                className="text-[14px] font-bold text-[#5e8370]"
              >
                ‹ Retour aux documents
              </button>
              <h2 className="text-[20px] font-bold">{documentName}</h2>
              <p className="whitespace-pre-wrap text-[14px]">{documentText}</p>
              <Button
                variant="secondary"
                onClick={() => download(`${document}-${learner.id}.txt`, documentText)}
              >
                Télécharger
              </Button>
            </div>
          ) : (
            <>
              <h2 className="px-6 py-4 text-[20px] font-bold">Documents</h2>
              <TaskRow
                title="Contrat d’alternance"
                detail="Pièce du carnet · 2026/2027"
                status="Disponible"
                action="Consulter"
                onClick={() => setDocument("contract")}
              />
              {submitted && learner.id === "manon" && (
                <TaskRow
                  title={reportTitle}
                  detail="Copie de la version transmise"
                  status="Disponible"
                  action="Consulter"
                  onClick={() => setDocument("report")}
                />
              )}
            </>
          )}
        </Card>
      )}
      {tab === "Interlocuteurs" && (
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] font-bold">Interlocuteurs</h2>
            {canInvite && !inviting && (
              <Button variant="secondary" onClick={openInvite}>
                + Inviter un intervenant
              </Button>
            )}
          </div>
          {notice && <Notice>{notice}</Notice>}
          {inviting ? (
            <form
              noValidate
              className="max-w-xl space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                const input = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
                const address = email.trim();
                if (!input.validity.valid || !address) {
                  setInviteError("Saisissez une adresse e-mail valide.");
                  input.focus();
                  return;
                }
                if (!invitedRole) {
                  setInviteError("Choisissez le rôle de l’intervenant.");
                  (event.currentTarget.elements.namedItem("role") as HTMLSelectElement).focus();
                  return;
                }
                if (
                  invitations.some((item) => item.email.toLowerCase() === address.toLowerCase())
                ) {
                  setInviteError("Cette adresse a déjà été invitée sur ce carnet.");
                  input.focus();
                  return;
                }
                onInvite({ learnerId: learner.id, email: address, role: invitedRole });
                setInviting(false);
                setEmail("");
                setInvitedRole("");
                setInviteError("");
                setNotice(
                  "Invitation enregistrée pour ce carnet. En attente d’activation (envoi simulé).",
                );
              }}
            >
              <h3 className="font-bold">Nouvelle invitation</h3>
              <p className="text-[14px]">
                Carnet lié :{" "}
                <strong>
                  {learner.name} · {learner.promotion}
                </strong>
              </p>
              <label className="block text-[14px] font-bold">
                Rôle de l’intervenant
                <select
                  name="role"
                  className={`${field} mt-1`}
                  value={invitedRole}
                  onChange={(event) => {
                    setInvitedRole(event.target.value as typeof invitedRole);
                    setInviteError("");
                  }}
                >
                  <option value="">Choisir un rôle</option>
                  {Object.keys(invitationRoles).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              {invitedRole && (
                <p className="text-[13px] text-[#5f6b76]">{invitationRoles[invitedRole]}</p>
              )}
              <label className="block text-[14px] font-bold">
                Adresse e-mail
                <input
                  type="email"
                  name="email"
                  required
                  className={`${field} mt-1`}
                  value={email}
                  aria-describedby={inviteError ? "invite-error" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setInviteError("");
                  }}
                />
                {inviteError && <InlineError id="invite-error">{inviteError}</InlineError>}
              </label>
              <div className="flex flex-wrap gap-3">
                <Button variant="quiet" onClick={() => setInviting(false)}>
                  Annuler
                </Button>
                <Button type="submit">Envoyer l’invitation</Button>
              </div>
            </form>
          ) : (
            peopleList
          )}
        </Card>
      )}
      {tab === "Formulaires et bilans" && (
        <Card className="overflow-hidden">
          <h2 className="px-6 py-4 text-[20px] font-bold">Formulaires et bilans</h2>
          {learner.id === "manon" && (
            <>
              {canOpenReport && (
                <TaskRow
                  title={reportTitle}
                  detail="Période 2 · novembre"
                  status={submitted ? "En attente" : "Brouillon"}
                  onClick={onReport}
                />
              )}
              <TaskRow
                title="Évaluation des compétences · Bloc 2"
                detail={
                  evaluation
                    ? "Période 2 · Évaluation du tuteur enregistrée"
                    : "Période 2 · Évaluation attribuée au tuteur"
                }
                status={evaluation ? "Terminé" : "En attente"}
                onClick={() => {
                  selectTab("Compétences");
                  setBlock(1);
                }}
              />
            </>
          )}
          {visitRow}
        </Card>
      )}
      {tab === "Historique" && (
        <Card className="overflow-hidden">
          <h2 className="px-6 py-4 text-[20px] font-bold">Historique des visites</h2>
          {visitRow}
        </Card>
      )}
      {tab === "Présence" && (
        <Card className="p-6">
          <h2 className="text-[20px] font-bold">Absences enregistrées</h2>
          {absences.length ? (
            <ul className="mt-3 divide-y divide-[#dde2e6]">
              {absences.map(({ id, from, to }) => (
                <li className="py-3 text-[14px]" key={id}>
                  Du {dateLabel(from)} au {dateLabel(to)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[14px] text-[#5f6b76]">
              Aucune absence enregistrée pour ce carnet.
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
