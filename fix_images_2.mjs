import fs from 'fs';

const file = 'src/data.ts';
let data = fs.readFileSync(file, 'utf-8');

const targetUrl = 'https://litfl.com/wp-content/uploads/2018/08/ECG-Anterolateral-AMI-STEMI-2.jpg';

const lines = data.split('\n');

const awmiLines = [174, 1057];

for (let i = 0; i < lines.length; i++) {
  // if line contains the litfl URL, wait, the script already replaced some with empty string.
  // Wait, if it replaced with empty string, then there's an empty '' in those lines.
  // We need to just put it back for 174 and 1057, and ensure the others are ''.
}
