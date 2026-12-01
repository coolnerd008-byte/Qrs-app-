import fs from 'fs';

let content = fs.readFileSync('src/data.ts', 'utf8');

const targetStr = `      }
    ]
  }
];`;

if (content.includes(targetStr)) {
  const replacement = `      }
    ]
  },
  ...ACADEMIA_PATHWAYS_PART1,
  ...ACADEMIA_PATHWAYS_PART2
];`;
  
  content = content.replace(targetStr, replacement);
  
  const importStrs = `import { ACADEMIA_PATHWAYS_PART1 } from './data-academia-1';
import { ACADEMIA_PATHWAYS_PART2 } from './data-academia-2';\n`;
  
  content = importStrs + content;
  
  fs.writeFileSync('src/data.ts', content);
  console.log('Successfully updated data.ts');
} else {
  console.log('Target string not found');
}
