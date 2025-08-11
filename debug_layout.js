const { chromium } = require('playwright');

async function debugLayout() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        console.log('Debugging layout...');
        await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        
        // Check the full page structure
        const structure = await page.evaluate(() => {
            return {
                hasOutlet: !!document.querySelector('[role="main"], main, .main-content'),
                divCount: document.querySelectorAll('div').length,
                bodyHTML: document.body.outerHTML.substring(0, 2000) // First 2000 chars
            };
        });
        
        console.log('Page structure:', structure);
        
        // Try clicking on the Dashboard link to see if that helps
        try {
            await page.click('a[href="/dashboard"]');
            await page.waitForTimeout(1000);
            console.log('Clicked dashboard link');
            
            const newContent = await page.textContent('body');
            console.log('Content after click:', newContent.length, 'chars');
            
        } catch (e) {
            console.log('Could not click dashboard link:', e.message);
        }
        
        await page.screenshot({ path: 'debug_layout.png', fullPage: true });
        console.log('Debug screenshot saved');
        
    } catch (error) {
        console.error('Error:', error);
    }
    
    await browser.close();
}

debugLayout();