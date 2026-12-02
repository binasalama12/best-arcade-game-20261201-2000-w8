// config.js — Starforge Collapse constants: field, paddle, orb, palette, tempo, scoring.
export const W = 1280, H = 720;
export const HUD_H = 58;
export const DANGER_Y = 606;
export const PADDLE_Y = 648, PADDLE_H = 16, PADDLE_W = 148, PADDLE_W_WIDE = 224;
export const ORB_R = 11;
export const ORB_SPEED = 430;
export const DESCENT_EVERY = 20;
export const DESCENT_STEP = 36;
export const CELL_SCORE = 40, CORE_SCORE = 400;
export const MAX_BOONS = 3;
export const PALETTE = {
  bg: '#191b1f', bg2: '#23262c', panel: '#101216',
  steel: '#c7ccd4', silver: '#9aa3b0', darkSteel: '#565f6c',
  blue: '#2e9bff', electric: '#57c8ff', deepBlue: '#1c5fa8',
  amber: '#ffb52e', gold: '#ffd94d', red: '#ff4747', teal: '#2ee6c8',
  white: '#ffffff', grey: '#8b93a0',
  hp1: '#d7dde6', hp2: '#57c8ff', hp3: '#2e6fb8',
};
export const BOON_DEFS = {
  SPAN:   { letter: 'S', color: '#2ee6c8', dur: 12, label: 'SPAN' },
  MAGNET: { letter: 'M', color: '#57c8ff', dur: 10, label: 'MAGNET' },
  LANCE:  { letter: 'L', color: '#ffb52e', dur: 6,  label: 'LANCE' },
  TWIN:   { letter: 'T', color: '#ff7ad9', dur: 999, label: 'TWIN ORB' },
};
