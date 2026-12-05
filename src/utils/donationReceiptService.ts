import type { DonationRecord } from '../types';
import { saveDonation } from '../services/storage';
import { getRazorpayConfig } from '../services/razorpayService';

export function generateDonationReceiptHTML(donation: DonationRecord): string {
  const formattedDate = new Date(donation.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SEA Donation Receipt - ${donation.receiptId}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      background: #F0F5FB;
      color: #0A224E;
      padding: 32px 16px;
    }
    .card {
      max-width: 640px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 24px;
      border: 1px solid #cbd5e1;
      overflow: hidden;
      box-shadow: 0 20px 40px -15px rgba(10, 34, 78, 0.15);
    }
    .header {
      background: linear-gradient(135deg, #0A224E 0%, #0063C6 100%);
      color: #ffffff;
      padding: 28px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .badge {
      background: #FF6600;
      color: #ffffff;
      font-size: 11px;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .body { padding: 28px 32px; }
    .amount-box {
      background: #F7F9FC;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 18px 20px;
      margin-bottom: 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .amount { font-size: 28px; font-weight: 800; color: #0063C6; }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      font-size: 13px;
    }
    .label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; }
    .value { font-weight: 700; color: #0A224E; margin-top: 2px; }
    .footer {
      background: #F7F9FC;
      border-top: 1px solid #e2e8f0;
      padding: 18px 32px;
      font-size: 12px;
      color: #475569;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <div style="font-size:12px;opacity:0.85;font-weight:700;">SOFTWARE EMPLOYEES ASSOCIATION (SEA)</div>
        <h1 style="font-size:22px;font-weight:800;margin-top:4px;">Contribution Receipt</h1>
      </div>
      <span class="badge">${donation.status === 'paid' ? 'Paid' : 'Test Preview'}</span>
    </div>
    <div class="body">
      <div class="amount-box">
        <div>
          <div class="label">Total Contribution</div>
          <div class="amount">₹${donation.amount.toLocaleString('en-IN')} INR</div>
        </div>
        <div style="text-align:right;">
          <div class="label">Receipt Number</div>
          <div class="value">${donation.receiptId}</div>
        </div>
      </div>
      <div class="grid">
        <div>
          <div class="label">Donor Name</div>
          <div class="value">${donation.donorName}</div>
        </div>
        <div>
          <div class="label">Donor Email</div>
          <div class="value">${donation.donorEmail}</div>
        </div>
        <div>
          <div class="label">Donor Category</div>
          <div class="value">${donation.donorType}${donation.memberId ? ` (${donation.memberId})` : ''}</div>
        </div>
        <div>
          <div class="label">Purpose</div>
          <div class="value">${donation.purpose}</div>
        </div>
        <div>
          <div class="label">Payment Reference</div>
          <div class="value">${donation.razorpayPaymentId}</div>
        </div>
        <div>
          <div class="label">Date</div>
          <div class="value">${formattedDate}</div>
        </div>
      </div>
      ${donation.note ? `<p style="margin-top:16px;font-size:13px;color:#475569;"><strong>Note:</strong> ${donation.note}</p>` : ''}
    </div>
    <div class="footer">
      Thank you for supporting SEA community initiatives.<br/>
      Helpdesk &amp; WhatsApp: +91 79893 89999 &bull; Email: seaorgind@gmail.com
    </div>
  </div>
</body>
</html>`;
}

export function downloadDonationReceipt(donation: DonationRecord): void {
  const html = generateDonationReceiptHTML(donation);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SEA-Donation-Receipt-${donation.receiptId}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildDonationMailtoUrl(donation: DonationRecord): string {
  const subject = encodeURIComponent(
    `SEA Donation Receipt (${donation.receiptId}) - ₹${donation.amount.toLocaleString('en-IN')}`
  );
  const body = encodeURIComponent(
    `Dear ${donation.donorName},\n\n` +
      `Thank you for your generous contribution to Software Employees Association (SEA).\n\n` +
      `Receipt Number: ${donation.receiptId}\n` +
      `Amount: ₹${donation.amount.toLocaleString('en-IN')} INR\n` +
      `Purpose: ${donation.purpose}\n` +
      `Payment Gateway: ${donation.paymentGateway}\n` +
      `Payment Reference: ${donation.razorpayPaymentId}\n` +
      `Date: ${new Date(donation.createdAt).toLocaleString('en-IN')}\n\n` +
      `With gratitude,\nSEA Secretariat\nWhatsApp: +91 79893 89999 | Email: seaorgind@gmail.com`
  );
  return `mailto:${encodeURIComponent(donation.donorEmail)}?subject=${subject}&body=${body}`;
}

export async function dispatchDonationReceiptEmail(
  donation: DonationRecord
): Promise<{ deliveredViaWebhook: boolean; message: string; updated: DonationRecord }> {
  const config = getRazorpayConfig();
  const webhookUrl = config.emailWebhookUrl.trim();
  const timestamp = new Date().toISOString();

  // 1. Try custom webhook if explicitly configured in Admin
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: donation.donorEmail,
          subject: `SEA Donation Receipt (${donation.receiptId}) - ₹${donation.amount}`,
          donorName: donation.donorName,
          donorEmail: donation.donorEmail,
          donorPhone: donation.donorPhone || '',
          amount: donation.amount,
          currency: donation.currency,
          purpose: donation.purpose,
          receiptId: donation.receiptId,
          razorpayPaymentId: donation.razorpayPaymentId,
          createdAt: donation.createdAt,
          htmlBody: generateDonationReceiptHTML(donation),
        }),
      });
      if (res.ok) {
        const updated: DonationRecord = {
          ...donation,
          emailStatus: 'sent',
          emailSentAt: timestamp,
        };
        saveDonation(updated);
        return {
          deliveredViaWebhook: true,
          message: `Donation receipt emailed to ${donation.donorEmail}.`,
          updated,
        };
      }
    } catch {
      // fall through to GoDaddy PHP API / local save
    }
  }

  // 2. Try GoDaddy PHP/MySQL /api/donations endpoint (persists to MySQL & sends PHP mail)
  try {
    const apiRes = await fetch('/api/donations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(donation),
    });
    const ct = apiRes.headers.get('content-type') || '';
    if (apiRes.ok && ct.includes('application/json')) {
      const data = (await apiRes.json()) as {
        ok?: boolean;
        configured?: boolean;
        emailSent?: boolean;
        item?: DonationRecord;
      };
      if (data.ok && data.configured !== false && data.item) {
        // Persist synced server item to localStorage cache without re-posting
        const list = JSON.parse(localStorage.getItem('sea_v4_donations') || '[]') as DonationRecord[];
        const idx = list.findIndex((d) => d.id === data.item!.id);
        if (idx >= 0) list[idx] = data.item;
        else list.unshift(data.item);
        localStorage.setItem('sea_v4_donations', JSON.stringify(list));

        return {
          deliveredViaWebhook: Boolean(data.emailSent),
          message: data.emailSent
            ? `Donation saved to database and receipt emailed to ${donation.donorEmail}.`
            : `Donation saved to database. Mail server did not confirm delivery; you can download the receipt or open it in your email app.`,
          updated: data.item,
        };
      }
    }
  } catch {
    // Graceful local fallback below
  }

  const updated: DonationRecord = {
    ...donation,
    emailStatus: 'queued_local',
    emailSentAt: timestamp,
  };
  saveDonation(updated);

  return {
    deliveredViaWebhook: false,
    message: webhookUrl
      ? 'Email webhook did not respond cleanly; receipt saved locally and ready to download or open in your email client.'
      : 'Receipt generated and saved. Connect an Email Webhook in Admin or deploy with GoDaddy mail enabled for automatic delivery.',
    updated,
  };
}
