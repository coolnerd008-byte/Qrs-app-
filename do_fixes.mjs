import fs from 'fs';

const file = 'src/data.ts';
let code = fs.readFileSync(file, 'utf-8').split('\n');

const targetUrl = 'https://litfl.com/wp-content/uploads/2018/08/ECG-Anterolateral-AMI-STEMI-2.jpg';

code[173] = `    image: '${targetUrl}',`;
code[493] = `    image: '',`;
code[1056] = `    image: '${targetUrl}',`;
code[2034] = code[2034].replace(targetUrl, '');

fs.writeFileSync(file, code.join('\n'));
console.log("Done");
