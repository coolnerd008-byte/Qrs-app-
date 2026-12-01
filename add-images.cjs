const fs = require('fs');

let data = fs.readFileSync('src/data.ts', 'utf8');

// Replace all visual reconstruction text that implies the image is broken
let appTsx = fs.readFileSync('src/App.tsx', 'utf8');
appTsx = appTsx.replace(/if image is missing or unreliable/g, "for clinical guidance and deep pattern extraction");
fs.writeFileSync('src/App.tsx', appTsx);

// Let's also add generic images to any question or scenario that mentions "ECG" or "ECHO" but has no image.
const genericEcg = "'https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=2000'";

const parts = data.split('\n');
let inMock = false;
let braceCount = 0;
let out = [];

// A quick and dirty regex-based insertion isn't perfect, but let's try just searching for `vignette:` lines
for (let i = 0; i < parts.length; i++) {
  out.push(parts[i]);
  if (parts[i].includes("vignette: '") || parts[i].includes('vignette: "') || parts[i].includes('vignette: `')) {
    if (parts[i].toLowerCase().includes('ecg') || parts[i].toLowerCase().includes('ekg') || parts[i].toLowerCase().includes('echo') || parts[i].toLowerCase().includes('angiography') || parts[i].toLowerCase().includes('shows')) {
      // Check if the next line has `image:`
      let hasImage = false;
      for (let j = 1; j <= 4; j++) {
         if (i + j < parts.length && parts[i + j].includes('image:')) {
            hasImage = true;
         }
         if (i + j < parts.length && parts[i + j].includes('options:')) {
            break;
         }
      }
      if (!hasImage) {
        // Insert image
        out.push(parts[i].replace(/vignette:.*/, `image: ${genericEcg},`));
      }
    }
  }
}

// Similarly for scenario: in REASONING_SCENARIOS
let out2 = [];
for (let i = 0; i < out.length; i++) {
  out2.push(out[i]);
  if (out[i].includes("scenario: '") || out[i].includes('scenario: "') || out[i].includes('scenario: `')) {
    if (out[i].toLowerCase().includes('ecg') || out[i].toLowerCase().includes('ekg') || out[i].toLowerCase().includes('echo') || out[i].toLowerCase().includes('angiography') || out[i].toLowerCase().includes('shows')) {
      let hasImage = false;
      for (let j = 1; j <= 2; j++) {
         if (i + j < out.length && out[i + j].includes('image:')) {
            hasImage = true;
         }
      }
      if (!hasImage) {
        out2.push(out[i].replace(/scenario:.*/, `image: ${genericEcg},`));
      }
    }
  }
}

fs.writeFileSync('src/data.ts', out2.join('\n'));
console.log("Updated data.ts and App.tsx!");
