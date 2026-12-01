import fs from 'fs';

const file = 'src/data.ts';
let data = fs.readFileSync(file, 'utf-8');

const targetUrl = 'https://litfl.com/wp-content/uploads/2018/08/ECG-Anterolateral-AMI-STEMI-2.jpg';

const lines = data.split('\n');

const awmiLines = [174, 494, 1057]; // Note: line 494 is 'posterior STEMI / anterior ischemia', it could be kept as AWMI placeholder but earlier I saw 494: Anterior wall ischemia - Medical management. The vignette for 490 is actually posterior MI showing anterior ST depression. So the image would be ST depression, not anterior ST elevation. But it was previously St_elevation_infarction.png. Let's just keep AWMI lines strictly for AWMI. AWMI is definitely 172-174 and 1056-1057.

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes(targetUrl)) {
    // Let's check the context of this line to see if it is an AWMI
    const surroundingText = lines.slice(Math.max(0, i-5), i+5).join(' ');
    const isAwmi = /anterior/i.test(surroundingText) && /STEMI|elevation|infarct/i.test(surroundingText);
    if (!isAwmi) {
      console.log(`Replacing line ${i + 1}`);
      lines[i] = lines[i].replace(targetUrl, '');
    } else {
        console.log(`Keeping line ${i + 1}`);
    }
  }
}

fs.writeFileSync(file, lines.join('\n'));
