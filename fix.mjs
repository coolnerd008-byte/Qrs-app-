import fs from 'fs';
let content = fs.readFileSync('src/components/BlsAclsStation.tsx', 'utf-8');

const lines = content.split('\n');
let replaced = false;

for (let i = 0; i < lines.length; i++) {
   if (lines[i].includes('{scen.isCommunity && (auth.currentUser?.uid === scen.visitorId || isAdmin) && (')) {
      if (lines[i+1].includes('<button ')) {
         lines.splice(i+1, 0, '                      <div className="flex gap-2">');
         for (let j = i+1; j < lines.length; j++) {
             if (lines[j].includes(')}')) {
                 lines.splice(j, 0, '                      </div>');
                 replaced = true;
                 break;
             }
         }
         break;
      }
   }
}

if (!replaced) {
    console.log("NOT REPLACED. Trying fallback.");
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('<Edit3 size={12} />')) {
            // Find the button open before this
            let start = i;
            while(start > 0 && !lines[start].includes('<button ')) start--;
            lines.splice(start, 0, '                      <div className="flex gap-2">');
            
            // Find the button close + the condition close
            let end = i;
            while(end < lines.length && !lines[end].includes(')}')) end++;
            lines.splice(end, 0, '                      </div>');
            replaced = true;
            break;
        }
    }
}

if (replaced) {
    console.log("REPLACED SUCCESSFULLY!");
    fs.writeFileSync('src/components/BlsAclsStation.tsx', lines.join('\n'));
} else {
    console.log("Failed entirely.");
}
