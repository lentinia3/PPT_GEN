const { chromium } = require('playwright');

async function analyzeDashboard() {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
        console.log('Navigating to improved dashboard...');
        await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle' });
        
        // Take full page screenshot
        await page.screenshot({ 
            path: 'dashboard_screenshot.png', 
            fullPage: true 
        });
        console.log('Screenshot saved as dashboard_screenshot.png');
        
        // Analyze page structure
        const title = await page.title();
        console.log('Page title:', title);
        
        // Get all visible text content
        const bodyText = await page.textContent('body');
        console.log('Visible text length:', bodyText.length);
        
        // Check for common UI elements
        const elements = await page.evaluate(() => {
            const analysis = {
                headings: [],
                buttons: [],
                forms: [],
                navigation: [],
                images: [],
                tables: [],
                divs: document.querySelectorAll('div').length,
                totalElements: document.querySelectorAll('*').length
            };
            
            // Get headings
            ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].forEach(tag => {
                document.querySelectorAll(tag).forEach(el => {
                    analysis.headings.push({ tag, text: el.textContent.trim() });
                });
            });
            
            // Get buttons
            document.querySelectorAll('button, input[type="button"], input[type="submit"]').forEach(el => {
                analysis.buttons.push(el.textContent.trim() || el.value || 'No text');
            });
            
            // Get forms
            document.querySelectorAll('form').forEach(el => {
                analysis.forms.push({
                    action: el.action || 'No action',
                    method: el.method || 'GET',
                    inputs: el.querySelectorAll('input').length
                });
            });
            
            // Get navigation
            document.querySelectorAll('nav, .nav, .navbar, .navigation').forEach(el => {
                analysis.navigation.push(el.textContent.trim());
            });
            
            // Get images
            document.querySelectorAll('img').forEach(el => {
                analysis.images.push({
                    src: el.src,
                    alt: el.alt || 'No alt text'
                });
            });
            
            // Get tables
            document.querySelectorAll('table').forEach(el => {
                analysis.tables.push({
                    rows: el.querySelectorAll('tr').length,
                    headers: el.querySelectorAll('th').length
                });
            });
            
            return analysis;
        });
        
        console.log('\n=== UI ANALYSIS ===');
        console.log('Elements found:', elements);
        
        // Check CSS/styling
        const styles = await page.evaluate(() => {
            const computedStyle = window.getComputedStyle(document.body);
            return {
                backgroundColor: computedStyle.backgroundColor,
                fontFamily: computedStyle.fontFamily,
                fontSize: computedStyle.fontSize,
                color: computedStyle.color,
                hasCustomCSS: document.querySelectorAll('link[rel="stylesheet"], style').length > 0
            };
        });
        
        console.log('\n=== STYLING INFO ===');
        console.log('Body styles:', styles);
        
        // Check for framework indicators
        const frameworks = await page.evaluate(() => {
            const indicators = {
                react: !!window.React || document.querySelector('[data-reactroot]'),
                vue: !!window.Vue,
                angular: !!window.angular,
                bootstrap: !!document.querySelector('.container, .row, .col'),
                tailwind: !!document.querySelector('[class*="tw-"], [class*="bg-"], [class*="text-"]'),
                materialUI: !!document.querySelector('[class*="Mui"], [class*="MuiButton"]'),
                jquery: !!window.jQuery
            };
            return indicators;
        });
        
        console.log('\n=== FRAMEWORK DETECTION ===');
        console.log('Frameworks detected:', frameworks);
        
        // Performance metrics
        const metrics = await page.evaluate(() => {
            return {
                documentReady: document.readyState,
                domElements: document.querySelectorAll('*').length,
                scripts: document.querySelectorAll('script').length,
                stylesheets: document.querySelectorAll('link[rel="stylesheet"]').length
            };
        });
        
        console.log('\n=== PERFORMANCE METRICS ===');
        console.log('Metrics:', metrics);
        
    } catch (error) {
        console.error('Error analyzing dashboard:', error);
    }
    
    await browser.close();
}

analyzeDashboard();