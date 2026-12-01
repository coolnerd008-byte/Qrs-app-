import fetch from 'node-fetch';
async function test() {
  const url = 'https://upload.wikimedia.org/wikipedia/commons/9/9e/12_lead_normal_ecg.svg';
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  console.log(url, res.status);
}
test();
