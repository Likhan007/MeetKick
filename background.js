// Background script for Google Meet Auto Leave Extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStatus') {
    // Forward the request to the content script
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('meet.google.com')) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: () => window.googleMeetAutoLeaveAPI ? window.googleMeetAutoLeaveAPI.getStatus() : null
        }, function(result) {
          if (result && result[0] && result[0].result) {
            sendResponse(result[0].result);
          } else {
            sendResponse({enabled: true, participantCount: null, initialCount: null, meetingDuration: 0});
          }
        });
      } else {
        sendResponse({enabled: true, participantCount: null, initialCount: null, meetingDuration: 0});
      }
    });
    return true; // Keep the message channel open for async response
  }
  
  if (request.action === 'setEnabled') {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('meet.google.com')) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: (enabled) => window.googleMeetAutoLeaveAPI ? window.googleMeetAutoLeaveAPI.setEnabled(enabled) : null,
          args: [request.enabled]
        }, function() {
          sendResponse({success: true});
        });
      } else {
        sendResponse({success: false, error: 'Not on Google Meet page'});
      }
    });
    return true; // Keep the message channel open for async response
  }

  if (request.action === 'getSettings') {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('meet.google.com')) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: () => window.googleMeetAutoLeaveAPI ? window.googleMeetAutoLeaveAPI.getSettings() : null
        }, function(result) {
          if (result && result[0] && result[0].result) {
            sendResponse(result[0].result);
          } else {
            sendResponse({participantThreshold: 5, waitTimeMinutes: 4}); // Default values
          }
        });
      } else {
        sendResponse({participantThreshold: 5, waitTimeMinutes: 4}); // Default values
      }
    });
    return true; // Keep the message channel open for async response
  }

  if (request.action === 'saveSettings') {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('meet.google.com')) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: (settings) => window.googleMeetAutoLeaveAPI ? window.googleMeetAutoLeaveAPI.saveSettings(settings) : null,
          args: [request.settings]
        }, function() {
          sendResponse({success: true});
        });
      } else {
        sendResponse({success: false, error: 'Not on Google Meet page'});
      }
    });
    return true; // Keep the message channel open for async response
  }

  if (request.action === 'closeTab') {
    // Close the current active tab
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('meet.google.com')) {
        chrome.tabs.remove(tabs[0].id, function() {
          sendResponse({success: true});
        });
      } else {
        sendResponse({success: false, error: 'Not on Google Meet page'});
      }
    });
    return true; // Keep the message channel open for async response
  }
});
