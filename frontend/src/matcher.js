export function answerFromLocal(question, data) {
  const q = (question || "").toLowerCase();
  if (!q.trim()) return null;

  const join = (arr) => arr.join(", ");
  if (q.includes("name")) return `My name is ${data.name}.`;
  if (q.includes("who are you")) return `I'm ${data.name}, ${data.title} based in ${data.location}.`;
  if (q.includes("where") && q.includes("from")) return `I'm based in ${data.location}.`;
  if (q.includes("email") || q.includes("contact")) return `You can email me at ${data.email}.`;
  if (q.includes("summary") || q.includes("about")) return data.summary;
  if (q.includes("skill")) return `My skills include: ${join(data.skills)}.`;
  if (q.includes("education") || q.includes("study") || q.includes("college")) {
    const edu = data.education.map(e => `${e.degree} at ${e.institute} (${e.year})`).join(" | ");
    return `Education: ${edu}.`;
  }
  if (q.includes("project")) {
    const proj = data.projects.map(p => `${p.name} — ${p.desc} (Stack: ${join(p.stack)})`).join(" | ");
    return `My projects: ${proj}`;
  }
  if (q.includes("github")) return `GitHub: ${data.links.github}`;
  if (q.includes("linkedin")) return `LinkedIn: ${data.links.linkedin}`;
  return null;
}
