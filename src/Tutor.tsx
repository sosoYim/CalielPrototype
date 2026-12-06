import { useState } from "react";
import { reportTitle } from "./caliel";
import {
  Button,
  Card,
  field,
  Heading,
  Icon,
  InlineError,
  StatusBadge,
  TaskRow,
  type Status,
} from "./ui";

export type TutorReview = {
  status: "pending" | "visa" | "returned";
  level: string;
  comment: string;
  visaTime: string;
  returnSection: number;
  returnComment: string;
  notifySchool: boolean;
  returnTime: string;
};
export const initialTutorReview: TutorReview = {
  status: "pending",
  level: "",
  comment: "",
  visaTime: "",
  returnSection: 1,
  returnComment: "",
  notifySchool: false,
  returnTime: "",
};
export const tutorScale = ["Non acquis", "En cours", "Acquis", "Maîtrisé"] as const;
const criterion = "Intégrer des contenus multimédias";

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

function Steps({ rows }: { rows: [string, string, Status][] }) {
  return (
    <div className="w-full divide-y divide-[#dde2e6] rounded-lg border border-[#dde2e6] text-left">
      {rows.map(([who, what, status]) => (
        <div key={who} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[180px_1fr_auto]">
          <span className="text-[13px] text-[#5f6b76]">{who}</span>
          <b className="order-3 col-span-2 text-[14px] sm:order-none sm:col-span-1">{what}</b>
          <StatusBadge>{status}</StatusBadge>
        </div>
      ))}
    </div>
  );
}

function ResultCard({
  icon,
  title,
  description,
  children,
}: {
  icon: "success" | "arrow";
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-center py-6 md:py-12">
      <Card className="flex w-full max-w-[720px] flex-col items-center gap-6 p-6 text-center md:p-10">
        <span
          className={`flex size-[72px] items-center justify-center rounded-full ${icon === "success" ? "bg-[#e3f3e8]" : "bg-[#e6edfb]"}`}
        >
          <Icon name={icon} size={icon === "success" ? 36 : 28} />
        </span>
        <div>
          <h1 className="text-[26px] font-bold">{title}</h1>
          <p className="mt-2 text-[15px] leading-6 text-[#5f6b76]">{description}</p>
        </div>
        {children}
      </Card>
    </div>
  );
}

function NextStep({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full gap-3 rounded-lg bg-[#f4f6f7] p-4 text-left">
      <Icon name="notify" />
      <div>
        <b className="text-[14px]">{title}</b>
        <p className="mt-1 text-[13px] leading-5 text-[#5f6b76]">{children}</p>
      </div>
    </div>
  );
}

export function TutorHome({
  submitted,
  review,
  evaluationDone,
  openReport,
  openEvaluation,
  openBook,
  extra,
  upcoming = [],
}: {
  upcoming?: [string, string, string, string][];
  submitted: string;
  review: TutorReview;
  evaluationDone: boolean;
  openReport: () => void;
  openEvaluation: () => void;
  openBook: () => void;
  extra?: React.ReactNode;
}) {
  const toVisa = !!submitted && review.status === "pending";
  const count = (toVisa ? 1 : 0) + (evaluationDone ? 0 : 1);
  const waiting = !toVisa || evaluationDone;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-bold">Bonjour M. Messai</h1>
        <p className="mt-1 text-[15px] text-[#5f6b76]">
          Mardi 2 décembre ·{" "}
          {count
            ? `${count} ${count === 1 ? "action vous attend" : "actions vous attendent"}`
            : "Aucune action en attente"}{" "}
          sur 1 carnet suivi
        </p>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <h2 className="px-6 py-4 text-[18px] font-bold">
              À faire <span className="ml-2 text-[14px] text-[#5f6b76]">{count}</span>
            </h2>
            <p className="bg-[#f4f6f7] px-6 py-2 text-[12px] font-bold text-[#5f6b76]">
              MES ACTIONS
            </p>
            {toVisa && (
              <TaskRow
                title={`${reportTitle} · Manon Clair`}
                detail={`Transmis le 02/12 à ${submitted} · visa demandé avant le 12/12`}
                status="À viser"
                action="Lire et viser"
                onClick={openReport}
              />
            )}
            {!evaluationDone && (
              <TaskRow
                title="Évaluation des compétences · Manon Clair"
                detail="Votre partie : bloc 2 · échéance le 12/12/2026"
                status="À compléter"
                action="Évaluer"
                onClick={openEvaluation}
              />
            )}
            {!count && (
              <p className="border-t border-[#dde2e6] px-6 py-4 text-[14px] text-[#5f6b76]">
                Vous êtes à jour : aucune action ne vous est demandée pour le moment.
              </p>
            )}
            {waiting && (
              <p className="bg-[#f4f6f7] px-6 py-2 text-[12px] font-bold text-[#5f6b76]">
                EN ATTENTE D’UN AUTRE ACTEUR / TERMINÉ
              </p>
            )}
            {!submitted && review.status !== "returned" && (
              <TaskRow
                title={`${reportTitle} · Manon Clair`}
                detail="En cours de rédaction par Manon · vous serez prévenu à la transmission"
                status="En attente"
                clock
                onClick={openBook}
              />
            )}
            {review.status === "returned" && (
              <TaskRow
                title={`${reportTitle} · Manon Clair`}
                detail={`Renvoyé par vous à ${review.returnTime} · correction attendue de Manon`}
                status="En attente"
                clock
                onClick={openReport}
              />
            )}
            {!!submitted && review.status === "visa" && (
              <TaskRow
                title={`${reportTitle} · Manon Clair`}
                detail={`Visé par vous le 02/12 à ${review.visaTime} · visa école attendu`}
                status="En attente"
                clock
                onClick={openReport}
              />
            )}
            {evaluationDone && (
              <TaskRow
                title="Évaluation des compétences · Manon Clair"
                detail="Évaluation enregistrée · consultable dans le carnet"
                status="Terminé"
                onClick={openEvaluation}
              />
            )}
          </Card>
          {extra}
        </div>
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-3 font-bold">Prochaines échéances</h2>
            {[
              ["12", "DÉC", "Visa du rapport n°2", "Manon Clair · à viser"],
              ["12", "DÉC", "Évaluation bloc 2", "Manon Clair · à renseigner"],
              ["12", "DÉC", "Visite en entreprise n°2", "Avec S. Nardone (école)"],
              ...upcoming,
            ].map(([date, month, title, sub]) => (
              <div key={title} className="flex items-center gap-3 py-1.5">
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
          </Card>
          <Card className="p-6">
            <h2 className="mb-3 font-bold">Carnet suivi</h2>
            <button
              type="button"
              onClick={openBook}
              className="flex w-full items-center gap-3 rounded-lg border border-[#dde2e6] p-3 text-left hover:bg-[#f4f6f7]"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-[#eaf1ed]">
                <Icon name="user" size={16} />
              </span>
              <span className="flex-1">
                <b className="block text-[14px]">Manon Clair</b>
                <small className="text-[#5f6b76]">M2 CIM 2026/2027 · Apprentissage</small>
              </span>
              <Icon name="chevron" size={16} />
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function TutorReport({
  sections,
  learnerLevel,
  submitted,
  review,
  update,
  toVisa,
  toReturn,
  home,
}: {
  sections: { title: string; text: string }[];
  learnerLevel: string;
  submitted: string;
  review: TutorReview;
  update: (next: Partial<TutorReview>) => void;
  toVisa: () => void;
  toReturn: () => void;
  home: () => void;
}) {
  const [error, setError] = useState(false);
  const readOnly = review.status !== "pending" || !submitted;
  const status: Status = readOnly ? "En attente" : "À viser";
  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Accueil", onClick: home },
          { label: "À viser", onClick: home },
          { label: "Rapport n°2 · Manon Clair" },
        ]}
      />
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1">
          <h1 className="text-[26px] font-bold">{reportTitle}</h1>
          <p className="text-[14px] text-[#5f6b76]">
            Manon Clair · M2 CIM 2026/2027 · Période 2
            {submitted ? ` · transmis le 02/12/2026 à ${submitted}` : ""}
          </p>
        </div>
        <StatusBadge>{status}</StatusBadge>
      </div>
      {readOnly && (
        <p className="rounded-lg bg-[#e6edfb] px-4 py-3 text-[14px] text-[#1f4fb8]">
          {review.status === "visa"
            ? `Vous avez visé ce rapport le 02/12/2026 à ${review.visaTime}. Le visa de l’école est attendu.`
            : review.status === "returned"
              ? `Vous avez renvoyé ce rapport à Manon à ${review.returnTime}. Il reviendra dans votre « À faire » après correction.`
              : "Manon n’a pas encore transmis ce rapport. Vous serez prévenu à la transmission."}
        </p>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4">
              <h2 className="font-bold">Réponses de Manon</h2>
              <span className="text-[12px] text-[#5f6b76]">Lecture seule</span>
            </div>
            {sections.map((section, index) => (
              <div key={section.title} className="border-t border-[#dde2e6] px-6 py-4">
                <b className="text-[14px]">
                  {index + 1} · {section.title}
                </b>
                <p className="mt-1 whitespace-pre-wrap text-[14px] leading-5 text-[#5f6b76]">
                  {section.text}
                </p>
              </div>
            ))}
          </Card>
          {!readOnly && (
            <Card className="space-y-4 p-6">
              <div>
                <h2 className="font-bold">Votre évaluation (tuteur)</h2>
                <p className="mt-1 text-[13px] text-[#5f6b76]">
                  « {criterion} » · échelle de l’école. Votre réponse est affichée à côté de celle
                  de Manon, sans la remplacer.
                </p>
              </div>
              <fieldset>
                <legend className="sr-only">Votre niveau pour « {criterion} » *</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {tutorScale.map((level) => (
                    <button
                      type="button"
                      key={level}
                      aria-pressed={review.level === level}
                      onClick={() => {
                        update({ level });
                        setError(false);
                      }}
                      className={`rounded-md border px-3 py-2.5 text-[14px] ${review.level === level ? "border-[#5e8370] bg-[#eaf1ed] font-bold text-[#3f5a4c]" : "border-[#dde2e6] bg-white"}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
                {error && (
                  <InlineError id="tutor-level-error">
                    Choisissez un niveau pour continuer vers le visa.
                  </InlineError>
                )}
              </fieldset>
              <p className="text-[13px] text-[#5f6b76]">
                Auto-évaluation de Manon : <b className="text-[#1f2933]">{learnerLevel}</b>
              </p>
              <label className="block text-[14px] font-bold">
                Commentaire <span className="font-normal text-[#5f6b76]">(facultatif)</span>
                <textarea
                  className={`${field} mt-1 font-normal`}
                  rows={2}
                  value={review.comment}
                  placeholder="Ex. : Très bon travail sur les vidéos ; à consolider sur l’animation."
                  onChange={(event) => update({ comment: event.target.value })}
                />
              </label>
              <div className="flex flex-wrap justify-between gap-3 border-t border-[#dde2e6] pt-4">
                <Button variant="secondary" onClick={toReturn}>
                  Renvoyer avec un commentaire
                </Button>
                <Button
                  onClick={() => {
                    if (!review.level) return setError(true);
                    toVisa();
                  }}
                >
                  Continuer vers le visa
                </Button>
              </div>
            </Card>
          )}
        </div>
        <Card className="p-5">
          <h2 className="font-bold">Circuit de validation</h2>
          {(
            [
              ["Manon Clair", "Apprenante · transmis", submitted ? "Terminé" : "Brouillon"],
              [
                "Vous",
                "Tuteur · lire et viser",
                review.status === "visa" ? "Visé" : review.status === "returned" ? "En attente" : "À viser",
              ],
              ["S. Nardone", "École · viser ensuite", "En attente"],
            ] as [string, string, Status][]
          ).map(([name, detail, state]) => (
            <div className="mt-4 flex gap-2" key={name}>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#eaf1ed]">
                <Icon name="user" size={16} />
              </span>
              <span>
                <b className="block text-[13px]">{name}</b>
                <small className="block text-[#5f6b76]">{detail}</small>
                <StatusBadge>{state}</StatusBadge>
              </span>
            </div>
          ))}
          <p className="mt-5 rounded-lg bg-[#f4f6f7] p-3 text-[12px] text-[#5f6b76]">
            Un visa confirme la lecture ; ce n’est pas une signature électronique.
          </p>
        </Card>
      </div>
    </div>
  );
}

export function TutorVisa({
  review,
  confirm,
  back,
  home,
}: {
  review: TutorReview;
  confirm: () => void;
  back: () => void;
  home: () => void;
}) {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Accueil", onClick: home },
          { label: "À viser", onClick: home },
          { label: "Rapport n°2 · Manon Clair", onClick: back },
          { label: "Visa" },
        ]}
      />
      <Heading title="Confirmer votre visa" description="Vérifiez votre contribution avant de viser." />
      <Card className="overflow-hidden">
        <dl className="divide-y divide-[#dde2e6] text-[14px]">
          {[
            ["Formulaire", `${reportTitle} · Manon Clair`],
            ["Votre évaluation", `${criterion} : ${review.level}`],
            ["Votre commentaire", review.comment.trim() || "Aucun commentaire"],
            ["Après votre visa", "S. Nardone (école) sera notifiée pour viser à son tour."],
          ].map(([term, value]) => (
            <div key={term} className="grid gap-1 px-6 py-3 sm:grid-cols-[200px_1fr]">
              <dt className="text-[#5f6b76]">{term}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <label className="flex items-center gap-3 border-t border-[#dde2e6] bg-[#f4f6f7] px-6 py-4 text-[14px]">
          <input
            type="checkbox"
            checked={checked}
            aria-describedby={error ? "visa-error" : undefined}
            onChange={(event) => {
              setChecked(event.target.checked);
              setError(false);
            }}
            className="size-5 accent-[#5e8370]"
          />
          J’ai lu les réponses de Manon et je confirme mon évaluation.
        </label>
      </Card>
      {error && (
        <InlineError id="visa-error">Cochez la confirmation de lecture pour viser.</InlineError>
      )}
      <p className="rounded-lg bg-[#e6edfb] p-4 text-[13px] text-[#1f4fb8]">
        ⓘ Viser ≠ signer. Votre visa apparaîtra dans le carnet de Manon avec la date.
      </p>
      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="quiet" onClick={back}>
          Retour au rapport
        </Button>
        <Button onClick={() => (checked ? confirm() : setError(true))}>Viser le rapport</Button>
      </div>
    </div>
  );
}

export function TutorVisaDone({
  review,
  submitted,
  home,
  forms,
}: {
  review: TutorReview;
  submitted: string;
  home: () => void;
  forms: () => void;
}) {
  return (
    <ResultCard
      icon="success"
      title="Visa enregistré"
      description={`${reportTitle} de Manon Clair · visé le 02/12/2026 à ${review.visaTime}.`}
    >
      <Steps
        rows={[
          ["Manon Clair", `A transmis le 02/12 à ${submitted}`, "Terminé"],
          ["Vous (tuteur)", "Visa donné", "Visé"],
          ["S. Nardone (école)", "Visa attendu", "En attente"],
        ]}
      />
      <NextStep title="Prochaine contribution : la référente école">
        S. Nardone a été notifiée. Manon est prévenue de votre visa.
      </NextStep>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="secondary" onClick={forms}>
          Voir mes formulaires
        </Button>
        <Button onClick={home}>Retour à l’accueil</Button>
      </div>
    </ResultCard>
  );
}

export function TutorReturn({
  sections,
  review,
  send,
  cancel,
  home,
}: {
  sections: string[];
  review: TutorReview;
  send: (next: Pick<TutorReview, "returnSection" | "returnComment" | "notifySchool">) => void;
  cancel: () => void;
  home: () => void;
}) {
  const [section, setSection] = useState(review.returnSection);
  const [comment, setComment] = useState(review.returnComment);
  const [notifySchool, setNotifySchool] = useState(review.notifySchool);
  const [error, setError] = useState(false);
  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "Accueil", onClick: home },
          { label: "À viser", onClick: home },
          { label: "Rapport n°2 · Manon Clair", onClick: cancel },
          { label: "Renvoyer" },
        ]}
      />
      <Heading
        title="Renvoyer le rapport à Manon"
        description="Le rapport repassera dans « À faire » de Manon. Expliquez ce qu’il faut compléter."
      />
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!comment.trim()) {
            setError(true);
            (event.currentTarget.elements.namedItem("return-comment") as HTMLTextAreaElement).focus();
            return;
          }
          send({ returnSection: section, returnComment: comment.trim(), notifySchool });
        }}
      >
        <Card className="space-y-4 p-6">
          <label className="block text-[14px] font-bold">
            Section concernée
            <select
              className={`${field} mt-1 font-normal`}
              value={section}
              onChange={(event) => setSection(Number(event.target.value))}
            >
              {sections.map((title, index) => (
                <option key={title} value={index}>
                  {index + 1} · {title}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] font-bold">
            Votre commentaire *
            <textarea
              name="return-comment"
              rows={3}
              className={`${field} mt-1 font-normal`}
              value={comment}
              aria-invalid={error}
              aria-describedby={error ? "return-error" : undefined}
              placeholder="Ex. : Peux-tu préciser la situation concrète : quel outil as-tu utilisé pour compresser les vidéos, et quel résultat as-tu obtenu ?"
              onChange={(event) => {
                setComment(event.target.value);
                setError(false);
              }}
            />
            {error && (
              <InlineError id="return-error">
                Expliquez à Manon ce qu’elle doit compléter.
              </InlineError>
            )}
          </label>
          <label className="flex items-center gap-2.5 text-[14px]">
            <input
              type="checkbox"
              checked={notifySchool}
              onChange={(event) => setNotifySchool(event.target.checked)}
              className="size-5 accent-[#5e8370]"
            />
            Prévenir aussi la référente école (S. Nardone)
          </label>
          <p className="rounded-lg bg-[#fdf0d5] px-4 py-3 text-[13px] text-[#8a5300]">
            Votre évaluation reste enregistrée. Manon pourra corriger son rapport puis le
            transmettre à nouveau.
          </p>
        </Card>
        <div className="flex flex-wrap justify-between gap-3">
          <Button variant="quiet" onClick={cancel}>
            Annuler
          </Button>
          <Button type="submit">Renvoyer à Manon</Button>
        </div>
      </form>
    </div>
  );
}

export function TutorReturned({
  review,
  sectionTitle,
  home,
}: {
  review: TutorReview;
  sectionTitle: string;
  home: () => void;
}) {
  return (
    <ResultCard
      icon="arrow"
      title="Rapport renvoyé à Manon"
      description="Manon a été notifiée. Le rapport n°2 revient dans son « À faire » avec votre commentaire."
    >
      <Steps
        rows={[
          ["Manon Clair", `Doit compléter la section ${review.returnSection + 1} · ${sectionTitle}`, "À compléter"],
          ["Vous (tuteur)", "Visa après correction", "En attente"],
          ["S. Nardone (école)", review.notifySchool ? "Prévenue · visa ensuite" : "Visa ensuite", "En attente"],
        ]}
      />
      <NextStep title="Et ensuite ?">
        Quand Manon aura transmis à nouveau, le rapport réapparaîtra dans votre « À faire ».
      </NextStep>
      <Button onClick={home}>Retour à l’accueil</Button>
    </ResultCard>
  );
}
