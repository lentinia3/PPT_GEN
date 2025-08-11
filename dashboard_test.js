const { chromium } = require('playwright');

async function testDashboard() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        console.log('Testing improved dashboard...');
        await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle' });
        
        // Wait longer for React to initialize
        console.log('Waiting for React components to load...');
        await page.waitForTimeout(5000);
        
        // Check for any console errors
        const logs = [];
        page.on('console', msg => {
            logs.push(`${msg.type()}: ${msg.text()}`);
        });
        
        // Take screenshot
        await page.screenshot({ 
            path: 'dashboard_final_test.png', 
            fullPage: true 
        });
        console.log('Final screenshot saved as dashboard_final_test.png');
        
        // Check page content
        const content = await page.textContent('body');
        console.log('Page content length:', content.length);
        
        // Check for specific dashboard elements
        const dashboardElements = await page.evaluate(() => {
            return {
                hasHeader: document.querySelector('h1') !== null,
                hasCards: document.querySelectorAll('.card').length,
                hasButtons: document.querySelectorAll('button').length,
                hasAnalytics: document.querySelector('[class*="analytics"]') !== null,
                totalDivs: document.querySelectorAll('div').length,
                hasErrorBoundary: document.querySelector('[class*="error"]') !== null,
                hasLoading: document.textContent.includes('Loading'),
                bodyClasses: document.body.className,
                rootElement: document.getElementById('root') ? 'found' : 'missing'
            };
        });
        
        console.log('Dashboard analysis:', dashboardElements);
        console.log('Console logs:', logs);
        
    } catch (error) {
        console.error('Error testing dashboard:', error);
    }
    
    await browser.close();
}

testDashboard();