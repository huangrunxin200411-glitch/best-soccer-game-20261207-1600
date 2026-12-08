// THUNDER LEAGUE — static configuration: pitch geometry, the eight clubs,
// their 88 players, weather, modes and formation spots.
// Everything here is original fiction; no real club or player names.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The pitch sits below the scoreboard bar and between two crowd strips.
export const PITCH = { x: 24, y: 100, w: 1232, h: 660 };
export const GOAL_HALF = 70; // goal mouth half-height in px
export const GOAL_DEPTH = 16; // how far the net sticks out past the line
export const PLAYER_R = 13;
export const BALL_R = 7;
export const HALF_SECONDS = 120; // two-minute halves
export const ET_SECONDS = 60; // golden-goal extra time

// A player entry: [name, position, speed, shot, pass] — ratings 60..95.
export const TEAMS = [
  {
    id: 'redwood', name: 'Redwood Rovers', short: 'RED', color: '#d32f2f',
    dark: '#7f1d1d', kit: '#ef5350',
    players: [
      ['Rowan Bark', 'GK', 62, 40, 70],
      ['Ash Timber', 'DEF', 74, 55, 68], ['Cole Branch', 'DEF', 76, 52, 66],
      ['Finn Root', 'DEF', 73, 58, 70], ['Hale Grove', 'DEF', 75, 54, 67],
      ['Ivy Fern', 'MID', 80, 66, 84], ['Moss Lane', 'MID', 82, 64, 86],
      ['Reed Brook', 'MID', 79, 68, 82],
      ['Finn Blaze', 'FWD', 90, 92, 74], ['Ember Wood', 'FWD', 86, 84, 70],
      ['Scarlett Flame', 'FWD', 88, 86, 72],
    ],
  },
  {
    id: 'azure', name: 'Azure Tide', short: 'AZU', color: '#1565c0',
    dark: '#0d3b66', kit: '#42a5f5',
    players: [
      ['Marina Deep', 'GK', 64, 42, 72],
      ['Coral Reef', 'DEF', 75, 56, 70], ['Tide Pool', 'DEF', 73, 54, 68],
      ['Wave Crest', 'DEF', 77, 57, 71], ['Shore Line', 'DEF', 74, 53, 69],
      ['Kai Marin', 'MID', 88, 78, 92], ['Brook Stream', 'MID', 81, 66, 85],
      ['Delta Flow', 'MID', 80, 65, 84],
      ['Rio Surf', 'FWD', 87, 85, 76], ['Pearl Foam', 'FWD', 85, 82, 74],
      ['Sky Current', 'FWD', 86, 83, 75],
    ],
  },
  {
    id: 'golden', name: 'Golden Vale', short: 'GLD', color: '#f9a825',
    dark: '#8d5a00', kit: '#ffca28',
    players: [
      ['Aurelia Mint', 'GK', 63, 41, 71],
      ['Bullion Bar', 'DEF', 74, 55, 69], ['Nugget Ore', 'DEF', 76, 56, 70],
      ['Gilt Edge', 'DEF', 75, 54, 68], ['Crown Jewel', 'DEF', 73, 57, 71],
      ['Sol Aria', 'MID', 89, 80, 88], ['Ray Beam', 'MID', 82, 68, 86],
      ['Amber Glow', 'MID', 80, 66, 83],
      ['Sunny Vale', 'FWD', 88, 87, 75], ['Topaz Shine', 'FWD', 86, 84, 73],
      ['Honey Field', 'FWD', 85, 82, 74],
    ],
  },
  {
    id: 'ironhold', name: 'Ironhold United', short: 'IRN', color: '#607d8b',
    dark: '#37474f', kit: '#90a4ae',
    players: [
      ['Steel Gate', 'GK', 65, 43, 70],
      ['Bram Stone', 'DEF', 78, 60, 72], ['Iron Bar', 'DEF', 77, 58, 70],
      ['Forge Hammer', 'DEF', 76, 59, 71], ['Anvil Rock', 'DEF', 75, 57, 69],
      ['Flint Spark', 'MID', 81, 67, 83], ['Cobalt Grey', 'MID', 80, 65, 82],
      ['Slate Wall', 'MID', 79, 64, 81],
      ['Rust Blade', 'FWD', 85, 83, 72], ['Ore Crush', 'FWD', 84, 81, 71],
      ['Metal Fang', 'FWD', 86, 84, 73],
    ],
  },
  {
    id: 'emerald', name: 'Emerald Coast', short: 'EME', color: '#2e7d32',
    dark: '#1b4d1e', kit: '#66bb6a',
    players: [
      ['Jade Cliff', 'GK', 64, 42, 71],
      ['Fern Moss', 'DEF', 76, 56, 71], ['Leaf Vein', 'DEF', 74, 55, 69],
      ['Moss Bank', 'DEF', 75, 54, 70], ['Ivy Trail', 'DEF', 73, 56, 68],
      ['Clover Field', 'MID', 83, 70, 87], ['Sage Herb', 'MID', 81, 67, 85],
      ['Basil Leaf', 'MID', 80, 66, 84],
      ['Emerald Ray', 'FWD', 87, 86, 75], ['Mint Fresh', 'FWD', 85, 82, 73],
      ['Olive Branch', 'FWD', 86, 84, 74],
    ],
  },
  {
    id: 'violet', name: 'Violet Storm', short: 'VIO', color: '#7b1fa2',
    dark: '#4a148c', kit: '#ab47bc',
    players: [
      ['Amethyst Rain', 'GK', 63, 41, 72],
      ['Lilac Mist', 'DEF', 75, 56, 70], ['Plum Dark', 'DEF', 74, 55, 69],
      ['Iris Bloom', 'DEF', 76, 57, 71], ['Mauve Shade', 'DEF', 73, 54, 68],
      ['Violet Haze', 'MID', 82, 69, 86], ['Storm Cloud', 'MID', 81, 68, 85],
      ['Thunder Bolt', 'MID', 80, 67, 84],
      ['Zara Volt', 'FWD', 91, 93, 76], ['Neon Flash', 'FWD', 87, 85, 74],
      ['Purple Haze', 'FWD', 86, 83, 73],
    ],
  },
  {
    id: 'snowpeak', name: 'Snowpeak FC', short: 'SNO', color: '#00acc1',
    dark: '#006064', kit: '#4dd0e1',
    players: [
      ['Ivo Frost', 'GK', 66, 44, 73],
      ['Snow Flake', 'DEF', 75, 55, 70], ['Ice Crystal', 'DEF', 76, 56, 71],
      ['Glacier Peak', 'DEF', 74, 54, 69], ['Frost Bite', 'DEF', 77, 57, 70],
      ['Aurora Light', 'MID', 82, 68, 86], ['Winter Chill', 'MID', 81, 67, 85],
      ['Polar Wind', 'MID', 80, 66, 84],
      ['Summit Peak', 'FWD', 86, 85, 74], ['White Out', 'FWD', 85, 82, 73],
      ['Blizzard Rush', 'FWD', 87, 84, 75],
    ],
  },
  {
    id: 'ember', name: 'Ember City', short: 'EMB', color: '#ef6c00',
    dark: '#8a3d00', kit: '#ffa726',
    players: [
      ['Blaze Hearth', 'GK', 64, 42, 71],
      ['Coal Dust', 'DEF', 75, 55, 69], ['Smoke Stack', 'DEF', 74, 56, 70],
      ['Charcoal Black', 'DEF', 76, 57, 71], ['Soot Grey', 'DEF', 73, 54, 68],
      ['Ember Glow', 'MID', 82, 69, 86], ['Fire Brand', 'MID', 81, 68, 85],
      ['Heat Wave', 'MID', 80, 67, 84],
      ['Ash Cinder', 'FWD', 89, 90, 75], ['Flame Tongue', 'FWD', 86, 84, 73],
      ['Spark Fly', 'FWD', 85, 82, 74],
    ],
  },
];

export const WEATHERS = [
  { id: 'clear', label: 'Clear', hint: 'Perfect football weather' },
  { id: 'rain', label: 'Rain', hint: 'The ball runs slower on wet grass' },
  { id: 'wind', label: 'Wind', hint: 'Crosswind bends every shot' },
  { id: 'night', label: 'Night', hint: 'Under the floodlights' },
];

export const MODES = [
  { id: 'quick', label: 'Quick Match', hint: 'Two-minute halves, one game' },
  { id: 'cup', label: 'Thunder Cup', hint: 'Quarter-final to final, win it all' },
  { id: 'golden', label: 'Golden Goal', hint: 'First goal wins, sudden death' },
];

// Formation spots as fractions of the pitch, for the team attacking right.
// The away side mirrors them. Order: GK, 4 DEF, 3 MID, 3 FWD.
export const FORMATION = [
  { x: 0.03, y: 0.50 },
  { x: 0.16, y: 0.18 }, { x: 0.14, y: 0.38 }, { x: 0.14, y: 0.62 }, { x: 0.16, y: 0.82 },
  { x: 0.32, y: 0.28 }, { x: 0.30, y: 0.50 }, { x: 0.32, y: 0.72 },
  { x: 0.48, y: 0.22 }, { x: 0.46, y: 0.50 }, { x: 0.48, y: 0.78 },
];

export const CUP_ROUNDS = ['Quarter-final', 'Semi-final', 'Final'];

export function teamById(id) {
  return TEAMS.find((t) => t.id === id) || TEAMS[0];
}

export function pitchCenter() {
  return { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2 };
}

export function goalY() {
  return PITCH.y + PITCH.h / 2;
}
