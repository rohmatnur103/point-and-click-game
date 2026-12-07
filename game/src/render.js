// The painter: one canvas, one painted cliff scene. Everything is drawn
// with canvas shapes and gradients — no image, font or sound file is
// loaded, so the game plays offline from its own files.

import { FIELD, FONT, HOTSPOTS, INVENTORY, PALETTE, UI_FONT } from './config.js';
import { createRandom } from './random.js';
import { SUBTITLE, TITLE, WIN_TITLE } from './story.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

const stars = (() => {
  const rand = createRandom(7);
  const list = [];
  for (let i = 0; i < 90; i += 1) {
    list.push({ x: rand() * FIELD.width, y: rand() * 300, r: 0.6 + rand() * 1.4, tw: rand() * 6.28 });
  }
  return list;
})();

const waves = (() => {
  const rand = createRandom(21);
  const list = [];
  for (let i = 0; i < 26; i += 1) {
    list.push({ x: rand() * FIELD.width, y: 345 + rand() * 190, len: 40 + rand() * 90, sp: 12 + rand() * 22 });
  }
  return list;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FIELD.width * dpr;
    canvas.height = FIELD.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawSky(time) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.horizonY);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.6, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.horizonY);
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + s.tw));
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon, low over the sea.
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(150, 110, 34, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,227,178,0.25)';
    ctx.beginPath();
    ctx.arc(150, 110, 48, 0, 6.29);
    ctx.fill();
  }

  function drawSea(time) {
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, FIELD.horizonY, FIELD.width, FIELD.groundY - FIELD.horizonY);
    ctx.strokeStyle = 'rgba(180,210,240,0.35)';
    ctx.lineWidth = 2;
    for (const w of waves) {
      const x = ((w.x + time * w.sp) % (FIELD.width + 120)) - 60;
      ctx.beginPath();
      ctx.moveTo(x, w.y);
      ctx.lineTo(x + w.len, w.y);
      ctx.stroke();
    }
    // Moon road on the water.
    ctx.fillStyle = 'rgba(244,227,178,0.18)';
    ctx.fillRect(120, FIELD.horizonY, 60, FIELD.groundY - FIELD.horizonY);
  }

  function drawLighthouse(state, time) {
    const lit = state.lampLit;
    const x = 1155;
    // Tower, striped like a barber's pole of the sea.
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(x, 110, 90, FIELD.groundY - 110);
    ctx.fillStyle = '#a03a2e';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x, 170 + i * 110, 90, 52);
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(x - 6, 100, 102, 14);
    // Lamp room.
    ctx.fillStyle = lit ? PALETTE.lanternGlow : '#2a2a33';
    ctx.fillRect(x + 18, 58, 54, 44);
    ctx.strokeStyle = '#3a2a1c';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 18, 58, 54, 44);
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.moveTo(x + 8, 58);
    ctx.lineTo(x + 45, 30);
    ctx.lineTo(x + 82, 58);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      const angle = Math.sin(time * 0.6) * 0.5;
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = PALETTE.lanternGlow;
      ctx.translate(x + 45, 80);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-420, -46);
      ctx.lineTo(-420, 46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,201,77,0.3)';
      ctx.beginPath();
      ctx.arc(x + 45, 80, 70, 0, 6.29);
      ctx.fill();
    }
  }

  function drawCottage(state) {
    // Wall and roof of Mara's cottage.
    ctx.fillStyle = PALETTE.cottage;
    ctx.fillRect(330, 200, 800, FIELD.groundY - 200);
    ctx.fillStyle = PALETTE.cottageDark;
    ctx.fillRect(330, 200, 800, 10);
    ctx.fillStyle = PALETTE.roof;
    ctx.beginPath();
    ctx.moveTo(300, 205);
    ctx.lineTo(730, 105);
    ctx.lineTo(1160, 205);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a2c22';
    ctx.fillRect(300, 198, 860, 12);
    // Chimney with a curl of smoke.
    ctx.fillStyle = PALETTE.cottageDark;
    ctx.fillRect(880, 120, 44, 80);
    ctx.strokeStyle = 'rgba(230,220,210,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(902, 118);
    ctx.quadraticCurveTo(920, 90, 900, 66);
    ctx.stroke();
    // Window, warm and lit.
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(400, 300, 110, 110);
    ctx.fillStyle = PALETTE.lanternGlow;
    ctx.fillRect(410, 310, 90, 90);
    ctx.strokeStyle = '#2a1c10';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(455, 310);
    ctx.lineTo(455, 400);
    ctx.moveTo(410, 355);
    ctx.lineTo(500, 355);
    ctx.stroke();
    // Sea chart pinned to the wall — hotspot 2.
    ctx.save();
    ctx.translate(640, 245);
    ctx.rotate(-0.03);
    ctx.fillStyle = PALETTE.mapPaper;
    ctx.fillRect(-72, -52, 144, 104);
    ctx.strokeStyle = PALETTE.mapInk;
    ctx.lineWidth = 3;
    ctx.strokeRect(-72, -52, 144, 104);
    ctx.strokeStyle = 'rgba(90,70,50,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-58, 30);
    ctx.quadraticCurveTo(0, -30, 58, 22);
    ctx.moveTo(-58, -28);
    ctx.quadraticCurveTo(10, 10, 58, -30);
    ctx.stroke();
    ctx.fillStyle = PALETTE.mapInk;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✕', 30, -8);
    ctx.font = '14px Georgia, serif';
    ctx.fillText('the rocks', -18, 42);
    ctx.restore();
    // Oak door — hotspot 3.
    ctx.fillStyle = PALETTE.door;
    ctx.fillRect(1010, 380, 110, FIELD.groundY - 380);
    ctx.fillStyle = PALETTE.doorLight;
    ctx.fillRect(1010, 380, 110, 14);
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 3;
    ctx.strokeRect(1010, 380, 110, FIELD.groundY - 380);
    ctx.beginPath();
    ctx.moveTo(1065, 380);
    ctx.lineTo(1065, FIELD.groundY);
    ctx.stroke();
    ctx.fillStyle = state.doorUnlocked ? PALETTE.lanternGlow : '#c9a35a';
    ctx.beginPath();
    ctx.arc(1102, 480, 8, 0, 6.29);
    ctx.fill();
    if (state.doorUnlocked) {
      ctx.fillStyle = 'rgba(255,201,77,0.35)';
      ctx.fillRect(1010, 380, 110, FIELD.groundY - 380);
    }
  }

  function drawTableLantern(state, time) {
    // Wooden table with the brass lantern — hotspot 1.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(170, 500, 170, 14);
    ctx.fillRect(185, 514, 12, 46);
    ctx.fillRect(313, 514, 12, 46);
    const glow = state.lanternOiled || state.lampLit ? 0.55 : 0.18;
    ctx.fillStyle = `rgba(255,201,77,${glow})`;
    ctx.beginPath();
    ctx.arc(250, 430, 78 + Math.sin(time * 2) * 4, 0, 6.29);
    ctx.fill();
    // Brass lantern body.
    ctx.fillStyle = '#c9a35a';
    ctx.fillRect(228, 400, 44, 62);
    ctx.fillStyle = state.lanternOiled ? '#ffe9a8' : '#8a7a5a';
    ctx.fillRect(236, 412, 28, 38);
    ctx.fillStyle = '#6b5322';
    ctx.fillRect(222, 392, 56, 10);
    ctx.beginPath();
    ctx.arc(250, 392, 14, Math.PI, 0);
    ctx.strokeStyle = '#6b5322';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#6b5322';
    ctx.fillRect(224, 462, 52, 8);
  }

  function drawMara() {
    const x = 560;
    const feet = FIELD.groundY;
    // Cloak, readable by silhouette.
    ctx.fillStyle = PALETTE.maraCloak;
    ctx.beginPath();
    ctx.moveTo(x - 34, feet);
    ctx.lineTo(x - 22, feet - 118);
    ctx.lineTo(x + 22, feet - 118);
    ctx.lineTo(x + 34, feet);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.maraCloakDark;
    ctx.beginPath();
    ctx.moveTo(x - 34, feet);
    ctx.lineTo(x - 22, feet - 118);
    ctx.lineTo(x - 4, feet - 118);
    ctx.lineTo(x - 12, feet);
    ctx.closePath();
    ctx.fill();
    // Scarf, amber against the teal.
    ctx.fillStyle = PALETTE.maraScarf;
    ctx.fillRect(x - 20, feet - 122, 40, 12);
    ctx.fillRect(x + 8, feet - 122, 10, 34);
    // Head and hair.
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(x, feet - 140, 17, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraHair;
    ctx.beginPath();
    ctx.arc(x, feet - 144, 18, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 18, feet - 146, 8, 34);
    ctx.fillRect(x + 10, feet - 146, 8, 34);
    // One arm, pointing toward the lighthouse.
    ctx.strokeStyle = PALETTE.maraCloak;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x + 16, feet - 104);
    ctx.lineTo(x + 52, feet - 88);
    ctx.stroke();
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(x + 54, feet - 87, 7, 0, 6.29);
    ctx.fill();
  }

  function drawCat(state, time) {
    const x = 950;
    const y = FIELD.groundY;
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 26, 20, 0, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 16, y - 42, 13, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 52);
    ctx.lineTo(x + 10, y - 64);
    ctx.lineTo(x + 16, y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 18, y - 52);
    ctx.lineTo(x + 24, y - 64);
    ctx.lineTo(x + 28, y - 52);
    ctx.closePath();
    ctx.fill();
    // Tail, swishing.
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 8);
    ctx.quadraticCurveTo(x - 48, y - 30, x - 38 + Math.sin(time * 2.2) * 8, y - 52);
    ctx.stroke();
    // Eyes, green slits.
    ctx.fillStyle = '#9fd67a';
    ctx.fillRect(x + 12, y - 46, 4, 3);
    ctx.fillRect(x + 22, y - 46, 4, 3);
  }

  function drawGround() {
    const g = ctx.createLinearGradient(0, FIELD.groundY, 0, FIELD.height);
    g.addColorStop(0, PALETTE.grass);
    g.addColorStop(1, PALETTE.grassDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let x = 40; x < FIELD.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY + 18);
      ctx.lineTo(x + 8, FIELD.groundY + 6);
      ctx.stroke();
    }
  }

  function drawHotspots(state, time) {
    ctx.textAlign = 'center';
    for (const spot of HOTSPOTS) {
      const pulse = 1 + Math.sin(time * 2.4 + spot.x) * 0.08;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r * pulse, 0, 6.29);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PALETTE.hotspot;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y - spot.r - 2, 5, 0, 6.29);
      ctx.fill();
      ctx.restore();
      // Label pill under the ring.
      ctx.font = `bold 15px ${UI_FONT}`;
      const w = ctx.measureText(spot.label).width + 22;
      ctx.fillStyle = 'rgba(20,14,32,0.85)';
      roundRect(ctx, spot.x - w / 2, spot.y + spot.r - 6, w, 26, 13);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(spot.label, spot.x, spot.y + spot.r + 12);
    }
    // Hover ring, brighter.
    if (state.hover) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.hover.x, state.hover.y, state.hover.r + 6, 0, 6.29);
      ctx.stroke();
    }
  }

  function drawDialogue(state) {
    const x = 24;
    const y = 596;
    const w = 880;
    const h = 100;
    ctx.fillStyle = 'rgba(28,22,38,0.92)';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 12);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `bold 16px ${UI_FONT}`;
    ctx.fillText(state.dialogue.speaker, x + 20, y + 28);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    const lines = wrapText(ctx, state.dialogue.text, w - 40);
    lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, x + 20, y + 56 + i * 24));
  }

  function drawInventory(state) {
    const slotW = 150;
    const slotH = 76;
    const x0 = FIELD.width - 40 - slotW * 2 - 12;
    const y0 = 608;
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 12px ${UI_FONT}`;
    ctx.fillText('SATCHEL', x0, 600);
    INVENTORY.forEach((item, i) => {
      const sx = x0 + i * (slotW + 12);
      const selected = state.selected === item.id;
      ctx.fillStyle = selected ? '#3a2f4d' : 'rgba(28,22,38,0.92)';
      roundRect(ctx, sx, y0, slotW, slotH, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.winGold : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(ctx, sx, y0, slotW, slotH, 10);
      ctx.stroke();
      // Icon: oil can or brass key, drawn, not loaded.
      if (item.id === 'oil') {
        ctx.fillStyle = '#c9a35a';
        ctx.fillRect(sx + 14, y0 + 26, 30, 30);
        ctx.fillRect(sx + 40, y0 + 18, 16, 10);
        ctx.fillStyle = '#ffe9a8';
        ctx.fillRect(sx + 20, y0 + 32, 18, 18);
      } else {
        ctx.strokeStyle = '#c9a35a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(sx + 26, y0 + 30, 11, 0, 6.29);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + 36, y0 + 30);
        ctx.lineTo(sx + 56, y0 + 30);
        ctx.moveTo(sx + 50, y0 + 30);
        ctx.lineTo(sx + 50, y0 + 40);
        ctx.moveTo(sx + 56, y0 + 30);
        ctx.lineTo(sx + 56, y0 + 40);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${UI_FONT}`;
      ctx.fillText(item.name, sx + 64, y0 + 32);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `12px ${UI_FONT}`;
      ctx.fillText(item.hint, sx + 64, y0 + 52);
    });
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(12,8,24,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `bold 64px ${FONT}`;
    ctx.fillText(TITLE, FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 26px ${FONT}`;
    ctx.fillText(SUBTITLE, FIELD.width / 2, 292);
    ctx.font = `18px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Click a glowing spot to look closer. Click an object in the satchel to pick it up.', FIELD.width / 2, 350);
    ctx.fillText('Keys 1–3 use a spot · O picks the oil can · K picks the brass key', FIELD.width / 2, 380);
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `bold 24px ${UI_FONT}`;
    ctx.fillText('— Click to begin —', FIELD.width / 2, 440);
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(12,8,24,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.winGold;
    ctx.font = `bold 56px ${FONT}`;
    ctx.fillText(WIN_TITLE, FIELD.width / 2, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `20px ${FONT}`;
    ctx.fillText('The lamp burns over a black sea, and the ships turn for home.', FIELD.width / 2, 322);
    ctx.font = `18px ${UI_FONT}`;
    ctx.fillText(`Lit in ${Math.round(state.seconds)} seconds, after ${state.clicks} clicks. Click to play again.`, FIELD.width / 2, 360);
  }

  function draw(state) {
    drawSky(state.time);
    drawSea(state.time);
    drawGround();
    drawCottage(state);
    drawLighthouse(state, state.time);
    drawTableLantern(state, state.time);
    drawMara();
    drawCat(state, state.time);
    if (state.screen !== SCREEN_TITLE) drawHotspots(state, state.time);
    drawDialogue(state);
    drawInventory(state);
    if (state.screen === SCREEN_TITLE) drawTitle();
    if (state.screen === SCREEN_WON) drawWin(state);
  }

  return { draw, fit };
}
