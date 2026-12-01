import { MOCK_QUESTIONS } from './src/data';
import * as fs from 'fs';

let output = '';
function log(msg: string) {
  output += msg + '\n';
}

log(`Checking ${MOCK_QUESTIONS.length} questions...`);

const vignetteCounts: Record<string, string[]> = {};
const idCounts: Record<string, number> = {};

for (const q of MOCK_QUESTIONS) {
  idCounts[q.id] = (idCounts[q.id] || 0) + 1;
  const normalizedVignette = q.vignette.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!vignetteCounts[normalizedVignette]) {
    vignetteCounts[normalizedVignette] = [];
  }
  vignetteCounts[normalizedVignette].push(q.id);
}

// 1. Check ID duplicates
const duplicateIds = Object.keys(idCounts).filter(id => idCounts[id] > 1);
if (duplicateIds.length > 0) {
  log(`\n❌ Found duplicate question IDs:`);
  for (const id of duplicateIds) {
    log(`  - ${id} appears ${idCounts[id]} times`);
  }
} else {
  log(`\n✅ All question IDs are unique!`);
}

// 2. Check Vignette duplicates
let duplicateVignettesCount = 0;
log(`\n--- Checking Vignette Duplicates ---`);
for (const vignette in vignetteCounts) {
  const ids = vignetteCounts[vignette];
  if (ids.length > 1) {
    duplicateVignettesCount++;
    log(`❌ Vignette duplicated ${ids.length} times (IDs: ${ids.join(', ')}):`);
    log(`   "${vignette.substring(0, 150)}..."`);
  }
}

if (duplicateVignettesCount === 0) {
  log(`✅ No duplicate vignettes found!`);
} else {
  log(`\n❌ Found ${duplicateVignettesCount} duplicate vignettes!`);
}

// 3. Specifically check Ischemic Heart Disease (IHD) questions for accuracy
log(`\n--- Checking Ischemic Heart Disease (IHD) Questions ---`);
const ihdQuestions = MOCK_QUESTIONS.filter(q => q.cluster === 'IHD' || q.category === 'IHD');
log(`Found ${ihdQuestions.length} IHD questions.`);

for (const q of ihdQuestions) {
  const ansText = q.options[q.correctAnswer];
  log(`[${q.id}] Topic: ${q.topic}`);
  log(`  Vignette: ${q.vignette}`);
  log(`  Options: ${JSON.stringify(q.options)}`);
  log(`  Answer Index: ${q.correctAnswer} (${ansText})`);
  log(`  Explanation: ${q.explanation}\n`);
}

fs.writeFileSync('duplicate_results.txt', output);
console.log('Results written to duplicate_results.txt');
