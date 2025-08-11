const { chromium } = require('playwright');

async function testDashboard() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        console.log('Testing dashboard...');
        await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle' });
        
        // Wait for React to load
        await page.waitForTimeout(3000);
        
        // Take screenshot
        await page.screenshot({ 
            path: 'dashboard_working.png', 
            fullPage: true 
        });
        console.log('Screenshot saved as dashboard_working.png');
        
        // Check page content
        const content = await page.textContent('body');
        console.log('Page content length:', content.length);
        console.log('First 200 chars:', content.substring(0, 200));
        
        // Check for specific elements
        const hasHeader = await page.$('h1');
        const hasButtons = await page.$$('button');
        const hasCards = await page.$$('.card');
        
        console.log('Elements found:');
        console.log('- Header (h1):', hasHeader ? 'YES' : 'NO');
        console.log('- Buttons:', hasButtons.length);
        console.log('- Cards:', hasCards.length);
        
    } catch (error) {
        console.error('Error testing dashboard:', error);
    }
    
    await browser.close();
}

testDashboard();