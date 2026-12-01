import fs from 'fs';
let content = fs.readFileSync('src/hooks/useUsageLimit.ts', 'utf8');

content = `import { safeGetStorage, safeSetStorage } from '../lib/storage';\n` + content;
content = content.replace(/localStorage\.getItem/g, 'safeGetStorage');
content = content.replace(/localStorage\.setItem/g, 'safeSetStorage');

fs.writeFileSync('src/hooks/useUsageLimit.ts', content);
console.log('useUsageLimit patched');
