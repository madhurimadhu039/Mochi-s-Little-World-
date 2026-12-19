import type { InteractionKind, SecretId, TimeOfDay, Weather } from '../types';

export const MESSAGES: Record<InteractionKind, string[]> = {
  poke: [
    'Hey! I was busy being fluffy!',
    'Boop received. Fluff levels: critical.',
    'Did you just poke a cloud?!',
    'That is my personal space bubble!',
    'Eep! Warn a cloud first!',
  ],
  tickle: [
    'Hehehe! Stop... hahaha!',
    'Not the fluff! Hee hee hee!',
    'I might rain from laughing!',
    'Ha ha! My belly is a cloud!',
  ],
  angry: [
    'Mmph! Those are my cheeks!',
    'I am NOT puffy. I am fluffy.',
    'Grrr! (it is a very small grr)',
    'Squish me again and it rains!',
  ],
  sleep: ['Zzz... five more minutes...', 'Good night, little world...', 'Sweet dreams... cloud dreams...'],
  wake: ['Huh? Who? I was dreaming of pancakes.', 'I was awake the whole time. Mostly.', 'Mm? Is it morning already?'],
  hatOn: ['Ooh, so fancy!', 'Party time! Hat acquired.'],
  hatOff: ['Hat? What hat?', 'The hat has gone on a tiny vacation.'],
  hatClick: [
    'My HAT! Who touched the hat?!',
    'Careful! It is a very important hat.',
    'Hat alarm! Hat alarm!',
  ],
  dance: ['Wiggle wiggle wiggle!', 'Cloud dance party!', 'Look at these moves!'],
  jump: ['Wheee!', 'Boing!', 'Soft landing achieved.'],
  random: [],
};

export const IDLE_MOVES: { kind: 'hiccup' | 'wiggle' | 'yawn'; text: string }[] = [
  { kind: 'hiccup', text: '*hic!* Excuse me.' },
  { kind: 'wiggle', text: 'Did you see that butterfly? Neither did I.' },
  { kind: 'yawn', text: '*yaaawn* Long day of floating.' },
  { kind: 'wiggle', text: 'I felt like wiggling. So I did.' },
  { kind: 'hiccup', text: 'Hic! That one came from nowhere.' },
];

export const TIME_MESSAGES: Record<TimeOfDay, string> = {
  day: 'Good morning, island!',
  sunset: 'Look at those colours...',
  night: 'Is it bedtime already? Zzz...',
};

export const WEATHER_MESSAGES: Record<Weather, string> = {
  sunny: 'Sunshine! Time to puff up.',
  rain: 'Rain? I am basically made of that stuff!',
  snow: 'Brrr... my fluff is extra fluffy now.',
};

export const SECRET_INFO: Record<SecretId, { label: string; text: string; emoji: string }> = {
  cloudhouse: { label: 'A tiny cloud house with a ladder', text: 'Someone knocked back!', emoji: '🚪' },
  windmill: { label: 'A little windmill', text: 'Wheeeee! Windmill turbo!', emoji: '🌀' },
  balloon: { label: 'A hot air balloon', text: 'POP! Confetti!', emoji: '🎈' },
  mushroom: { label: 'A red mushroom', text: 'Boing! It is a bouncy mushroom.', emoji: '🍄' },
  duck: { label: 'A river duck', text: 'Quack! (that means hello)', emoji: '🦆' },
  star: { label: 'A hanging star', text: 'Make a wish! A star zoomed by.', emoji: '🌠' },
  celestial: { label: 'The sun and moon', text: 'It yawned and rolled over.', emoji: '😴' },
  door: { label: 'A tiny pink door', text: 'A teeny cloud pal says hi!', emoji: '☁️' },
  butterfly: { label: 'A butterfly', text: 'Flutter flutter! You caught its attention.', emoji: '🦋' },
  goldflower: { label: 'A glittering flower', text: 'A golden flower! Very rare.', emoji: '🌼' },
};

export const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
