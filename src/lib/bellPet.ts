export const moodLabels = {
  idle: 'Content', happy: 'Purring', hungry: 'Hungry', sleepy: 'Napping',
  curious: 'Curious', loved: 'Loved', playful: 'Playful', eating: 'Eating', surprised: 'Startled',
};
export type BellMood = keyof typeof moodLabels;
export type CareAction = 'feed' | 'pet' | 'play' | 'nap';
export const initialNeeds = { food: 72, affection: 48, energy: 82 };
type Needs = typeof initialNeeds;

export function restingMood({ food, energy }: Needs): BellMood {
  if (food <= 30) return 'hungry';
  if (energy <= 20) return 'sleepy';
  return 'idle';
}

export function careForBell(needs: Needs, action: CareAction) {
  const { food, affection, energy } = needs;
  switch (action) {
    case 'feed':
      return food === 100
        ? { needs, mood: 'happy', text: 'Prrrp! I’m full. I’ll save that one for later.' } as const
        : { needs: { ...needs, food: 100 }, mood: 'eating', text: 'Nom nom… I even licked the bowl clean!' } as const;
    case 'pet':
      return { needs: { ...needs, affection: Math.min(100, affection + 18) }, mood: 'loved',
        text: affection >= 80 ? 'Purrrrr. You found my favorite spot.' : 'A little higher… right behind my ear. Prrrr!' } as const;
    case 'play':
      if (food === 0) return { needs, mood: 'hungry', text: 'Snack break? My bowl is empty.' } as const;
      if (energy === 0) return { needs, mood: 'sleepy', text: 'One little nap, then I’ll chase it again.' } as const;
      return { needs: { food: Math.max(0, food - 15), energy: Math.max(0, energy - 16), affection: Math.min(100, affection + 8) },
        mood: 'playful', text: food <= 45 ? 'Caught it! Is it time for a snack yet?' : 'Mrrp! I caught the ball… and it got away again.' } as const;
    case 'nap':
      return { needs: { ...needs, energy: 100 }, mood: 'sleepy', text: 'Just resting my eyes… zzz…' } as const;
  }
}

export function bellChatAction(text: string): CareAction | undefined {
  const command = text.trim().toLowerCase().replace(/^(?:bell[, ]+|please |\/)+/, '').replace(/[.!?]+$/, '');
  if (/^(feed( bell| the cat)?|give bell a treat)$/.test(command)) return 'feed';
  if (/^(pet|hug|cuddle)( bell| the cat)?$/.test(command)) return 'pet';
  if (/^(play( with bell| with me)?|let’s play|let's play)$/.test(command)) return 'play';
  if (/^(nap|take a nap|go to sleep|good ?night)( bell)?$/.test(command)) return 'nap';
}

export function chatMood(text: string): BellMood {
  if (/\b(love|adorable|cute|sweet|good kitty|good girl)\b|[♥❤]/i.test(text)) return 'loved';
  if (/\b(ha(ha)+|lol|meow+|mew|pounce)\b/i.test(text)) return 'playful';
  if (/\b(thanks?|thank you|hi|hello|hey|great|awesome)\b/i.test(text)) return 'happy';
  return 'curious';
}

// Keep small talk about Bell's own needs consistent with the visible meters.
export function catReply(text: string, needs: Needs): { mood: BellMood; text: string } | undefined {
  const q = text.toLowerCase().trim().replace(/^bell[, ]+/, '').replace(/[.!?]+$/, '');
  if (/^(meow+|mew|mrow+|pspsps+)( bell)?$/.test(q)) {
    return { mood: 'curious', text: 'Mrrrp? Did you say my name or open a can of tuna?' };
  }
  if (/^(are you hungry|do you want a treat)( bell)?$/.test(q)) {
    return needs.food <= 30 ? { mood: 'hungry', text: 'Yes please! I’ve been keeping an eye on that bowl.' }
      : { mood: 'happy', text: needs.food === 100 ? 'Still full. How about a head scratch?' : 'I could go for a little fish.' };
  }
  if (/^(i love you|love you|good kitty|you’re cute|you're cute|you are cute)( bell)?$/.test(q)) {
    return { mood: 'loved', text: 'Prrrr… I saved you the warm spot on the keyboard.' };
  }
}
