/**
 * "Student Portal Updated" email.
 *
 * Opens a Gmail compose window (To + Subject filled in) and puts the formatted
 * body on the clipboard, with the next-lesson date in red, so you just press
 * Ctrl+V in the message body. Must be called from a click (browser rule).
 *
 * If the clipboard isn't available, the body is put straight into Gmail
 * as plain text instead (no red highlight).
 */

// Optional: the Gmail address to send from. Leave '' to use whichever
// Gmail account is currently active in your browser.
const GMAIL_ACCOUNT = 'NextLevelChessCoaching@gmail.com';

const SUBJECT = 'Student Portal Updated';
const DATE_PLACEHOLDER = 'DATE';

export interface PortalEmailStudent {
  name: string;
  email: string;
  portalUrl: string;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

export function portalEmailText({ name, portalUrl }: PortalEmailStudent) {
  return [
    `Hey ${firstName(name)},`,
    '',
    `I enjoyed our recent lesson together! I've uploaded the notes from the recent lesson as well as the homework assignment to your student portal: ${portalUrl}`,
    '',
    `We will review these positions during our next lesson together. Talk with you again on ${DATE_PLACEHOLDER}!`,
    '',
    '-Dalton Perrine',
  ].join('\n');
}

export function portalEmailHtml({ name, portalUrl }: PortalEmailStudent) {
  const url = escapeHtml(portalUrl);
  return [
    `<p>Hey ${escapeHtml(firstName(name))},</p>`,
    `<p>I enjoyed our recent lesson together! I've uploaded the notes from the recent lesson as well as the homework assignment to your student portal: <a href="${url}">${url}</a></p>`,
    `<p>We will review these positions during our next lesson together. Talk with you again on <span style="color:#d00000;font-weight:bold">${DATE_PLACEHOLDER}</span>!</p>`,
    `<p>-Dalton Perrine</p>`,
  ].join('');
}

function gmailUrl(to: string, body?: string) {
  const p = new URLSearchParams({ view: 'cm', fs: '1', to, su: SUBJECT });
  if (body) p.set('body', body);
  if (GMAIL_ACCOUNT) p.set('authuser', GMAIL_ACCOUNT);
  return `https://mail.google.com/mail/?${p.toString()}`;
}

/**
 * Copy the body to the clipboard, then open Gmail. Returns true if the
 * formatted body is on the clipboard (so the user should press Ctrl+V).
 */
export async function openPortalEmail(student: PortalEmailStudent): Promise<boolean> {
  let copied = false;
  try {
    if (navigator.clipboard && 'ClipboardItem' in window) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([portalEmailHtml(student)], { type: 'text/html' }),
          'text/plain': new Blob([portalEmailText(student)], { type: 'text/plain' }),
        }),
      ]);
      copied = true;
    }
  } catch {
    copied = false;
  }
  window.open(gmailUrl(student.email, copied ? undefined : portalEmailText(student)), '_blank');
  return copied;
}
