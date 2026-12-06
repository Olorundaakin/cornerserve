// Every report a user sends to CornerServe support, so My Reports, Report Details and the
// confirmation screen all show the same thing. It lives on this phone and resets when the
// app reloads. With the backend, the support system creates the ticket numbers and keeps
// the reports, and only the person who sent a report (and the support team) can see it.
import { useSyncExternalStore } from 'react';

// Sample content for the design, not real CornerServe data. Each update has a date and a time.
export const sampleReports = {
  'CS-RPT-00125': {
    id: 'CS-RPT-00125',
    ticket: 'CS-RPT-00125',
    issue: 'Poor Service Quality',
    booking: 'Kitchen Sink Repair',
    party: 'John Plumbing Services',
    submitted: '17 November 2026',
    status: 'Under Review',
    complaint:
      "I wasn't satisfied with the quality of the repair. The sink started leaking again shortly after the service was completed.",
    evidence: 2,
    updates: [
      {
        id: 'u1',
        text: "Hello, we've received your complaint and are currently reviewing the details. We'll notify you when there's an update.",
        when: '17 November 2026 · 10:42 AM',
      },
    ],
  },
  'CS-RPT-00120': {
    id: 'CS-RPT-00120',
    ticket: 'CS-RPT-00120',
    issue: 'Payment Problem',
    booking: 'Bathroom Pipe Repair',
    party: 'John Plumbing Services',
    submitted: '14 November 2026',
    status: 'Resolved',
    complaint:
      'I was charged twice for the same job. The second payment was taken a few minutes after the first.',
    evidence: 1,
    updates: [
      {
        id: 'u1',
        text: "Hello, we've received your complaint and are checking your payment records.",
        when: '14 November 2026 · 3:15 PM',
      },
      {
        id: 'u2',
        text: 'We reviewed your payment and the duplicate charge has been corrected. Please contact us if you have any questions.',
        when: '16 November 2026 · 11:05 AM',
      },
    ],
  },
  'CS-RPT-00115': {
    id: 'CS-RPT-00115',
    ticket: 'CS-RPT-00115',
    issue: "Provider Didn't Show Up",
    booking: 'House Cleaning',
    party: 'Sarah Cleaning Services',
    submitted: '10 November 2026',
    status: 'Received',
    complaint:
      'The provider did not arrive at the agreed time and did not reply to my messages.',
    evidence: 0,
    updates: [],
  },
};

// mine: reports sent from this phone, newest first
// extra: more information added to a report later, by ticket number
let state = { mine: [], extra: {}, nextNumber: 126 };
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const update = (changes) => {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
};

const formatDate = (date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const formatTime = (date) =>
  date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

// Saves a new report and returns it, including its new ticket number.
export function submitReport({ role, issue, details, bookingRef, service, party, isSafety, kind }) {
  const ticket = 'CS-RPT-' + String(state.nextNumber).padStart(5, '0');
  const report = {
    id: ticket,
    ticket,
    role,
    issue,
    booking: service || bookingRef || (kind === 'security' ? 'Account security' : 'No booking attached'),
    bookingRef: bookingRef || null,
    party: party || '',
    submitted: formatDate(new Date()),
    status: 'Received',
    complaint: details,
    evidence: 0,
    updates: [],
    isSafety: !!isSafety,
  };
  update({ mine: [report, ...state.mine], nextNumber: state.nextNumber + 1 });
  return report;
}

// Adds more information to a report that already exists (never a new ticket).
export function addReportInfo(ticket, { text, submissionType, files }) {
  const now = new Date();
  const entry = {
    id: 'info-' + now.getTime(),
    text: text || '',
    type: submissionType || 'Additional Information',
    files: (files || []).map((f) => ({ name: f.name, size: f.size })),
    when: `${formatDate(now)} · ${formatTime(now)}`,
  };
  update({ extra: { ...state.extra, [ticket]: [...(state.extra[ticket] || []), entry] } });
}

// The reports to list for a role: the ones sent from this phone, then the samples
export function allReportsFor(reportsState, role) {
  return [
    ...reportsState.mine.filter((r) => r.role === role),
    ...Object.values(sampleReports),
  ];
}

export function findReportIn(reportsState, ticket) {
  return (
    reportsState.mine.find((r) => r.ticket === ticket) ??
    sampleReports[ticket] ??
    sampleReports['CS-RPT-00125']
  );
}

// Use inside a screen: const reportsState = useReports();
export function useReports() {
  return useSyncExternalStore(subscribe, () => state);
}