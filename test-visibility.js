import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000', { waitUntil: 'load' });
  
  // wait 4 seconds for splash to "fade out"
  await new Promise(r => setTimeout(r, 4000));
  
  // evaluate visibility
  const splash = await page.evaluate(() => {
    const el = document.querySelector('.absolute.inset-0.w-full.h-full.z-\\[100\\]');
    if (!el) return null;
    const style = window.getComputedStyle(el);
    return {
      opacity: style.opacity,
      display: style.display,
      visibility: style.visibility,
      pointerEvents: style.pointerEvents,
      zIndex: style.zIndex
    };
  });
  
  console.log('Splash screen styles:', splash);
  
  const content = await page.evaluate(() => {
    const el = document.querySelector('.flex.bg-brand-bg');
    if (!el) return null;
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      opacity: style.opacity,
      display: style.display,
      visibility: style.visibility,
      rect: { width: rect.width, height: rect.height, top: rect.top, left: rect.left }
    };
  });
  console.log('Main Content styles:', content);

  await browser.close();
})();
