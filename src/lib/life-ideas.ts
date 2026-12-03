/**
 * Everything worth doing in your life beyond today's tasks, for "Other" on
 * Today: preparing for what's coming at school, career goals and portfolio
 * work, skills to practise, employers to research, people to follow up with
 * and goals to move. Ordered so dated and in-progress work comes first.
 * Pure, so the ordering is tested.
 */
export type IdeaInput = {
  today: string;
  assessments: {
    id: string;
    title: string;
    course: string;
    due: string | null;
    done: boolean;
  }[];
  career: {
    id: string;
    kind: string;
    title: string;
    status: string;
    due_date: string | null;
  }[];
  contacts: { id: string; name: string; next_follow_up_date: string | null }[];
  goals: { id: string; title: string; status: string }[];
};
export type Idea = {
  key: string;
  title: string;
  label: string;
  why: string;
  minutes: number;
  /** For ordering: dated ideas first. */
  due: string | null;
  rank: number;
};

const real = (t: string) => !!t.trim() && !t.startsWith("[TEST]");
const days = (from: string, to: string) =>
  Math.round(
    (Date.parse(to + "T12:00:00Z") - Date.parse(from + "T12:00:00Z")) /
      86400000,
  );

export function lifeIdeas(i: IdeaInput): Idea[] {
  const out: Idea[] = [];
  for (const a of i.assessments) {
    if (a.done || !a.due || !real(a.title)) continue;
    const d = days(i.today, a.due);
    if (d < 0 || d > 30) continue;
    out.push({
      key: `idea:prep:${a.id}`,
      title: `Prepare for ${a.course} ${a.title}`,
      label: a.course,
      why: d === 0 ? "due today" : d === 1 ? "due tomorrow" : `in ${d} days`,
      minutes: 45,
      due: a.due,
      rank: 0,
    });
  }
  for (const c of i.contacts) {
    if (!real(c.name) || !c.next_follow_up_date) continue;
    const d = days(i.today, c.next_follow_up_date);
    if (d > 7) continue;
    out.push({
      key: `idea:contact:${c.id}`,
      title: `Follow up with ${c.name}`,
      label: "Networking",
      why:
        d < 0
          ? "follow-up overdue"
          : d === 0
            ? "follow-up due today"
            : `follow-up in ${d} days`,
      minutes: 15,
      due: c.next_follow_up_date,
      rank: 1,
    });
  }
  const open = (s: string) =>
    !/^(complete|completed|done|cancelled|canceled|archived)$/i.test(s.trim());
  const started = (s: string) => /progress/i.test(s);
  const verb: Record<string, [string, string, number]> = {
    skill: ["Practise", "Skill", 30],
    portfolio_project: ["Work on", "Portfolio", 45],
    career_goal: ["Move forward:", "Career", 30],
    application_target: ["Research", "Applications", 25],
    application: ["Next step on", "Applications", 30],
    coop_term: ["Plan for", "Co-op", 25],
  };
  for (const c of i.career) {
    const v = verb[c.kind];
    if (!v || !real(c.title) || !open(c.status)) continue;
    const d = c.due_date ? days(i.today, c.due_date) : null;
    out.push({
      key: `idea:career:${c.id}`,
      title: `${v[0]} ${c.title}`,
      label: v[1],
      why:
        d !== null && d >= 0 && d <= 30
          ? `due in ${d} days`
          : started(c.status)
            ? "in progress"
            : "not started yet",
      minutes: v[2],
      due: d !== null && d >= 0 ? c.due_date : null,
      rank: d !== null && d >= 0 && d <= 30 ? 1 : started(c.status) ? 2 : 4,
    });
  }
  for (const g of i.goals) {
    if (g.status !== "active" || !real(g.title)) continue;
    out.push({
      key: `idea:goal:${g.id}`,
      title: `Take a step on ${g.title}`,
      label: "Goal",
      why: "active goal",
      minutes: 30,
      due: null,
      rank: 3,
    });
  }
  return out.sort(
    (a, b) =>
      a.rank - b.rank ||
      String(a.due ?? "9999").localeCompare(String(b.due ?? "9999")) ||
      a.title.localeCompare(b.title),
  );
}
