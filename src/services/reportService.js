/**
 * Report Service
 * Generates and exports medical chat reports as PDF or TXT
 */

/**
 * Download chat history as TXT file
 * @param {Array} chatHistory - Array of chat messages
 * @param {Object} userInfo - User information (optional)
 * @returns {void} - Downloads file to user's computer
 */
export const downloadChatAsTxt = (chatHistory, userInfo = {}) => {
  if (!chatHistory || chatHistory.length === 0) {
    alert("No chat history to download");
    return;
  }

  const timestamp = new Date();
  const formattedDate = timestamp.toLocaleDateString();
  const formattedTime = timestamp.toLocaleTimeString();

  let report = "═══════════════════════════════════════════════════════════\n";
  report += "          MEDICAL CHATBOT CONSULTATION REPORT\n";
  report += "═══════════════════════════════════════════════════════════\n\n";

  report += `Generated: ${formattedDate} at ${formattedTime}\n`;
  if (userInfo.name) {
    report += `Patient Name: ${userInfo.name}\n`;
  }
  if (userInfo.email) {
    report += `Email: ${userInfo.email}\n`;
  }

  report += "\n───────────────────────────────────────────────────────────\n";
  report += "DISCLAIMER\n";
  report += "───────────────────────────────────────────────────────────\n";
  report += `⚠️  IMPORTANT: This is for EDUCATIONAL PURPOSES ONLY and is NOT a \n`;
  report += `substitute for professional medical advice, diagnosis, or treatment.\n`;
  report += `Always consult qualified healthcare professionals for medical concerns.\n`;
  report += `In case of emergency, call your local emergency number immediately.\n\n`;

  report += "───────────────────────────────────────────────────────────\n";
  report += "CONSULTATION TRANSCRIPT\n";
  report += "───────────────────────────────────────────────────────────\n\n";

  chatHistory.forEach((msg, index) => {
    const sender = msg.bot ? "🏥 ASSISTANT" : "👤 YOU";
    const cleanText = msg.text.replace(/\*\*/g, "").replace(/\*/g, "").replace(/_/g, "");
    
    report += `[${index + 1}] ${sender}:\n`;
    report += `${cleanText}\n`;
    report += "\n";
  });

  report += "───────────────────────────────────────────────────────────\n";
  report += "NEXT STEPS\n";
  report += "───────────────────────────────────────────────────────────\n";
  report += "1. Review the suggestions provided above\n";
  report += "2. Try recommended home remedies and OTC medications\n";
  report += "3. Monitor symptoms for any changes\n";
  report += "4. Seek immediate medical attention if warning signs appear\n";
  report += "5. Schedule a doctor's appointment for persistent symptoms\n\n";

  report += "═══════════════════════════════════════════════════════════\n";
  report += "End of Report\n";
  report += "═══════════════════════════════════════════════════════════\n";

  // Create blob and download
  const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `Medical_Report_${timestamp.toISOString().split("T")[0]}.txt`
  );
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Download chat history as simple CSV for spreadsheet compatibility
 * @param {Array} chatHistory - Array of chat messages
 * @param {Object} userInfo - User information (optional)
 * @returns {void} - Downloads file to user's computer
 */
export const downloadChatAsCsv = (chatHistory, userInfo = {}) => {
  if (!chatHistory || chatHistory.length === 0) {
    alert("No chat history to download");
    return;
  }

  let csv = "Timestamp,Sender,Message\n";
  
  chatHistory.forEach((msg, index) => {
    const sender = msg.bot ? "ASSISTANT" : "USER";
    const cleanText = msg.text
      .replace(/"/g, '""') // Escape quotes for CSV
      .replace(/\n/g, " "); // Remove newlines
    
    csv += `"${new Date().toISOString()}","${sender}","${cleanText}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `Medical_Chat_${new Date().toISOString().split("T")[0]}.csv`
  );
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Generate printable report
 * @param {Array} chatHistory - Array of chat messages
 * @param {Object} userInfo - User information (optional)
 * @returns {string} - HTML string for printing
 */
export const generatePrintableReport = (chatHistory, userInfo = {}) => {
  if (!chatHistory || chatHistory.length === 0) {
    return "<p>No chat history available</p>";
  }

  const timestamp = new Date();

  let html = `
    <html>
    <head>
      <title>Medical Consultation Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .header { background: #0056b3; color: white; padding: 20px; border-radius: 5px; }
        .disclaimer { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        .message { margin: 15px 0; padding: 10px; border-left: 4px solid #007bff; }
        .user-msg { border-left-color: #28a745; background: #f0f8f0; }
        .bot-msg { border-left-color: #007bff; background: #f0f7ff; }
        .footer { margin-top: 30px; border-top: 2px solid #ddd; padding-top: 20px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Medical Chatbot Consultation Report</h1>
        <p>Generated: ${timestamp.toLocaleDateString()} at ${timestamp.toLocaleTimeString()}</p>
        ${userInfo.name ? `<p>Patient: ${userInfo.name}</p>` : ""}
      </div>

      <div class="disclaimer">
        <strong>⚠️ DISCLAIMER:</strong> This report is for educational purposes only and is NOT a 
        substitute for professional medical advice. Always consult qualified healthcare professionals.
      </div>

      <h2>Consultation Transcript</h2>
  `;

  chatHistory.forEach((msg) => {
    const sender = msg.bot ? "Assistant" : "You";
    const msgClass = msg.bot ? "bot-msg" : "user-msg";
    const cleanText = msg.text.replace(/\*\*/g, "").replace(/\*/g, "").replace(/_/g, "");
    
    html += `<div class="message ${msgClass}"><strong>${sender}:</strong><p>${cleanText}</p></div>`;
  });

  html += `
      <div class="footer">
        <p><strong>Important Reminders:</strong></p>
        <ul>
          <li>Follow recommended home remedies and OTC medications as needed</li>
          <li>Monitor your symptoms for any changes or improvements</li>
          <li>Seek immediate medical attention if warning signs appear</li>
          <li>Schedule a doctor's appointment for persistent symptoms</li>
        </ul>
      </div>
    </body>
    </html>
  `;

  return html;
};

/**
 * Print the report
 * @param {Array} chatHistory - Array of chat messages
 * @param {Object} userInfo - User information (optional)
 * @returns {void}
 */
export const printReport = (chatHistory, userInfo = {}) => {
  const html = generatePrintableReport(chatHistory, userInfo);
  const newWindow = window.open("", "_blank");
  newWindow.document.write(html);
  newWindow.document.close();
  setTimeout(() => newWindow.print(), 250);
};
