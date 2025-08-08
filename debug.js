function log(message) {
    const output = document.getElementById('debug-output');
    const timestamp = new Date().toLocaleTimeString();
    output.textContent += `[${timestamp}] ${message}\n`;
    output.scrollTop = output.scrollHeight;
}

function clearOutput() {
    document.getElementById('debug-output').textContent = '';
}

function scanGoogleMeetPage() {
    log('=== SCANNING GOOGLE MEET PAGE ===');
    
    // Check if we're on a Google Meet page
    if (!window.location.href.includes('meet.google.com')) {
        log('❌ Not on Google Meet page. Please open this in a separate tab and scan from meet.google.com');
        return;
    }

    log('✅ On Google Meet page');

    // Scan for participant-related elements
    const participantSelectors = [
        '[data-tooltip="See everyone"]',
        '[aria-label*="participant"]',
        '[data-mdc-dialog-action="participants"]',
        '.participant-count',
        '[data-participant-count]',
        'div[role="button"][aria-label*="participant"]',
        'button[aria-label*="participant"]',
        '[data-mdc-dialog-action="participants"] span',
        '.participants-count',
        '[data-participant-count] span',
        'span[aria-label*="participant"]',
        'div[aria-label*="participant"]',
        'button[aria-label*="See everyone"]',
        'div[data-tooltip*="participant"]',
        
        // Specific selectors for current Google Meet UI (from user observation)
        '.uGOf1d[aria-hidden="true"]',
        '.MKVSQd',
        'div.uGOf1d',
        'div.MKVSQd'
    ];

    log('\n--- PARTICIPANT ELEMENTS ---');
    participantSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            log(`✅ Found ${elements.length} element(s) for selector: ${selector}`);
            elements.forEach((element, index) => {
                const text = element.textContent || '';
                const ariaLabel = element.getAttribute('aria-label') || '';
                const title = element.getAttribute('title') || '';
                const dataTooltip = element.getAttribute('data-tooltip') || '';
                const isVisible = element.offsetParent !== null;
                
                log(`  Element ${index + 1}:`);
                log(`    Text: "${text}"`);
                log(`    aria-label: "${ariaLabel}"`);
                log(`    title: "${title}"`);
                log(`    data-tooltip: "${dataTooltip}"`);
                log(`    Visible: ${isVisible}`);
                log(`    Tag: ${element.tagName}`);
                log(`    Classes: ${element.className}`);
            });
        } else {
            log(`❌ No elements found for selector: ${selector}`);
        }
    });

    // Scan for meeting indicators
    const meetingSelectors = [
        'button[aria-label*="Leave call"]',
        'button[aria-label*="Leave meeting"]',
        'button[aria-label*="End call"]',
        'button[aria-label*="End meeting"]',
        '[data-mdc-dialog-action="leave"]',
        '.leave-call-button',
        '.end-call-button',
        'video[src]',
        'video[srcObject]',
        'button[aria-label*="Turn on microphone"]',
        'button[aria-label*="Turn off microphone"]',
        'button[aria-label*="Turn on camera"]',
        'button[aria-label*="Turn off camera"]'
    ];

    log('\n--- MEETING INDICATORS ---');
    meetingSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            log(`✅ Found ${elements.length} element(s) for selector: ${selector}`);
            elements.forEach((element, index) => {
                const ariaLabel = element.getAttribute('aria-label') || '';
                const isVisible = element.offsetParent !== null;
                log(`  Element ${index + 1}: aria-label="${ariaLabel}", visible=${isVisible}`);
            });
        } else {
            log(`❌ No elements found for selector: ${selector}`);
        }
    });

    // Look for any numbers that might be participant counts
    log('\n--- POTENTIAL PARTICIPANT NUMBERS ---');
    const allElements = document.querySelectorAll('*');
    const potentialNumbers = [];

    allElements.forEach(element => {
        if (element.offsetParent === null) return; // Skip hidden elements
        
        const text = element.textContent || '';
        const ariaLabel = element.getAttribute('aria-label') || '';
        
        // Look for single numbers
        const singleNumberMatch = (text + ' ' + ariaLabel).match(/^(\d+)$/);
        if (singleNumberMatch) {
            const number = parseInt(singleNumberMatch[1]);
            if (number >= 1 && number <= 100) {
                const parentText = element.parentElement ? element.parentElement.textContent : '';
                const parentAriaLabel = element.parentElement ? element.parentElement.getAttribute('aria-label') : '';
                
                potentialNumbers.push({
                    number: number,
                    element: element,
                    text: text,
                    ariaLabel: ariaLabel,
                    parentText: parentText,
                    parentAriaLabel: parentAriaLabel
                });
            }
        }
    });

    if (potentialNumbers.length > 0) {
        log(`Found ${potentialNumbers.length} potential participant numbers:`);
        potentialNumbers.forEach((item, index) => {
            log(`  ${index + 1}. Number: ${item.number}`);
            log(`     Element text: "${item.text}"`);
            log(`     Element aria-label: "${item.ariaLabel}"`);
            log(`     Parent text: "${item.parentText}"`);
            log(`     Parent aria-label: "${item.parentAriaLabel}"`);
            log(`     Tag: ${item.element.tagName}`);
            log(`     Classes: ${item.element.className}`);
        });
    } else {
        log('❌ No potential participant numbers found');
    }

    log('\n=== SCAN COMPLETE ===');
}

function testParticipantDetection() {
    log('=== TESTING PARTICIPANT DETECTION ===');
    
    // Simulate the extension's participant detection logic
    const selectors = [
        '[data-tooltip="See everyone"]',
        '[aria-label*="participant"]',
        '[data-mdc-dialog-action="participants"]',
        '.participant-count',
        '[data-participant-count]',
        'div[role="button"][aria-label*="participant"]',
        'button[aria-label*="participant"]',
        '[data-mdc-dialog-action="participants"] span',
        '.participants-count',
        '[data-participant-count] span',
        'span[aria-label*="participant"]',
        'div[aria-label*="participant"]',
        'button[aria-label*="See everyone"]',
        'div[data-tooltip*="participant"]',
        
        // Specific selectors for current Google Meet UI (from user observation)
        '.uGOf1d[aria-hidden="true"]',
        '.MKVSQd',
        'div.uGOf1d',
        'div.MKVSQd'
    ];

    let participantCount = null;
    let participantElement = null;

    // Try to find the participant count element
    for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        for (const element of elements) {
            if (element && element.offsetParent !== null) {
                participantElement = element;
                break;
            }
        }
        if (participantElement) break;
    }

    if (participantElement) {
        log(`✅ Found participant element using selector`);
        const text = participantElement.textContent || participantElement.innerText || '';
        const ariaLabel = participantElement.getAttribute('aria-label') || '';
        const title = participantElement.getAttribute('title') || '';
        const dataTooltip = participantElement.getAttribute('data-tooltip') || '';
        
        const allText = `${text} ${ariaLabel} ${title} ${dataTooltip}`;
        log(`Combined text: "${allText}"`);
        
        const numberMatch = allText.match(/(\d+)/);
        if (numberMatch) {
            participantCount = parseInt(numberMatch[1]);
            log(`✅ Extracted participant count: ${participantCount}`);
        } else {
            log(`❌ No number found in combined text`);
        }
    } else {
        log(`❌ No participant element found`);
    }

    if (!participantCount) {
        log('Trying fallback search...');
        const allElements = document.querySelectorAll('*');
        for (const element of allElements) {
            if (element.offsetParent === null) continue;
            
            const text = element.textContent || '';
            const ariaLabel = element.getAttribute('aria-label') || '';
            const title = element.getAttribute('title') || '';
            
            const participantMatch = (text + ' ' + ariaLabel + ' ' + title).match(/(\d+)\s*(participants?|people|users?)/i);
            if (participantMatch) {
                participantCount = parseInt(participantMatch[1]);
                log(`✅ Found participant count in fallback search: ${participantCount}`);
                log(`Element: ${element.tagName}, text: "${text}"`);
                break;
            }
        }
    }

    if (participantCount) {
        log(`🎉 FINAL RESULT: Participant count = ${participantCount}`);
    } else {
        log(`❌ FINAL RESULT: Could not detect participant count`);
    }
}

function simulateGoogleMeetElements() {
    log('=== SIMULATING GOOGLE MEET ELEMENTS ===');
    
    // Create fake participant elements
    const fakeElements = [
        { tag: 'div', attr: 'data-tooltip', value: 'See everyone', text: '8 participants' },
        { tag: 'button', attr: 'aria-label', value: 'See everyone (8 participants)', text: '8' },
        { tag: 'span', attr: 'aria-label', value: '8 participants in the meeting', text: '8' },
        { tag: 'div', attr: 'aria-label', value: 'Participants: 8', text: '8' }
    ];

    fakeElements.forEach((fake, index) => {
        const element = document.createElement(fake.tag);
        element.setAttribute(fake.attr, fake.value);
        element.textContent = fake.text;
        element.style.display = 'none';
        element.id = `fake-element-${index}`;
        
        document.body.appendChild(element);
        log(`Created fake element: ${fake.tag}[${fake.attr}="${fake.value}"] with text "${fake.text}"`);
    });

    log('Fake elements created. Try scanning again to see if they are detected.');
}

// Check extension status
function checkExtensionStatus() {
    const statusDiv = document.getElementById('extension-status');
    
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
        statusDiv.innerHTML = `
            <span class="status-indicator green"></span>
            <strong>Extension Detected</strong><br>
            Extension ID: ${chrome.runtime.id}<br>
            Status: Active and running
        `;
    } else {
        statusDiv.innerHTML = `
            <span class="status-indicator red"></span>
            <strong>Extension Not Found</strong><br>
            Make sure the extension is installed and enabled in Chrome
        `;
    }
}

// Auto-check extension on page load
window.addEventListener('load', function() {
    setTimeout(checkExtensionStatus, 1000);
});
