import { useState } from "react";
import { blocks, dateLabel, defaultPromotion, learners, normalize, promotions } from "./caliel";
import {
  Button,
  Card,
  field,
  Heading,
  Icon,
  InlineError,
  Notice,
  StatusBadge,
  type Status,
} from "./ui";

const kinds = [
  "Texte court",
  "Texte long",
  "Choix unique",
  "Échelle de compétences",
  "Date",
  "Pièce jointe",
] as const;
type Kind = (typeof kinds)[number];
const fillers = ["Apprenant", "Tuteur entreprise", "Référent école"] as const;
type Filler = (typeof fillers)[number];
const contractTypes = ["Apprentissage", "Professionnalisation", "Stage"] as const;
const visaRoles = ["Tuteur entreprise", "Référent école", "RH entreprise"] as const;
const formationOptions = ["M2 CIM", "M1 CIM", "M1, M2 CIM"] as const;
const filterField = "min-h-10 rounded-md border border-[#dde2e6] bg-white px-3 py-2 text-[14px]";
const skillOptions = blocks.map((block, index) => `Bloc ${index + 1} · ${block.title}`);

type Question = { id: number; label: string; kind: Kind };
type Section = { id: number; title: string; who: Filler; questions: Question[] };
export type QuestionnaireModel = {
  id: number;
  title: string;
  type: string;
  modified: string;
  status: "Brouillon" | "Publié" | "Archivé";
  note?: string;
  sections: Section[];
  audience: Filler;
  formation: string;
  contracts: string[];
  visa: string[];
  skills: string[];
};
export type QuestionnairePlan = {
  id: number;
  modelId: number;
  title: string;
  promotion: string;
  period: string;
  mode: "fixed" | "reactive";
  opening: string;
  deadline: string;
  reactiveEvent: string;
  reactiveDays: number;
  alerts: string[];
  blank: boolean;
  audience: ("learner" | "tutor")[];
};

let nextId = 100;
const uid = () => ++nextId;
const q = (label: string, kind: Kind): Question => ({ id: uid(), label, kind });

export const initialModels: QuestionnaireModel[] = [
  {
    id: 1,
    title: "Bilan de mi-parcours",
    type: "Bilan",
    modified: "Aujourd’hui",
    status: "Brouillon",
    audience: "Apprenant",
    formation: "M2 CIM",
    contracts: ["Apprentissage", "Professionnalisation"],
    visa: ["Tuteur entreprise", "Référent école"],
    skills: [skillOptions[1]],
    sections: [
      {
        id: uid(),
        title: "Missions réalisées",
        who: "Apprenant",
        questions: [
          q("Décrivez vos principales missions sur la période", "Texte long"),
          q("Quel projet vous a le plus fait progresser ?", "Texte court"),
          q("Joindre un livrable (facultatif)", "Pièce jointe"),
        ],
      },
      {
        id: uid(),
        title: "Compétences mobilisées",
        who: "Apprenant",
        questions: [
          q("Positionnez-vous sur les compétences du bloc 2", "Échelle de compétences"),
          q("Décrivez une situation concrète", "Texte long"),
        ],
      },
      {
        id: uid(),
        title: "Difficultés et besoins",
        who: "Apprenant",
        questions: [
          q("Quelles difficultés avez-vous rencontrées ?", "Texte long"),
          q("De quel accompagnement auriez-vous besoin ?", "Texte court"),
        ],
      },
      {
        id: uid(),
        title: "Avis du tuteur",
        who: "Tuteur entreprise",
        questions: [
          q("Appréciation générale de la période", "Choix unique"),
          q("Points forts observés", "Texte long"),
          q("Axes de progression", "Texte long"),
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Rapport périodique d’activité",
    type: "Rapport",
    modified: "12/09/2026",
    status: "Publié",
    audience: "Apprenant",
    formation: "M1, M2 CIM",
    contracts: ["Apprentissage", "Professionnalisation"],
    visa: ["Tuteur entreprise", "Référent école"],
    skills: [skillOptions[1]],
    sections: [
      { id: uid(), title: "Missions réalisées", who: "Apprenant", questions: [q("Missions réalisées", "Texte long")] },
      {
        id: uid(),
        title: "Compétences mobilisées",
        who: "Apprenant",
        questions: [
          q("Quelles compétences avez-vous mobilisées ?", "Échelle de compétences"),
          q("Décrivez une situation concrète", "Texte long"),
          q("Pièce jointe (facultatif)", "Pièce jointe"),
        ],
      },
      { id: uid(), title: "Difficultés et besoins", who: "Apprenant", questions: [q("Difficultés et besoins", "Texte long")] },
      { id: uid(), title: "Bilan et objectifs", who: "Apprenant", questions: [q("Bilan et objectifs", "Texte long")] },
    ],
  },
  {
    id: 3,
    title: "Évaluation des compétences · bloc 2",
    type: "Évaluation",
    modified: "05/09/2026",
    status: "Publié",
    note: "Échelle à 3 niveaux · rempli par le tuteur",
    audience: "Tuteur entreprise",
    formation: "M2 CIM",
    contracts: ["Apprentissage", "Professionnalisation"],
    visa: [],
    skills: [skillOptions[1]],
    sections: [
      {
        id: uid(),
        title: "Développement multimédia",
        who: "Tuteur entreprise",
        questions: blocks[1].criteria.slice(0, 3).map((name) => q(name, "Échelle de compétences")),
      },
    ],
  },
  {
    id: 4,
    title: "Compte rendu de visite",
    type: "Visite",
    modified: "01/09/2026",
    status: "Publié",
    note: "Rempli par le référent école",
    audience: "Référent école",
    formation: "Toutes",
    contracts: ["Apprentissage", "Professionnalisation", "Stage"],
    visa: ["Tuteur entreprise"],
    skills: [],
    sections: [
      {
        id: uid(),
        title: "Visite",
        who: "Référent école",
        questions: [q("Date et type de visite", "Date"), q("Points abordés", "Texte long"), q("Bilan et suites", "Texte long")],
      },
    ],
  },
  {
    id: 5,
    title: "Questionnaire de satisfaction 2025",
    type: "Enquête",
    modified: "30/06/2026",
    status: "Archivé",
    note: "Remplacé par la version 2026",
    audience: "Apprenant",
    formation: "Toutes",
    contracts: ["Apprentissage", "Professionnalisation", "Stage"],
    visa: [],
    skills: [],
    sections: [
      {
        id: uid(),
        title: "Votre année d’alternance",
        who: "Apprenant",
        questions: [
          q("Êtes-vous satisfait de l’accompagnement de l’école ?", "Choix unique"),
          q("Êtes-vous satisfait de l’accueil en entreprise ?", "Choix unique"),
          q("Vos suggestions d’amélioration", "Texte long"),
        ],
      },
    ],
  },
];

const periods = [
  { label: "Période 2 · du 01/12/2026 au 28/02/2027", from: "2026-12-01", to: "2027-02-28" },
  { label: "Période 3 · du 01/03/2027 au 31/05/2027", from: "2027-03-01", to: "2027-05-31" },
];
const alertOptions = [
  { key: "j-7", label: "J-7 · rappel à l’apprenant", offset: -7, short: "J-7", schedule: "rappel J-7" },
  { key: "j", label: "Jour J · rappel à l’apprenant", offset: 0, short: "J", schedule: "date limite, rappel" },
  { key: "j+3", label: "J+3 · relance apprenant et tuteur", offset: 3, short: "J+3", schedule: "relance J+3" },
  { key: "school", label: "J+7 · prévenir le référent école", offset: 7, short: "référent à J+7", schedule: "alerte référent J+7", wide: true },
  { key: "hr", label: "J+7 · prévenir le RH entreprise", offset: 7, short: "RH à J+7", schedule: "alerte RH J+7", wide: true },
];
const reactiveEvents = ["la visite en entreprise", "le début du contrat", "la fin de la période"];

const addDays = (iso: string, days: number) => {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const shortDate = (iso: string) => dateLabel(iso).slice(0, 5);
const nowLabel = () =>
  new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const questionCount = (model: QuestionnaireModel) =>
  model.sections.reduce((total, section) => total + section.questions.length, 0);

function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-[13px]">
      {items.map((item, index) => (
        <span key={item.label} className="flex items-center gap-2">
          {index > 0 && <span className="text-[#5f6b76]">/</span>}
          {item.onClick ? (
            <button type="button" onClick={item.onClick} className="font-bold text-[#5e8370]">
              {item.label}
            </button>
          ) : (
            <span className="text-[#5f6b76]">{item.label}</span>
          )}
        </span>
      ))}
    </p>
  );
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-[14px]">
      <span
        aria-hidden="true"
        className={`flex size-5 items-center justify-center rounded-full text-[11px] font-bold ${ok ? "bg-[#e3f3e8] text-[#1e7a3a]" : "bg-[#fdf0d5] text-[#8a5300]"}`}
      >
        {ok ? "✓" : "!"}
      </span>
      <span className={ok ? "" : "text-[#8a5300]"}>
        {children}
        <span className="sr-only">{ok ? " : fait" : " : à faire"}</span>
      </span>
    </li>
  );
}

export default function Questionnaires({
  models,
  plans,
  saveModel,
  addPlan,
  viewAsLearner,
}: {
  models: QuestionnaireModel[];
  plans: QuestionnairePlan[];
  saveModel: (model: QuestionnaireModel) => void;
  addPlan: (plan: QuestionnairePlan) => void;
  viewAsLearner: () => void;
}) {
  const [step, setStep] = useState<"list" | "editor" | "planning" | "planned">("list");
  const [modelId, setModelId] = useState<number>();
  const [tab, setTab] = useState<"structure" | "settings" | "preview">("structure");
  const [previewed, setPreviewed] = useState<Record<number, boolean>>({});
  const [lastPlan, setLastPlan] = useState<QuestionnairePlan>();
  const model = models.find((item) => item.id === modelId);
  const toList = () => {
    setStep("list");
    window.scrollTo({ top: 0 });
  };
  const open = (item: QuestionnaireModel, start: typeof tab) => {
    setModelId(item.id);
    setTab(start);
    if (start === "preview") setPreviewed((current) => ({ ...current, [item.id]: true }));
    setStep("editor");
    window.scrollTo({ top: 0 });
  };
  if (step === "editor" && model)
    return (
      <Editor
        key={model.id}
        model={model}
        tab={tab}
        previewed={!!previewed[model.id]}
        setTab={(next) => {
          setTab(next);
          if (next === "preview") setPreviewed((current) => ({ ...current, [model.id]: true }));
          window.scrollTo({ top: 0 });
        }}
        save={saveModel}
        back={toList}
        publish={(published) => {
          saveModel(published);
          setStep("planning");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  if (step === "planning" && model)
    return (
      <Planning
        model={model}
        cancel={toList}
        save={(plan) => {
          addPlan(plan);
          setLastPlan(plan);
          setStep("planned");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  if (step === "planned" && lastPlan)
    return <Planned plan={lastPlan} back={toList} viewAsLearner={viewAsLearner} />;
  return (
    <Catalog
      models={models}
      plans={plans}
      open={(item) =>
        open(item, item.status === "Archivé" ? "preview" : item.status === "Brouillon" ? "structure" : "settings")
      }
      create={() => {
        const created: QuestionnaireModel = {
          id: uid(),
          title: "",
          type: "Bilan",
          modified: "Aujourd’hui",
          status: "Brouillon",
          audience: "Apprenant",
          formation: "M2 CIM",
          contracts: ["Apprentissage"],
          visa: ["Tuteur entreprise"],
          skills: [],
          sections: [{ id: uid(), title: "Section 1", who: "Apprenant", questions: [] }],
        };
        saveModel(created);
        open(created, "structure");
      }}
    />
  );
}

function Catalog({
  models,
  plans,
  open,
  create,
}: {
  models: QuestionnaireModel[];
  plans: QuestionnairePlan[];
  open: (model: QuestionnaireModel) => void;
  create: () => void;
}) {
  const [query, setQuery] = useState("");
  const [formation, setFormation] = useState("M2 CIM");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const rows = models.filter(
    (item) =>
      normalize(item.title).includes(normalize(query)) &&
      (!formation || item.formation === "Toutes" || item.formation.includes(formation.split(" ")[0])) &&
      (!type || item.type === type) &&
      (!status || item.status === status),
  );
  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "Administration" }, { label: "Catalogue de questionnaires" }]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title="Catalogue de questionnaires"
          description="Tous les modèles du centre au même endroit. Un modèle publié peut être planifié dans une promotion."
        />
        <Button onClick={create}>Créer un modèle</Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-md border border-[#dde2e6] bg-white px-3">
          <Icon name="search" size={18} />
          <input
            aria-label="Rechercher un modèle"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full min-w-0 bg-transparent outline-none"
            placeholder="Rechercher un modèle…"
          />
        </label>
        <select
          aria-label="Formation"
          className={filterField}
          value={formation}
          onChange={(event) => setFormation(event.target.value)}
        >
          <option value="">Formation : toutes</option>
          <option value="M2 CIM">Formation : M2 CIM</option>
          <option value="M1 CIM">Formation : M1 CIM</option>
        </select>
        <select
          aria-label="Type"
          className={filterField}
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="">Type : tous</option>
          {["Bilan", "Rapport", "Évaluation", "Visite", "Enquête"].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="Statut"
          className={filterField}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">Statut : tous</option>
          {["Brouillon", "Publié", "Archivé"].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[minmax(0,2fr)_110px_110px_110px_100px] gap-3 bg-[#f4f6f7] px-5 py-3 text-[12px] font-bold text-[#5f6b76] md:grid">
          <span>MODÈLE</span>
          <span>TYPE</span>
          <span>FORMATIONS</span>
          <span>MODIFIÉ</span>
          <span>STATUT</span>
        </div>
        {rows.map((item) => {
          const plan = [...plans].reverse().find((entry) => entry.modelId === item.id);
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => open(item)}
              className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-t border-[#dde2e6] px-5 py-3.5 text-left transition-colors hover:bg-[#f6f8f7] md:grid-cols-[minmax(0,2fr)_110px_110px_110px_100px]"
            >
              <span>
                <strong className="block text-[15px] group-hover:text-[#3f5a4c] group-hover:underline group-hover:underline-offset-2">
                  {item.title || "Nouveau modèle"}
                </strong>
                <small className="text-[13px] text-[#5f6b76]">
                  {plan
                    ? `Planifié · ${plan.promotion} · limite ${shortDate(plan.deadline)}`
                    : (item.note ??
                      `${item.sections.length} section(s) · ${questionCount(item)} question(s)${item.visa.length ? ` · visa ${item.visa.join(" puis ").toLowerCase()}` : ""}`)}
                </small>
              </span>
              <span className="hidden text-[14px] md:block">{item.type}</span>
              <span className="hidden text-[14px] md:block">{item.formation}</span>
              <span className="hidden text-[14px] text-[#5f6b76] md:block">{item.modified}</span>
              <StatusBadge>{item.status as Status}</StatusBadge>
            </button>
          );
        })}
        {!rows.length && (
          <p className="border-t border-[#dde2e6] p-6 text-[14px] text-[#5f6b76]">
            Aucun modèle ne correspond à ces filtres.
          </p>
        )}
      </Card>
    </div>
  );
}

function Editor({
  model,
  tab,
  setTab,
  previewed,
  save,
  back,
  publish,
}: {
  model: QuestionnaireModel;
  tab: "structure" | "settings" | "preview";
  setTab: (tab: "structure" | "settings" | "preview") => void;
  previewed: boolean;
  save: (model: QuestionnaireModel) => void;
  back: () => void;
  publish: (model: QuestionnaireModel) => void;
}) {
  const [savedAt, setSavedAt] = useState(nowLabel());
  const [openSection, setOpenSection] = useState(model.sections[0]?.id);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [removed, setRemoved] = useState<{ section: Section; index: number }>();
  const archived = model.status === "Archivé";
  const update = (next: Partial<QuestionnaireModel>) => {
    save({ ...model, ...next, modified: "Aujourd’hui" });
    setSavedAt(nowLabel());
    setErrors([]);
    setNotice("");
  };
  const updateSection = (id: number, next: Partial<Section>) =>
    update({ sections: model.sections.map((s) => (s.id === id ? { ...s, ...next } : s)) });
  const current = model.sections.find((s) => s.id === openSection);
  const structureErrors = [
    !model.title.trim() && "Donnez un nom au modèle.",
    !model.sections.some((s) => s.questions.length) && "Ajoutez au moins une question.",
    model.sections.some((s) => !s.title.trim()) && "Chaque section doit avoir un titre.",
    model.sections.some((s) => s.questions.some((item) => !item.label.trim())) &&
      "Chaque question doit avoir un intitulé.",
  ].filter(Boolean) as string[];
  const settingsErrors = [
    !model.contracts.length && "Choisissez au moins un type de contrat.",
    !model.visa.length && "Définissez au moins une étape dans le circuit de visa.",
  ].filter(Boolean) as string[];
  const checks = {
    sections: !structureErrors.length,
    audience: !!model.audience && !!model.formation && !!model.contracts.length,
    visa: !!model.visa.length,
    preview: previewed,
  };
  const goTo = (next: typeof tab) => {
    if (tab === "structure" && next !== "structure" && structureErrors.length)
      return setErrors(structureErrors);
    if (tab === "settings" && next === "preview" && settingsErrors.length)
      return setErrors(settingsErrors);
    setErrors([]);
    setNotice("");
    setTab(next);
  };
  const tabs = [
    ["structure", "1. Structure"],
    ["settings", "2. Paramètres"],
    ["preview", "3. Aperçu"],
  ] as const;
  const published = model.status === "Publié";
  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Administration", onClick: back },
          { label: "Catalogue de questionnaires", onClick: back },
          { label: model.title || "Nouveau modèle" },
        ]}
      />
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1">
          <h1 className="text-[26px] font-bold">{model.title || "Nouveau modèle"}</h1>
          <p className="text-[14px] text-[#5f6b76]">
            {archived
              ? `Modèle archivé · dernière modification le ${model.modified}`
              : `${published ? "Modèle publié" : "Modèle en brouillon"} · enregistré automatiquement à ${savedAt}`}
          </p>
        </div>
        <StatusBadge>{model.status as Status}</StatusBadge>
      </div>
      <div role="tablist" aria-label="Étapes du modèle" className="flex gap-6 border-b border-[#dde2e6] text-[14px]">
        {tabs
          .filter(([key]) => !archived || key === "preview")
          .map(([key, label]) => (
          <button
            type="button"
            role="tab"
            key={key}
            aria-selected={tab === key}
            onClick={() => goTo(key)}
            className={`whitespace-nowrap pb-3 ${tab === key ? "border-b-[3px] border-[#5e8370] font-bold text-[#3f5a4c]" : "text-[#5f6b76] hover:text-[#3f5a4c]"}`}
          >
            {archived ? "Aperçu" : label}
          </button>
        ))}
      </div>
      {notice && <Notice>{notice}</Notice>}
      {archived && (
        <p className="rounded-lg bg-[#eef0f2] px-4 py-3 text-[14px] text-[#4b5563]">
          Modèle archivé{model.note ? ` · ${model.note.toLowerCase()}` : ""}. Consultation seule :
          il ne peut plus être modifié ni planifié.
        </p>
      )}
      {removed && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#1f2933] px-4 py-3 text-[14px] text-white"
        >
          <span>Section « {removed.section.title || "Section sans titre"} » supprimée.</span>
          <span className="flex gap-4">
            <button
              type="button"
              className="font-bold underline underline-offset-2"
              onClick={() => {
                const sections = [...model.sections];
                sections.splice(removed.index, 0, removed.section);
                update({ sections });
                setOpenSection(removed.section.id);
                setRemoved(undefined);
              }}
            >
              Annuler
            </button>
            <button
              type="button"
              aria-label="Fermer le message"
              className="text-white/70"
              onClick={() => setRemoved(undefined)}
            >
              ×
            </button>
          </span>
        </div>
      )}
      {tab === "structure" && (
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">
          <Card className="space-y-4 p-5 md:p-6">
            <label className="block text-[14px] font-bold">
              Nom du modèle *
              <input
                className={`${field} mt-1 font-normal`}
                value={model.title}
                placeholder="Ex. : Bilan de mi-parcours"
                onChange={(event) => update({ title: event.target.value })}
              />
            </label>
            <h2 className="pt-2 font-bold">Sections du questionnaire</h2>
            {model.sections.map((section, index) => {
              const expanded = section.id === openSection;
              return (
                <div
                  key={section.id}
                  className={`rounded-lg border ${expanded ? "border-[#5e8370]" : "border-[#dde2e6]"}`}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenSection(expanded ? undefined : section.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <span className="flex-1">
                      <b className="block text-[15px]">
                        {index + 1}. {section.title || "Section sans titre"}
                      </b>
                      <small className="text-[#5f6b76]">
                        {section.questions.length} question(s) · {section.who.toLowerCase()}
                      </small>
                    </span>
                    <span aria-hidden="true" className="text-[#5f6b76]">
                      {expanded ? "▾" : "▸"}
                    </span>
                  </button>
                  {expanded && (
                    <div className="space-y-3 border-t border-[#dde2e6] px-4 py-4">
                      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                        <label className="text-[13px] font-bold">
                          Titre de la section
                          <input
                            className={`${field} mt-1 font-normal`}
                            value={section.title}
                            onChange={(event) =>
                              updateSection(section.id, { title: event.target.value })
                            }
                          />
                        </label>
                        <label className="text-[13px] font-bold">
                          Remplie par
                          <select
                            className={`${field} mt-1 font-normal`}
                            value={section.who}
                            onChange={(event) =>
                              updateSection(section.id, { who: event.target.value as Filler })
                            }
                          >
                            {fillers.map((name) => (
                              <option key={name}>{name}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      {section.questions.map((question, qIndex) => (
                        <div
                          key={question.id}
                          className="flex flex-wrap items-center gap-2 rounded-md bg-[#f4f6f7] p-2"
                        >
                          <input
                            aria-label={`Intitulé de la question ${qIndex + 1}`}
                            className="min-h-9 min-w-[200px] flex-1 rounded border border-[#dde2e6] bg-white px-3 text-[14px]"
                            value={question.label}
                            placeholder="Intitulé de la question"
                            onChange={(event) =>
                              updateSection(section.id, {
                                questions: section.questions.map((item) =>
                                  item.id === question.id
                                    ? { ...item, label: event.target.value }
                                    : item,
                                ),
                              })
                            }
                          />
                          <span className="rounded-full bg-white px-2.5 py-1 text-[12px] font-bold text-[#3f5a4c]">
                            {question.kind}
                          </span>
                          <button
                            type="button"
                            aria-label={`Retirer la question ${qIndex + 1}`}
                            onClick={() =>
                              updateSection(section.id, {
                                questions: section.questions.filter((item) => item.id !== question.id),
                              })
                            }
                            className="px-2 text-[13px] font-bold text-[#b42318]"
                          >
                            Retirer
                          </button>
                        </div>
                      ))}
                      {!section.questions.length && (
                        <p className="text-[13px] text-[#5f6b76]">
                          Aucune question : choisissez un type dans « Ajouter une question ».
                        </p>
                      )}
                      {model.sections.length > 1 && (
                        <button
                          type="button"
                          className="text-[13px] font-bold text-[#b42318]"
                          onClick={() => {
                            update({ sections: model.sections.filter((s) => s.id !== section.id) });
                            setRemoved({ section, index });
                            setOpenSection(undefined);
                          }}
                        >
                          Supprimer cette section
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            <Button
              variant="quiet"
              onClick={() => {
                const created: Section = {
                  id: uid(),
                  title: `Section ${model.sections.length + 1}`,
                  who: model.audience,
                  questions: [],
                };
                update({ sections: [...model.sections, created] });
                setOpenSection(created.id);
              }}
            >
              + Ajouter une section
            </Button>
          </Card>
          <Card className="space-y-3 p-5">
            <h2 className="font-bold">Ajouter une question</h2>
            <p className="text-[13px] text-[#5f6b76]">
              {current
                ? `Ajoutée à la section ouverte : « ${current.title || "Section sans titre"} »`
                : "Ouvrez une section pour y ajouter une question."}
            </p>
            {kinds.map((kind) => (
              <button
                type="button"
                key={kind}
                disabled={!current}
                onClick={() =>
                  current &&
                  updateSection(current.id, { questions: [...current.questions, q("", kind)] })
                }
                className="flex w-full items-center gap-2 rounded-md border border-[#dde2e6] px-3 py-2 text-left text-[14px] hover:bg-[#f4f6f7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="font-bold text-[#5e8370]">+</span> {kind}
              </button>
            ))}
          </Card>
        </div>
      )}
      {tab === "settings" && (
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">
          <Card className="space-y-5 p-5 md:p-6">
            <h2 className="font-bold">À qui s’adresse ce modèle</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[14px] font-bold">
                Public qui remplit *
                <select
                  className={`${field} mt-1 font-normal`}
                  value={model.audience}
                  onChange={(event) => update({ audience: event.target.value as Filler })}
                >
                  {fillers.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label className="text-[14px] font-bold">
                Formations *
                <select
                  className={`${field} mt-1 font-normal`}
                  value={model.formation}
                  onChange={(event) => update({ formation: event.target.value })}
                >
                  {[...formationOptions, "Toutes"].map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset>
              <legend className="mb-2 text-[14px] font-bold">Types de contrat *</legend>
              <div className="flex flex-wrap gap-5">
                {contractTypes.map((name) => (
                  <label key={name} className="flex items-center gap-2 text-[14px]">
                    <input
                      type="checkbox"
                      className="size-4 accent-[#5e8370]"
                      checked={model.contracts.includes(name)}
                      onChange={(event) =>
                        update({
                          contracts: event.target.checked
                            ? [...model.contracts, name]
                            : model.contracts.filter((item) => item !== name),
                        })
                      }
                    />
                    {name}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-[14px] font-bold">Circuit de visa</legend>
              {visaRoles.map((name) => {
                const position = model.visa.indexOf(name);
                return (
                  <label key={name} className="flex items-center gap-2 py-1 text-[14px]">
                    <input
                      type="checkbox"
                      className="size-4 accent-[#5e8370]"
                      checked={position !== -1}
                      onChange={(event) =>
                        update({
                          visa: event.target.checked
                            ? [...model.visa, name]
                            : model.visa.filter((item) => item !== name),
                        })
                      }
                    />
                    {position !== -1 && <b>{position + 1}.</b>} {name}
                  </label>
                );
              })}
              <p className="mt-2 text-[12px] text-[#5f6b76]">
                Le formulaire passe au visa suivant seulement quand le précédent est donné. Un
                renvoi revient à l’apprenant avec le commentaire.
              </p>
            </fieldset>
            <div>
              <p className="mb-2 text-[14px] font-bold">Compétences liées</p>
              <div className="flex flex-wrap items-center gap-2">
                {model.skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-1 rounded-full border border-[#5e8370] bg-[#eaf1ed] px-3 py-1 text-[13px] font-bold text-[#3f5a4c]"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Retirer ${skill}`}
                      onClick={() => update({ skills: model.skills.filter((item) => item !== skill) })}
                      className="ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {skillOptions.some((skill) => !model.skills.includes(skill)) && (
                  <select
                    aria-label="Ajouter une compétence"
                    className="min-h-8 rounded-full border border-[#dde2e6] bg-white px-3 text-[13px]"
                    value=""
                    onChange={(event) =>
                      event.target.value &&
                      update({ skills: [...model.skills, event.target.value] })
                    }
                  >
                    <option value="">+ Ajouter</option>
                    {skillOptions
                      .filter((skill) => !model.skills.includes(skill))
                      .map((skill) => (
                        <option key={skill}>{skill}</option>
                      ))}
                  </select>
                )}
              </div>
            </div>
          </Card>
          <Card className="space-y-3 p-5">
            <h2 className="font-bold">Contrôles avant publication</h2>
            <ul className="space-y-2">
              <Check ok={checks.sections}>Au moins une section complète</Check>
              <Check ok={checks.audience}>Public et formation définis</Check>
              <Check ok={checks.visa}>Circuit de visa défini</Check>
              <Check ok={checks.preview}>Aperçu vérifié</Check>
            </ul>
            <p className="text-[12px] text-[#5f6b76]">
              Le modèle se planifie ensuite dans une promotion (dates, alertes).
            </p>
          </Card>
        </div>
      )}
      {tab === "preview" && <Preview model={model} checks={checks} archived={archived} />}
      {!!errors.length && (
        <div role="alert" className="rounded-lg border border-[#f3b8b2] bg-[#fdecea] px-4 py-3 text-[14px] text-[#b42318]">
          <b>Avant de continuer :</b>
          <ul className="mt-1 list-disc pl-5">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      {archived ? (
        <Button variant="quiet" onClick={back}>
          Retour au catalogue
        </Button>
      ) : (
      <div className="flex flex-wrap justify-between gap-3">
        {tab === "structure" ? (
          <Button variant="quiet" onClick={back}>
            Retour au catalogue
          </Button>
        ) : (
          <Button variant="quiet" onClick={() => goTo(tab === "preview" ? "settings" : "structure")}>
            Précédent
          </Button>
        )}
        <div className="flex flex-wrap gap-3">
          {tab === "structure" && (
            <Button
              variant="secondary"
              onClick={() => {
                setSavedAt(nowLabel());
                setNotice(`Brouillon enregistré à ${nowLabel()}.`);
              }}
            >
              Enregistrer le brouillon
            </Button>
          )}
          {tab === "structure" && <Button onClick={() => goTo("settings")}>Suivant : paramètres</Button>}
          {tab === "settings" && <Button onClick={() => goTo("preview")}>Suivant : aperçu</Button>}
          {tab === "preview" && (
            <Button
              onClick={() => {
                const missing = [...structureErrors, ...settingsErrors];
                if (missing.length) return setErrors(missing);
                publish({ ...model, status: "Publié", modified: "Aujourd’hui" });
              }}
            >
              {published ? "Planifier" : "Publier et planifier"}
            </Button>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

function Preview({
  model,
  checks,
  archived,
}: {
  model: QuestionnaireModel;
  checks: Record<"sections" | "audience" | "visa" | "preview", boolean>;
  archived: boolean;
}) {
  const roles = fillers.filter((name) => model.sections.some((section) => section.who === name));
  const [viewer, setViewer] = useState<Filler>(roles[0] ?? model.audience);
  const sections = model.sections.filter((section) => section.who === viewer);
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">
      <Card className="space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[14px]">
          <span className="text-[#5f6b76]">Voir en tant que :</span>
          {roles.map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={viewer === name}
              onClick={() => setViewer(name)}
              className={`rounded-full border px-3 py-1 text-[13px] font-bold ${viewer === name ? "border-[#5e8370] bg-[#eaf1ed] text-[#3f5a4c]" : "border-[#dde2e6]"}`}
            >
              {name}
            </button>
          ))}
        </div>
        {sections.map((section) => (
          <div key={section.id} className="space-y-3 rounded-lg bg-[#f4f6f7] p-4">
            <p className="text-[12px] font-bold text-[#5e8370]">
              SECTION {model.sections.indexOf(section) + 1} SUR {model.sections.length} ·{" "}
              {section.title.toUpperCase()}
            </p>
            {section.questions.map((question) => (
              <div key={question.id}>
                <p className="mb-1 text-[14px] font-bold">{question.label || "Question sans intitulé"}</p>
                {question.kind === "Texte long" ? (
                  <textarea disabled rows={2} className={`${field} bg-white`} placeholder="Votre réponse…" />
                ) : question.kind === "Échelle de compétences" ? (
                  <div className="grid grid-cols-3 gap-2">
                    {["Non acquis", "En cours", "Acquis"].map((level) => (
                      <span key={level} className="rounded-md border border-[#dde2e6] bg-white px-3 py-2 text-center text-[13px]">
                        {level}
                      </span>
                    ))}
                  </div>
                ) : question.kind === "Pièce jointe" ? (
                  <span className="block rounded-md border border-dashed border-[#dde2e6] bg-white p-3 text-[13px] text-[#5f6b76]">
                    Déposer un fichier
                  </span>
                ) : question.kind === "Choix unique" ? (
                  <select disabled className={`${field} bg-white`}>
                    <option>Choisir une réponse…</option>
                  </select>
                ) : (
                  <input
                    disabled
                    type={question.kind === "Date" ? "date" : "text"}
                    className={`${field} bg-white`}
                    placeholder="Votre réponse…"
                  />
                )}
              </div>
            ))}
          </div>
        ))}
        {!sections.length && (
          <p className="text-[14px] text-[#5f6b76]">Aucune section n’est remplie par ce profil.</p>
        )}
      </Card>
      {!archived && (
      <Card className="space-y-3 p-5">
        <h2 className="font-bold">
          {Object.values(checks).every(Boolean) ? "Prêt à publier" : "À vérifier avant publication"}
        </h2>
        <ul className="space-y-2">
          <Check ok={checks.sections}>Au moins une section complète</Check>
          <Check ok={checks.audience}>Public et formation définis</Check>
          <Check ok={checks.visa}>Circuit de visa défini</Check>
          <Check ok={checks.preview}>Aperçu vérifié</Check>
        </ul>
        <p className="text-[12px] text-[#5f6b76]">
          Publier rend le modèle disponible dans le catalogue. Vous choisissez ensuite la promotion
          et les dates.
        </p>
      </Card>
      )}
    </div>
  );
}

function Planning({
  model,
  cancel,
  save,
}: {
  model: QuestionnaireModel;
  cancel: () => void;
  save: (plan: QuestionnairePlan) => void;
}) {
  const [promotion, setPromotion] = useState(defaultPromotion);
  const [period, setPeriod] = useState(periods[0].label);
  const [mode, setMode] = useState<"fixed" | "reactive">("fixed");
  const [opening, setOpening] = useState("2027-01-05");
  const [deadline, setDeadline] = useState("2027-01-15");
  const [reactiveEvent, setReactiveEvent] = useState(reactiveEvents[0]);
  const [reactiveDays, setReactiveDays] = useState(30);
  const [alerts, setAlerts] = useState(["j-7", "j", "j+3", "school"]);
  const [blank, setBlank] = useState(false);
  const [error, setError] = useState("");
  const range = periods.find((item) => item.label === period)!;
  const count = learners.filter((learner) => learner.promotion === promotion).length;
  const schedule =
    mode === "fixed" && opening && deadline
      ? [
          { date: opening, label: "ouverture, ajouté à « À faire »" },
          ...alertOptions
            .filter((alert) => alerts.includes(alert.key))
            .map((alert) => ({ date: addDays(deadline, alert.offset), label: alert.schedule })),
          ...(alerts.includes("j") ? [] : [{ date: deadline, label: "date limite" }]),
        ].sort((a, b) => a.date.localeCompare(b.date))
      : [];
  const toggleAlert = (key: string, checked: boolean) =>
    setAlerts((items) => (checked ? [...items, key] : items.filter((item) => item !== key)));
  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Administration", onClick: cancel },
          { label: promotion },
          { label: "Planning" },
        ]}
      />
      <Heading
        title={`Planifier « ${model.title} »`}
        description={`Promotion ${promotion} · ${count} apprenant${count > 1 ? "s" : ""}`}
      />
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (mode === "fixed") {
            if (!opening || !deadline) return setError("Renseignez l’ouverture et la date limite.");
            if (deadline <= opening)
              return setError("La date limite doit être postérieure à l’ouverture.");
            if (opening < range.from || deadline > range.to)
              return setError(
                `Les dates doivent être comprises dans la période (du ${dateLabel(range.from)} au ${dateLabel(range.to)}).`,
              );
          } else if (!reactiveDays || reactiveDays < 1 || reactiveDays > 90) {
            return setError("Indiquez un délai entre 1 et 90 jours.");
          }
          save({
            id: uid(),
            modelId: model.id,
            title: model.title,
            promotion,
            period,
            mode,
            opening,
            deadline,
            reactiveEvent,
            reactiveDays,
            alerts,
            blank,
            audience: [
              ...(model.sections.some((s) => s.who === "Apprenant") || model.audience === "Apprenant"
                ? (["learner"] as const)
                : []),
              ...(model.sections.some((s) => s.who === "Tuteur entreprise") ? (["tutor"] as const) : []),
            ],
          });
        }}
      >
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
          <Card className="space-y-4 p-5 md:p-6">
            <h2 className="font-bold">Quand le questionnaire est-il dû ?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[14px] font-bold">
                Promotion *
                <select
                  className={`${field} mt-1 font-normal`}
                  value={promotion}
                  onChange={(event) => setPromotion(event.target.value)}
                >
                  {promotions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label className="text-[14px] font-bold">
                Période *
                <select
                  className={`${field} mt-1 font-normal`}
                  value={period}
                  onChange={(event) => {
                    setPeriod(event.target.value);
                    setError("");
                  }}
                >
                  {periods.map((item) => (
                    <option key={item.label}>{item.label}</option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset className="space-y-2">
              <legend className="sr-only">Type de date</legend>
              {(
                [
                  ["fixed", "Date fixe", "La même date pour tous les apprenants de la promotion."],
                  [
                    "reactive",
                    "Date réactive",
                    "Calculée pour chaque apprenant à partir d’un événement de son parcours, par exemple 30 jours après sa visite en entreprise.",
                  ],
                ] as const
              ).map(([key, label, help]) => (
                <label
                  key={key}
                  className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${mode === key ? "border-[#5e8370] bg-[#eaf1ed]" : "border-[#dde2e6]"}`}
                >
                  <input
                    type="radio"
                    name="mode"
                    checked={mode === key}
                    onChange={() => {
                      setMode(key);
                      setError("");
                    }}
                    className="mt-1 size-4 accent-[#5e8370]"
                  />
                  <span>
                    <b className="block text-[14px]">{label}</b>
                    <small className="text-[13px] text-[#5f6b76]">{help}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            {mode === "fixed" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-[14px] font-bold">
                  Ouverture *
                  <input
                    type="date"
                    className={`${field} mt-1 font-normal`}
                    value={opening}
                    aria-invalid={!!error}
                    aria-describedby={error ? "plan-error" : undefined}
                    onChange={(event) => {
                      setOpening(event.target.value);
                      setError("");
                    }}
                  />
                </label>
                <label className="text-[14px] font-bold">
                  Date limite *
                  <input
                    type="date"
                    className={`${field} mt-1 font-normal`}
                    value={deadline}
                    aria-invalid={!!error}
                    aria-describedby={error ? "plan-error" : undefined}
                    onChange={(event) => {
                      setDeadline(event.target.value);
                      setError("");
                    }}
                  />
                </label>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <label className="text-[14px] font-bold">
                  Délai (jours) *
                  <input
                    type="number"
                    min={1}
                    max={90}
                    className={`${field} mt-1 font-normal`}
                    value={reactiveDays}
                    onChange={(event) => {
                      setReactiveDays(Number(event.target.value));
                      setError("");
                    }}
                  />
                </label>
                <label className="text-[14px] font-bold">
                  Après l’événement
                  <select
                    className={`${field} mt-1 font-normal`}
                    value={reactiveEvent}
                    onChange={(event) => setReactiveEvent(event.target.value)}
                  >
                    {reactiveEvents.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            {error && <InlineError id="plan-error">{error}</InlineError>}
            <label className="flex items-center gap-3 text-[14px]">
              <input
                type="checkbox"
                role="switch"
                checked={blank}
                onChange={(event) => setBlank(event.target.checked)}
                className="size-4 accent-[#5e8370]"
              />
              Évaluation blanche (entraînement, non prise en compte)
            </label>
          </Card>
          <Card className="space-y-4 p-5">
            <fieldset>
              <legend className="mb-2 font-bold">Alertes</legend>
              {alertOptions
                .filter((alert) => !alert.wide)
                .map((alert) => (
                  <label key={alert.key} className="flex items-center gap-2 py-1 text-[14px]">
                    <input
                      type="checkbox"
                      className="size-4 accent-[#5e8370]"
                      checked={alerts.includes(alert.key)}
                      onChange={(event) => toggleAlert(alert.key, event.target.checked)}
                    />
                    {alert.label}
                  </label>
                ))}
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-bold">Alertes élargies</legend>
              {alertOptions
                .filter((alert) => alert.wide)
                .map((alert) => (
                  <label key={alert.key} className="flex items-center gap-2 py-1 text-[14px]">
                    <input
                      type="checkbox"
                      className="size-4 accent-[#5e8370]"
                      checked={alerts.includes(alert.key)}
                      onChange={(event) => toggleAlert(alert.key, event.target.checked)}
                    />
                    {alert.label}
                  </label>
                ))}
            </fieldset>
            <div className="rounded-lg bg-[#f4f6f7] p-3 text-[13px]">
              <b className="block">Échéancier</b>
              {mode === "fixed" ? (
                <ul className="mt-1 space-y-0.5 text-[#5f6b76]">
                  {schedule.map((item) => (
                    <li key={item.date + item.label}>
                      {shortDate(item.date)} · {item.label}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-[#5f6b76]">
                  Calculé pour chaque apprenant : {reactiveDays} jours après {reactiveEvent}.
                </p>
              )}
            </div>
          </Card>
        </div>
        <div className="flex flex-wrap justify-between gap-3">
          <Button variant="quiet" onClick={cancel}>
            Annuler
          </Button>
          <Button type="submit">Enregistrer le planning</Button>
        </div>
      </form>
    </div>
  );
}

function Planned({
  plan,
  back,
  viewAsLearner,
}: {
  plan: QuestionnairePlan;
  back: () => void;
  viewAsLearner: () => void;
}) {
  const count = learners.filter((learner) => learner.promotion === plan.promotion).length;
  const alertSummary =
    alertOptions
      .filter((alert) => plan.alerts.includes(alert.key))
      .map((alert) => alert.short)
      .join(", ") || "Aucune alerte";
  return (
    <div className="flex justify-center py-6 md:py-12">
      <Card className="flex w-full max-w-[720px] flex-col items-center gap-6 p-6 text-center md:p-10">
        <span className="flex size-[72px] items-center justify-center rounded-full bg-[#eaf1ed]">
          <Icon name="calendar" size={32} />
        </span>
        <div>
          <h1 className="text-[26px] font-bold">Planning enregistré</h1>
          <p className="mt-2 text-[15px] leading-6 text-[#5f6b76]">
            « {plan.title} » est planifié pour la promotion {plan.promotion}
            {plan.blank ? " (évaluation blanche)" : ""}.
          </p>
        </div>
        <dl className="w-full divide-y divide-[#dde2e6] rounded-lg border border-[#dde2e6] text-left text-[14px]">
          {[
            ["Apprenants concernés", String(count)],
            ...(plan.mode === "fixed"
              ? [
                  ["Ouverture", dateLabel(plan.opening)],
                  ["Date limite", `${dateLabel(plan.deadline)} (date fixe)`],
                ]
              : [["Date limite", `${plan.reactiveDays} jours après ${plan.reactiveEvent} (date réactive)`]]),
            ["Alertes", alertSummary],
          ].map(([term, value]) => (
            <div key={term} className="grid grid-cols-[170px_1fr] gap-3 px-4 py-3">
              <dt className="text-[#5f6b76]">{term}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex w-full gap-3 rounded-lg bg-[#f4f6f7] p-4 text-left">
          <Icon name="notify" />
          <div>
            <b className="text-[14px]">
              {plan.mode === "fixed"
                ? `Le ${shortDate(plan.opening)}, l’échéance apparaît dans « À faire »`
                : "L’échéance apparaîtra dans « À faire » de chaque apprenant"}
            </b>
            <p className="mt-1 text-[13px] leading-5 text-[#5f6b76]">
              Chaque apprenant le voit sur son accueil, avec la date limite. Le tuteur le voit dans
              ses formulaires à suivre.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={viewAsLearner}>
            Voir côté apprenant
          </Button>
          <Button onClick={back}>Retour au catalogue</Button>
        </div>
      </Card>
    </div>
  );
}
