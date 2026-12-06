// Sample customer information for the design, not real CornerServe data.
//
// This is what PROVIDERS see on a customer's profile. It only holds what the Privacy
// Policy allows: a name, a profile picture, a general area, when they joined, how many
// bookings they completed and a Phone Verified badge. Phone number, email, exact address
// and payment details are private and never appear here.
//
// The id matches the request id (see journeyStore.js) and the chat id (conversations.js).
export const customers = {
  sarah: {
    id: 'sarah',
    name: 'Sarah Johnson',
    initials: 'SJ',
    area: 'Akure, Ondo State',
    memberSince: 'November 2026',
    phoneVerified: true,
    baseCompleted: 2, // sample history; bookings finished in the app are added on top
    requestId: 'sarah',
    chatId: 'sarah',
  },
  michael: {
    id: 'michael',
    name: 'Michael Ade',
    initials: 'MA',
    area: 'Akure, Ondo State',
    memberSince: 'October 2026',
    phoneVerified: true,
    baseCompleted: 1,
    requestId: 'michael',
    chatId: 'michael',
  },
  david: {
    id: 'david',
    name: 'David James',
    initials: 'DJ',
    area: 'Akure, Ondo State',
    memberSince: 'August 2026',
    phoneVerified: false, // no badge is shown when the phone is not verified
    baseCompleted: 4,
    requestId: null,
    chatId: 'david',
  },
};