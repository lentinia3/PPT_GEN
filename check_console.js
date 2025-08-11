const { chromium } = require('playwright');

async function checkConsole() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    // Collect console messages
    const logs = [];
    page.on('console', msg => {
        logs.push(`${msg.type()}: ${msg.text()}`);
    });
    
    // Collect network errors
    page.on('requestfailed', request => {
        logs.push(`NETWORK ERROR: ${request.url()} - ${request.failure().errorText}`);
    });
    
    try {
        console.log('Checking console errors...');
        await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(5000);
        
        console.log('=== CONSOLE LOGS ===');
        logs.forEach(log => console.log(log));
        
        // Try to find the main content area
        const mainArea = await page.evaluate(() => {
            // Look for the main content rendered by Dashboard component
            const content = document.querySelector('.max-w-7xl');
            if (content) {
                return {
                    found: true,
                    textContent: content.textContent.substring(0, 500),
                    childrenCount: content.children.length
                };
            }
            return { found: false };
        });
        
        console.log('=== MAIN CONTENT AREA ===');
        console.log(mainArea);
        
    } catch (error) {
        console.error('Error:', error);
    }
    
    await browser.close();
}

checkConsole();