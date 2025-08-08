// Initialize popup
document.addEventListener('DOMContentLoaded', function() {
    const toggle = document.getElementById('monitor-toggle');
    const statusText = document.getElementById('status-text');
    const statusDetails = document.getElementById('status-details');

    // Get current status from content script
    function updateStatus() {
        try {
            chrome.runtime.sendMessage({action: 'getStatus'}, function(status) {
                if (status) {
                    toggle.checked = status.enabled;
                    
                    if (status.enabled) {
                        statusText.innerHTML = '✅ Monitor is Active';
                        statusText.style.color = '#4CAF50';
                    } else {
                        statusText.innerHTML = '⏸️ Monitor is Paused';
                        statusText.style.color = '#FF9800';
                    }

                    // Update participant count display
                    const participantNumber = document.getElementById('participant-number');
                    const meetingDuration = document.getElementById('meeting-duration');
                    
                    if (status.inMeeting) {
                        if (status.participantCount !== null) {
                            participantNumber.textContent = status.participantCount;
                            const duration = Math.round(status.meetingDuration / 1000);
                            meetingDuration.textContent = `Duration: ${Math.floor(duration/60)}:${(duration%60).toString().padStart(2, '0')}`;
                            
                            // Color coding for participant count
                            if (status.participantCount <= 5) {
                                participantNumber.style.color = '#FF4757'; // Red for low count
                            } else if (status.participantCount <= 10) {
                                participantNumber.style.color = '#FFA502'; // Orange for medium count
                            } else {
                                participantNumber.style.color = '#4CAF50'; // Green for high count
                            }
                            
                            statusDetails.innerHTML = `In meeting - ${status.participantCount || '--'} participants`;
                        } else {
                            participantNumber.textContent = '--';
                            const duration = Math.round(status.meetingDuration / 1000);
                            meetingDuration.textContent = `Duration: ${Math.floor(duration/60)}:${(duration%60).toString().padStart(2, '0')}`;
                            statusDetails.innerHTML = 'In meeting - detecting participants...';
                        }
                    } else {
                        participantNumber.textContent = '--';
                        meetingDuration.textContent = 'Duration: --';
                        statusDetails.innerHTML = 'Not in meeting - join a Google Meet to start monitoring';
                    }
                } else {
                    statusText.innerHTML = '⚠️ Not on Google Meet';
                    statusText.style.color = '#FF9800';
                    statusDetails.innerHTML = 'Navigate to meet.google.com to activate';
                    
                    // Clear participant display
                    document.getElementById('participant-number').textContent = '--';
                    document.getElementById('meeting-duration').textContent = 'Duration: --';
                }
            });
        } catch (error) {
            console.error('Error updating status:', error);
        }
    }

    // Handle toggle changes
    toggle.addEventListener('change', function() {
        try {
            chrome.runtime.sendMessage({action: 'setEnabled', enabled: toggle.checked}, function(response) {
                if (response && response.success) {
                    updateStatus();
                } else {
                    console.error('Error toggling monitoring:', response ? response.error : 'Unknown error');
                }
            });
        } catch (error) {
            console.error('Error toggling monitoring:', error);
        }
    });

    // Update status when popup opens
    updateStatus();
    
    // Update status every 2 seconds while popup is open
    setInterval(updateStatus, 2000);
});
