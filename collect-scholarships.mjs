// Bourses de master en science des données et statistique, rentrée 2027.
// Les fiches viennent de scholarships.json : une liste vérifiée à la main sur les pages officielles
// (date de vérification dans le champ « verified »). Aucune API gratuite et fiable n'existe pour ça ;
// mieux vaut peu de bourses vérifiées que beaucoup de bourses douteuses. Pour ajouter ou corriger une
// bourse, modifiez scholarships.json puis relancez « Collecte automatique ».
//
// Champs d'une bourse : id, title, organization, url, studyCountry, intake, deadline (AAAA-MM-JJ, facultatif),
// until (AAAA-MM-JJ : fin de validité, pour un appel sans date limite unique), status (open | upcoming | ended | platform, si pas de deadline), teaching (en | fr | both), teachingNote,
// funding (full | partial | unknown), fundingNote, pays, topic, summary, value, verified (AAAA-MM-JJ).

export const TEACHING_LABELS = { en: "Anglais", fr: "Français", both: "Anglais ou français" };
export const FUNDING_LABELS = { full: "Financement complet", partial: "Financement partiel" };

function statusOf(entry, today) {
  if (entry.status === "platform") return "platform";
  if (entry.until && entry.until < today) return "ended"; /* fin de validité de l’appel, quand il n’a pas de date limite unique */
  if (entry.deadline) {
    if (entry.opens && entry.opens > today) return "upcoming";
    return entry.deadline >= today ? "open" : "ended";
  }
  return ["open", "upcoming", "ended"].includes(entry.status) ? entry.status : "upcoming";
}

export function scholarshipItems(list, { make, today = new Date().toISOString().slice(0, 10) }) {
  const oldest = new Date(new Date(`${today}T12:00:00Z`).getTime() - 120 * 864e5).toISOString().slice(0, 10);
  return (Array.isArray(list) ? list : [])
    .filter((entry) => entry?.id && entry.title && entry.url)
    .map((entry) => ({ entry, status: statusOf(entry, today) }))
    .filter(({ entry, status }) => !(status === "ended" && (entry.deadline || entry.until) && (entry.deadline || entry.until) < oldest)) /* clôturée depuis trop longtemps */
    .map(({ entry, status }) => make({
      id: `scholarship-${entry.id}`, type: "scholarship", typeLabel: "Bourse de master",
      topic: entry.topic || "data-science", language: "fr",
      date: entry.verified || today, deadline: entry.deadline, status,
      source: entry.organization || "Bourse", url: entry.url, title: entry.title,
      summary: entry.summary || "Bourse de master.",
      value: entry.value || "Vérifiez la date limite et les conditions sur la page officielle.",
      teaching: entry.teaching, teachingLabel: TEACHING_LABELS[entry.teaching], teachingNote: entry.teachingNote,
      funding: entry.funding, fundingLabel: FUNDING_LABELS[entry.funding], fundingNote: entry.fundingNote,
      pays: entry.pays, studyCountry: entry.studyCountry, intake: entry.intake, verified: entry.verified
    }));
}
