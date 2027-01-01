import assert from 'node:assert/strict';
import test from 'node:test';
import { bellChatAction, careForBell, catReply, chatMood, initialNeeds, restingMood } from '../src/lib/bellPet.ts';

test('Bell gets hungry after play and responds to the actual contents of her bowl', () => {
  let needs = initialNeeds;
  for (let i = 0; i < 3; i++) needs = careForBell(needs, 'play').needs;
  assert.equal(restingMood(needs), 'hungry');
  assert.equal(catReply('Bell, are you hungry?', needs).mood, 'hungry');
  const fed = careForBell(needs, 'feed');
  assert.equal(fed.mood, 'eating');
  assert.equal(fed.needs.food, 100);
  assert.equal(restingMood(fed.needs), 'idle');
  assert.equal(careForBell(fed.needs, 'feed').mood, 'happy');
  assert.match(catReply('Are you hungry?', fed.needs).text, /full/);
});

test('care never overfills a meter and a nap restores tired Bell', () => {
  let needs = initialNeeds;
  for (let i = 0; i < 10; i++) {
    needs = careForBell(needs, 'feed').needs;
    needs = careForBell(needs, 'play').needs;
    needs = careForBell(needs, 'pet').needs;
  }
  assert.equal(needs.energy, 0);
  assert.equal(needs.affection, 100);
  assert.equal(restingMood(needs), 'sleepy');
  const nap = careForBell(needs, 'nap');
  assert.equal(nap.needs.energy, 100);
  assert.equal(restingMood(nap.needs), 'idle');
});

test('chat and button actions agree and portfolio requests still pass through', () => {
  assert.equal(bellChatAction('Feed Bell!'), 'feed');
  assert.equal(bellChatAction('/pet'), 'pet');
  assert.equal(bellChatAction('play with Bell'), 'play');
  assert.equal(bellChatAction('take a nap'), 'nap');
  for (const message of ['play music', 'open projects', 'How did you build Bell?', 'feedback on my resume']) {
    assert.equal(bellChatAction(message), undefined);
    assert.equal(catReply(message, initialNeeds), undefined);
  }
  assert.equal(catReply('meow!', initialNeeds).mood, 'curious');
  assert.equal(chatMood('I love this!'), 'loved');
  assert.equal(chatMood('What is Ragvion?'), 'curious');
});
