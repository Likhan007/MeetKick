# Quick Installation Guide

## Step-by-Step Installation

### 1. Download the Extension Files
Make sure you have all the required files in a folder:
- `manifest.json`
- `content.js`
- `popup.html`
- `README.md`

### 2. Generate Icons (Optional)
1. Open `create_icons.html` in your browser
2. Click "Download All Icons" 
3. Save the icon files in the same folder as your extension

### 3. Install in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the folder containing your extension files
5. The extension should now appear in your extensions list

### 4. Test the Extension
1. Go to any Google Meet session
2. Open Chrome DevTools (F12) to see extension logs
3. The extension will automatically start monitoring participant count
4. When participant count drops to 5 or fewer, it will automatically leave the call

## Troubleshooting

### Extension Not Loading
- Make sure all files are in the same folder
- Check that `manifest.json` is valid JSON
- Try refreshing the extensions page

### Extension Not Working on Google Meet
- Check the browser console for error messages
- Ensure you're on a `meet.google.com` page
- Try refreshing the Google Meet page

### Icons Not Showing
- Generate icons using `create_icons.html`
- Make sure icon files are named correctly: `icon16.png`, `icon48.png`, `icon128.png`
- Place icons in the same folder as other extension files

## Quick Test
1. Install the extension
2. Join a Google Meet with more than 5 participants
3. Have participants leave until count drops to 5 or fewer
4. Extension should automatically leave the call

## Support
If you encounter issues, check the main `README.md` file for detailed troubleshooting information.
