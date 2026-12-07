// The screenshot scenes behind ?shot=start|play|puzzle|win. Each one sets
// the real world to a state a player can reach, by calling the same
// functions a click calls, so the frame is what a real game looks like and
// the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_WON } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the opening night, satchel full, chart unread.
 * play: the chart read and the lantern oiled.
 * puzzle: the door unlocked too, the lamp ready to light.
 * win: the lamp lit, the beam sweeping the sea.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.screen = SCREEN_PLAY;
  world.state.startedAt = 0;
  world.state.time = 6;
  if (name === 'win') {
    world.clickHotspotById('map');
    world.selectItem('oil');
    world.clickHotspotById('lantern');
    world.selectItem('key');
    world.clickHotspotById('door');
    world.clickHotspotById('lantern');
    world.state.screen = SCREEN_WON;
    world.state.seconds = 74;
    world.state.clicks = 5;
    return { screen: SCREEN_WON };
  }
  if (name === 'puzzle') {
    world.clickHotspotById('map');
    world.selectItem('oil');
    world.clickHotspotById('lantern');
    world.selectItem('key');
    world.clickHotspotById('door');
    world.state.seconds = 61;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'play') {
    world.clickHotspotById('map');
    world.selectItem('oil');
    world.clickHotspotById('lantern');
    world.state.seconds = 38;
    return { screen: SCREEN_PLAY };
  }
  world.state.seconds = 0;
  return { screen: SCREEN_PLAY };
}
