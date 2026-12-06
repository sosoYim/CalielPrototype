import { useState } from "react";
import {
  initialProfilePhotos,
  ValidationAvatar,
  type ActorId,
  type ProfilePhotos,
  type ValidationStatus,
} from "./Avatar";
import Book, { type BookTab } from "./Book";
import CarnetManager, { initialCarnetItems, type CarnetItem } from "./CarnetManager";
import { Inbox, ReadPublication, RecipientRows, SchoolCommunication } from "./Communication";
import {
  Admin,
  firstSetup,
  FollowedBooks,
  Monitoring,
  TutorEvaluation,
  TutorForms,
  VisitReport,
  type PromotionSetup,
} from "./Staff";
import {
  blockProgress,
  blocks,
  dateLabel,
  defaultPromotion,
  demoDate,
  isForRecipient,
  learners,
  publicationAction,
  publicationComplete,
  reportTitle,
  roles,
  starterPublication,
  visitTitle,
  type Absence,
  type Evaluation,
  type Invitation,
  type Learner,
  type Publication,
  type Role,
  type Visit,
} from "./caliel";
import {
  Button,
  Card,
  Heading,
  Icon,
  icons,
  InlineError,
  outOfScope,
  OutOfScopeToast,
  StatusBadge,
  ThemeToggle,
  TaskRow,
  type Status,
} from "./ui";
import Forms, { formDetails, type FormDetail } from "./Forms";
import Questionnaires, {
  initialModels,
  type QuestionnaireModel,
  type QuestionnairePlan,
} from "./Questionnaires";
import {
  initialTutorReview,
  TutorHome,
  TutorReport,
  TutorReturn,
  TutorReturned,
  TutorVisa,
  TutorVisaDone,
  type TutorReview,
} from "./Tutor";
import Notifications, { type NotificationItem } from "./Notifications";

type Page =
  | "home"
  | "book"
  | "forms"
  | "form"
  | "review"
  | "success"
  | "detail"
  | "school-books"
  | "monitoring"
  | "absences"
  | "visit"
  | "tutor-forms"
  | "evaluation"
  | "admin"
  | "communication"
  | "inbox"
  | "publication"
  | "carnet-manager"
  | "tutor-home"
  | "tutor-report"
  | "tutor-visa"
  | "tutor-visa-done"
  | "tutor-return"
  | "tutor-returned"
  | "catalog";
const roleToActor: Record<Role, ActorId> = {
  learner: "learner",
  tutor: "tutor",
  school: "school",
  admin: "pedago",
  hr: "hr",
};
const startPage: Record<Role, Page> = {
  learner: "home",
  tutor: "tutor-home",
  school: "school-books",
  admin: "admin",
  hr: "inbox",
};
const navigation: Record<Role, { page: Page; label: string; icon: keyof typeof icons }[]> = {
  learner: [
    { page: "home", label: "Accueil", icon: "home" },
    { page: "book", label: "Mon carnet", icon: "book" },
    { page: "forms", label: "Mes formulaires", icon: "file" },
    { page: "communication", label: "Communication", icon: "message" },
  ],
  tutor: [
    { page: "tutor-home", label: "Accueil", icon: "home" },
    { page: "tutor-forms", label: "Formulaires", icon: "file" },
    { page: "book", label: "Carnet suivi", icon: "book" },
    { page: "communication", label: "Communication", icon: "message" },
  ],
  school: [
    { page: "school-books", label: "Carnets suivis", icon: "book" },
    { page: "monitoring", label: "Suivi et pilotage", icon: "calendar" },
    { page: "communication", label: "Communication", icon: "message" },
    { page: "catalog", label: "Administration", icon: "file" },
  ],
  admin: [
    { page: "admin", label: "Administration", icon: "home" },
    { page: "catalog", label: "Questionnaires", icon: "file" },
  ],
  hr: [{ page: "inbox", label: "Communication", icon: "message" }],
};
const canManageCarnet = (role: Role) => role === "learner" || role === "school" || role === "admin";

function Shell({
  page,
  role,
  setRole,
  go,
  children,
  notifications,
  markNotificationsRead,
  bookBack,
  photos,
  actorStatus,
  onOpenCarnetManager,
}: {
  page: Page;
  role: Role;
  setRole: (role: Role) => void;
  go: (page: Page) => void;
  children: React.ReactNode;
  notifications: NotificationItem[];
  markNotificationsRead: (ids: string[]) => void;
  bookBack: Page;
  photos: ProfilePhotos;
  actorStatus: ValidationStatus;
  onOpenCarnetManager: () => void;
}) {
  const nav = navigation[role];
  const active =
    page === "form" || page === "review" || page === "success" || page === "detail"
      ? "forms"
      : page === "carnet-manager"
        ? role === "school"
          ? "school-books"
          : "book"
      : page === "evaluation"
        ? "tutor-forms"
        : page.startsWith("tutor-") && page !== "tutor-forms"
          ? "tutor-home"
          : (page === "book" || page === "visit") && role === "school"
          ? bookBack === "absences"
            ? "monitoring"
            : bookBack
          : page === "visit"
            ? "book"
            : page === "absences"
              ? "monitoring"
              : page === "publication" || page === "inbox"
                ? role === "hr"
                  ? "inbox"
                  : "communication"
                : page;
  const roleSwitcher = (className: string) => (
    <select
      className={className}
      aria-label="Changer de rôle (prototype)"
      title="Changer de rôle (prototype)"
      value={role}
      onChange={(event) => setRole(event.target.value as Role)}
    >
      {(Object.keys(roles) as Role[])
        .filter((key) => key !== "hr")
        .map((key) => (
        <option key={key} value={key}>
          {roles[key].label}
        </option>
      ))}
    </select>
  );
  return (
    <div className="app-shell min-h-dvh bg-[#f4f6f7] text-[#1f2933] lg:pl-[248px]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-[#dde2e6] bg-white px-4 py-6 lg:flex">
        <button
          className="flex items-center gap-2.5 px-2 py-1 text-left"
          onClick={() => go(startPage[role])}
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#5e8370] font-black text-white">
            C
          </span>
          <span className="font-black text-[20px] text-[#3f5a4c]">Caliel</span>
        </button>
        <p className="mt-7 px-3 py-1.5 text-[11px] font-bold tracking-[.06em] text-[#5f6b76]">
          {roles[role].space}
        </p>
        <nav className="mt-1 space-y-1">
          {nav.map((item) => (
            <button
              key={item.page}
              onClick={() => go(item.page)}
              aria-current={active === item.page ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[15px] ${
                active === item.page
                  ? "bg-[#eaf1ed] font-bold text-[#3f5a4c]"
                  : "font-medium hover:bg-[#f4f6f7]"
              }`}
            >
              <Icon name={item.icon} size={item.icon === "calendar" ? 18 : 20} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 rounded-lg bg-[#f4f6f7] p-3">
          <button
            type="button"
            onClick={outOfScope}
            title="Personnaliser ma photo de profil"
            aria-label="Personnaliser ma photo de profil"
            className="shrink-0 rounded-full"
          >
            <ValidationAvatar
              actorId={roleToActor[role]}
              photo={photos[roleToActor[role]]}
              status={actorStatus}
              size="md"
              showDot
            />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <p className="truncate text-[14px] font-bold">{roles[role].name}</p>
              <button
                type="button"
                onClick={outOfScope}
                className="text-[11px] font-bold text-[#5e8370] hover:underline"
              >
                Photo
              </button>
            </div>
            {roleSwitcher("w-full cursor-pointer bg-transparent text-[12px] text-[#5f6b76]")}
          </div>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-[#dde2e6] bg-white px-4 md:gap-4 md:px-8">
        <button
          className="flex shrink-0 items-center gap-2 lg:hidden"
          onClick={() => go(startPage[role])}
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#5e8370] font-black text-white">
            C
          </span>
          <span className="font-black text-[#3f5a4c]">Caliel</span>
        </button>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            outOfScope();
          }}
          className="hidden h-9 w-full max-w-[420px] items-center gap-2 rounded-md bg-[#f4f6f7] px-3 sm:flex"
        >
          <Icon name="search" size={18} />
          <input
            aria-label="Recherche globale"
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[#5f6b76]"
            placeholder="Rechercher un formulaire, un document…"
          />
        </form>
        {roleSwitcher(
          "ml-auto max-w-[140px] cursor-pointer rounded-md bg-[#f4f6f7] px-2 py-1 text-[12px] text-[#5f6b76] lg:hidden",
        )}
        <span className="ml-auto hidden whitespace-nowrap text-[13px] text-[#5f6b76] lg:block">
          CFA Université Lyon · 2026/2027
        </span>
        <ThemeToggle />
        <Notifications key={role} items={notifications} markRead={markNotificationsRead} />
        <button
          aria-label="Aide"
          onClick={outOfScope}
          className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-[#f4f6f7] sm:flex"
        >
          <Icon name="help" />
        </button>
      </header>
      <nav
        aria-label="Navigation principale"
        className="sticky top-16 z-10 flex overflow-x-auto border-b border-[#dde2e6] bg-white p-2 lg:hidden"
      >
        {nav.map((item) => (
          <button
            key={item.page}
            onClick={() => go(item.page)}
            aria-current={active === item.page ? "page" : undefined}
            className={`flex min-w-[72px] flex-1 flex-col items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-center text-[11px] leading-tight sm:flex-row sm:gap-2 sm:px-2 sm:py-2 sm:text-[13px] ${
              active === item.page ? "bg-[#eaf1ed] font-bold text-[#3f5a4c]" : ""
            }`}
          >
            <Icon name={item.icon} size={item.icon === "calendar" ? 18 : 20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <main
        key={`${role}:${page}`}
        className="page-enter mx-auto w-full max-w-[1680px] p-4 sm:p-5 md:p-8 lg:px-10 2xl:px-14"
      >
        {children}
      </main>
      <OutOfScopeToast />
    </div>
  );
}

function Home({
  go,
  openDocuments,
  openPublication,
  publications,
  submitted,
  formDetail,
  evaluation,
  draft,
  review,
  upcoming,
}: {
  go: (page: Page) => void;
  review: TutorReview;
  upcoming: [string, string, string, string][];
  openDocuments: () => void;
  openPublication: (id: number) => void;
  publications: Publication[];
  submitted: boolean;
  formDetail: (item: FormDetail) => void;
  evaluation?: Evaluation;
  draft: ReportDraft;
}) {
  const tasks = publications.filter((item) => !publicationComplete(item, "learner"));
  const returned = !submitted && review.status === "returned";
  const taskCount = tasks.length + (submitted ? 1 : 2);
  const progress = blocks
    .map((_, index) => blockProgress(index, evaluation))
    .reduce((a, b) => ({
      total: a.total + b.total,
      evaluated: a.evaluated + b.evaluated,
      acquired: a.acquired + b.acquired,
    }));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-bold">Bonjour Manon</h1>
        <p className="mt-1 text-[15px] text-[#5f6b76]">
          Mardi 2 décembre · {taskCount}{" "}
          {taskCount === 1 ? "action vous attend" : "actions vous attendent"}, {submitted ? 2 : 1}{" "}
          en attente d’un autre acteur
        </p>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          {!submitted && (
            <Card className="border-[#5e8370] bg-[#eaf1ed] p-6">
              <p className="text-[12px] font-bold tracking-[.06em] text-[#3f5a4c]">
                {returned ? "RENVOYÉ PAR VOTRE TUTEUR" : "REPRENDRE OÙ VOUS EN ÉTIEZ"}
              </p>
              {returned && (
                <p className="mt-2 rounded-lg bg-white px-4 py-3 text-[14px]">
                  <b>M. Messai</b> · section {review.returnSection + 1} à compléter : «{" "}
                  {review.returnComment} »
                </p>
              )}
              <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex-1">
                  <h2 className="text-[20px] font-bold">Rapport périodique d’activité n°2</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge children={returned ? "À compléter" : "Brouillon"} />
                    <span className="text-[14px] text-[#5f6b76]">
                      {draft.saved ? `Enregistré à ${draft.saved}` : "Enregistré le 28/11 à 18:42"}{" "}
                      · Section {draft.section + 1} sur 4
                    </span>
                  </div>
                  <div className="mt-3 h-2 max-w-[420px] rounded bg-[#eef0f2]">
                    <div
                      className="h-2 rounded bg-[#5e8370]"
                      style={{ width: `${(draft.section + 1) * 25}%` }}
                    />
                  </div>
                </div>
                <Button onClick={() => go("form")}>
                  {returned ? "Corriger le rapport" : "Reprendre le formulaire"}
                </Button>
              </div>
            </Card>
          )}
          <Card className="overflow-hidden">
            <div className="flex items-center px-6 py-4">
              <h2 className="text-[18px] font-bold">
                À faire <span className="ml-2 text-[14px] text-[#5f6b76]">{taskCount}</span>
              </h2>
              <button
                onClick={() => go("forms")}
                className="ml-auto flex items-center gap-1 text-[14px] font-bold text-[#5e8370]"
              >
                Voir tous mes formulaires <Icon name="chevron" size={16} />
              </button>
            </div>
            <p className="bg-[#f4f6f7] px-6 py-2 text-[12px] font-bold text-[#5f6b76]">
              MES ACTIONS
            </p>
            {!submitted && (
              <TaskRow
                title="Rapport périodique d’activité n°2"
                detail={
                  returned
                    ? `Renvoyé par M. Messai · section ${review.returnSection + 1} à compléter`
                    : "Carnet M2 CIM 2026/2027 · Échéance 05/12/2026 (dans 3 jours)"
                }
                status={returned ? "À compléter" : "Brouillon"}
                action={returned ? "Corriger" : "Compléter"}
                onClick={() => go("form")}
              />
            )}
            <RecipientRows items={tasks} role="learner" open={openPublication} />
            <TaskRow
              title="Conditions d’utilisation mises à jour"
              detail="Version du 15/11/2026 · Acceptation requise"
              status="À compléter"
              action="Consulter"
            />
            <p className="bg-[#f4f6f7] px-6 py-2 text-[12px] font-bold text-[#5f6b76]">
              EN ATTENTE D’UN AUTRE ACTEUR
            </p>
            {submitted && (
              <TaskRow
                title={reportTitle}
                detail={
                  review.status === "visa"
                    ? `Visé par M. Messai à ${review.visaTime} · visa attendu de S. Nardone (école)`
                    : "Visa attendu de M. Messai (tuteur entreprise)"
                }
                status="En attente"
                clock
                onClick={() => go("success")}
              />
            )}
            <TaskRow
              title="Bilan d’alternance"
              detail="Visa attendu de M. Messai (tuteur entreprise)"
              status="En attente"
              clock
              onClick={() => formDetail("balance")}
            />
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="p-6">
            <div className="mb-3 flex items-center">
              <h2 className="font-bold">Prochaines échéances</h2>
              <span className="ml-auto">
                <Icon name="calendar" size={18} />
              </span>
            </div>
            {(
              [
                ["05", "DÉC", "Rapport périodique n°2", "Vous · à compléter"],
                ["12", "DÉC", "Visite en entreprise n°2", "École et tuteur"],
                ["19", "DÉC", "Évaluation de mi-parcours", "Tuteur · à renseigner"],
                ...upcoming,
              ] as [string, string, string, string][]
            ).map(([date, month, title, sub]) => (
              <div key={title + date} className="flex items-center gap-3 py-1.5">
                <span className="flex size-12 flex-col items-center justify-center rounded-md bg-[#eaf1ed] font-bold text-[#3f5a4c]">
                  {date}
                  <small className="text-[9px]">{month}</small>
                </span>
                <span>
                  <b className="block text-[14px]">{title}</b>
                  <small className="text-[#5f6b76]">{sub}</small>
                </span>
              </div>
            ))}
            <button onClick={outOfScope} className="mt-3 text-[14px] font-bold text-[#5e8370]">
              Voir le calendrier ›
            </button>
          </Card>
          <Card className="p-6">
            <h2 className="mb-3 font-bold">Raccourcis</h2>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["book", "Mon carnet", () => go("book")],
                  ["file", "Mes formulaires", () => go("forms")],
                  ["clip", "Documents", openDocuments],
                  ["message", "Messagerie", outOfScope],
                ] as const
              ).map(([icon, label, action]) => (
                <button
                  key={label}
                  onClick={action}
                  className="flex flex-col gap-2 rounded-lg border border-[#dde2e6] p-4 text-left text-[13px] font-bold hover:bg-[#f4f6f7]"
                >
                  <Icon name={icon} size={icon === "clip" ? 22 : 20} />
                  {label}
                </button>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="font-bold">Mon suivi</h2>
            <p className="mt-2 text-[13px] text-[#5f6b76]">
              Compétences : {progress.evaluated} critères évalués sur {progress.total}, dont{" "}
              {progress.acquired} acquis
            </p>
            <div className="mt-2 h-2 rounded bg-[#eef0f2]">
              <div
                className="h-2 rounded bg-[#5e8370]"
                style={{ width: `${(progress.evaluated / progress.total) * 100}%` }}
              />
            </div>
            <p className="mt-3 text-[12px] text-[#5f6b76]">
              Contrat d’apprentissage · 01/09/2026 → 30/09/2027
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

type ReportDraft = {
  section: number;
  checks: boolean[];
  level: string;
  answers: string[];
  attachment: File | null;
  saved: string;
};
const reportSections = [
  "Missions réalisées",
  "Compétences mobilisées",
  "Difficultés et besoins",
  "Bilan et objectifs",
];
const initialDraft: ReportDraft = {
  section: 1,
  checks: [true, true, false],
  level: "En cours",
  saved: "",
  attachment: null,
  answers: [
    "Refonte de la page d’accueil du site client ; préparation des visuels pour la campagne de décembre ; participation aux réunions de suivi projet.",
    "J’ai intégré les vidéos de présentation produit dans la nouvelle page d’accueil du site client, en préparant des versions compressées pour mobile et en ajoutant les sous-titres.",
    "Besoin d’un accompagnement sur l’optimisation des performances vidéo ; demande de formation interne suggérée.",
    "Objectif de janvier : livrer le module d’animation interactive et le présenter lors de la visite en entreprise.",
  ],
};
const currentTime = () =>
  new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const reviewText = (draft: ReportDraft, index: number) =>
  index === 1
    ? `${draft.checks.filter(Boolean).length} compétence(s) cochée(s) · Niveau : ${draft.level}\n${draft.answers[index]}${draft.attachment ? `\nPièce jointe : ${draft.attachment.name}` : ""}`
    : draft.answers[index];

function FormPage({
  go,
  draft,
  update,
  review,
}: {
  go: (page: Page) => void;
  draft: ReportDraft;
  update: (next: Partial<ReportDraft>) => void;
  review: TutorReview;
}) {
  const { checks, level, section, answers, attachment, saved } = draft;
  const text = answers[section];
  const [error, setError] = useState("");
  const [attachmentError, setAttachmentError] = useState("");
  const openSection = (target: number) => {
    update({ section: target });
    setError("");
    window.scrollTo({ top: 0 });
  };
  const next = () => {
    const invalid = (index: number) =>
      !answers[index].trim() || (index === 1 && (!checks.some(Boolean) || !level));
    if (invalid(section)) {
      setError("Renseignez tous les champs obligatoires de cette section.");
      return;
    }
    if (section < 3) return openSection(section + 1);
    const missing = answers.findIndex((_, index) => invalid(index));
    if (missing !== -1) {
      openSection(missing);
      setError("Renseignez tous les champs obligatoires de cette section.");
      return;
    }
    update({ saved: currentTime() });
    go("review");
  };
  return (
    <div className="space-y-5">
      <p className="text-[13px]">
        <button onClick={() => go("forms")} className="font-bold text-[#5e8370]">
          Mes formulaires
        </button>
        <span className="mx-3">/</span>
        <span className="text-[#5f6b76]">Rapport périodique d’activité n°2</span>
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <h1 className="text-[26px] font-bold">Rapport périodique d’activité n°2</h1>
          <p className="text-[14px] text-[#5f6b76]">
            Carnet M2 CIM 2026/2027 · Période 2 (01/11 → 30/11) · À transmettre avant le 05/12/2026
          </p>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-[#e3f3e8] px-3 py-2 text-[13px] font-bold text-[#1e7a3a]">
          <Icon name="check" size={16} />
          Brouillon enregistré à {saved || "14:32"}
        </span>
      </div>
      {review.status === "returned" && (
        <div className="rounded-lg border border-[#f0c36d] bg-[#fdf0d5] px-5 py-4 text-[14px] text-[#5c3a00]">
          <b className="block">
            Renvoyé par M. Messai (tuteur) · section {review.returnSection + 1} «{" "}
            {reportSections[review.returnSection]} » à compléter
          </b>
          <p className="mt-1">« {review.returnComment} »</p>
          <p className="mt-1 text-[13px]">
            Corrigez puis transmettez à nouveau : le rapport reviendra dans l’« À faire » de votre
            tuteur.
          </p>
        </div>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[240px_1fr_280px]">
        <Card className="p-4">
          <p className="mb-2 text-[11px] font-bold text-[#5f6b76]">SECTIONS</p>
          {reportSections.map((title, i) => (
            <button
              type="button"
              key={title}
              aria-current={i === section ? "step" : undefined}
              onClick={() => openSection(i)}
              className={`flex w-full gap-3 rounded-lg p-2.5 text-left ${i === section ? "bg-[#eaf1ed]" : "hover:bg-[#f4f6f7]"}`}
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${i <= section ? "bg-[#5e8370] text-white" : "bg-[#eef0f2] text-[#5f6b76]"}`}
              >
                {i + 1}
              </span>
              <span>
                <b className={`block text-[14px] ${i === section ? "text-[#3f5a4c]" : ""}`}>
                  {title}
                </b>
                <small className="text-[#5f6b76]">
                  {i === section
                    ? "En cours"
                    : i < section && answers[i].trim()
                      ? "Complétée"
                      : "À vérifier"}
                </small>
              </span>
            </button>
          ))}
        </Card>
        <Card className="space-y-6 p-5 md:p-7">
          <div>
            <p className="text-[11px] font-bold text-[#5e8370]">SECTION {section + 1} SUR 4</p>
            <h2 className="mt-1 text-[20px] font-bold">{reportSections[section]}</h2>
            <p className="mt-1 text-[14px] leading-5 text-[#5f6b76]">
              {section === 1 &&
                "Décrivez les compétences du bloc 2 que vous avez mises en œuvre en entreprise ce mois-ci. "}
              Les champs marqués * sont obligatoires pour transmettre.
            </p>
          </div>
          {section === 1 && (
            <>
              <fieldset>
                <legend className="mb-2 text-[15px] font-bold">
                  Quelles compétences avez-vous mobilisées ? *
                </legend>
                {[
                  "Intégrer des contenus multimédias dans une interface",
                  "Optimiser des médias pour le web",
                  "Développer une animation interactive",
                ].map((x, i) => (
                  <label
                    className="mb-2 flex cursor-pointer items-center gap-2.5 text-[14px]"
                    key={x}
                  >
                    <input
                      type="checkbox"
                      checked={checks[i]}
                      onChange={() => {
                        update({ checks: checks.map((c, j) => (i === j ? !c : c)) });
                        setError("");
                      }}
                      className="size-5 accent-[#5e8370]"
                    />
                    {x}
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend className="mb-2 text-[15px] font-bold">
                  Votre niveau de maîtrise : « Intégrer des contenus multimédias » *
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {["Non acquis", "En cours", "Acquis", "Maîtrisé"].map((x) => (
                    <button
                      type="button"
                      onClick={() => {
                        update({ level: x });
                        setError("");
                      }}
                      aria-pressed={level === x}
                      key={x}
                      className={`rounded-md border px-3 py-2.5 text-[14px] ${level === x ? "border-[#5e8370] bg-[#eaf1ed] font-bold text-[#3f5a4c]" : "border-[#dde2e6]"}`}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[12px] text-[#5f6b76]">
                  Échelle définie par votre école · votre tuteur donnera aussi son évaluation,
                  affichée séparément.
                </p>
              </fieldset>
            </>
          )}
          <label className="block text-[15px] font-bold">
            {section === 1 ? "Décrivez une situation concrète" : reportSections[section]} *
            <textarea
              value={text}
              onChange={(event) => {
                update({
                  answers: answers.map((answer, i) =>
                    i === section ? event.target.value : answer,
                  ),
                });
                setError("");
              }}
              maxLength={1000}
              className="mt-2 h-28 w-full resize-none rounded-md border border-[#5e8370] p-3 text-[14px] font-normal outline-none"
            />
            <span className="block text-right text-[11px] font-normal text-[#5f6b76]">
              {text.length} / 1 000 caractères
            </span>
          </label>
          {section === 1 && (
            <div>
              <label className="block text-[15px] font-bold">
                Pièce jointe (facultatif)
                <span className="mt-2 flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-[#dde2e6] p-3 text-[13px] font-normal text-[#5f6b76]">
                  <Icon name="upload" size={20} />
                  {attachment
                    ? "Remplacer le fichier"
                    : "Ajouter un fichier (PDF, image · 10 Mo max)"}
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (!file) return;
                      if (
                        file.size > 10 * 1024 * 1024 ||
                        (file.type !== "application/pdf" && !file.type.startsWith("image/"))
                      ) {
                        setAttachmentError("Choisissez un PDF ou une image de 10 Mo maximum.");
                        return;
                      }
                      update({ attachment: file });
                      setAttachmentError("");
                    }}
                  />
                </span>
              </label>
              {attachment && (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[13px]">
                  <span className="break-all">{attachment.name}</span>
                  <button
                    type="button"
                    className="font-bold text-[#5e8370]"
                    onClick={() => {
                      update({ attachment: null });
                      setAttachmentError("");
                    }}
                  >
                    Retirer la pièce jointe
                  </button>
                </div>
              )}
              {attachmentError && (
                <InlineError id="attachment-error">{attachmentError}</InlineError>
              )}
            </div>
          )}
          {error && <InlineError id="report-error">{error}</InlineError>}
          <div className="flex flex-wrap justify-between gap-3 border-t border-[#dde2e6] pt-5">
            {section > 0 && (
              <Button variant="quiet" onClick={() => openSection(section - 1)}>
                Précédent
              </Button>
            )}
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => update({ saved: currentTime() })}>
                Enregistrer le brouillon
              </Button>
              <Button onClick={next}>
                {section === 3 ? "Vérifier avant de transmettre" : "Suivant"}
              </Button>
            </div>
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-bold">Circuit de validation</h2>
            {[
              ["Vous", "Apprenante · Compléter et transmettre", "Brouillon"],
              ["M.-L. Messai", "Tuteur entreprise · Lire et viser", "En attente"],
              ["S. Nardone", "Référente école · Lire et viser", "En attente"],
            ].map(([n, d, s]) => (
              <div className="mt-4 flex gap-2" key={n}>
                <span className="flex size-7 items-center justify-center rounded-full bg-[#eaf1ed]">
                  <Icon name="user" size={16} />
                </span>
                <span>
                  <b className="block text-[13px]">{n}</b>
                  <small className="block text-[#5f6b76]">{d}</small>
                  <StatusBadge>{s as Status}</StatusBadge>
                </span>
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <h2 className="font-bold">Besoin d’aide ?</h2>
            <p className="mt-2 text-[13px] text-[#5f6b76]">
              Consultez les consignes de votre école ou écrivez à votre référente.
            </p>
            <button onClick={outOfScope} className="mt-3 text-[13px] font-bold text-[#5e8370]">
              Voir les consignes ›
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Review({
  go,
  draft,
  edit,
  saveAndQuit,
  submit,
}: {
  go: (page: Page) => void;
  draft: ReportDraft;
  edit: (section: number) => void;
  saveAndQuit: () => void;
  submit: () => void;
}) {
  const [confirmed, setConfirmed] = useState(true);
  return (
    <div className="space-y-5">
      <p className="text-[13px]">
        <button onClick={() => go("forms")} className="font-bold text-[#5e8370]">
          Mes formulaires
        </button>
        <span className="mx-3">/</span>
        <button onClick={() => go("form")} className="font-bold text-[#5e8370]">
          Rapport périodique d’activité n°2
        </button>
        <span className="mx-3">/</span>
        <span className="text-[#5f6b76]">Récapitulatif</span>
      </p>
      <div className="flex flex-wrap items-center">
        <div className="flex-1">
          <h1 className="text-[26px] font-bold">Vérifier avant de transmettre</h1>
          <p className="text-[14px] text-[#5f6b76]">
            Rapport périodique d’activité n°2 · Les 4 sections sont complètes. Relisez vos réponses
            avant l’envoi.
          </p>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-[#e3f3e8] px-3 py-2 text-[13px] font-bold text-[#1e7a3a]">
          <Icon name="check" size={16} />
          Brouillon enregistré à {draft.saved}
        </span>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          {reportSections.map((title, index) => (
            <div className="flex gap-4 border-b border-[#dde2e6] p-5" key={title}>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#5e8370]">
                <Icon name="checkWhite" size={16} />
              </span>
              <div className="flex-1">
                <b className="text-[15px]">
                  Section {index + 1} · {title}
                </b>
                <span className="ml-2 text-[12px] font-bold text-[#1e7a3a]">Complète</span>
                <p className="mt-1 whitespace-pre-wrap text-[14px] leading-5 text-[#5f6b76]">
                  {reviewText(draft, index)}
                </p>
              </div>
              <button
                onClick={() => edit(index)}
                aria-label={`Modifier : ${title}`}
                className="flex items-start gap-1 text-[13px] font-bold text-[#5e8370]"
              >
                <Icon name="edit" size={14} />
                Modifier
              </button>
            </div>
          ))}
          <label className="flex items-center gap-3 bg-[#f4f6f7] px-5 py-4 text-[14px]">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="size-5 accent-[#5e8370]"
            />
            Je confirme que ces réponses reflètent ma période en entreprise.
          </label>
          <div className="flex flex-wrap justify-between gap-3 p-5">
            <Button variant="quiet" onClick={() => go("form")}>
              Retour au formulaire
            </Button>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={saveAndQuit}>
                Enregistrer et quitter
              </Button>
              <Button onClick={submit} disabled={!confirmed}>
                Transmettre au tuteur
              </Button>
            </div>
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-bold">Après la transmission</h2>
            {[
              ["bell", "M.-L. Messai (tuteur) est prévenu et doit viser avant le 12/12."],
              ["user", "Puis S. Nardone (référente école) vise à son tour."],
              [
                "lock",
                "Vos réponses ne sont plus modifiables, sauf si un acteur vous les renvoie.",
              ],
            ].map(([icon, t]) => (
              <div className="mt-4 flex gap-3 text-[13px]" key={t}>
                <Icon
                  name={icon as keyof typeof icons}
                  size={icon === "bell" ? 20 : icon === "user" ? 16 : 18}
                />
                <p>{t}</p>
              </div>
            ))}
          </Card>
          <div className="rounded-lg bg-[#e6edfb] p-4 text-[13px] text-[#1f4fb8]">
            ⓘ Transmettre ≠ signer. Le visa de chaque acteur apparaîtra dans votre carnet.
          </div>
        </div>
      </div>
    </div>
  );
}

function Success({
  go,
  time,
  showReport,
}: {
  go: (page: Page) => void;
  time: string;
  showReport: () => void;
}) {
  return (
    <div className="flex justify-center py-6 md:py-16">
      <Card className="flex w-full max-w-[720px] flex-col items-center gap-6 p-6 text-center md:p-10">
        <span className="flex size-[72px] items-center justify-center rounded-full bg-[#e3f3e8]">
          <Icon name="success" size={36} />
        </span>
        <div>
          <h1 className="text-[26px] font-bold">Rapport transmis à votre tuteur</h1>
          <p className="mt-2 text-[15px] leading-6 text-[#5f6b76]">
            Rapport périodique d’activité n°2 · transmis le 02/12/2026 à {time}. Une copie est
            conservée dans votre carnet pendant la démonstration.
          </p>
        </div>
        <div className="flex w-full flex-col items-center gap-2 sm:flex-row">
          {[
            ["Vous", "Apprenante", "Terminé"],
            ["M.-L. Messai", "Tuteur · visa", "À viser"],
            ["S. Nardone", "École · visa", "En attente"],
          ].map(([n, role, status], i) => (
            <div className="contents" key={n}>
              <div
                className={`flex flex-1 flex-col items-center gap-1.5 rounded-lg border p-4 ${i === 0 ? "border-[#1e7a3a] bg-[#e3f3e8]" : "border-[#dde2e6]"}`}
              >
                <b>{n}</b>
                <small className="text-[#5f6b76]">{role}</small>
                <StatusBadge>{status as Status}</StatusBadge>
              </div>
              {i < 2 && <Icon name="arrow" size={18} />}
            </div>
          ))}
        </div>
        <div className="flex w-full gap-3 rounded-lg bg-[#f4f6f7] p-4 text-left">
          <Icon name="notify" />
          <div>
            <b className="text-[14px]">Prochaine contribution attendue</b>
            <p className="mt-1 text-[13px] leading-5 text-[#5f6b76]">
              M.-L. Messai doit viser ce rapport avant le 12/12/2026. La transmission est simulée
              dans ce prototype.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={showReport}>
            Voir dans mon carnet
          </Button>
          <Button onClick={() => go("home")}>Retour à l’accueil</Button>
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [role, setRole] = useState<Role>("learner");
  const [learner, setLearner] = useState<Learner>(learners[0]);
  const [bookTab, setBookTab] = useState<BookTab>("Synthèse");
  const [bookBack, setBookBack] = useState<Page>("home");
  const [query, setQuery] = useState("");
  const [schoolPromotion, setSchoolPromotion] = useState("");
  const [monitorPromotion, setMonitorPromotion] = useState(defaultPromotion);
  const [evaluation, setEvaluation] = useState<Evaluation>();
  const [visits, setVisits] = useState<Partial<Record<Learner["id"], Visit>>>({});
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [setups, setSetups] = useState<PromotionSetup[]>([firstSetup]);
  const [publications, setPublications] = useState<Publication[]>([starterPublication]);
  const [publicationId, setPublicationId] = useState<number>();
  const [publicationBack, setPublicationBack] = useState<Page>("communication");
  const [draft, setDraft] = useState(initialDraft);
  const [submitted, setSubmitted] = useState("");
  const [review, setReview] = useState<TutorReview>(initialTutorReview);
  const [models, setModels] = useState<QuestionnaireModel[]>(initialModels);
  const [plans, setPlans] = useState<QuestionnairePlan[]>([]);
  const [detail, setDetail] = useState<FormDetail>("past");
  const [detailBack, setDetailBack] = useState<Page>("forms");
  const [carnetItems, setCarnetItems] = useState<CarnetItem[]>(initialCarnetItems);
  const [carnetBack, setCarnetBack] = useState<Page>("home");
  const [carnetTarget, setCarnetTarget] = useState<{
    itemId?: string;
    edit?: boolean;
    key: number;
  }>({
    key: 0,
  });
  const [carnetLastUpdate, setCarnetLastUpdate] = useState("");
  const [readNotifications, setReadNotifications] = useState<
    Partial<Record<Role, Record<string, number>>>
  >({});
  const [notificationUpdates, setNotificationUpdates] = useState<{
    sequence: number;
    revisions: Record<string, number>;
  }>({ sequence: 0, revisions: {} });

  const recordNotificationUpdate = (...ids: string[]) =>
    setNotificationUpdates(({ sequence, revisions }) => ({
      sequence: sequence + 1,
      revisions: {
        ...revisions,
        ...Object.fromEntries(ids.map((id) => [id, sequence + 1])),
      },
    }));

  const navigate = (next: Page) => {
    setPage(next);
    window.scrollTo({ top: 0 });
  };
  const switchRole = (next: Role) => {
    setRole(next);
    setLearner(learners[0]);
    setBookTab("Synthèse");
    navigate(startPage[next]);
  };
  const openBook = (person: Learner, tab: BookTab, back: Page) => {
    setLearner(person);
    setBookTab(tab);
    setBookBack(back);
    navigate("book");
  };
  const openCarnetManager = (itemId?: string, startInEditMode = false) => {
    if (page !== "carnet-manager") setCarnetBack(page);
    setCarnetTarget((current) => ({
      itemId,
      edit: startInEditMode,
      key: current.key + 1,
    }));
    navigate("carnet-manager");
  };
  const statusForActor = (actorId: ActorId): ValidationStatus => {
    const entries = carnetItems
      .filter((item) => item.visible)
      .flatMap((item) => item.validations.filter((v) => v.actorId === actorId));
    if (entries.some((v) => v.status === "overdue")) return "overdue";
    if (entries.some((v) => v.status === "pending")) return "pending";
    if (entries.some((v) => v.status === "validated")) return "validated";
    return "none";
  };
  const currentActor = roleToActor[role];
  const go = (next: Page) => {
    if (next === "book") return openBook(learners[0], "Synthèse", startPage[role]);
    navigate(next === "form" && submitted ? "success" : next);
  };
  const showDetail = (value: FormDetail) => {
    setDetail(value);
    setDetailBack(page);
    navigate("detail");
  };
  const updateDraft = (change: Partial<ReportDraft>) =>
    setDraft((current) => ({ ...current, ...change }));
  const recipientItems = publications.filter(
    (item) => item.date <= demoDate && isForRecipient(item, role),
  );
  const markPublication = (id: number, action: "read" | "visa" | "acceptance") => {
    if (role === "admin") return;
    setPublications((items) =>
      items.map((item) => {
        if (
          item.id !== id ||
          item.date > demoDate ||
          !isForRecipient(item, role) ||
          (action === "visa" && !item.visa.includes(role)) ||
          (action === "acceptance" && !item.acceptance.includes(role))
        )
          return item;
        const progress = item.progress[role] ?? { read: false, visa: false, acceptance: false };
        return { ...item, progress: { ...item.progress, [role]: { ...progress, [action]: true } } };
      }),
    );
  };
  const openPublication = (id: number) => {
    if (!recipientItems.some((item) => item.id === id)) return;
    setPublicationId(id);
    setPublicationBack(page);
    markPublication(id, "read");
    navigate("publication");
  };
  const activePublication = recipientItems.find((item) => item.id === publicationId);
  const notificationRevision = (id: string) => notificationUpdates.revisions[id] ?? 0;
  const markNotificationsRead = (ids: string[]) =>
    setReadNotifications((current) => ({
      ...current,
      [role]: {
        ...current[role],
        ...Object.fromEntries(ids.map((id) => [id, notificationRevision(id)])),
      },
    }));
  const notifications: NotificationItem[] =
    role === "admin"
      ? []
      : recipientItems.map((item) => ({
          id: `publication:${item.id}`,
          category: "message",
          title: item.title,
          description: `${dateLabel(item.date)} · ${publicationComplete(item, role) ? "Consultée" : `${publicationAction(item, role)} l’information`}`,
          read: item.progress[role]?.read,
          open: () => openPublication(item.id),
        }));
  const manon = learners[0];
  if (role === "learner") {
    notifications.push(
      {
        id: submitted ? "report:sent" : "report:draft",
        category: "report",
        title: reportTitle,
        description: submitted
          ? "Transmis à votre tuteur · Visa en attente"
          : "Brouillon à reprendre · Échéance le 05/12/2026",
        open: () => go("form"),
      },
      {
        id: "account:terms",
        category: "account",
        title: "Conditions d’utilisation mises à jour",
        description: "Version du 15/11/2026 · Acceptation demandée",
        open: outOfScope,
      },
    );
  }
  if (role === "learner" || role === "school") {
    const visit = visits.manon;
    notifications.push({
      id: visit ? "visit:saved" : "visit:upcoming",
      category: "visit",
      title: visit ? "Compte rendu de visite enregistré" : visitTitle,
      description: visit
        ? `${dateLabel(visit.date)} · ${manon.name} · Visa en attente`
        : `12/12/2026 · ${role === "school" ? "Compte rendu à renseigner" : "Visite avec l’école et votre tuteur"}`,
      read: role === "learner" && !visit,
      open: () => {
        setLearner(manon);
        setBookTab("Historique");
        setBookBack(startPage[role]);
        navigate("visit");
      },
    });
    for (const absence of absences) {
      const person = learners.find(({ id }) => id === absence.learnerId);
      if (!person || (role === "learner" && person.id !== manon.id)) continue;
      notifications.push({
        id: `absence:${absence.id}`,
        category: "absence",
        title: "Absence enregistrée",
        description: `${person.name} · Du ${dateLabel(absence.from)} au ${dateLabel(absence.to)}`,
        open: () => openBook(person, "Présence", startPage[role]),
      });
    }
  }
  if (role === "tutor" || (role === "learner" && evaluation)) {
    notifications.push({
      id: evaluation ? "evaluation:saved" : "evaluation:assigned",
      category: "evaluation",
      title: evaluation
        ? "Évaluation des compétences enregistrée"
        : "Évaluation des compétences à compléter",
      description: "Manon Clair · Bloc 2 · Période 2",
      open: () => (role === "tutor" ? go("evaluation") : openBook(manon, "Compétences", "home")),
    });
  }
  if (role === "tutor" && submitted && review.status === "pending") {
    notifications.push({
      id: "report:received",
      category: "report",
      title: "Rapport n°2 de Manon à viser",
      description: `Transmis le 02/12 à ${submitted} · ouvrir le rapport`,
      open: () => navigate("tutor-report"),
    });
  }
  if (role === "learner" && review.status === "visa" && submitted) {
    notifications.push({
      id: "report:visa",
      category: "report",
      title: "Rapport visé par votre tuteur",
      description: `${reportTitle} · visé par M. Messai à ${review.visaTime}`,
      open: () => navigate("success"),
    });
  }
  if (role === "learner" && review.status === "returned") {
    notifications.push({
      id: "report:returned",
      category: "report",
      title: "Rapport renvoyé par votre tuteur",
      description: `Section ${review.returnSection + 1} à compléter · « ${review.returnComment} »`,
      open: () => navigate("form"),
    });
  }
  if (role === "school" && review.status === "returned" && review.notifySchool) {
    notifications.push({
      id: "report:returned-school",
      category: "report",
      title: "Rapport de Manon renvoyé par le tuteur",
      description: `Section ${review.returnSection + 1} à compléter · ${reportTitle}`,
      open: () => openBook(manon, "Formulaires et bilans", "school-books"),
    });
  }
  if (role === "school" && review.status === "visa") {
    notifications.push({
      id: "report:visa-school",
      category: "report",
      title: "Rapport de Manon à viser",
      description: `Visé par M. Messai à ${review.visaTime} · votre visa est attendu`,
      open: () => openBook(manon, "Formulaires et bilans", "school-books"),
    });
  }
  if (role === "school") {
    for (const invitation of invitations) {
      const person = learners.find(({ id }) => id === invitation.learnerId);
      if (!person) continue;
      notifications.push({
        id: `invitation:${person.id}:${invitation.email}`,
        category: "invitation",
        title: "Invitation en attente d’activation",
        description: `${person.name} · ${invitation.role}`,
        open: () => openBook(person, "Interlocuteurs", "school-books"),
      });
    }
  }
  if (role === "admin") {
    for (const setup of setups) {
      if (setup === firstSetup) continue;
      notifications.push({
        id: `setup:${setup.id}`,
        category: "administration",
        title: "Promotion enregistrée",
        description: `${setup.name} · ${setup.level}`,
        open: outOfScope,
      });
    }
  }
  if (carnetLastUpdate && canManageCarnet(role)) {
    notifications.push({
      id: "carnet:updated",
      category: "evaluation",
      title: "Carnet mis à jour",
      description: carnetLastUpdate,
      open: () => openCarnetManager(),
    });
  }
  const orderedNotifications = notifications
    .map((item) => ({
      ...item,
      read: item.read || readNotifications[role]?.[item.id] === notificationRevision(item.id),
    }))
    .sort((a, b) => notificationRevision(b.id) - notificationRevision(a.id));
  const recipientTasks =
    role === "school" || role === "tutor"
      ? recipientItems.filter((item) => !publicationComplete(item, role))
      : [];
  const taskCard = role !== "learner" && role !== "admin" && !!recipientTasks.length && (
    <Card className="overflow-hidden">
      <h2 className="px-6 py-4 font-bold">À faire · Informations ciblées</h2>
      <RecipientRows items={recipientTasks} role={role} open={openPublication} />
    </Card>
  );
  const monthLabels = ["JAN", "FÉV", "MAR", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];
  const upcomingFor = (audience: "learner" | "tutor") =>
    plans
      .filter((plan) => plan.promotion === defaultPromotion && plan.audience.includes(audience))
      .map((plan): [string, string, string, string] => {
        const [, month, day] = plan.deadline.split("-");
        return [
          day,
          monthLabels[Number(month) - 1],
          plan.title,
          `${audience === "learner" ? "Vous" : "Manon Clair"} · ouvre le ${dateLabel(plan.opening).slice(0, 5)}`,
        ];
      });
  const reportSectionTexts = reportSections.map((title, index) => ({
    title,
    text: reviewText(draft, index),
  }));
  const reportNote =
    review.status === "returned"
      ? `Renvoyé par le tuteur · section ${review.returnSection + 1} à compléter`
      : submitted && review.status === "visa"
        ? `Visé par le tuteur à ${review.visaTime} · visa école attendu`
        : undefined;
  const reportSnapshot = reportSections
    .map((title, index) => `${title}\n${reviewText(draft, index)}`)
    .join("\n\n");
  let content: React.ReactNode;
  switch (page) {
    case "home":
      content = (
        <Home
          go={go}
          draft={draft}
          openDocuments={() => openBook(learners[0], "Documents", "home")}
          openPublication={openPublication}
          publications={recipientItems}
          submitted={!!submitted}
          formDetail={showDetail}
          evaluation={evaluation}
          review={review}
          upcoming={upcomingFor("learner")}
        />
      );
      break;
    case "forms":
      content = (
        <Forms
          submitted={!!submitted}
          reportNote={reportNote}
          returned={review.status === "returned"}
          items={recipientItems}
          report={() => go("form")}
          detail={showDetail}
          publication={openPublication}
        />
      );
      break;
    case "form":
      content = <FormPage go={go} draft={draft} update={updateDraft} review={review} />;
      break;
    case "review":
      content = (
        <Review
          go={go}
          draft={draft}
          edit={(section) => {
            updateDraft({ section });
            go("form");
          }}
          saveAndQuit={() => {
            updateDraft({ saved: currentTime() });
            go("home");
          }}
          submit={() => {
            setSubmitted(currentTime());
            setReview((current) => ({ ...current, status: "pending" }));
            recordNotificationUpdate("report:sent", "report:received");
            go("success");
          }}
        />
      );
      break;
    case "success":
      content = (
        <Success
          go={go}
          time={submitted}
          showReport={() => openBook(learners[0], "Documents", "home")}
        />
      );
      break;
    case "detail": {
      const item = formDetails[detail];
      content = (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => navigate(detailBack)}
            className="text-[14px] font-bold text-[#5e8370]"
          >
            ‹ Retour
          </button>
          <Heading title={item.title} description={item.period} />
          <Card className="space-y-3 p-6">
            <StatusBadge>{item.status}</StatusBadge>
            <p>{item.description}</p>
          </Card>
        </div>
      );
      break;
    }
    case "book":
      content = (
        <Book
          key={learner.id}
          learner={learner}
          role={role}
          tab={bookTab}
          onTab={setBookTab}
          evaluation={learner.id === "manon" ? evaluation : undefined}
          visit={visits[learner.id]}
          invitations={
            role === "school" ? invitations.filter((item) => item.learnerId === learner.id) : []
          }
          absences={absences.filter((item) => item.learnerId === learner.id)}
          onInvite={(item) => {
            setInvitations((items) => [...items, item]);
            recordNotificationUpdate(`invitation:${item.learnerId}:${item.email}`);
          }}
          onBack={() => navigate(bookBack)}
          backLabel={
            bookBack === "absences"
              ? "Absences"
              : bookBack === "monitoring"
                ? "Suivi et pilotage"
                : bookBack === "school-books"
                  ? "Carnets suivis"
                  : bookBack === "tutor-forms"
                    ? "Formulaires"
                    : "Accueil"
          }
          onVisit={() => navigate("visit")}
          onReport={() => go("form")}
          onFormDetail={showDetail}
          submitted={!!submitted}
          reportSnapshot={reportSnapshot}
          reportNote={reportNote}
          onTutorReport={role === "tutor" ? () => navigate("tutor-report") : undefined}
          photos={initialProfilePhotos}
          learnerValidationStatus={statusForActor("learner")}
          onOpenCarnetManager={openCarnetManager}
        />
      );
      break;
    case "carnet-manager":
      content = (
        <CarnetManager
          key={carnetTarget.key}
          items={carnetItems}
          onSaveItems={(next, reason) => {
            setCarnetItems(next);
            setCarnetLastUpdate(reason);
            recordNotificationUpdate("carnet:updated");
          }}
          role={role}
          learnerName={learners[0].name}
          promotion={learners[0].promotion}
          photos={initialProfilePhotos}
          initialItemId={carnetTarget.itemId}
          initialEditMode={carnetTarget.edit}
          onBack={() => navigate(carnetBack)}
          backLabel={
            carnetBack === "book"
              ? role === "learner"
                ? "Mon carnet"
                : `Carnet de ${learner.name}`
              : carnetBack === "home"
                ? "Accueil"
                : "Retour"
          }
        />
      );
      break;
    case "school-books":
      content = (
        <div className="space-y-5">
          <FollowedBooks
            query={query}
            promotion={schoolPromotion}
            setQuery={setQuery}
            setPromotion={setSchoolPromotion}
            open={(person) => openBook(person, "Formulaires et bilans", "school-books")}
          />
          {taskCard}
        </div>
      );
      break;
    case "visit":
      content = (
        <VisitReport
          learner={learner}
          visit={visits[learner.id]}
          editable={role === "school"}
          save={(item) => {
            setVisits((items) => ({ ...items, [learner.id]: item }));
            recordNotificationUpdate("visit:saved");
            setBookTab("Historique");
          }}
          back={() => navigate("book")}
        />
      );
      break;
    case "monitoring":
    case "absences":
      content = (
        <Monitoring
          list={page === "absences"}
          goToList={(show) => navigate(show ? "absences" : "monitoring")}
          promotion={monitorPromotion}
          changePromotion={setMonitorPromotion}
          items={absences}
          add={(item) => {
            const id = (absences[0]?.id ?? 0) + 1;
            setAbsences((items) => [{ ...item, id }, ...items]);
            recordNotificationUpdate(`absence:${id}`);
          }}
          openBook={(person) =>
            openBook(person, page === "absences" ? "Présence" : "Formulaires et bilans", page)
          }
          visitSaved={!!visits.manon}
        />
      );
      break;
    case "tutor-forms":
      content = (
        <div className="space-y-5">
          <TutorForms
            report={
              submitted || review.status === "returned" ? (
                <TaskRow
                  title={`${reportTitle} · Période 2`}
                  detail={
                    review.status === "pending"
                      ? `Transmis le 02/12 à ${submitted} · visa demandé avant le 12/12/2026`
                      : review.status === "visa"
                        ? `Visé par vous à ${review.visaTime} · visa école attendu`
                        : `Renvoyé à Manon à ${review.returnTime} · correction attendue`
                  }
                  status={
                    review.status === "pending" ? "À viser" : review.status === "visa" ? "Visé" : "En attente"
                  }
                  action={review.status === "pending" ? "Lire et viser" : "Consulter"}
                  onClick={() => navigate("tutor-report")}
                />
              ) : undefined
            }
            evaluation={evaluation}
            open={() => go("evaluation")}
            book={() => go("book")}
          />
          {taskCard}
        </div>
      );
      break;
    case "evaluation":
      content = (
        <TutorEvaluation
          evaluation={evaluation}
          save={(item) => {
            setEvaluation(item);
            recordNotificationUpdate("evaluation:saved");
          }}
          back={() => go("tutor-forms")}
          book={() => openBook(learners[0], "Compétences", "tutor-forms")}
        />
      );
      break;
    case "tutor-home":
      content = (
        <TutorHome
          submitted={submitted}
          review={review}
          evaluationDone={!!evaluation}
          openReport={() => navigate("tutor-report")}
          openEvaluation={() => go("evaluation")}
          openBook={() => openBook(learners[0], "Synthèse", "tutor-home")}
          extra={taskCard}
          upcoming={upcomingFor("tutor")}
        />
      );
      break;
    case "tutor-report":
      content = (
        <TutorReport
          sections={reportSectionTexts}
          learnerLevel={draft.level}
          submitted={submitted}
          review={review}
          update={(next) => setReview((current) => ({ ...current, ...next }))}
          toVisa={() => navigate("tutor-visa")}
          toReturn={() => navigate("tutor-return")}
          home={() => navigate("tutor-home")}
        />
      );
      break;
    case "tutor-visa":
      content = (
        <TutorVisa
          review={review}
          back={() => navigate("tutor-report")}
          home={() => navigate("tutor-home")}
          confirm={() => {
            setReview((current) => ({ ...current, status: "visa", visaTime: currentTime() }));
            recordNotificationUpdate("report:visa", "report:visa-school");
            navigate("tutor-visa-done");
          }}
        />
      );
      break;
    case "tutor-visa-done":
      content = (
        <TutorVisaDone
          review={review}
          submitted={submitted}
          home={() => navigate("tutor-home")}
          forms={() => navigate("tutor-forms")}
        />
      );
      break;
    case "tutor-return":
      content = (
        <TutorReturn
          sections={reportSections}
          review={review}
          cancel={() => navigate("tutor-report")}
          home={() => navigate("tutor-home")}
          send={(next) => {
            setReview((current) => ({
              ...current,
              ...next,
              status: "returned",
              returnTime: currentTime(),
            }));
            setSubmitted("");
            updateDraft({ section: next.returnSection });
            recordNotificationUpdate("report:returned", "report:returned-school");
            navigate("tutor-returned");
          }}
        />
      );
      break;
    case "tutor-returned":
      content = (
        <TutorReturned
          review={review}
          sectionTitle={reportSections[review.returnSection]}
          home={() => navigate("tutor-home")}
        />
      );
      break;
    case "catalog":
      content = (
        <Questionnaires
          models={models}
          plans={plans}
          saveModel={(model) =>
            setModels((items) =>
              items.some((item) => item.id === model.id)
                ? items.map((item) => (item.id === model.id ? model : item))
                : [model, ...items],
            )
          }
          addPlan={(plan) => {
            setPlans((items) => [...items, plan]);
            recordNotificationUpdate(`plan:${plan.id}`);
          }}
          viewAsLearner={() => switchRole("learner")}
        />
      );
      break;
    case "admin":
      content = (
        <Admin
          onPlan={() => navigate("catalog")}
          items={setups}
          save={(entry) => {
            const id = entry.id || Math.max(...setups.map((item) => item.id)) + 1;
            setSetups((items) =>
              entry.id
                ? items.map((item) => (item.id === entry.id ? entry : item))
                : [...items, { ...entry, id }],
            );
            recordNotificationUpdate(`setup:${id}`);
          }}
        />
      );
      break;
    case "communication":
      content =
        role === "school" ? (
          <SchoolCommunication
            items={publications}
            openInbox={() => go("inbox")}
            publish={(item) => {
              const id = (publications[0]?.id ?? 0) + 1;
              setPublications((items) => [{ ...item, id, progress: {} }, ...items]);
              recordNotificationUpdate(`publication:${id}`);
            }}
          />
        ) : role !== "admin" ? (
          <Inbox items={recipientItems} role={role} open={openPublication} />
        ) : null;
      break;
    case "inbox":
      content = role !== "admin" && (
        <Inbox items={recipientItems} role={role} open={openPublication} />
      );
      break;
    case "publication":
      content = role !== "admin" && activePublication && (
        <ReadPublication
          item={activePublication}
          role={role}
          update={(action) => markPublication(activePublication.id, action)}
          back={() => navigate(publicationBack)}
        />
      );
      break;
  }
  return (
    <Shell
      page={page}
      role={role}
      setRole={switchRole}
      go={go}
      notifications={orderedNotifications}
      markNotificationsRead={markNotificationsRead}
      bookBack={bookBack}
      photos={initialProfilePhotos}
      actorStatus={statusForActor(currentActor)}
      onOpenCarnetManager={() => openCarnetManager()}
    >
      {content}
    </Shell>
  );
}
