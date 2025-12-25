import fs from 'fs';
const p = 'dist/assets/charts-BnvBldpd.js';
const s = fs.readFileSync(p, 'utf8');
console.log(s.slice(0,4000));
