const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'components', 'InteractiveMannequin.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

// Find and replace the malformed block
const malformedSequence = '          </div>\n             {\n           </div>';
const index = content.indexOf(malformedSequence);

if (index !== -1) {
  content = content.replace(malformedSequence, '          </div>\n        </div>');
  fs.writeFileSync(filePath, content, 'utf8');
  console.log("Replaced malformed sequence!");
} else {
  // Let's look for a looser match
  const looseSequence = '             {\n           </div>';
  const looseIndex = content.indexOf(looseSequence);
  if (looseIndex !== -1) {
    content = content.replace(looseSequence, '        </div>');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log("Replaced using looseSequence!");
  } else {
    console.error("No sequences matched!");
  }
}
