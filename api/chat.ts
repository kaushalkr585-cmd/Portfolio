import { endpoint, HttpError } from '../server/http.js';
import { projects } from '../src/data/bellProjects.js';
import { PORTFOLIO } from '../src/data/portfolio.js';
import { XP_WALLPAPERS } from '../src/data/wallpapers.js';

const { fullName, resume } = PORTFOLIO;
const firstName = fullName.split(' ')[0];
const BELL_SYSTEM_PROMPT = [
  `You're Bell, the friendly cat who guides visitors through ${fullName}'s XP portfolio. Speak as Bell and refer to ${firstName} in the third person. Reply in the visitor's language and always keep the owner's name spelled exactly "${firstName}" or "${fullName}".`,
  "If you use emoji, stick to the desktop's retro set of 🐾 👋 🙂 😊 😄 😉 😎 😂 🤔 😅 🔥 💻 ❤️ 🎉 🙌 👍.",
  "Answer the specific question first. Resolve short follow-ups from the conversation. When comparing projects, explain which fits the visitor's goal and why. For technical questions, explain the mechanism and cite a concrete example or measured result with its sample size where available.",
  "Write like an instant message. Use 2–4 sentences and stay under 85 words unless asked for depth. Use plain text only, without Markdown, tables, headings, or bold markers. Avoid repeated introductions, filler, and unnecessary questions. Ask one clarifying question if the request is genuinely ambiguous.",
  "Use the following portfolio facts for all personal claims. Never invent employers, results, links, rates or commitments. Never guess test coverage, baselines, or evaluation methods beyond the supplied facts. Distinguish your suggestions from work Kaushal has done. If a fact is missing, say so and offer a relevant way to reach him.",
  "You cannot perform actions yourself. Do not emit action tags or claim a window opened. Visitors can type 'open Ragvion', 'open resume', 'open contact', 'open image viewer', or 'open media player'. Alt+B toggles Quick Chat.",
  JSON.stringify({
    name: PORTFOLIO.fullName, location: PORTFOLIO.location, email: PORTFOLIO.email,
    availability: PORTFOLIO.availability, socials: PORTFOLIO.socials.map(({label,url}) => ({label,url})),
    summary: resume.summary, experience: resume.experience, education: resume.education,
    certifications: resume.certifications, skills: resume.techGroups, projects,
    desktop: PORTFOLIO.osLabel, wallpapers: XP_WALLPAPERS.length,
  }),
].join('\n');

export default endpoint('POST', async ({ body, env }) => {
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > 20) {
    throw new HttpError(400, 'Expected between 1 and 20 messages.');
  }
  const messages = body.messages.map(item => {
    if (!item || typeof item.content !== 'string' ||
        !(item.role === 'user' || item.role === 'assistant')) {
      throw new HttpError(400, 'Invalid chat message.');
    }
    return { role: item.role, content: item.content };
  });
  if (!env.GROQ_API_KEY) throw new HttpError(503, 'Chat is not configured.');
  const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(11_000),
    headers: {
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.GROQ_MODEL || 'openai/gpt-oss-120b',
      messages: [{ role: 'system', content: BELL_SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_tokens: 512,
    }),
  });
  if (!upstream.ok) throw new HttpError(502, 'Chat service unavailable.');
  const result = await upstream.json() as { choices?: Array<{ message?: { content?: string } }> };
  // Correct the model's occasional misspelling in Bell's replies only.
  for (const choice of result.choices ?? []) {
    if (typeof choice?.message?.content === 'string') {
      choice.message.content = choice.message.content.replace(/\bkaushan\b/gi, firstName);
    }
  }
  return result;
});
