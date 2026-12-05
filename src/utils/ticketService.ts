import type { EventTicket } from '../types';
import { saveTicket } from '../services/storage';

/**
 * Generates a self-contained, beautifully styled HTML document representing
 * an official SEA Event Entry Pass. It can be opened directly in any browser,
 * printed, or saved as PDF.
 */
export function generateTicketHTML(ticket: EventTicket): string {
  const isFree = ticket.amountPaid === 0;
  const qrDisplayData = encodeURIComponent(ticket.qrData || `SEA-PASS:${ticket.ticketId}:${ticket.userMemberId}`);
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrDisplayData}&color=0f172a&bgcolor=ffffff`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SEA Entry Pass - ${ticket.ticketId} - ${ticket.eventTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 24px;
    }
    .print-actions {
      margin-bottom: 20px;
      display: flex;
      gap: 12px;
    }
    .btn {
      background: #2563eb;
      color: #ffffff;
      border: none;
      padding: 10px 22px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .btn:hover {
      background: #1d4ed8;
      transform: translateY(-1px);
    }
    .btn-secondary {
      background: #ffffff;
      color: #334155;
      border: 1px solid #cbd5e1;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .btn-secondary:hover {
      background: #f8fafc;
      color: #0f172a;
    }
    .ticket-container {
      width: 100%;
      max-width: 680px;
      background: #ffffff;
      border-radius: 28px;
      box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.15);
      border: 1px solid #e2e8f0;
      overflow: hidden;
      position: relative;
    }
    .ticket-header {
      background: linear-gradient(135deg, #091e42 0%, #0f172a 100%);
      color: #ffffff;
      padding: 32px 36px 28px;
      position: relative;
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-title {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #60a5fa;
    }
    .brand-sub {
      font-size: 11px;
      color: #94a3b8;
    }
    .pass-type {
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #38bdf8;
    }
    .event-title {
      font-size: 24px;
      font-weight: 800;
      line-height: 1.25;
      color: #ffffff;
      margin-bottom: 8px;
    }
    .event-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 13px;
      color: #cbd5e1;
      font-weight: 500;
    }
    .event-meta span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ticket-body {
      padding: 32px 36px;
      display: grid;
      grid-template-columns: 1fr 180px;
      gap: 28px;
      align-items: center;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .info-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
    }
    .info-value {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
    }
    .info-value.mono {
      font-family: 'JetBrains Mono', monospace;
      color: #2563eb;
    }
    .info-value.status-free {
      color: #059669;
    }
    .qr-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      background: #f8fafc;
      padding: 16px;
      border-radius: 20px;
      border: 1px dashed #cbd5e1;
    }
    .qr-box img {
      width: 140px;
      height: 140px;
      border-radius: 12px;
      margin-bottom: 8px;
    }
    .qr-text {
      font-size: 9px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .ticket-perforation {
      position: relative;
      height: 18px;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .perforation-line {
      flex: 1;
      border-bottom: 2px dashed #e2e8f0;
      margin: 0 16px;
    }
    .notch-left, .notch-right {
      width: 20px;
      height: 20px;
      background: #f1f5f9;
      border-radius: 50%;
    }
    .notch-left {
      margin-left: -10px;
    }
    .notch-right {
      margin-right: -10px;
    }
    .ticket-footer {
      padding: 24px 36px 30px;
      background: #fafafa;
      border-top: 1px solid #f1f5f9;
      font-size: 11px;
      color: #64748b;
      line-height: 1.6;
    }
    .terms-title {
      font-weight: 700;
      color: #334155;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-size: 10px;
    }
    .contact-line {
      margin-top: 10px;
      font-weight: 600;
      color: #2563eb;
    }

    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .print-actions {
        display: none !important;
      }
      .ticket-container {
        box-shadow: none;
        border: 1px solid #cbd5e1;
        max-width: 100%;
      }
    }

    @media (max-width: 640px) {
      .ticket-body {
        grid-template-columns: 1fr;
      }
      .qr-box {
        margin-top: 12px;
      }
    }
  </style>
</head>
<body>

  <div class="print-actions">
    <button class="btn" onclick="window.print()">
      🖨️ Print / Save as PDF
    </button>
    <button class="btn btn-secondary" onclick="window.close()">
      ✕ Close
    </button>
  </div>

  <div class="ticket-container" id="ticket">
    <!-- Header -->
    <div class="ticket-header">
      <div class="header-top">
        <div class="brand">
          <div>
            <div class="brand-title">Software Employees Association</div>
            <div class="brand-sub">Advancing Careers &bull; Protecting Rights &bull; Building Community</div>
          </div>
        </div>
        <div class="pass-type">OFFICIAL PASS</div>
      </div>

      <h1 class="event-title">${ticket.eventTitle}</h1>

      <div class="event-meta">
        <span>📅 ${ticket.eventDate}</span>
        <span>⏰ ${ticket.eventTime}</span>
        <span>📍 ${ticket.eventLocation}</span>
      </div>
    </div>

    <!-- Perforation Cut -->
    <div class="ticket-perforation">
      <div class="notch-left"></div>
      <div class="perforation-line"></div>
      <div class="notch-right"></div>
    </div>

    <!-- Body -->
    <div class="ticket-body">
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">Pass Holder Name</span>
          <span class="info-value">${ticket.userName}</span>
        </div>
        <div class="info-item">
          <span class="info-label">SEA Member ID</span>
          <span class="info-value mono">${ticket.userMemberId}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Pass Reference</span>
          <span class="info-value mono">${ticket.ticketId}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Access Fee</span>
          <span class="info-value ${isFree ? 'status-free' : ''}">${isFree ? 'FREE RSVP' : '₹' + ticket.amountPaid + ' (PAID)'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Attendee Email</span>
          <span class="info-value" style="font-size: 12px; word-break: break-all;">${ticket.userEmail}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Issue Date</span>
          <span class="info-value" style="font-size: 12px;">${new Date(ticket.datePurchased).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>

      <!-- Verification QR Code -->
      <div class="qr-box">
        <img src="${qrImageUrl}" alt="SEA Pass QR Code" />
        <span class="qr-text">Scan for Entry Check-in</span>
      </div>
    </div>

    <!-- Footer Instructions -->
    <div class="ticket-footer">
      <div class="terms-title">Entry Verification Guidelines</div>
      <p>1. Please present this digital pass or printed QR code at the registration desk / Zoom host entry point.</p>
      <p>2. Keep your SEA Digital Membership Card or Govt photo ID handy for attendee identity matching.</p>
      <p>3. This ticket pass is non-transferable and issued exclusively to SEA registered member <strong>${ticket.userName} (${ticket.userMemberId})</strong>.</p>
      <div class="contact-line">
        Help Desk &amp; WhatsApp: +91 79893 89999 &bull; seaorgind@gmail.com
      </div>
    </div>
  </div>

</body>
</html>`;
}

/**
 * Downloads a standalone HTML entry pass directly to the user's computer/mobile device.
 */
export function downloadTicket(ticket: EventTicket): void {
  const htmlContent = generateTicketHTML(ticket);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `SEA-Ticket-${ticket.ticketId}-${ticket.userName.replace(/[^a-zA-Z0-9]/g, '_')}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Opens a print dialog formatted for clean 1-page paper or PDF printing.
 */
export function printTicket(ticket: EventTicket): void {
  const htmlContent = generateTicketHTML(ticket);
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    // Auto-trigger print after font load
    setTimeout(() => {
      printWindow.print();
    }, 600);
  }
}

/**
 * Simulates dispatching the ticket pass to the user's registered email address.
 * Persists the dispatch state to localStorage.
 */
export async function sendTicketToEmail(
  ticket: EventTicket
): Promise<{ success: boolean; message: string; timestamp: string }> {
  // Simulate network latency for email delivery
  await new Promise((resolve) => setTimeout(resolve, 850));

  const timestamp = new Date().toISOString();
  const updatedTicket: EventTicket = {
    ...ticket,
    emailSent: true,
    lastEmailSentAt: timestamp,
  };

  // Persist updated ticket in storage
  saveTicket(updatedTicket);

  return {
    success: true,
    message: `Official SEA entry pass and QR code have been dispatched to ${ticket.userEmail}!`,
    timestamp,
  };
}
