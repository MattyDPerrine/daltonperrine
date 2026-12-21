/**
 * "Student Portal Updated" email.
 *
 * Opens a Gmail compose window with To, Subject and the whole message filled
 * in as plain text, so there is nothing to paste. Replace DATE with the next
 * lesson date before sending. Call it from a click, or the browser may block
 * the new tab.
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

function gmailUrl(to: string, body: string) {
  const p = new URLSearchParams({ view: 'cm', fs: '1', to, su: SUBJECT, body });
  if (GMAIL_ACCOUNT) p.set('authuser', GMAIL_ACCOUNT);
  return `https://mail.google.com/mail/?${p.toString()}`;
}

/** Open Gmail in a new tab with the whole email filled in. */
export function openPortalEmail(student: PortalEmailStudent): void {
  window.open(gmailUrl(student.email, portalEmailText(student)), '_blank');
}
