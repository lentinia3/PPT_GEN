const { chromium } = require('playwright');

async function debugSimple() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        await page.goto('http://localhost:5174/dashboard');
        await page.waitForTimeout(3000);
        
        // Get basic page info
        const info = await page.evaluate(() => {
            const body = document.body;
            return {
                bodyText: body.textContent ? body.textContent.length : 0,
                bodyHTML: body.innerHTML.substring(0, 1000),
                hasContent: body.textContent ? body.textContent.includes('Dashboard') : false,
                hasAnalytics: body.textContent ? body.textContent.includes('Analytics') : false
            };
        });
        
        console.log('Content length:', info.bodyText);
        console.log('Has Dashboard text:', info.hasContent);
        console.log('Has Analytics text:', info.hasAnalytics);
        console.log('HTML preview:', info.bodyHTML.substring(0, 500));
        
    } catch (error) {
        console.error('Error:', error);
    }
    
    await browser.close();
}

debugSimple();