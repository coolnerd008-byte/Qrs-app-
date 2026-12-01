import fs from 'fs';
let content = fs.readFileSync('src/services/clinicalAssetService.ts', 'utf8');

content = `import { safeGetStorage, safeSetStorage, safeRemoveStorage } from '../lib/storage';\n` + content;
content = content.replace(/localStorage\.getItem/g, 'safeGetStorage');
content = content.replace(/localStorage\.setItem/g, 'safeSetStorage');
content = content.replace(/localStorage\.removeItem/g, 'safeRemoveStorage');

fs.writeFileSync('src/services/clinicalAssetService.ts', content);
console.log('clinicalAssetService patched');
