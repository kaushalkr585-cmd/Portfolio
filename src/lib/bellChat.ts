import { MESSENGER_BOT_REPLIES, PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { projects } from '../data/bellProjects';
import { xpSound } from './sound';
import type { AppId } from '../types/os';

export interface BellChatMsg {
  sender: string;
  role: 'assistant' | 'user' | 'system';
  text: string;
  local?: boolean;
}


const { resume } = PORTFOLIO;

const topics = [
  /\b(ragvion|rag|retrieval|reranking|ragas|qdrant|bm25)\b/,
  /\b(nexarion|code review|pull requests?|multi-agent|review agents?)\b/,
  /\b(editing|motion graphics|after effects|premiere pro)\b/,
];

function requestedAction(text: string): { id: AppId; reply: string; props?: Record<string, unknown> } | undefined {
  if (!/^(?:(?:can you|could you|please|bell)[, ]+)*(?:open|launch|show me|pull up|take me to)\s/.test(text)) return;
  const targets: [RegExp, AppId, string][] = [
    [/\b(image viewer|photos|screenshots|pictures)\b/, 'image-viewer', 'Image Viewer'],
    [/\b(media player|iron man|youtube)\b/, 'media-player', 'Media Player'],
    [/\b(resume|cv|résumé)/, 'resume', 'My Resume'],
    [/\b(contact|email)\b/, 'contact', 'Contact Me'],
    [/\b(themes?|wallpapers?|display)\b/, 'display', 'Display Properties'],
    [/\babout\b/, 'about', 'About Me'],
  ];
  for (const [pattern, id, label] of targets) {
    if (pattern.test(text)) return { id, reply: 'Opening ' + label + '.' };
  }
  const project = PORTFOLIO_PROJECTS.find(p => text.includes(p.slug));
  if (project || /\b(projects?|portfolio)\b/.test(text)) {
    return { id: 'projects', props: { slug: project?.slug }, reply: 'Opening ' + (project?.title ?? 'My Projects') + '.' };
  }
}

function localAnswer(questions: string[], factsOnly = false): string {
  const q = questions.at(-1) ?? '';
  if (factsOnly && /\b(why|would|could|recommend|explain|compare|versus|vs|difference|both|which project|internship|contact|hire)\b/.test(q)) return '';
  const mentioned = topics.map(pattern => pattern.test(q));
  if (/\b(compare|versus|vs|difference|both|which project)\b/.test(q) || mentioned.filter(Boolean).length > 1) {
    if (factsOnly) return '';
    const selected = projects.filter((_, i) => mentioned[i]);
    return (selected.length > 1 ? selected : projects.slice(0, /editing|creative|video/.test(q) ? 3 : 2))
      .map(p => p.name.split(' — ')[0] + ' — ' + p.summary + ' ' + p.highlights[0] + '.').join('\n\n');
  }

  let index = mentioned.indexOf(true);
  if (index < 0 && /\b(it|its|that|this|more|stack|tech|tools|results?|tests?|metrics?|architecture|built|demo|link|other one|details|how)\b/.test(q)) {
    for (const previous of questions.slice(-4,-1).reverse()) {
      if (topics.filter(re => re.test(previous)).length > 1) break;
      index = topics.findIndex(re => re.test(previous));
      if (index >= 0) break;
    }
    if (/other one/.test(q) && (index === 0 || index === 1)) index = 1 - index;
  }

  const project = projects[index];
  if (project && !/\b(email|contact|hire|internships?|education|degree)\b/.test(q)) {
    const name = project.name.split(' — ')[0];
    if (/\b(tech|stack|tools|languages?|frameworks?)\b/.test(q)) return name + ' uses ' + project.tools.join(', ') + '. ' + project.summary;
    if (/\b(demo|link|url|website)\b/.test(q)) return name + ' — ' + project.url;
    if (index < 2 && /\b(evaluated|evaluation|recall|metrics?|results?|accuracy|benchmarks?|tests?)\b/.test(q)) {
      return name + ' — ' + (index === 0
        ? project.highlights[0] + ' on a 30-sample evaluation. ' + project.highlights[2] + '.'
        : project.highlights[2] + '. The 18 out of 22 figure covers a single review.');
    }
    if (factsOnly) return '';
    if (/\b(results?|performance|metrics?|tests?|accuracy|evaluation|more|details|how|architecture)\b/.test(q)) return name + ' — ' + project.details;
    return project.summary + ' ' + project.highlights[0] + '. You can ask about the stack, results, or demo.';
  }
  if (factsOnly) return '';
  if (/\b(internships?|experience|intern|rinl|vizag)\b/.test(q)) {
    return resume.experience.map(job => job.role + ' at ' + job.company + ' (' + job.period + ')\n' + job.bullets.join(' ')).join('\n\n');
  }
  if (/\b(education|college|university|degree|cgpa)\b/.test(q)) {
    return resume.education.map(e => [e.degree, e.school, e.year].join(' · ')).join('\n');
  }
  if (/\b(certifications?|certificates?|courses?)\b/.test(q)) return resume.certifications.join('\n');
  const social = PORTFOLIO.socials.find(item => q.includes(item.label.toLowerCase()));
  if (social) return social.label + ' — ' + social.url;
  if (/\b(projects?|portfolio|built|work)\b/.test(q)) return projects.map(p => p.name + '\n' + p.summary).join('\n\n');
  if (/\b(resume|cv|background|who is kaushal)\b/.test(q)) return resume.summary + ' Type “open resume” to see his full CV.';
  if (/\b(hi|hello|hey|yo|sup)\b/.test(q) && q.split(/\s+/).length <= 3) return "Hi! Ask me about Kaushal’s work, or type “open projects” to explore it.";
  const normalized = ' ' + q.replace(/[^a-z0-9]+/g, ' ') + ' ';
  const hit = MESSENGER_BOT_REPLIES.find(r => r.keywords.some(word => normalized.includes(' ' + word + ' ')));
  return hit?.reply ?? "I’m using the saved portfolio details right now. Try “Compare Ragvion and Nexarion” or “What did Kaushal do during his internships?”";
}

export async function requestBellReply(
  historyForApi: BellChatMsg[],
  onOpenApp: (id: AppId, props?: Record<string, unknown>) => void,
): Promise<string> {
  const questions = historyForApi.filter(m => m.role === 'user').map(m => m.text.toLowerCase());
  const question = questions.at(-1) ?? '';
  const action = requestedAction(question);
  if (action) {
    onOpenApp(action.id, action.props);
    xpSound.play('notify', 0.45);
    return action.reply;
  }
  const fact = localAnswer(questions, true);
  if (fact) { xpSound.play('notify', 0.4); return fact; }
  try {
    const apiMessages = [
      ...historyForApi
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-20)
        .map((m) => ({ role: m.role, content: m.text })),
    ];
    const res = await fetch('/api/chat', {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: apiMessages }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      choices?: Array<{ finish_reason?: string; message?: { content?: string } }>;
    };
    const answer = data.choices?.[0];
    if (answer?.finish_reason === 'length') throw new Error('Incomplete reply');
    const reply = answer?.message?.content?.replace(/\[OPEN:[^\]]+\]/gi, '')
      .replace(/\*\*|^#{1,6}\s+|`/gm, '').trim() || '';
    if (!reply) throw new Error('Empty reply');

    xpSound.play('notify', 0.45);
    return reply;
  } catch {
    xpSound.play('notify', 0.4);
    return localAnswer(questions);
  }
}
