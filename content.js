// Google Meet Auto Leave Extension
// Monitors participant count and automatically leaves when it drops to 5 or fewer

class GoogleMeetMonitor {
  constructor() {
    this.isActive = true;
    this.checkInterval = null;
    this.lastParticipantCount = null;
    this.leaveThreshold = this.getStoredThreshold();
    this.initialParticipantCount = null;
    this.hasReachedThreshold = false;
    this.meetingStartTime = Date.now();
    this.monitoringEnabled = this.getStoredState();
    this.hasLoggedNoParticipants = false;
    this.inMeeting = false;
    this.minimumMeetingTime = this.getStoredWaitTime() * 60 * 1000; // Convert minutes to milliseconds
    this.init();
  }

  init() {
    console.log('Google Meet Auto Leave: Extension activated');
    console.log(`Google Meet Auto Leave: Monitoring ${this.monitoringEnabled ? 'ENABLED' : 'DISABLED'}`);
    this.startMonitoring();
  }

  startMonitoring() {
    // Start monitoring after a short delay to ensure page is fully loaded
    setTimeout(() => {
      this.checkInterval = setInterval(() => {
        if (this.isActive && this.monitoringEnabled) {
          this.checkIfInMeeting();
          this.checkParticipantCount();
          this.checkMeetingEnd();
        }
      }, 2000); // Check every 2 seconds
    }, 3000);
  }

  checkIfInMeeting() {
    // Check if we're actually in a meeting by looking for meeting-specific elements
    const meetingIndicators = [
      'button[aria-label*="Leave call"]',
      'button[aria-label*="Leave meeting"]',
      'button[aria-label*="End call"]',
      'button[aria-label*="End meeting"]',
      '[data-mdc-dialog-action="leave"]',
      '.leave-call-button',
      '.end-call-button',
      // Look for video elements that indicate we're in a meeting
      'video[src]',
      'video[srcObject]',
      // Look for meeting controls
      '[data-mdc-dialog-action="participants"]',
      'button[aria-label*="Turn on microphone"]',
      'button[aria-label*="Turn off microphone"]',
      'button[aria-label*="Turn on camera"]',
      'button[aria-label*="Turn off camera"]'
    ];

    let foundMeetingIndicator = false;
    for (const selector of meetingIndicators) {
      const element = document.querySelector(selector);
      if (element && element.offsetParent !== null) {
        foundMeetingIndicator = true;
        break;
      }
    }

    // If we just entered a meeting, reset the timer
    if (foundMeetingIndicator && !this.inMeeting) {
      this.inMeeting = true;
      this.meetingStartTime = Date.now();
      console.log('Google Meet Auto Leave: Detected meeting start, resetting timer');
    } else if (!foundMeetingIndicator && this.inMeeting) {
      this.inMeeting = false;
      console.log('Google Meet Auto Leave: Meeting ended or left');
    }
  }

  getStoredState() {
    try {
      const stored = localStorage.getItem('googleMeetAutoLeave_enabled');
      return stored === null ? true : stored === 'true'; // Default to enabled
    } catch (error) {
      console.error('Google Meet Auto Leave: Error reading stored state:', error);
      return true; // Default to enabled
    }
  }

  setStoredState(enabled) {
    try {
      localStorage.setItem('googleMeetAutoLeave_enabled', enabled.toString());
      this.monitoringEnabled = enabled;
      console.log(`Google Meet Auto Leave: Monitoring ${enabled ? 'ENABLED' : 'DISABLED'}`);
    } catch (error) {
      console.error('Google Meet Auto Leave: Error saving state:', error);
    }
  }

  getStoredThreshold() {
    try {
      const stored = localStorage.getItem('googleMeetAutoLeave_threshold');
      return stored === null ? 5 : parseInt(stored); // Default to 5
    } catch (error) {
      console.error('Google Meet Auto Leave: Error reading stored threshold:', error);
      return 5; // Default to 5
    }
  }

  setStoredThreshold(threshold) {
    try {
      localStorage.setItem('googleMeetAutoLeave_threshold', threshold.toString());
      this.leaveThreshold = threshold;
      console.log(`Google Meet Auto Leave: Threshold set to ${threshold}`);
    } catch (error) {
      console.error('Google Meet Auto Leave: Error saving threshold:', error);
    }
  }

  getStoredWaitTime() {
    try {
      const stored = localStorage.getItem('googleMeetAutoLeave_waitTime');
      return stored === null ? 4 : parseInt(stored); // Default to 4 minutes
    } catch (error) {
      console.error('Google Meet Auto Leave: Error reading stored wait time:', error);
      return 4; // Default to 4 minutes
    }
  }

  setStoredWaitTime(waitTime) {
    try {
      localStorage.setItem('googleMeetAutoLeave_waitTime', waitTime.toString());
      this.minimumMeetingTime = waitTime * 60 * 1000; // Convert minutes to milliseconds
      console.log(`Google Meet Auto Leave: Wait time set to ${waitTime} minutes`);
    } catch (error) {
      console.error('Google Meet Auto Leave: Error saving wait time:', error);
    }
  }

  toggleMonitoring() {
    const newState = !this.monitoringEnabled;
    this.setStoredState(newState);
    return newState;
  }

  getMonitoringStatus() {
    return {
      enabled: this.monitoringEnabled,
      participantCount: this.lastParticipantCount,
      initialCount: this.initialParticipantCount,
      meetingDuration: this.inMeeting ? Date.now() - this.meetingStartTime : 0,
      inMeeting: this.inMeeting
    };
  }

  checkParticipantCount() {
    try {
      // Enhanced selectors for Google Meet's current UI
      const selectors = [
        // Primary selectors
        '[data-tooltip="See everyone"]',
        '[aria-label*="participant"]',
        '[data-mdc-dialog-action="participants"]',
        '.participant-count',
        '[data-participant-count]',
        
        // Additional selectors for current Google Meet UI
        'div[role="button"][aria-label*="participant"]',
        'button[aria-label*="participant"]',
        '[data-mdc-dialog-action="participants"] span',
        '.participants-count',
        '[data-participant-count] span',
        
        // Look for elements with participant numbers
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
          if (element && element.offsetParent !== null) { // Check if element is visible
            participantElement = element;
            break;
          }
        }
        if (participantElement) break;
      }

      // If we found an element, try to extract the count
      if (participantElement) {
        // Try different methods to get the count
        const text = participantElement.textContent || participantElement.innerText || '';
        const ariaLabel = participantElement.getAttribute('aria-label') || '';
        const title = participantElement.getAttribute('title') || '';
        const dataTooltip = participantElement.getAttribute('data-tooltip') || '';
        
        // Combine all text sources
        const allText = `${text} ${ariaLabel} ${title} ${dataTooltip}`;
        
        // Look for numbers in the combined text
        const numberMatch = allText.match(/(\d+)/);
        if (numberMatch) {
          participantCount = parseInt(numberMatch[1]);
        }
      }

      // If we still don't have a count, try more comprehensive search
      if (!participantCount) {
        // Look for any visible element that might contain participant information
        const allElements = document.querySelectorAll('*');
        for (const element of allElements) {
          // Skip hidden elements
          if (element.offsetParent === null) continue;
          
          const text = element.textContent || '';
          const ariaLabel = element.getAttribute('aria-label') || '';
          const title = element.getAttribute('title') || '';
          
          // Look for patterns like "X participants" or "X people"
          const participantMatch = (text + ' ' + ariaLabel + ' ' + title).match(/(\d+)\s*(participants?|people|users?)/i);
          if (participantMatch) {
            participantCount = parseInt(participantMatch[1]);
            console.log(`Google Meet Auto Leave: Found participant count in element:`, element);
            break;
          }
        }
      }

      // Additional fallback: Look for any number that might be participant count
      if (!participantCount) {
        // Look for numbers in buttons and spans that might be participant counts
        const potentialElements = document.querySelectorAll('button, span, div');
        for (const element of potentialElements) {
          if (element.offsetParent === null) continue; // Skip hidden elements
          
          const text = element.textContent || '';
          const ariaLabel = element.getAttribute('aria-label') || '';
          
          // Look for single numbers that might be participant counts
          const singleNumberMatch = (text + ' ' + ariaLabel).match(/^(\d+)$/);
          if (singleNumberMatch) {
            const number = parseInt(singleNumberMatch[1]);
            // Only consider reasonable participant counts (1-100)
            if (number >= 1 && number <= 100) {
              // Check if this element is in a likely participant-related area
              const parentText = element.parentElement ? element.parentElement.textContent : '';
              const parentAriaLabel = element.parentElement ? element.parentElement.getAttribute('aria-label') : '';
              
              if (parentText.toLowerCase().includes('participant') || 
                  parentAriaLabel.toLowerCase().includes('participant') ||
                  parentText.toLowerCase().includes('people') ||
                  parentAriaLabel.toLowerCase().includes('people')) {
                participantCount = number;
                console.log(`Google Meet Auto Leave: Found participant count in likely element:`, element);
                break;
              }
            }
          }
        }
      }

      // Specific search for the observed Google Meet participant count elements
      if (!participantCount) {
        // Look for the specific classes mentioned by the user
        const specificSelectors = [
          '.uGOf1d[aria-hidden="true"]',
          '.MKVSQd',
          'div.uGOf1d',
          'div.MKVSQd'
        ];
        
        for (const selector of specificSelectors) {
          const elements = document.querySelectorAll(selector);
          for (const element of elements) {
            if (element && element.offsetParent !== null) { // Check if visible
              const text = element.textContent || '';
              const numberMatch = text.match(/^(\d+)$/);
              if (numberMatch) {
                const number = parseInt(numberMatch[1]);
                if (number >= 1 && number <= 100) {
                  participantCount = number;
                  console.log(`Google Meet Auto Leave: Found participant count in specific element (${selector}):`, element);
                  break;
                }
              }
            }
          }
          if (participantCount) break;
        }
      }

      // Log the current count for debugging
      if (participantCount !== null && participantCount !== this.lastParticipantCount) {
        console.log(`Google Meet Auto Leave: Participant count: ${participantCount}`);
        this.lastParticipantCount = participantCount;
        
        // Store initial participant count if not set yet
        if (this.initialParticipantCount === null) {
          this.initialParticipantCount = participantCount;
          console.log(`Google Meet Auto Leave: Initial participant count: ${this.initialParticipantCount}`);
        }
      } else if (participantCount === null && this.lastParticipantCount === null) {
        // Log when we can't find participant count (but only once to avoid spam)
        if (!this.hasLoggedNoParticipants) {
          console.log('Google Meet Auto Leave: Could not detect participant count. This might be normal if meeting hasn\'t started yet.');
          this.hasLoggedNoParticipants = true;
        }
      } else if (participantCount !== null) {
        // Reset the flag when we do find participants
        this.hasLoggedNoParticipants = false;
      }

      // Check if we should leave the call
      if (participantCount !== null && participantCount <= this.leaveThreshold) {
        // Only leave if we've had more participants initially and the meeting has been running for the configured time
        const meetingDuration = Date.now() - this.meetingStartTime;
        
        if (this.initialParticipantCount > this.leaveThreshold && meetingDuration > this.minimumMeetingTime) {
          if (!this.hasReachedThreshold) {
            console.log(`Google Meet Auto Leave: Participant count (${participantCount}) dropped to threshold (${this.leaveThreshold}). Meeting has been active for ${Math.round(meetingDuration/1000)}s. Leaving call...`);
            this.hasReachedThreshold = true;
            this.leaveCall();
          }
        } else if (this.initialParticipantCount <= this.leaveThreshold) {
          console.log(`Google Meet Auto Leave: Meeting started with ${this.initialParticipantCount} participants (≤${this.leaveThreshold}). Waiting for more participants or meeting to end naturally.`);
        } else if (meetingDuration <= this.minimumMeetingTime) {
          const waitTimeMinutes = this.minimumMeetingTime / (60 * 1000);
          console.log(`Google Meet Auto Leave: Meeting too new (${Math.round(meetingDuration/1000)}s). Waiting for meeting to stabilize (${waitTimeMinutes} minutes required).`);
        }
      }

    } catch (error) {
      console.error('Google Meet Auto Leave: Error checking participant count:', error);
    }
  }

  checkMeetingEnd() {
    try {
      // Look for signs that the meeting is ending
      const endMeetingSelectors = [
        '[data-mdc-dialog-action="end-call"]',
        'button[aria-label*="End call"]',
        'button[aria-label*="End meeting"]',
        '.end-call-button',
        '[data-end-call]'
      ];

      for (const selector of endMeetingSelectors) {
        const element = document.querySelector(selector);
        if (element) {
          console.log('Google Meet Auto Leave: Detected meeting end button - meeting is ending');
          this.leaveCall();
          return;
        }
      }

      // Check for "Call ended" or similar messages
      const endMessages = [
        'Call ended',
        'Meeting ended',
        'Everyone left',
        'No one else is here'
      ];

      const allElements = document.querySelectorAll('*');
      for (const element of allElements) {
        const text = element.textContent || '';
        for (const message of endMessages) {
          if (text.includes(message)) {
            console.log(`Google Meet Auto Leave: Detected meeting end message: "${message}"`);
            this.leaveCall();
            return;
          }
        }
      }

    } catch (error) {
      console.error('Google Meet Auto Leave: Error checking meeting end:', error);
    }
  }

  leaveCall() {
    try {
      console.log('Google Meet Auto Leave: Closing Google Meet tab...');
      
      // Send message to background script to close the current tab
      chrome.runtime.sendMessage({
        action: 'closeTab',
        tabId: null // Will be set by background script
      }, (response) => {
        if (response && response.success) {
          console.log('Google Meet Auto Leave: Tab closed successfully');
          this.stopMonitoring();
        } else {
          console.log('Google Meet Auto Leave: Failed to close tab, trying alternative method');
          // Fallback: try to close window
          window.close();
        }
      });

    } catch (error) {
      console.error('Google Meet Auto Leave: Error closing tab:', error);
      // Fallback: try to close window
      try {
        window.close();
      } catch (fallbackError) {
        console.error('Google Meet Auto Leave: Fallback close also failed:', fallbackError);
      }
    }
  }

  stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isActive = false;
    console.log('Google Meet Auto Leave: Monitoring stopped');
  }
}

// Initialize the monitor when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new GoogleMeetMonitor();
  });
} else {
  new GoogleMeetMonitor();
}

// Also initialize when the page is fully loaded
window.addEventListener('load', () => {
  // Small delay to ensure Google Meet is fully initialized
  setTimeout(() => {
    if (!window.googleMeetMonitor) {
      window.googleMeetMonitor = new GoogleMeetMonitor();
    }
  }, 1000);
});

// Expose functions for popup communication
window.googleMeetAutoLeaveAPI = {
  toggleMonitoring: () => window.googleMeetMonitor?.toggleMonitoring(),
  getStatus: () => window.googleMeetMonitor?.getMonitoringStatus(),
  setEnabled: (enabled) => window.googleMeetMonitor?.setStoredState(enabled),
  getSettings: () => {
    if (window.googleMeetMonitor) {
      return {
        participantThreshold: window.googleMeetMonitor.leaveThreshold,
        waitTimeMinutes: window.googleMeetMonitor.minimumMeetingTime / (60 * 1000)
      };
    }
    return {participantThreshold: 5, waitTimeMinutes: 4};
  },
  saveSettings: (settings) => {
    if (window.googleMeetMonitor) {
      window.googleMeetMonitor.setStoredThreshold(settings.participantThreshold);
      window.googleMeetMonitor.setStoredWaitTime(settings.waitTimeMinutes);
      return true;
    }
    return false;
  }
};
