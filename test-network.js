import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  let reqs = 0;
  page.on('request', req => {
    reqs++;
    if (reqs % 100 === 0) console.log('Requests so far:', reqs);
    if (reqs > 500) console.log('Spam req:', req.url());
  });

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 10000 });
    await new Promise(r => setTimeout(r, 5000));
    console.log('Total reqs:', reqs);
  } catch (e) {
    console.log("Error", e.message);
  }
  await browser.close();
})();
