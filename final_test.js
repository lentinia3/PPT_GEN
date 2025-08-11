const { chromium } = require('playwright');

async function finalTest() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        console.log('=== FINAL DASHBOARD TEST ===');
        await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(5000); // Give time for all components to load
        
        // Take full page screenshot
        await page.screenshot({ 
            path: 'dashboard_final_success.png', 
            fullPage: true 
        });
        console.log('✅ Screenshot saved as dashboard_final_success.png');
        
        // Check detailed page structure
        const analysis = await page.evaluate(() => {
            return {
                title: document.title,
                contentLength: document.body.textContent.length,
                elementsCount: {
                    total: document.querySelectorAll('*').length,
                    divs: document.querySelectorAll('div').length,
                    buttons: document.querySelectorAll('button').length,
                    cards: document.querySelectorAll('.card').length,
                    headers: document.querySelectorAll('h1, h2, h3, h4, h5, h6').length,
                    links: document.querySelectorAll('a').length
                },
                hasMainContent: !!document.querySelector('.max-w-7xl'),
                hasSidebar: !!document.querySelector('aside, nav'),
                hasAnalytics: document.textContent.includes('Analytics') || document.textContent.includes('Overview'),
                contentPreview: document.body.textContent.substring(0, 300)
            };
        });
        
        console.log('=== PAGE ANALYSIS ===');
        console.log(`Title: ${analysis.title}`);
        console.log(`Content length: ${analysis.contentLength} characters`);
        console.log(`Elements:`, analysis.elementsCount);
        console.log(`Has main content: ${analysis.hasMainContent}`);
        console.log(`Has sidebar: ${analysis.hasSidebar}`);
        console.log(`Has analytics: ${analysis.hasAnalytics}`);
        console.log(`Content preview: "${analysis.contentPreview}"`);
        
        // Try interacting with the dashboard
        try {
            // Check if we can click on navigation items
            const navLinks = await page.$$('a[href*="/"]');
            console.log(`Found ${navLinks.length} navigation links`);
            
            // Take final verification screenshot
            await page.screenshot({ 
                path: 'dashboard_verified.png', 
                fullPage: true 
            });
            console.log('✅ Verification screenshot saved');
            
        } catch (e) {
            console.log('Could not interact with elements:', e.message);
        }
        
    } catch (error) {
        console.error('❌ Error in final test:', error);
    }
    
    await browser.close();
    console.log('=== TEST COMPLETE ===');
}

finalTest();