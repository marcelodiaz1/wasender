// Automatically clicks send and closes the window if autofire parameter is active
const automateWhatsAppSend = () => {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('autofire') === 'true') {
    
    // Periodically checks if the WhatsApp message box has loaded in the browser
    const checkExist = setInterval(() => {
      const sendButton = document.querySelector('span[data-icon="send"]')?.parentElement;
      
      if (sendButton) {
        clearInterval(checkExist);
        setTimeout(() => {
          sendButton.click(); // 1. Click Send Automatically
          setTimeout(() => {
            window.close(); // 2. Close Tab Automatically
          }, 1000);
        }, 1000); // 1-second natural delay to prevent detection
      }
    }, 1000);
  }
};

automateWhatsAppSend();