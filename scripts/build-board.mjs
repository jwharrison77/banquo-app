#!/usr/bin/env node
// Builds board/index.html from sprint/tickets/*/state.json. No dependencies.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ticketsDir = join(root, 'sprint', 'tickets');
const templatePath = join(root, 'board', 'template.html');
const outPath = join(root, 'board', 'index.html');

const tickets = [];
if (existsSync(ticketsDir)) {
  for (const entry of readdirSync(ticketsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const statePath = join(ticketsDir, entry.name, 'state.json');
    if (!existsSync(statePath)) continue;
    try {
      const s = JSON.parse(readFileSync(statePath, 'utf8'));
      const open = (s.open_items || []).filter(i => i.status !== 'answered');
      tickets.push({
        folder: entry.name,
        title: s.title || entry.name,
        url: s.url || null,
        type: s.type || 'enhancement',
        stage: s.stage || 'Intake',
        lane: s.lane || null,
        hasUi: s.has_ui || 'unknown',
        trackerSynced: !!s.tracker_synced,
        openItems: open.map(i => ({ id: i.id, text: i.text, owner: i.owner })),
        updated: s.updated || s.created || null,
      });
    } catch (err) {
      console.warn(`Skipping ${entry.name}: ${err.message}`);
    }
  }
}

const data = JSON.stringify({ builtAt: new Date().toISOString(), tickets })
  .replace(/</g, '\\u003c');

const template = readFileSync(templatePath, 'utf8');
if (!template.includes('/*__BOARD_DATA__*/null')) {
  console.error('board/template.html is missing the /*__BOARD_DATA__*/null placeholder');
  process.exit(1);
}
writeFileSync(outPath, template.replace('/*__BOARD_DATA__*/null', data));
console.log(`Board built with ${tickets.length} ticket(s): ${outPath}`);
