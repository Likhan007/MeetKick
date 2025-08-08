# Google Meet Auto Leave Extension

A Chrome extension that automatically leaves Google Meet sessions when the participant count drops to 5 or fewer.

## Features

- **Automatic Monitoring**: Continuously monitors the number of participants in Google Meet
- **Smart Detection**: Uses multiple selectors to find participant count elements
- **Auto Close**: Automatically closes the Google Meet tab when threshold is reached
- **Customizable Settings**: 
  - Set your own participant threshold (1-50 people)
  - Configure wait time before meeting is considered "mature" (1-30 minutes)
- **Manifest V3**: Built with the latest Chrome extension standards
- **Clean UI**: Modern popup interface with status information and toggle control
- **On/Off Toggle**: Enable or disable monitoring at any time
- **Real-time Status**: See current participant count and meeting duration

## Installation

### Method 1: Load as Unpacked Extension (Recommended for Development)

1. Download or clone this repository to your local machine
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the folder containing the extension files
5. The extension should now appear in your extensions list

### Method 2: Install from Chrome Web Store (When Available)

1. Visit the Chrome Web Store (link will be provided when published)
2. Click "Add to Chrome"
3. Confirm the installation

## Usage

1. **Install the Extension**: Follow the installation instructions above
2. **Join a Google Meet**: Navigate to any Google Meet session
3. **Automatic Monitoring**: The extension will automatically start monitoring participant count
4. **Auto Close**: When the participant count drops to 5 or fewer, the extension will automatically close the Google Meet tab

## How It Works

### Participant Count Detection

The extension uses multiple strategies to find the participant count:

1. **Primary Selectors**: Looks for common Google Meet participant count elements
2. **Text Pattern Matching**: Searches for patterns like "X participants" or "X people"
3. **Aria Labels**: Checks accessibility labels for participant information
4. **Fallback Search**: Searches all page elements for participant-related text

### Tab Closing Mechanism

The extension closes the Google Meet tab using:

1. **Background Script**: Uses Chrome's tab management API
2. **Secure Method**: Bypasses Google Meet's security protocols
3. **Fallback**: Uses window.close() if tab closing fails

### Monitoring Frequency

- **Check Interval**: Every 2 seconds
- **Initial Delay**: 3 seconds after page load to ensure Google Meet is fully loaded
- **Stabilization Period**: Configurable wait time (default: 4 minutes) before considering leaving
- **Continuous**: Runs until the call is left or the page is closed
- **Toggle Control**: Can be enabled/disabled via popup interface
- **Settings Control**: Configure participant threshold and wait time via popup settings

## Files Structure

```
├── manifest.json      # Extension configuration
├── content.js         # Main monitoring logic
├── background.js      # Background service worker
├── popup.html         # Extension popup interface
├── README.md          # This file
└── icons/             # Extension icons (optional)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Configuration

### Using the Settings Panel

The extension now includes a settings panel in the popup where you can configure:

1. **Participant Threshold**: Set how many participants should trigger auto-leave (1-50)
2. **Wait Time**: Set how many minutes to wait before considering the meeting "mature" (1-30 minutes)

### Manual Configuration (Advanced)

To modify settings directly in the code, edit the default values in `content.js`:

```javascript
// Default participant threshold
this.leaveThreshold = 5; // Change this number as needed

// Default wait time in minutes
this.minimumMeetingTime = 4 * 60 * 1000; // Change 4 to desired minutes
```

### Adjusting Check Frequency

To change how often the extension checks the participant count, modify the interval in `content.js`:

```javascript
}, 2000); // Change 2000 to desired milliseconds
```

## Troubleshooting

### Extension Not Working

1. **Check Console**: Open Chrome DevTools (F12) and check the console for error messages
2. **Verify Permissions**: Ensure the extension has permission to access Google Meet
3. **Refresh Page**: Try refreshing the Google Meet page
4. **Reinstall Extension**: Remove and reinstall the extension

### Participant Count Not Detected

1. **Wait for Page Load**: The extension needs time to detect elements
2. **Check Selectors**: Google Meet may have updated their UI - check console logs
3. **Manual Verification**: Verify the participant count is visible on the page

### Tab Not Closing

1. **Check Permissions**: Ensure the extension has tab management permissions
2. **Check Console**: Look for "Failed to close tab" messages
3. **Manual Test**: Try closing the tab manually to verify it's not blocked

## Development

### Adding New Selectors

To add support for new Google Meet UI changes, add selectors to the arrays in `content.js`:

```javascript
const selectors = [
  // ... existing selectors
  'your-new-selector-here'
];
```

### Testing

1. Load the extension in developer mode
2. Join a Google Meet session
3. Monitor the browser console for extension logs
4. Test with different participant counts

## Privacy & Security

- **No Data Collection**: The extension does not collect or transmit any personal data
- **Local Only**: All monitoring happens locally in your browser
- **Minimal Permissions**: Only requests access to Google Meet pages
- **Open Source**: Code is transparent and can be reviewed

## Browser Compatibility

- **Chrome**: 88+ (Manifest V3 support)
- **Edge**: 88+ (Chromium-based)
- **Other Chromium browsers**: Should work with Manifest V3 support

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## Support

If you encounter any issues or have questions, please:

1. Check the troubleshooting section above
2. Review the console logs for error messages
3. Create an issue in the project repository
4. Provide detailed information about your setup and the problem

---

**Note**: This extension is not affiliated with Google or Google Meet. Use at your own discretion and in accordance with your organization's policies.
