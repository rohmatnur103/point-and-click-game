// Boot and the one loop: input is read on click and key, the world clock
// advances every frame (beam sweep, hotspot pulse, timer), and the
// renderer paints what is there.
//
// ?seed=N fixes the stars and waves. ?shot=start|play|puzzle|win (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { HOTSPOTS } from './config.js';
import { createInput } from './input.js';
import { createWorld, EVENT_GOOD, EVENT_WON, EVENT_WRONG, SCREEN_TITLE, SCREEN_WON } from './world.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const sound = createSound();

function announce(message) {
  status.textContent = message;
}

function playSound(event) {
  if (event === EVENT_WON) sound.won();
  else if (event === EVENT_GOOD) sound.good();
  else if (event === EVENT_WRONG) sound.wrong();
  else sound.click();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(
    canvas,
    (x, y) => {
      if (world.state.screen === SCREEN_WON) {
        world.reset();
        announce('The Last Lamp. Click to begin.');
        return;
      }
      const event = world.click(x, y);
      playSound(event);
      announce(`${world.state.dialogue.speaker}: ${world.state.dialogue.text}`);
    },
    (x, y) => {
      world.state.hover = world.hotspotAt(x, y);
    },
  );
  input.onKey('1', () => react(world.clickHotspotById(HOTSPOTS[0].id)));
  input.onKey('2', () => react(world.clickHotspotById(HOTSPOTS[1].id)));
  input.onKey('3', () => react(world.clickHotspotById(HOTSPOTS[2].id)));
  input.onKey('o', () => world.selectItem('oil'));
  input.onKey('k', () => world.selectItem('key'));
  input.onKey(' ', () => {
    if (world.state.screen === SCREEN_TITLE) {
      world.start();
      playSound(EVENT_GOOD);
    }
  });

  function react(event) {
    playSound(event);
    announce(`${world.state.dialogue.speaker}: ${world.state.dialogue.text}`);
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    world.step(dt);
    renderer.draw(world.state);
  }

  announce('The Last Lamp. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
