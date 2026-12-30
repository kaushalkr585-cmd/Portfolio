import { PORTFOLIO } from './portfolio';

interface Buddy {
  id: string;
  name: string;
  status: 'online' | 'away' | 'offline';
  mood: string;
  greeting: string;
}

export const BUDDIES: Buddy[] = [
  {
    id: 'bot',
    name: 'Bell',
    status: 'online',
    mood: 'Your Cat Assistant',
    greeting: `Meow! I'm Bell 🐾 ${PORTFOLIO.fullName} is taking on new projects at the moment. Ask me anything about his work, skills, or resume!`,
  },
  { id: 'designer', name: 'Jordan Lee', status: 'away', mood: 'BRB — grabbing coffee', greeting: "Zzz... away grabbing an iced latte. Try nudging me or chatting with Bell!" },
  { id: 'dev', name: 'Taylor Kim', status: 'offline', mood: 'Offline — shipping v2.0', greeting: "I'm currently offline—leave a note in Contact Me and we'll get back to you!" },
];
