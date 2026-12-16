export function simulateEmailExtraction(emails, seenIds = new Set()) {
  const results = [];
  for (const mail of emails) {
    const isDuplicate = seenIds.has(mail.msgId);
    const subject = String(mail.subject || '');
    const body = String(mail.body || '');
    const refMatch = subject.match(/#([A-Z0-9-]+)/i) || body.match(/#([A-Z0-9-]+)/i);
    const amountMatch = body.match(/(?:USD|GBP|EUR|AUD|\$)\s?[\d,]+(?:\.\d{2})?/i);
    const dateMatch = body.match(/202\d-\d{2}-\d{2}/);
    const ym = (mail.date || '2026-12').slice(0, 7).replace('-', '/');

    results.push({
      msgId: mail.msgId,
      from: mail.from,
      subject,
      refCode: refMatch ? refMatch[1] : 'AUTO-REF',
      extractedAmount: amountMatch ? amountMatch[0] : 'N/A',
      targetDate: dateMatch ? dateMatch[0] : mail.date,
      driveArchivePath: mail.attachment ? `/${ym}/${mail.attachment}` : '(No Attachment)',
      status: isDuplicate ? 'SKIPPED_DUPLICATE_MSG_ID' : 'LOGGED_TO_SHEETS_&_CALENDAR',
    });
  }
  return results;
}
