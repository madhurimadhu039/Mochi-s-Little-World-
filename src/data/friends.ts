import type { FriendDef, FriendId, FriendProgress, FriendsState } from '../types';

export const FRIEND_IDS: FriendId[] = ['pip', 'bramble', 'nori', 'luma', 'pebble', 'yuzu', 'clover', 'miso'];

export const FRIENDS: Record<FriendId, FriendDef> = {
  pip: {
    id: 'pip',
    name: 'Pip',
    species: 'Sprout Chick',
    personality: 'Cheerful & curious',
    favoriteNote: 'Loves sunny flowers and dancing beside Mochi.',
    color: '#ffe0b8',
    accent: '#ff9666',
    emoji: '🐥',
    preferredTime: 'day',
    preferredWeather: 'sunny',
    homeX: 294,
    homeY: 468,
    quotes: {
      greet: ['Chirp chirp! Hi Mochi!', 'Ooh, the breeze feels lovely today!'],
      happy: ['Yay! You’re the best!', 'Peep peep! Happy hops!'],
      surprised: ['Eep! My sprout bounced!', 'WHOA—did a butterfly tickle me?'],
      sleepy: ['*tiny yawn* ...fluff pillow...', 'Cheep... five more blinks...'],
      playMochi: ['Teach me that wiggle, Mochi!', 'Fluff + fluff = double bounce!'],
    },
  },
  bramble: {
    id: 'bramble',
    name: 'Bramble',
    species: 'Glow Mushroom',
    personality: 'Gentle & dreamy',
    favoriteNote: 'Admires rainy afternoons, fireflies, and cozy naps.',
    color: '#c8a8ff',
    accent: '#fff3da',
    emoji: '🍄',
    preferredTime: 'night',
    preferredWeather: 'rain',
    homeX: 704,
    homeY: 458,
    quotes: {
      greet: ['Soft hello, cloud friend.', 'The moss smells sparkly today.'],
      happy: ['Mmm, warm fuzzy feelings!', 'My cap is glowing extra bright!'],
      surprised: ['Oh! A tiny spore popped!', 'Boing! Wasn’t expecting that!'],
      sleepy: ['Doze mode: activated...', 'Zzz... dreaming of raindrops...'],
      playMochi: ['Mochi, your sky feels like a blanket.', 'Let’s count fireflies together!'],
    },
  },
  nori: {
    id: 'nori',
    name: 'Nori',
    species: 'Mint Dew Bunny',
    personality: 'Playful & cheeky',
    favoriteNote: 'Loves snowy zooms, sunsets, and teasing Bramble.',
    color: '#c9f5e6',
    accent: '#59bfa8',
    emoji: '🐰',
    preferredTime: 'sunset',
    preferredWeather: 'snow',
    homeX: 642,
    homeY: 500,
    quotes: {
      greet: ['Zoom! Guess who arrived!', 'Bet I can hop higher than you!'],
      happy: ['Wheee! Ear-flop turbo!', 'Best island in the whole sky!'],
      surprised: ['HEY! My ears went boing!', 'Whoa, caught me mid-hop!'],
      sleepy: ['Even speedy bunnies nap...', '*snuggle* ...okay, sleepy now.'],
      playMochi: ['Tag! You’re it, Mochi!', 'Race you to the waterfall!'],
    },
  },
  luma: {
    id: 'luma',
    name: 'Luma',
    species: 'Starlight Firefly',
    personality: 'Shy & luminous',
    favoriteNote: 'Rare night visitor who collects dropped starlight.',
    color: '#fff4b8',
    accent: '#8cbcff',
    emoji: '✨',
    rare: true,
    preferredTime: 'night',
    homeX: 356,
    homeY: 432,
    quotes: {
      greet: ['*soft twinkle* May I sit here?', 'I followed the lantern glow…'],
      happy: ['My tail-light went super bright!', 'You make the night feel warm.'],
      surprised: ['Eek! A spark sneezed out!', 'Whoa—did you catch my glimmer?'],
      sleepy: ['Dimming down to a soft hum…', 'Zzz… little starlight nap…'],
      playMochi: ['Let’s draw constellations together!', 'You shine like a cloud moon!'],
    },
  },
  pebble: {
    id: 'pebble',
    name: 'Pebble',
    species: 'Mossy Turtle',
    personality: 'Calm & wise',
    favoriteNote: 'Sings gently in the rain and admires slow clouds.',
    color: '#c6ebc4',
    accent: '#7aa878',
    emoji: '🐢',
    preferredWeather: 'rain',
    homeX: 250,
    homeY: 492,
    quotes: {
      greet: ['Slow hello, dear Mochi.', 'No rush at all up in the sky.'],
      happy: ['My moss is sparkling today!', 'Even raindrops sound like lullabies.'],
      surprised: ['Oh my! Almost tucked into my shell!', 'A gentle surprise is still nice!'],
      sleepy: ['Shell cozy… eyelids heavy…', 'Nap time is the wisest time.'],
      playMochi: ['Let’s watch the river drift by.', 'Slow dances are my specialty!'],
    },
  },
  yuzu: {
    id: 'yuzu',
    name: 'Yuzu',
    species: 'Citrus Cloud-Cat',
    personality: 'Peppy & generous',
    favoriteNote: 'Brings sunny energy and purrs like a warm breeze.',
    color: '#ffe6a3',
    accent: '#ff9b66',
    emoji: '🐱',
    preferredTime: 'day',
    preferredWeather: 'sunny',
    homeX: 748,
    homeY: 490,
    quotes: {
      greet: ['Mew! Smells like sunshine!', 'I brought imaginary lemon tea!'],
      happy: ['Purrrr… maximum coziness!', 'High-paw! Best day ever!'],
      surprised: ['Mrow! My whiskers curled!', 'Boo? No, I’m brave! Mostly!'],
      sleepy: ['Curled into a citrus croissant…', 'Purr… zzz… sunny patch…'],
      playMochi: ['Chase the fluffy tail!', 'Double-cloud snuggle attack!'],
    },
  },
  clover: {
    id: 'clover',
    name: 'Clover',
    species: 'Dewdrop Snail',
    personality: 'Cozy & poetic',
    favoriteNote: 'Leaves tiny sparkles beside blooming garden flowers.',
    color: '#d8f5d0',
    accent: '#ff9ec8',
    emoji: '🐌',
    homeX: 400,
    homeY: 560,
    quotes: {
      greet: ['Good morrow, gentle puff.', 'Your garden smells like poetry.'],
      happy: ['My shell feels extra shiny!', 'Three cheers for tiny blossoms!'],
      surprised: ['Ooh! My antennae went boop!', 'Mercy! What a jolly start!'],
      sleepy: ['Tucking into my spiral home…', 'Sweet dewy dreams…'],
      playMochi: ['Shall we write a cloud haiku?', 'Soft skies, happy hearts!'],
    },
  },
  miso: {
    id: 'miso',
    name: 'Miso',
    species: 'Acorn Fox',
    personality: 'Clever & silly',
    favoriteNote: 'Rare sunset visitor who hides shiny pebbles in leaves.',
    color: '#ffd1b3',
    accent: '#b56c45',
    emoji: '🦊',
    rare: true,
    preferredTime: 'sunset',
    homeX: 786,
    homeY: 468,
    quotes: {
      greet: ['Yip! Miso reporting for mischief!', 'Ooh, sunset matches my tail!'],
      happy: ['Tail-wag overdrive! Yip yip!', 'I saved you my shiniest acorn!'],
      surprised: ['Ack! Caught me sneaking snacks!', 'Whoa, my ears radar-locked!'],
      sleepy: ['Wrapping up in my fluffy tail…', 'Even clever foxes snooze…'],
      playMochi: ['Hide-and-seek champion right here!', 'Boop war! Prepare yourself!'],
    },
  },
};

export const LEVEL_THRESHOLDS = [0, 30, 80, 150, 250];
export const LEVEL_TITLES = [
  'New Pal',
  'Meadow Buddy',
  'Cloud Companion',
  'Heart Friend',
  'Soulmate Fluff',
];

export function getFriendshipLevel(xp: number): { level: number; title: string; current: number; next: number; pct: number } {
  let lvl = 1;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) lvl = i + 1;
  }
  const idx = lvl - 1;
  const start = LEVEL_THRESHOLDS[idx];
  const end = LEVEL_THRESHOLDS[idx + 1] ?? LEVEL_THRESHOLDS[idx];
  if (lvl >= LEVEL_THRESHOLDS.length) {
    return { level: lvl, title: LEVEL_TITLES[idx], current: xp, next: end, pct: 100 };
  }
  const pct = Math.max(0, Math.min(100, Math.round(((xp - start) / (end - start)) * 100)));
  return { level: lvl, title: LEVEL_TITLES[idx], current: xp - start, next: end - start, pct };
}

export const PAIR_MOMENTS: { a: FriendId; b: FriendId; textA: string; textB: string }[] = [
  { a: 'pip', b: 'bramble', textA: 'Look! A ladybug!', textB: 'Ooh, she has tiny spots like me.' },
  { a: 'nori', b: 'pip', textA: 'Race ya to the flowers!', textB: 'Cheep! Wait for my tiny legs!' },
  { a: 'nori', b: 'bramble', textA: 'Boop! Wake up, sleepyhead!', textB: 'Mm? Oh… hello, bouncy one.' },
  { a: 'pip', b: 'nori', textA: 'Your ears are so floppy!', textB: 'Thanks, your sprout is very stylish!' },
  { a: 'luma', b: 'bramble', textA: 'Want to swap sparkles?', textB: 'Always, little lantern friend.' },
  { a: 'yuzu', b: 'miso', textA: 'Wanna share an imaginary biscuit?', textB: 'Make it two and we have a deal!' },
  { a: 'pebble', b: 'clover', textA: 'Shall we take the scenic route?', textB: 'It’s the only route worth taking!' },
];

export const emptyFriendProgress = (): FriendProgress => ({
  xp: 0,
  interactions: 0,
  visits: 0,
  lastVisitAt: 0,
});

export const emptyFriends = (): FriendsState => ({
  friends: {
    pip: { xp: 0, interactions: 0, visits: 1, lastVisitAt: Date.now() },
    bramble: { xp: 0, interactions: 0, visits: 1, lastVisitAt: Date.now() },
    nori: emptyFriendProgress(),
    luma: emptyFriendProgress(),
    pebble: emptyFriendProgress(),
    yuzu: emptyFriendProgress(),
    clover: emptyFriendProgress(),
    miso: emptyFriendProgress(),
  },
  // Start with Pip and Bramble visiting (preserves exact existing behavior & tests!)
  visiting: ['pip', 'bramble'],
});
