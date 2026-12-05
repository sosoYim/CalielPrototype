import { useState } from "react";
import {
  type Absence,
  type Evaluation,
  type Learner,
  type Level,
  type Visit,
  dateLabel,
  defaultPromotion,
  learners,
  levels,
  normalize,
  promotions,
  roles,
  tutorCriteria,
  visitPeriod,
  visitTitle,
} from "./caliel";
import {
  Button,
  Card,
  field,
  Heading,
  Icon,
  InlineError,
  Notice,
  StatusBadge,
  TaskRow,
} from "./ui";

function PromotionFilter({
  value,
  change,
  all = true,
}: {
  value: string;
  change: (value: string) => void;
  all?: boolean;
}) {
  return (
    <label className="block text-[14px] font-bold">
      Promotion
      <select
        className={`${field} mt-1`}
        value={value}
        onChange={(event) => change(event.target.value)}
      >
        {all && <option value="">Toutes les promotions</option>}
        {promotions.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}

export function FollowedBooks({
  query,
  promotion,
  setQuery,
  setPromotion,
  open,
}: {
  query: string;
  promotion: string;
  setQuery: (text: string) => void;
  setPromotion: (text: string) => void;
  open: (learner: Learner) => void;
}) {
  const matches = learners.filter(
    (learner) =>
      (!promotion || learner.promotion === promotion) &&
      normalize(learner.name).includes(normalize(query)),
  );
  return (
    <div className="space-y-5">
      <Heading
        title="Carnets suivis"
        description="Retrouvez un apprenant et accédez aux formulaires et compétences de son carnet."
      />
      <div className="grid gap-3 sm:grid-cols-[1fr_240px]">
        <label className="block text-[14px] font-bold">
          Rechercher un apprenant
          <input
            className={`${field} mt-1`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nom de l’apprenant…"
          />
        </label>
        <PromotionFilter value={promotion} change={setPromotion} />
      </div>
      <Card className="overflow-hidden">
        <p className="px-6 py-4 text-[14px] text-[#5f6b76]">{matches.length} carnet(s)</p>
        {matches.map((learner) => (
          <TaskRow
            key={learner.id}
            title={learner.name}
            detail={learner.promotion}
            status={learner.visit ? "Visite à venir" : "À jour"}
            action="Ouvrir le carnet"
            onClick={() => open(learner)}
          />
        ))}
        {!matches.length && (
          <p className="px-6 pb-5 text-[14px] text-[#5f6b76]">
            Aucun carnet ne correspond à ces filtres.
          </p>
        )}
      </Card>
    </div>
  );
}

export function TutorForms({
  report,
  evaluation,
  open,
  book,
}: {
  report?: React.ReactNode;
  evaluation?: Evaluation;
  open: () => void;
  book: () => void;
}) {
  return (
    <div className="space-y-5">
      <Heading
        title="Formulaires"
        description="Les contributions attendues de vous, par carnet suivi : rapports à viser et évaluations à compléter."
      />
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <h2 className="font-bold">Manon Clair · M2 CIM 2026/2027</h2>
          <Button variant="quiet" onClick={book}>
            Voir le carnet
          </Button>
        </div>
        {report}
        <TaskRow
          title="Évaluation des compétences · Bloc 2"
          detail="Période 2 · Échéance le 12/12/2026"
          status={evaluation ? "Terminé" : "À compléter"}
          action={evaluation ? "Consulter" : "Évaluer"}
          onClick={open}
        />
      </Card>
    </div>
  );
}

export function TutorEvaluation({
  evaluation,
  save,
  back,
  book,
}: {
  evaluation?: Evaluation;
  save: (item: Evaluation) => void;
  back: () => void;
  book: () => void;
}) {
  const [draft, setDraft] = useState<Evaluation>(
    evaluation ?? tutorCriteria.map(() => ({ level: "", comment: "" })),
  );
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState(!!evaluation);
  const update = (index: number, next: Partial<Evaluation[number]>) => {
    setSaved(false);
    setDraft((items) => items.map((item, i) => (i === index ? { ...item, ...next } : item)));
  };
  return (
    <div className="space-y-5">
      <button type="button" onClick={back} className="text-[14px] font-bold text-[#5e8370]">
        ‹ Formulaires
      </button>
      <Heading
        title="Évaluation · Bloc 2"
        description={`Développement multimédia · Manon Clair · Période 2 · ${roles.tutor.name}`}
      />
      <p className="rounded-lg bg-[#eaf1ed] px-4 py-3 text-[14px]">
        « Non évalué » signifie qu’aucun niveau n’a été choisi. « Non acquis » est un résultat
        d’évaluation.
      </p>
      {saved && <Notice>Évaluation enregistrée et liée au carnet de Manon Clair.</Notice>}
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setChecked(true);
          const missing = draft.findIndex((item, index) => index < 2 && !item.level);
          if (missing !== -1) {
            (
              event.currentTarget.elements.namedItem(`criterion-${missing}`) as HTMLSelectElement
            ).focus();
            return;
          }
          save(draft);
          setChecked(false);
          setSaved(true);
          window.scrollTo({ top: 0 });
        }}
      >
        {tutorCriteria.map((name, index) => {
          const invalid = checked && index < 2 && !draft[index].level;
          return (
            <Card key={name} className="space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-bold">
                  {name}
                  {index < 2 ? " *" : ""}
                </h2>
                <span className="rounded-full bg-[#f4f6f7] px-3 py-1 text-[12px] font-bold">
                  {draft[index].level || "Non évalué"}
                </span>
              </div>
              <label className="block text-[14px]">
                Niveau
                <select
                  name={`criterion-${index}`}
                  className={`${field} mt-1`}
                  value={draft[index].level}
                  aria-required={index < 2}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? `criterion-error-${index}` : undefined}
                  onChange={(event) => update(index, { level: event.target.value as Level | "" })}
                >
                  <option value="">Non évalué</option>
                  {levels.map((level) => (
                    <option key={level}>{level}</option>
                  ))}
                </select>
              </label>
              {invalid && (
                <InlineError id={`criterion-error-${index}`}>
                  Choisissez un niveau pour ce critère obligatoire.
                </InlineError>
              )}
              <label className="block text-[14px]">
                Commentaire <span className="text-[#5f6b76]">(facultatif)</span>
                <textarea
                  className={`${field} mt-1`}
                  rows={2}
                  value={draft[index].comment}
                  onChange={(event) => update(index, { comment: event.target.value })}
                />
              </label>
            </Card>
          );
        })}
        <div className="flex flex-wrap gap-3">
          <Button variant="quiet" onClick={back}>
            Retour
          </Button>
          <Button type="submit">Enregistrer</Button>
          {saved && (
            <Button variant="secondary" onClick={book}>
              Voir dans le carnet
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

export function VisitReport({
  learner,
  visit,
  editable,
  save,
  back,
}: {
  learner: Learner;
  visit?: Visit;
  editable: boolean;
  save: (item: Visit) => void;
  back: () => void;
}) {
  const [draft, setDraft] = useState<Visit>(
    visit ?? {
      type: "Visite en entreprise",
      date: "2026-12-12",
      points: "",
      summary: "",
      next: "",
    },
  );
  const [saved, setSaved] = useState(false);
  const update = (key: keyof Visit, value: string) => {
    setSaved(false);
    setDraft((current) => ({ ...current, [key]: value }));
  };
  return (
    <div className="space-y-5">
      <button type="button" onClick={back} className="text-[14px] font-bold text-[#5e8370]">
        ‹ Retour au carnet
      </button>
      <Heading
        title="Compte rendu de visite"
        description={`${learner.name} · ${visitTitle} · ${visitPeriod}`}
      />
      {saved && (
        <Notice>
          Compte rendu enregistré dans l’historique du carnet. Visa en attente selon le modèle
          attribué.
        </Notice>
      )}
      {editable && learner.visit ? (
        <Card className="p-6">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!draft.points.trim() || !draft.summary.trim()) {
                const missing = event.currentTarget.elements.namedItem(
                  !draft.points.trim() ? "points" : "summary",
                ) as HTMLTextAreaElement;
                missing.setCustomValidity("Renseignez ce champ.");
                missing.reportValidity();
                return;
              }
              save(draft);
              setSaved(true);
              window.scrollTo({ top: 0 });
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[14px] font-bold">
                Date de la visite{" "}
                <input
                  className={`${field} mt-1`}
                  required
                  type="date"
                  value={draft.date}
                  onChange={(event) => update("date", event.target.value)}
                />
              </label>
              <label className="text-[14px] font-bold">
                Type de visite{" "}
                <select
                  className={`${field} mt-1`}
                  value={draft.type}
                  onChange={(event) => update("type", event.target.value)}
                >
                  <option>Visite en entreprise</option>
                  <option>Visite à distance</option>
                  <option>Entretien au CFA</option>
                </select>
              </label>
            </div>
            {(
              [
                ["points", "Points abordés *"],
                ["summary", "Bilan *"],
                ["next", "Suites à donner"],
              ] as const
            ).map(([key, label]) => (
              <label className="block text-[14px] font-bold" key={key}>
                {label}
                <textarea
                  className={`${field} mt-1`}
                  name={key}
                  rows={3}
                  required={key !== "next"}
                  value={draft[key]}
                  onChange={(event) => {
                    event.target.setCustomValidity("");
                    update(key, event.target.value);
                  }}
                />
              </label>
            ))}
            <div className="flex flex-wrap gap-3">
              <Button variant="quiet" onClick={back}>
                {saved ? "Retour à l’historique" : "Retour au carnet"}
              </Button>
              <Button type="submit">Enregistrer</Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="space-y-4 p-6">
          {visit ? (
            <>
              <p>
                {dateLabel(visit.date)} · {visit.type} · Visa en attente
              </p>
              {[
                ["Points abordés", visit.points],
                ["Bilan", visit.summary],
                ["Suites à donner", visit.next],
              ].map(([label, value]) => (
                <div key={label}>
                  <h2 className="font-bold">{label}</h2>
                  <p className="mt-1 whitespace-pre-wrap text-[14px]">{value || "—"}</p>
                </div>
              ))}
            </>
          ) : (
            <p className="text-[14px] text-[#5f6b76]">
              {learner.visit
                ? "Le compte rendu est attribué à l’école. Il n’a pas encore été enregistré."
                : "Aucun compte rendu n’est attribué à ce carnet."}
            </p>
          )}
        </Card>
      )}
    </div>
  );
}

export function Monitoring({
  list,
  goToList,
  promotion,
  changePromotion,
  items,
  add,
  openBook,
  visitSaved,
}: {
  list: boolean;
  goToList: (show: boolean) => void;
  promotion: string;
  changePromotion: (value: string) => void;
  items: Absence[];
  add: (entry: Omit<Absence, "id">) => void;
  openBook: (learner: Learner) => void;
  visitSaved: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const [learnerId, setLearnerId] = useState<Learner["id"] | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [dateError, setDateError] = useState("");
  const [saved, setSaved] = useState(false);
  const members = learners.filter((learner) => learner.promotion === promotion);
  const filtered = items.filter((item) => members.some(({ id }) => id === item.learnerId));
  return (
    <div className="space-y-5">
      {list && (
        <button
          type="button"
          onClick={() => goToList(false)}
          className="text-[14px] font-bold text-[#5e8370]"
        >
          ‹ Suivi et pilotage
        </button>
      )}
      <Heading
        title={list ? "Absences" : "Suivi et pilotage"}
        description={
          list
            ? "Consultez et enregistrez les absences de la promotion sélectionnée."
            : "Repérez les échéances et l’état du suivi de chaque promotion."
        }
      />
      <div className="max-w-xs">
        <PromotionFilter
          value={promotion}
          change={(value) => {
            changePromotion(value);
            setLearnerId("");
            setSaved(false);
          }}
          all={false}
        />
      </div>
      {!list ? (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <h2 className="font-bold">{promotion}</h2>
            <Button variant="secondary" onClick={() => goToList(true)}>
              Voir les absences ({filtered.length})
            </Button>
          </div>
          {members.map((learner) => (
            <TaskRow
              key={learner.id}
              title={learner.name}
              detail={
                learner.visit
                  ? `12/12/2026 · Visite en entreprise · ${visitSaved ? "Compte rendu enregistré" : "Échéance à venir"}`
                  : "Aucune échéance de visite à venir"
              }
              status={learner.visit && !visitSaved ? "À compléter" : "À jour"}
              action="Ouvrir le carnet"
              onClick={() => openBook(learner)}
            />
          ))}
        </Card>
      ) : (
        <>
          {saved && <Notice>Absence enregistrée. Le filtre de promotion est conservé.</Notice>}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
              <h2 className="font-bold">Absences · {promotion}</h2>
              {!adding && (
                <Button
                  onClick={() => {
                    setAdding(true);
                    setSaved(false);
                  }}
                >
                  Ajouter une absence
                </Button>
              )}
            </div>
            {adding ? (
              <form
                className="space-y-4 border-t border-[#dde2e6] p-6"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!learnerId) return;
                  if (to < from) {
                    setDateError(
                      "La date de fin doit être postérieure ou égale à la date de début.",
                    );
                    (event.currentTarget.elements.namedItem("to") as HTMLInputElement).focus();
                    return;
                  }
                  add({ learnerId, from, to });
                  setSaved(true);
                  setAdding(false);
                  setLearnerId("");
                  setFrom("");
                  setTo("");
                  setDateError("");
                }}
              >
                <label className="block text-[14px] font-bold">
                  Apprenant
                  <select
                    className={`${field} mt-1`}
                    required
                    value={learnerId}
                    onChange={(event) => setLearnerId(event.target.value as typeof learnerId)}
                  >
                    <option value="">Choisir un apprenant</option>
                    {members.map(({ id, name }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-[14px] font-bold">
                    Du{" "}
                    <input
                      required
                      className={`${field} mt-1`}
                      type="date"
                      value={from}
                      onChange={(event) => {
                        setFrom(event.target.value);
                        setDateError("");
                      }}
                    />
                  </label>
                  <label className="text-[14px] font-bold">
                    Au{" "}
                    <input
                      required
                      name="to"
                      className={`${field} mt-1`}
                      type="date"
                      value={to}
                      aria-invalid={!!dateError}
                      aria-describedby={dateError ? "absence-dates" : undefined}
                      onChange={(event) => {
                        setTo(event.target.value);
                        setDateError("");
                      }}
                    />
                    {dateError && <InlineError id="absence-dates">{dateError}</InlineError>}
                  </label>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="quiet"
                    onClick={() => {
                      setAdding(false);
                      setLearnerId("");
                      setFrom("");
                      setTo("");
                      setDateError("");
                    }}
                  >
                    Annuler
                  </Button>
                  <Button type="submit">Enregistrer l’absence</Button>
                </div>
              </form>
            ) : filtered.length ? (
              filtered.map((item) => {
                const learner = members.find(({ id }) => id === item.learnerId)!;
                return (
                  <TaskRow
                    key={item.id}
                    title={learner.name}
                    detail={`Du ${dateLabel(item.from)} au ${dateLabel(item.to)}`}
                    status="Enregistrée"
                    action="Voir le carnet"
                    onClick={() => openBook(learner)}
                  />
                );
              })
            ) : (
              <p className="px-6 pb-5 text-[14px] text-[#5f6b76]">
                Aucune absence enregistrée pour cette promotion.
              </p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

const questionnaires = [
  "Rapport périodique d’activité",
  "Évaluation des compétences",
  "Compte rendu de visite",
];
export type PromotionSetup = {
  name: string;
  level: string;
  groups: string;
  questionnaires: string[];
  id: number;
};
export const firstSetup: PromotionSetup = {
  id: 1,
  name: "M2 CIM 2025/2026",
  level: "Master 2",
  groups: "CIM — Groupe A",
  questionnaires: [questionnaires[0]],
};
const emptySetup: PromotionSetup = {
  id: 0,
  name: defaultPromotion,
  level: "Master 2",
  groups: "",
  questionnaires: [],
};

export function Admin({
  items,
  save,
  onPlan,
}: {
  items: PromotionSetup[];
  save: (item: PromotionSetup) => void;
  onPlan: () => void;
}) {
  const [step, setStep] = useState<"centres" | "formation" | "promotion" | "confirm" | "planning">(
    "centres",
  );
  const [draft, setDraft] = useState(emptySetup);
  const [saved, setSaved] = useState("");
  const original = items.find((item) => item.id === draft.id);
  const change = (values: Partial<PromotionSetup>) =>
    setDraft((current) => ({ ...current, ...values }));
  const commit = () => {
    save({ ...draft, name: draft.name.trim(), groups: draft.groups.trim() });
    setSaved(`Promotion « ${draft.name.trim()} » enregistrée.`);
    setStep("formation");
  };
  return (
    <div className="space-y-5">
      <p className="flex flex-wrap gap-2 text-[13px]">
        <button
          type="button"
          className="font-bold text-[#5e8370]"
          onClick={() => setStep("centres")}
        >
          Administration
        </button>
        <span>/</span>
        <span>Centres et formations</span>
        {step !== "centres" && (
          <>
            <span>/</span>
            <span>Master Informatique CIM</span>
          </>
        )}
      </p>
      {saved && <Notice>{saved}</Notice>}
      {step === "centres" && (
        <>
          <Heading
            title="Centres et formations"
            description="Université Lyon · Campus Berges du Rhône"
          />
          <Card className="overflow-hidden">
            <h2 className="px-6 py-4 font-bold">Formations du centre</h2>
            <TaskRow
              title="Master Informatique CIM"
              detail="Conception Infographique et Multimédia"
              status="Active"
              action="Ouvrir la formation"
              onClick={() => {
                setSaved("");
                setStep("formation");
              }}
            />
          </Card>
        </>
      )}
      {step === "formation" && (
        <>
          <Heading
            title="Niveaux et promotions"
            description="Master Informatique CIM · Université Lyon · Campus Berges du Rhône"
          />
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
              <h2 className="font-bold">Promotions</h2>
              <Button
                onClick={() => {
                  setSaved("");
                  setDraft({
                    ...emptySetup,
                    name: items.some(({ name }) => name === defaultPromotion)
                      ? ""
                      : defaultPromotion,
                  });
                  setStep("promotion");
                }}
              >
                Créer une promotion
              </Button>
            </div>
            {items.map((item) => (
              <TaskRow
                key={item.id}
                title={item.name}
                detail={`${item.level} · ${item.groups} · ${item.questionnaires.length} questionnaire(s)`}
                status="Configurée"
                action="Configurer"
                onClick={() => {
                  setSaved("");
                  setDraft(item);
                  setStep("promotion");
                }}
              />
            ))}
          </Card>
          <Button variant="secondary" onClick={() => setStep("planning")}>
            Ouvrir le planning
          </Button>
        </>
      )}
      {(step === "promotion" || step === "confirm") && (
        <>
          <Heading
            title={
              step === "confirm"
                ? "Confirmer les effets"
                : original
                  ? "Configurer la promotion"
                  : "Nouvelle promotion"
            }
            description="Master Informatique CIM · Université Lyon"
          />
          <Card className="p-6">
            {step === "confirm" && original ? (
              <div className="space-y-4">
                <p>
                  Confirmez les changements de rattachement avant d’enregistrer. Aucun carnet ni
                  questionnaire ne sera supprimé.
                </p>
                <dl className="space-y-3 text-[14px]">
                  <div>
                    <dt className="font-bold">Groupes de carnets concernés</dt>
                    <dd>
                      {original.groups} → {draft.groups}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Questionnaires concernés</dt>
                    <dd>
                      {original.questionnaires.join(", ") || "Aucun"} →{" "}
                      {draft.questionnaires.join(", ") || "Aucun"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Niveau</dt>
                    <dd>
                      {original.level} → {draft.level}
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-3">
                  <Button variant="quiet" onClick={() => setStep("promotion")}>
                    Revenir à la saisie
                  </Button>
                  <Button onClick={commit}>Confirmer et enregistrer</Button>
                </div>
              </div>
            ) : (
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!draft.name.trim() || !draft.groups.trim()) {
                    const input = event.currentTarget.elements.namedItem(
                      !draft.name.trim() ? "name" : "groups",
                    ) as HTMLInputElement;
                    input.setCustomValidity("Renseignez ce champ.");
                    input.reportValidity();
                    return;
                  }
                  if (
                    items.some(
                      (item) =>
                        item.id !== draft.id && normalize(item.name) === normalize(draft.name),
                    )
                  ) {
                    const input = event.currentTarget.elements.namedItem(
                      "name",
                    ) as HTMLInputElement;
                    input.setCustomValidity("Une promotion porte déjà ce nom.");
                    input.reportValidity();
                    return;
                  }
                  if (
                    original &&
                    (draft.groups.trim() !== original.groups ||
                      draft.level !== original.level ||
                      draft.questionnaires.some(
                        (name) => !original.questionnaires.includes(name),
                      ) ||
                      draft.questionnaires.length !== original.questionnaires.length)
                  )
                    setStep("confirm");
                  else commit();
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-[14px] font-bold">
                    Nom de la promotion
                    <input
                      name="name"
                      required
                      className={`${field} mt-1`}
                      value={draft.name}
                      onChange={(event) => {
                        event.target.setCustomValidity("");
                        change({ name: event.target.value });
                      }}
                    />
                  </label>
                  <label className="text-[14px] font-bold">
                    Niveau
                    <select
                      className={`${field} mt-1`}
                      value={draft.level}
                      onChange={(event) => change({ level: event.target.value })}
                    >
                      <option>Master 1</option>
                      <option>Master 2</option>
                    </select>
                  </label>
                </div>
                <label className="block text-[14px] font-bold">
                  Groupes de carnets
                  <input
                    name="groups"
                    className={`${field} mt-1`}
                    value={draft.groups}
                    required
                    placeholder="Ex. : CIM — Groupe A, Groupe B"
                    onChange={(event) => {
                      event.target.setCustomValidity("");
                      change({ groups: event.target.value });
                    }}
                  />
                </label>
                <fieldset>
                  <legend className="mb-2 font-bold">Questionnaires associés</legend>
                  {questionnaires.map((name) => (
                    <label key={name} className="flex items-center gap-2 py-1 text-[14px]">
                      <input
                        type="checkbox"
                        className="size-4 accent-[#5e8370]"
                        checked={draft.questionnaires.includes(name)}
                        onChange={(event) =>
                          change({
                            questionnaires: event.target.checked
                              ? [...draft.questionnaires, name]
                              : draft.questionnaires.filter((item) => item !== name),
                          })
                        }
                      />
                      {name}
                    </label>
                  ))}
                </fieldset>
                <div className="flex flex-wrap gap-3">
                  <Button variant="quiet" onClick={() => setStep("formation")}>
                    Annuler
                  </Button>
                  <Button variant="secondary">Importer un plan de formation</Button>
                  <Button type="submit">Enregistrer</Button>
                </div>
              </form>
            )}
          </Card>
        </>
      )}
      {step === "planning" && (
        <>
          <button
            type="button"
            onClick={() => setStep("formation")}
            className="text-[14px] font-bold text-[#5e8370]"
          >
            ‹ Niveaux et promotions
          </button>
          <Heading
            title="Planning des promotions"
            description="Questionnaires associés, par promotion."
          />
          <Card className="divide-y divide-[#dde2e6]">
            {items.map((item) => (
              <div className="flex items-start gap-3 p-5" key={item.id}>
                <Icon name="calendar" size={18} />
                <div>
                  <h2 className="font-bold">{item.name}</h2>
                  <p className="text-[14px] text-[#5f6b76]">
                    {item.questionnaires.join(" · ") || "Aucun questionnaire associé"}
                  </p>
                </div>
              </div>
            ))}
          </Card>
          <Button variant="secondary" onClick={onPlan}>
            Planifier un questionnaire
          </Button>
        </>
      )}
    </div>
  );
}
