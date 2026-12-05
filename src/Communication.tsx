import { useState } from "react";
import {
  type Publication,
  type RecipientRole,
  dateLabel,
  demoDate,
  isForRecipient,
  promotions,
  publicationAction,
  publicationComplete,
  recipientRoles,
  roleLabels,
} from "./caliel";
import { Button, Card, field, Heading, InlineError, Notice, outOfScope, TaskRow } from "./ui";

type Draft = Omit<Publication, "id" | "progress">;
const blank: Draft = {
  title: "",
  body: "",
  date: demoDate,
  promotion: "",
  contract: "",
  audience: [],
  visa: [],
  acceptance: [],
};

export function RecipientRows({
  items,
  role,
  open,
}: {
  items: Publication[];
  role: RecipientRole;
  open: (id: number) => void;
}) {
  return (
    <>
      {items.map((item) => (
        <TaskRow
          key={item.id}
          title={`Information « ${item.title} »`}
          detail={
            item.id === 1
              ? "Publiée par l’école le 27/11 · Lecture et visa demandés"
              : `Publiée par l’école · Effet le ${dateLabel(item.date)}`
          }
          status={
            publicationComplete(item, role)
              ? "Terminé"
              : item.visa.includes(role) && !item.progress[role]?.visa
                ? "À viser"
                : item.acceptance.includes(role) && !item.progress[role]?.acceptance
                  ? "À compléter"
                  : "À lire"
          }
          action={publicationAction(item, role)}
          onClick={() => open(item.id)}
        />
      ))}
    </>
  );
}

export function Inbox({
  items,
  role,
  open,
}: {
  items: Publication[];
  role: RecipientRole;
  open: (id: number) => void;
}) {
  return (
    <div className="space-y-5">
      <Heading
        title="Informations ciblées"
        description="Les informations qui vous concernent et les actions attendues."
      />
      <Card className="overflow-hidden">
        <h2 className="px-6 py-4 font-bold">À faire et informations consultées</h2>
        <RecipientRows items={items} role={role} open={open} />
        {!items.length && (
          <p className="px-6 pb-5 text-[14px] text-[#5f6b76]">
            Aucune information ne vous est destinée pour le moment.
          </p>
        )}
      </Card>
    </div>
  );
}

export function ReadPublication({
  item,
  role,
  update,
  back,
}: {
  item: Publication;
  role: RecipientRole;
  update: (key: "visa" | "acceptance") => void;
  back: () => void;
}) {
  const progress = item.progress[role];
  return (
    <div className="space-y-5">
      <button type="button" className="text-[14px] font-bold text-[#5e8370]" onClick={back}>
        ‹ Retour aux informations
      </button>
      <Heading
        title={item.title}
        description={`Information de l’école · Date d’effet : ${dateLabel(item.date)}`}
      />
      <Card className="space-y-5 p-6">
        <p className="whitespace-pre-wrap text-[15px]">{item.body}</p>
        <ul
          className="space-y-1 border-t border-[#dde2e6] pt-4 text-[14px] text-[#5f6b76]"
          aria-live="polite"
        >
          <li>Lecture enregistrée</li>
          {item.visa.includes(role) && (
            <li>
              {progress?.visa
                ? "Visa enregistré"
                : "Visa demandé : confirmez que vous avez pris connaissance de cette information."}
            </li>
          )}
          {item.acceptance.includes(role) && (
            <li>
              {progress?.acceptance
                ? "Acceptation enregistrée"
                : "Acceptation demandée : indiquez votre accord avec cette information."}
            </li>
          )}
        </ul>
        {publicationComplete(item, role) ? (
          <Notice>Toutes les actions demandées sont terminées.</Notice>
        ) : (
          <div className="flex flex-wrap gap-3">
            {item.visa.includes(role) && !progress?.visa && (
              <Button onClick={() => update("visa")}>Viser l’information</Button>
            )}
            {item.acceptance.includes(role) && !progress?.acceptance && (
              <Button variant="secondary" onClick={() => update("acceptance")}>
                Accepter l’information
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

export function SchoolCommunication({
  items,
  publish,
  openInbox,
}: {
  items: Publication[];
  publish: (item: Draft) => void;
  openInbox: () => void;
}) {
  const [step, setStep] = useState<"history" | "write" | "verify" | "tracking">("history");
  const [draft, setDraft] = useState<Draft>(blank);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(false);
  const tracking = items.find(({ id }) => id === selected);
  const change = (value: Partial<Draft>) => setDraft((current) => ({ ...current, ...value }));
  function toggle(
    fieldName: "audience" | "visa" | "acceptance",
    role: RecipientRole,
    checked: boolean,
  ) {
    setDraft((current) => {
      const next = checked
        ? [...current[fieldName], role]
        : current[fieldName].filter((item) => item !== role);
      if (fieldName === "audience" && !checked)
        return {
          ...current,
          audience: next,
          visa: current.visa.filter((item) => item !== role),
          acceptance: current.acceptance.filter((item) => item !== role),
        };
      return { ...current, [fieldName]: next };
    });
    setError("");
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title="Communication"
          description="Diffusez des informations ciblées et suivez les réponses attendues."
        />
        <Button
          onClick={() => {
            if (step !== "write" && step !== "verify") {
              setDraft(blank);
              setError("");
              setPublished(false);
            }
            setStep("write");
          }}
        >
          + Nouvelle information
        </Button>
      </div>
      <nav
        aria-label="Navigation de la communication"
        className="flex gap-6 overflow-x-auto border-b border-[#dde2e6] text-[14px] text-[#5f6b76]"
      >
        {(
          [
            ["Historique des publications", step === "history" || step === "tracking", () => setStep("history")],
            ["Informations reçues", false, openInbox],
            ["Messagerie privée", false, undefined],
          ] as const
        ).map(([label, current, action]) => (
          <button
            type="button"
            key={label}
            aria-current={current ? "page" : undefined}
            onClick={action ?? outOfScope}
            className={`whitespace-nowrap pb-3 ${current ? "border-b-[3px] border-[#5e8370] font-bold text-[#3f5a4c]" : ""}`}
          >
            {label}
          </button>
        ))}
      </nav>
      {step === "history" && (
        <>
          {published && (
            <Notice>
              Information publiée dans le prototype. Seuls les destinataires ciblés y ont accès à
              partir de la date d’effet.
            </Notice>
          )}
          <Card className="overflow-hidden">
            <h2 className="px-6 py-4 font-bold">Informations ciblées</h2>
            {items.map((item) => (
              <TaskRow
                key={item.id}
                title={item.title}
                detail={`${item.audience.map((role) => roleLabels[role]).join(", ")} · Effet le ${dateLabel(item.date)}`}
                status="Publiée"
                action="Suivre les réponses"
                onClick={() => {
                  setSelected(item.id);
                  setStep("tracking");
                }}
              />
            ))}
          </Card>
        </>
      )}
      {step === "tracking" && tracking && (
        <Card className="space-y-4 p-6">
          <h2 className="text-[20px] font-bold">{tracking.title}</h2>
          <p className="whitespace-pre-wrap text-[14px]">{tracking.body}</p>
          <p className="text-[13px] text-[#5f6b76]">
            {tracking.promotion || "Toutes les promotions"} ·{" "}
            {tracking.contract || "Tous les contrats"} · Effet le {dateLabel(tracking.date)}
          </p>
          <ul className="divide-y divide-[#dde2e6] border-t border-[#dde2e6]">
            {tracking.audience.map((role) => {
              const progress = tracking.progress[role];
              return (
                <li key={role} className="flex flex-wrap justify-between gap-2 py-3 text-[14px]">
                  <strong>{roleLabels[role]}</strong>
                  <span>
                    {isForRecipient(tracking, role)
                      ? [
                          tracking.date > demoDate
                            ? "Diffusion programmée"
                            : progress?.read
                              ? "Lu"
                              : "Non lu",
                          tracking.visa.includes(role)
                            ? progress?.visa
                              ? "Visé"
                              : "Visa en attente"
                            : "Sans visa",
                          tracking.acceptance.includes(role)
                            ? progress?.acceptance
                              ? "Accepté"
                              : "Acceptation en attente"
                            : "Sans acceptation",
                        ].join(" · ")
                      : "Aucun destinataire de démonstration ne correspond à ces filtres"}
                  </span>
                </li>
              );
            })}
          </ul>
          <Button variant="quiet" onClick={() => setStep("history")}>
            Retour à l’historique
          </Button>
        </Card>
      )}
      {step === "write" && (
        <Card className="p-6">
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!draft.title.trim() || !draft.body.trim()) {
                const input = event.currentTarget.elements.namedItem(
                  !draft.title.trim() ? "title" : "body",
                ) as HTMLInputElement | HTMLTextAreaElement;
                input.setCustomValidity("Renseignez ce champ.");
                input.reportValidity();
                return;
              }
              if (!draft.audience.length) {
                setError("Choisissez au moins un rôle destinataire.");
                (event.currentTarget.querySelector("[name=audience]") as HTMLInputElement).focus();
                return;
              }
              setStep("verify");
            }}
          >
            <h2 className="text-[20px] font-bold">Nouvelle information ciblée</h2>
            <label className="block text-[14px] font-bold">
              Titre
              <input
                name="title"
                className={`${field} mt-1`}
                value={draft.title}
                onChange={(event) => {
                  event.target.setCustomValidity("");
                  change({ title: event.target.value });
                }}
                required
              />
            </label>
            <label className="block text-[14px] font-bold">
              Contenu
              <textarea
                name="body"
                className={`${field} mt-1`}
                value={draft.body}
                onChange={(event) => {
                  event.target.setCustomValidity("");
                  change({ body: event.target.value });
                }}
                required
                rows={4}
              />
            </label>
            <label className="block max-w-xs text-[14px] font-bold">
              Date d’effet
              <input
                type="date"
                className={`${field} mt-1`}
                value={draft.date}
                onChange={(event) => change({ date: event.target.value })}
                required
              />
            </label>
            <div className="grid gap-4 border-t border-[#dde2e6] pt-4 sm:grid-cols-2">
              <label className="text-[14px] font-bold">
                Promotion
                <select
                  className={`${field} mt-1`}
                  value={draft.promotion}
                  onChange={(event) => change({ promotion: event.target.value })}
                >
                  <option value="">Toutes les promotions</option>
                  {promotions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label className="text-[14px] font-bold">
                Type de contrat
                <select
                  className={`${field} mt-1`}
                  value={draft.contract}
                  onChange={(event) => change({ contract: event.target.value })}
                >
                  <option value="">Tous les contrats</option>
                  <option>Apprentissage</option>
                  <option>Professionnalisation</option>
                </select>
              </label>
            </div>
            <fieldset>
              <legend className="mb-2 font-bold">Rôles destinataires *</legend>
              {recipientRoles.map((role) => (
                <label key={role} className="flex items-center gap-2 py-1 text-[14px]">
                  <input
                    type="checkbox"
                    name="audience"
                    className="size-4 accent-[#5e8370]"
                    checked={draft.audience.includes(role)}
                    aria-describedby={error ? "audience-error" : undefined}
                    onChange={(event) => toggle("audience", role, event.target.checked)}
                  />
                  {roleLabels[role]}
                </label>
              ))}
              {error && <InlineError id="audience-error">{error}</InlineError>}
            </fieldset>
            {!!draft.audience.length && (
              <div className="grid gap-4 rounded-lg bg-[#f4f6f7] p-4 sm:grid-cols-2">
                {(["visa", "acceptance"] as const).map((key) => (
                  <fieldset key={key}>
                    <legend className="mb-2 font-bold">
                      {key === "visa" ? "Demander un visa" : "Demander une acceptation"}
                    </legend>
                    {draft.audience.map((role) => (
                      <label key={role} className="flex items-center gap-2 py-1 text-[14px]">
                        <input
                          type="checkbox"
                          className="size-4 accent-[#5e8370]"
                          checked={draft[key].includes(role)}
                          onChange={(event) => toggle(key, role, event.target.checked)}
                        />
                        {roleLabels[role]}
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Button variant="quiet" onClick={() => setStep("history")}>
                Annuler
              </Button>
              <Button type="submit">Vérifier avant diffusion</Button>
            </div>
          </form>
        </Card>
      )}
      {step === "verify" && (
        <Card className="space-y-4 p-6">
          <h2 className="text-[20px] font-bold">Vérification avant diffusion</h2>
          <strong>{draft.title}</strong>
          <p className="whitespace-pre-wrap text-[14px]">{draft.body}</p>
          <dl className="space-y-2 border-t border-[#dde2e6] pt-4 text-[14px]">
            {[
              ["Date d’effet", dateLabel(draft.date)],
              ["Promotion", draft.promotion || "Toutes"],
              ["Contrats", draft.contract || "Tous"],
              ["Destinataires", draft.audience.map((role) => roleLabels[role]).join(", ")],
              [
                "Visa demandé à",
                draft.visa.map((role) => roleLabels[role]).join(", ") || "Aucun rôle",
              ],
              [
                "Acceptation demandée à",
                draft.acceptance.map((role) => roleLabels[role]).join(", ") || "Aucun rôle",
              ],
            ].map(([label, value]) => (
              <div className="flex flex-wrap gap-2" key={label}>
                <dt className="font-bold">{label} :</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <Button variant="quiet" onClick={() => setStep("write")}>
              Modifier
            </Button>
            <Button
              onClick={() => {
                publish({ ...draft, title: draft.title.trim(), body: draft.body.trim() });
                setPublished(true);
                setStep("history");
              }}
            >
              Publier
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
