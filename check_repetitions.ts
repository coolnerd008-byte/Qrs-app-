
import { generateMassiveQuestions } from './src/data-generator.js';
import { Question } from './src/data.js';

const questions = generateMassiveQuestions();

const clusterQuestions: Record<string, Question[]> = {};
for (const q of questions) {
  if (!clusterQuestions[q.cluster]) {
    clusterQuestions[q.cluster] = [];
  }
  clusterQuestions[q.cluster].push(q);
}

for (const cluster in clusterQuestions) {
  const qs = clusterQuestions[cluster];
  console.log(`Cluster ${cluster}: ${qs.length} questions`);
  
  const vignetteCounts: Record<string, number> = {};
  for (const q of qs) {
    vignetteCounts[q.vignette] = (vignetteCounts[q.vignette] || 0) + 1;
  }
  
  const uniqueVignettes = Object.keys(vignetteCounts);
  
  console.log(`  Total vignettes: ${qs.length}`);
  console.log(`  Unique vignettes: ${uniqueVignettes.length}`);
  
  if (qs.length !== uniqueVignettes.length) {
    console.log(`  WARNING: Found ${qs.length - uniqueVignettes.length} duplicate vignettes!`);
    for (const v in vignetteCounts) {
      if (vignetteCounts[v] > 1) {
        console.log(`    "${v}" appears ${vignetteCounts[v]} times`);
      }
    }
  }
}
