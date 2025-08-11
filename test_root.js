const { chromium } = require('playwright');

async function testRoot() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        console.log('Testing root page...');
        await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        
        const url = page.url();
        console.log('Current URL:', url);
        
        await page.screenshot({ path: 'root_test.png', fullPage: true });
        console.log('Root screenshot saved');
        
        const content = await page.textContent('body');
        console.log('Content length:', content.length);
        console.log('First 300 chars:', content.substring(0, 300));
        
    } catch (error) {
        console.error('Error:', error);
    }
    
    await browser.close();
}

testRoot();