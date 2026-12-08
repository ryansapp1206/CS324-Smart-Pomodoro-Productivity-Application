#!/usr/bin/env node
/* =====================================================================
   USABILITY SUMMARY
   Turns your recorded usability data into the tables for the Usability
   Report: participant mix, per-task completion / time / errors, and SUS.

   Usage (from the repo root):
     node scripts/usability-summary.mjs                 reads docs/usability/*.csv
     node scripts/usability-summary.mjs some/other/dir

   Input files (one row per line, no names, use P1, P2, ...):
     participants.csv   participant,age_band,role,familiarity,device,browser
     tasks.csv          participant,task,outcome,seconds,errors,notes
                        outcome: success | assisted | fail
     sus.csv            participant,q1,q2,...,q10   (each answer 1 to 5)

   It only does arithmetic on what you recorded. It invents nothing.
   ===================================================================== */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Parse CSV text into objects keyed by the header row. Handles "quoted, fields". */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const push = () => {
    row.push(field.trim());
    field = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') push();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      push();
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  push();
  if (row.some((cell) => cell !== '')) rows.push(row);
  if (!rows.length) return [];
  const [header, ...body] = rows;
  return body.map((cells) => Object.fromEntries(header.map((name, i) => [name, cells[i] ?? ''])));
}

/**
 * SUS score (0-100) from ten answers on a 1-5 scale.
 * Odd-numbered statements are positive: contribution = answer - 1.
 * Even-numbered statements are negative: contribution = 5 - answer.
 * The total (0-40) is multiplied by 2.5.
 */
export function susScore(answers) {
  if (answers.length !== 10 || answers.some((a) => !Number.isInteger(a) || a < 1 || a > 5)) {
    throw new Error('SUS needs ten whole-number answers from 1 to 5');
  }
  const total = answers.reduce((sum, a, i) => sum + (i % 2 === 0 ? a - 1 : 5 - a), 0);
  return total * 2.5;
}

export function median(numbers) {
  if (!numbers.length) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const mean = (numbers) => (numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : null);
const fmt = (value, digits = 1) => (value == null ? 'n/a' : Number(value.toFixed(digits)).toString());
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : 'n/a');

/** Per-task numbers. Time is taken only from tasks the participant completed. */
export function summarizeTasks(rows) {
  const names = [...new Set(rows.map((r) => r.task))];
  return names.map((task) => {
    const mine = rows.filter((r) => r.task === task);
    const success = mine.filter((r) => r.outcome === 'success').length;
    const assisted = mine.filter((r) => r.outcome === 'assisted').length;
    const fail = mine.filter((r) => r.outcome === 'fail').length;
    const seconds = mine.filter((r) => r.outcome !== 'fail' && r.seconds !== '').map((r) => Number(r.seconds));
    const errors = mine.filter((r) => r.errors !== '').map((r) => Number(r.errors));
    return { task, n: mine.length, success, assisted, fail, medianSeconds: median(seconds), meanErrors: mean(errors) };
  });
}

export function summarizeSus(rows) {
  const scores = rows.map((r) => ({ participant: r.participant, score: susScore(Array.from({ length: 10 }, (_, i) => Number(r[`q${i + 1}`]))) }));
  const values = scores.map((s) => s.score);
  return { scores, mean: mean(values), min: values.length ? Math.min(...values) : null, max: values.length ? Math.max(...values) : null };
}

function countBy(rows, field) {
  const counts = new Map();
  for (const row of rows) counts.set(row[field] || '(blank)', (counts.get(row[field] || '(blank)') || 0) + 1);
  return [...counts].map(([value, n]) => `${value}: ${n}`).join('; ');
}

function read(dir, name) {
  const path = join(dir, name);
  return existsSync(path) ? parseCsv(readFileSync(path, 'utf8')) : [];
}

export function buildReport(dir) {
  const participants = read(dir, 'participants.csv');
  const tasks = read(dir, 'tasks.csv');
  const sus = read(dir, 'sus.csv');
  const out = [];

  out.push('## Participants', '');
  if (!participants.length) out.push('_No rows in participants.csv yet._', '');
  else {
    out.push(`Total participants: **${participants.length}**`, '');
    for (const field of ['age_band', 'role', 'familiarity', 'device', 'browser']) out.push(`- ${field}: ${countBy(participants, field)}`);
    out.push('');
  }

  out.push('## Task results', '');
  if (!tasks.length) out.push('_No rows in tasks.csv yet._', '');
  else {
    out.push(
      '| Task | Participants | Completed unaided | Completed with help | Failed | Completion (any) | Median time (s) | Mean errors |',
      '|---|---|---|---|---|---|---|---|'
    );
    for (const t of summarizeTasks(tasks)) {
      out.push(
        `| ${t.task} | ${t.n} | ${t.success} (${pct(t.success, t.n)}) | ${t.assisted} | ${t.fail} | ${pct(t.success + t.assisted, t.n)} | ${fmt(t.medianSeconds, 0)} | ${fmt(t.meanErrors, 1)} |`
      );
    }
    out.push('');
  }

  out.push('## System Usability Scale (SUS)', '');
  if (!sus.length) out.push('_No rows in sus.csv yet._', '');
  else {
    const result = summarizeSus(sus);
    out.push('| Participant | SUS score (0-100) |', '|---|---|');
    for (const s of result.scores) out.push(`| ${s.participant} | ${fmt(s.score, 1)} |`);
    out.push(
      '',
      `Mean SUS: **${fmt(result.mean, 1)}** (lowest ${fmt(result.min, 1)}, highest ${fmt(result.max, 1)}). A score of about 68 is the commonly cited average.`,
      ''
    );
  }
  return out.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(buildReport(process.argv[2] || 'docs/usability'));
}
