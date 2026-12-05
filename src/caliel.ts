export const roles = {
  learner: { label: "Apprenante", space: "ESPACE APPRENANT", name: "Manon Clair" },
  tutor: { label: "Tuteur entreprise", space: "ESPACE TUTEUR", name: "Mohamed-Lamine Messai" },
  school: { label: "École / CFA", space: "ESPACE ÉCOLE", name: "Sabrina Nardone" },
  admin: { label: "Administration", space: "ESPACE ADMINISTRATION", name: "Gestion du centre" },
  hr: { label: "RH entreprise", space: "ESPACE RH", name: "Service RH" },
} as const;
export type Role = keyof typeof roles;
export type RecipientRole = Exclude<Role, "admin">;
export const recipientRoles: RecipientRole[] = ["learner", "tutor", "school", "hr"];
export const roleLabels: Record<RecipientRole, string> = {
  learner: "Apprenants",
  tutor: "Tuteurs entreprise",
  school: "Référents école",
  hr: "RH entreprise",
};

export const learners = [
  {
    id: "manon",
    name: "Manon Clair",
    promotion: "M2 CIM 2026/2027",
    contract: "Apprentissage",
    visit: true,
  },
  {
    id: "ines",
    name: "Inès Martin",
    promotion: "M2 CIM 2026/2027",
    contract: "Apprentissage",
    visit: false,
  },
  {
    id: "yanis",
    name: "Yanis Diallo",
    promotion: "M1 CIM 2026/2027",
    contract: "Professionnalisation",
    visit: false,
  },
] as const;
export type Learner = (typeof learners)[number];
export const promotions = Array.from(new Set(learners.map((learner) => learner.promotion)));
export const defaultPromotion = "M2 CIM 2026/2027";
export const normalize = (text: string) =>
  text
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
export const dateLabel = (date: string) => date.split("-").reverse().join("/");
export const reportTitle = "Rapport périodique d’activité n°2";
export const visitTitle = "Visite en entreprise n°2";
export const periodLabels = { 1: "Période 1 · octobre", 2: "Période 2 · novembre" } as const;

export const blocks = [
  {
    title: "Conception graphique",
    acquired: 3,
    criteria: [
      "Analyser un brief créatif",
      "Proposer des pistes graphiques",
      "Construire une identité visuelle",
      "Respecter la charte graphique",
      "Préparer des maquettes",
      "Argumenter un choix visuel",
      "Vérifier l’accessibilité visuelle",
      "Préparer les livrables",
    ],
  },
  {
    title: "Développement multimédia",
    acquired: 3,
    criteria: [
      "Intégrer des contenus multimédias dans une interface",
      "Optimiser des médias pour le web",
      "Développer une animation interactive",
      "Tester sur plusieurs supports",
      "Structurer une interface",
      "Appliquer les règles d’accessibilité",
      "Documenter une intégration",
      "Corriger les défauts d’affichage",
      "Mesurer les performances",
      "Préparer la mise en production",
    ],
  },
  {
    title: "Gestion de projet",
    acquired: 2,
    criteria: [
      "Planifier les étapes",
      "Répartir les tâches",
      "Communiquer avec l’équipe",
      "Suivre les livrables",
      "Estimer la charge",
      "Identifier les risques",
      "Organiser une réunion",
      "Présenter les résultats",
      "Gérer les retours",
      "Actualiser le planning",
      "Documenter les décisions",
      "Conduire un bilan",
    ],
  },
] as const;
export const levels = ["Non acquis", "En cours", "Acquis"] as const;
export type Level = (typeof levels)[number];
export type Assessment = { level: Level | ""; comment: string };
export type Evaluation = Assessment[];
export const tutorCriteria = blocks[1].criteria.slice(0, 3);
export function resultsFor(block: number, evaluation?: Evaluation) {
  const { criteria, acquired } = blocks[block];
  return criteria.map((name, index) => ({
    name,
    first: index < 4 ? (index < acquired ? "Acquis" : "En cours") : "",
    second: block === 1 ? evaluation?.[index] : undefined,
  }));
}
export function blockProgress(block: number, evaluation?: Evaluation) {
  const results = resultsFor(block, evaluation);
  const latest = results.map(({ first, second }) => second?.level || first);
  return {
    total: results.length,
    evaluated: latest.filter(Boolean).length,
    acquired: latest.filter((level) => level === "Acquis").length,
  };
}

export type Visit = { type: string; date: string; points: string; summary: string; next: string };
export const visitPeriod = "Période 2 · décembre 2026";
export type Absence = { id: number; learnerId: Learner["id"]; from: string; to: string };
export type Invitation = { email: string; role: string; learnerId: Learner["id"] };

export type Publication = {
  id: number;
  title: string;
  body: string;
  date: string;
  promotion: string;
  contract: string;
  audience: RecipientRole[];
  visa: RecipientRole[];
  acceptance: RecipientRole[];
  progress: Partial<Record<RecipientRole, { read: boolean; visa: boolean; acceptance: boolean }>>;
};
export const starterPublication: Publication = {
  id: 1,
  title: "Calendrier des examens S1",
  body: "Les examens du semestre 1 se dérouleront du 12 au 16 janvier 2027 au Campus Berges du Rhône. Consultez les horaires auprès de votre référente alternance. Merci de viser cette information pour confirmer votre lecture.",
  date: "2026-11-27",
  promotion: defaultPromotion,
  contract: "Apprentissage",
  audience: ["learner"],
  visa: ["learner"],
  acceptance: [],
  progress: {},
};
export const demoDate = "2026-12-02";
export function isForRecipient(item: Publication, role: Role) {
  return (
    role !== "admin" &&
    item.audience.includes(role) &&
    (!item.promotion || item.promotion === defaultPromotion) &&
    (!item.contract || item.contract === learners[0].contract)
  );
}
export function publicationComplete(item: Publication, role: RecipientRole) {
  const progress = item.progress[role];
  return !!(
    progress?.read &&
    (!item.visa.includes(role) || progress.visa) &&
    (!item.acceptance.includes(role) || progress.acceptance)
  );
}
export function publicationAction(item: Publication, role: RecipientRole) {
  const actions = [];
  if (!item.progress[role]?.read) actions.push("lire");
  if (item.visa.includes(role) && !item.progress[role]?.visa) actions.push("viser");
  if (item.acceptance.includes(role) && !item.progress[role]?.acceptance) actions.push("accepter");
  const text = actions.join(" et ");
  return text ? text[0].toUpperCase() + text.slice(1) : "Consulter";
}
