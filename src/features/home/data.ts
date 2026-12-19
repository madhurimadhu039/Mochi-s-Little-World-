import type { FurnitureDef, HomeState, RoomThemeDef } from './types';

export const ROOM_THEMES: RoomThemeDef[] = [
  { id: 'meadow', name: 'Meadow', icon: '🌿', wall: '#fff8eb', wallAccent: '#e2f4dc', floor: '#e8c99d', trim: '#b8895a' },
  { id: 'cloud', name: 'Cloud Loft', icon: '☁️', wall: '#edf5ff', wallAccent: '#d6e5ff', floor: '#e2dbf5', trim: '#a698d9' },
  { id: 'starlight', name: 'Starlight', icon: '🌙', wall: '#3e3d78', wallAccent: '#56509c', floor: '#61547d', trim: '#ffe694' },
  { id: 'sakura', name: 'Sakura', icon: '🌸', wall: '#fff1f5', wallAccent: '#ffdbe7', floor: '#ebd0bf', trim: '#d48ca5' },
];

export const FURNITURE: FurnitureDef[] = [
  { id: 'cloudBed', name: 'Cloud Bed', icon: '🛏️', category: 'bed', defaultW: 110, defaultH: 72, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'pastelSofa', name: 'Pastel Sofa', icon: '🛋️', category: 'seating', defaultW: 106, defaultH: 64, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'teaTable', name: 'Tea Table', icon: '🍵', category: 'table', defaultW: 78, defaultH: 52, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'cushions', name: 'Floor Cushion', icon: '🪑', category: 'seating', defaultW: 54, defaultH: 40, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'rugRound', name: 'Fluffy Rug', icon: '🧶', category: 'decor', defaultW: 120, defaultH: 54, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'bookshelf', name: 'Cozy Shelf', icon: '📚', category: 'storage', defaultW: 72, defaultH: 88, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'starLamp', name: 'Star Lamp', icon: '🪔', category: 'lighting', defaultW: 48, defaultH: 78, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'plushie', name: 'Teddy Plush', icon: '🧸', category: 'decor', defaultW: 48, defaultH: 54, unlockHint: 'Always unlocked', source: 'starter' },
  { id: 'pottedFern', name: 'Garden Fern', icon: '🪴', category: 'plant', defaultW: 50, defaultH: 68, unlockHint: 'Harvest 1 plant in the Garden', source: 'garden' },
  { id: 'glowLamp', name: 'Glowcap Lamp', icon: '🍄', category: 'lighting', defaultW: 52, defaultH: 70, unlockHint: 'Harvest 3 plants in the Garden', source: 'garden' },
  { id: 'bonsaiPot', name: 'Mini Bonsai', icon: '🌸', category: 'plant', defaultW: 60, defaultH: 74, unlockHint: 'Discover 3 garden plants', source: 'garden' },
  { id: 'fishBowl', name: 'Starfish Bowl', icon: '🐠', category: 'decor', defaultW: 58, defaultH: 56, unlockHint: 'Catch 1 fish at the Pond', source: 'fishing' },
  { id: 'pondLantern', name: 'Lotus Lantern', icon: '🪷', category: 'lighting', defaultW: 50, defaultH: 58, unlockHint: 'Catch 3 fish at the Pond', source: 'fishing' },
  { id: 'dreamCrystal', name: 'Dream Crystal', icon: '💎', category: 'decor', defaultW: 56, defaultH: 78, unlockHint: 'Explore 1 Dream Island', source: 'dream' },
  { id: 'moonBed', name: 'Crescent Bed', icon: '🌙', category: 'bed', defaultW: 118, defaultH: 80, unlockHint: 'Collect 5 Dream Stars', source: 'dream' },
  { id: 'friendPillow', name: 'Buddy Pillow', icon: '💖', category: 'seating', defaultW: 60, defaultH: 48, unlockHint: 'Reach Friendship Level 5 total', source: 'friends' },
];

export const STARTER_FURNITURE_IDS = FURNITURE.filter((f) => f.source === 'starter').map((f) => f.id);

export const emptyHome = (): HomeState => ({
  theme: 'cloud',
  items: [
    { uid: 'init-rug', id: 'rugRound', x: 50, y: 74 },
    { uid: 'init-bed', id: 'cloudBed', x: 22, y: 66 },
    { uid: 'init-lamp', id: 'starLamp', x: 12, y: 58 },
    { uid: 'init-table', id: 'teaTable', x: 54, y: 70 },
    { uid: 'init-shelf', id: 'bookshelf', x: 82, y: 52 },
  ],
  unlockedIds: [...STARTER_FURNITURE_IDS],
  layouts: [],
  mochiPose: 'relax',
});
