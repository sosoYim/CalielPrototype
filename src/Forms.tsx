import { useState } from "react";
import { normalize, reportTitle, type Publication } from "./caliel";
import { Card, Heading, Icon, outOfScope, StatusBadge, TaskRow, type Status } from "./ui";

export type FormDetail = "past" | "balance";
export const formDetails = {
  past: {
    title: "Rapport périodique d’activité n°1",
    status: "Terminé",
    period: "Période 1 · octobre 2026",
    description: "Le rapport a été transmis et visé par le tuteur entreprise et l’école.",
  },
  balance: {
    title: "Bilan d’alternance",
    status: "En attente",
    period: "Période 2 · novembre 2026",
    description:
      "Transmis le 20/11/2026. Le visa de M. Messai, tuteur entreprise, est attendu avant le visa de l’école.",
  },
} as const;

const groups = ["À compléter", "À viser", "Enregistrés / en attente", "Terminés"] as const;
type Group = (typeof groups)[number];
type Entry = {
  id: string | number;
  title: string;
  detail: string;
  type: string;
  period: string;
  due: string;
  group: Group;
  status: Status;
  action: string;
  open: () => void;
};

export default function Forms({
  submitted,
  reportNote,
  returned = false,
  items,
  report,
  detail,
  publication,
}: {
  submitted: boolean;
  reportNote?: string;
  returned?: boolean;
  items: Publication[];
  report: () => void;
  detail: (value: FormDetail) => void;
  publication: (id: number) => void;
}) {
  const [group, setGroup] = useState<Group>("À compléter");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [period, setPeriod] = useState("");
  const [due, setDue] = useState("");
  const list: Entry[] = [
    {
      id: "report",
      title: reportTitle,
      detail: reportNote ?? "M2 CIM 2026/2027 · Période 2 · novembre · Échéance 05/12/2026",
      type: "Rapport",
      period: "Période 2",
      due: "2026-12-05",
      group: submitted ? "Enregistrés / en attente" : "À compléter",
      status: submitted ? "En attente" : returned ? "À compléter" : "Brouillon",
      action: submitted ? "Consulter" : returned ? "Corriger" : "Reprendre",
      open: report,
    },
    {
      id: "self-evaluation",
      title: "Évaluation de mi-parcours",
      detail: "Auto-évaluation · M2 CIM 2026/2027 · Échéance 19/12/2026",
      type: "Évaluation",
      period: "Période 2",
      due: "2026-12-19",
      group: "À compléter",
      status: "À compléter",
      action: "Compléter",
      open: outOfScope,
    },
    {
      id: "balance",
      title: formDetails.balance.title,
      detail: formDetails.balance.description,
      type: "Bilan",
      period: "Période 2",
      due: "",
      group: "Enregistrés / en attente",
      status: "En attente",
      action: "Consulter",
      open: () => detail("balance"),
    },
    {
      id: "past",
      title: formDetails.past.title,
      detail: formDetails.past.description,
      type: "Rapport",
      period: "Période 1",
      due: "",
      group: "Terminés",
      status: "Terminé",
      action: "Consulter",
      open: () => detail("past"),
    },
    ...items
      .filter((item) => item.visa.includes("learner") && !item.progress.learner?.visa)
      .map((item): Entry => ({
        id: item.id,
        title: item.title,
        detail: "Information ciblée · Visa demandé par l’école",
        type: "Information",
        period: "",
        due: "",
        group: "À viser",
        status: "À viser",
        action: "Lire et viser",
        open: () => publication(item.id),
      })),
  ];
  const rows = list
    .filter(
      (item) =>
        item.group === group &&
        normalize(item.title).includes(normalize(query)) &&
        (!type || item.type === type) &&
        (!period || item.period === period) &&
        (!due || (due === "with" ? !!item.due : !item.due)),
    )
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  return (
    <div className="space-y-5">
      <Heading
        title="Mes formulaires"
        description="Retrouvez les formulaires de votre carnet, classés selon ce qu’il reste à faire."
      />
      <nav
        aria-label="États des formulaires"
        className="flex gap-6 overflow-x-auto border-b border-[#dde2e6] text-[14px] text-[#5f6b76]"
      >
        {groups.map((item) => (
          <button
            type="button"
            key={item}
            aria-current={item === group ? "page" : undefined}
            onClick={() => setGroup(item)}
            className={`whitespace-nowrap pb-3 ${item === group ? "border-b-[3px] border-[#5e8370] font-bold text-[#3f5a4c]" : ""}`}
          >
            {item}{" "}
            <b
              className={`ml-1 rounded-full px-2 ${item === group ? "bg-[#5e8370] text-white" : "bg-[#eaf1ed] text-[#3f5a4c]"}`}
            >
              {list.filter((entry) => entry.group === item).length}
            </b>
          </button>
        ))}
      </nav>
      <div className="flex flex-wrap gap-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-md border border-[#dde2e6] bg-white px-3">
          <Icon name="search" size={18} />
          <input
            aria-label="Rechercher par nom de formulaire"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full min-w-0"
            placeholder="Rechercher par nom de formulaire…"
          />
        </label>
        <select
          aria-label="Type"
          className="min-h-10 rounded-md border border-[#dde2e6] bg-white px-3 py-2 text-[14px]"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="">Type : tous</option>
          {["Rapport", "Bilan", "Évaluation", "Information"].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="Période"
          className="min-h-10 rounded-md border border-[#dde2e6] bg-white px-3 py-2 text-[14px]"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option value="">Période : 2026/2027</option>
          <option>Période 1</option>
          <option>Période 2</option>
        </select>
        <select
          aria-label="Échéance"
          className="min-h-10 rounded-md border border-[#dde2e6] bg-white px-3 py-2 text-[14px]"
          value={due}
          onChange={(event) => setDue(event.target.value)}
        >
          <option value="">Échéance : toutes</option>
          <option value="with">Avec une échéance</option>
          <option value="without">Sans échéance</option>
        </select>
      </div>
      <Card className="overflow-hidden">
        <h2 className="bg-[#f4f6f7] px-6 py-3 text-[12px] font-bold text-[#5f6b76]">
          {rows.length} résultat(s) · ÉCHÉANCE LA PLUS PROCHE
        </h2>
        {rows.map((item) => (
          <TaskRow
            key={item.id}
            title={item.title}
            detail={item.detail}
            status={item.status}
            action={item.action}
            onClick={item.open}
          />
        ))}
        {!rows.length && (
          <p className="p-6 text-[14px] text-[#5f6b76]">
            Aucun formulaire ne correspond à ces filtres.
          </p>
        )}
      </Card>
      <Card className="p-6">
        <h2 className="font-bold">Comprendre les états</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {(
            [
              ["À compléter", "Vous devez répondre."],
              ["Brouillon", "Réponses enregistrées, non transmises."],
              ["En attente", "Transmis, un autre acteur doit agir."],
              ["À viser", "Vous devez lire et viser."],
              ["Terminé", "Tous les visas ont été donnés."],
            ] as const
          ).map(([status, description]) => (
            <div key={status}>
              <StatusBadge>{status}</StatusBadge>
              <p className="mt-2 text-[12px] text-[#5f6b76]">{description}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
