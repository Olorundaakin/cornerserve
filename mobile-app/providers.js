// Sample provider information for the design, not real CornerServe data.
//
// This is what CUSTOMERS see on a provider's public profile. It only holds public,
// professional information. Phone, email, identity documents and bank details are
// private and never appear here.
//
// Only ACTIVE services are listed (a deactivated service is hidden from customers).
// Reviews and work samples must come from real completed jobs, never stock content.
import { useJourney, getJourneyState } from './journeyStore';

export const providers = {
  john: {
    id: 'john',
    chatId: 'john',
    name: 'John Plumbing Services',
    initials: 'JP',
    category: 'Plumbing & Maintenance',
    rating: 4.8,
    reviewCount: 24,
    location: 'Akure, Ondo State',
    distance: '1.2 km away',
    availableToday: true,
    about:
      'Experienced plumber serving Akure and nearby areas. I repair leaks, install sinks and water systems, and fix pipes in homes and small businesses.',
    services: [
      { name: 'Pipe Repairs', price: 10000 },
      { name: 'Sink Installation', price: 15000 },
      { name: 'Water System Repairs', price: 20000 },
    ],
    areas: ['Alagbaka', 'FUTA Area'],
    travel: 'Travels up to 10 km',
    hours: 'Monday to Saturday · 9:00 AM – 6:00 PM',
    workSamples: [
      { title: 'Kitchen Pipe Installation', category: 'Plumbing' },
      { title: 'Bathroom Plumbing', category: 'Plumbing' },
      { title: 'Water Tank Installation', category: 'Plumbing' },
      { title: 'Sink Repair', category: 'Plumbing' },
    ],
    reviews: [
      { id: 'r1', name: 'Sarah J.', stars: 5, text: 'Arrived on time and fixed the leak quickly. Very professional.', date: '12 November 2026' },
      { id: 'r2', name: 'Michael A.', stars: 5, text: 'Fair price and clean work. I would book again.', date: '3 November 2026' },
    ],
  },

  sarahCleaning: {
    id: 'sarahCleaning',
    chatId: 'sarahCleaning',
    name: 'Sarah Cleaning Services',
    initials: 'SC',
    category: 'Cleaning',
    rating: 4.9,
    reviewCount: 31,
    location: 'Akure, Ondo State',
    distance: '2.0 km away',
    availableToday: true,
    about: 'Home and office cleaning with careful, friendly service.',
    services: [
      { name: 'House Cleaning', price: 8000 },
      { name: 'Office Cleaning', price: 12000 },
    ],
    areas: ['Alagbaka', 'Oke Aro'],
    travel: 'Travels up to 10 km',
    hours: 'Monday to Saturday · 8:00 AM – 5:00 PM',
    workSamples: [],
    reviews: [
      { id: 'r1', name: 'David J.', stars: 5, text: 'My house has never looked better.', date: '8 November 2026' },
    ],
  },

  mikeElectrical: {
    id: 'mikeElectrical',
    chatId: 'mikeElectrical',
    name: 'Mike Electrical Services',
    initials: 'ME',
    category: 'Electrical',
    rating: 4.7,
    reviewCount: 18,
    location: 'Akure, Ondo State',
    distance: '2.4 km away',
    availableToday: true,
    about: 'Safe, reliable electrical repairs and installations for homes.',
    services: [
      { name: 'Socket and Switch Repair', price: 7500 },
      { name: 'Wiring Check', price: 10000 },
    ],
    areas: ['Ijapo', 'FUTA Area'],
    travel: 'Travels up to 20 km',
    hours: 'Monday to Friday · 9:00 AM – 5:00 PM',
    workSamples: [],
    reviews: [
      { id: 'r1', name: 'Grace O.', stars: 4, text: 'Good work and clear explanations.', date: '5 November 2026' },
    ],
  },
};

// Adds the reviews customers have left in the app to a provider: the new reviews go at
// the top of the list, and the review count and the average rating are updated.
export const withLiveReviews = (provider, liveReviews = []) => {
  const mine = liveReviews.filter((r) => r.providerId === provider.id);
  if (mine.length === 0) return provider;

  const count = provider.reviewCount + mine.length;
  const total =
    provider.rating * provider.reviewCount + mine.reduce((sum, r) => sum + r.stars, 0);

  return {
    ...provider,
    reviewCount: count,
    rating: Math.round((total / count) * 10) / 10,
    reviews: [
      ...mine.map((r) => ({
        id: r.id,
        name: r.name,
        stars: r.stars,
        text: r.text,
        date: r.date,
      })),
      ...provider.reviews,
    ],
  };
};

// Finds a provider from the screen's parameters. The Explore screen only sends the
// provider's name, so names work too. With nothing given, it shows John.
// The result includes any reviews left in the app.
export const findProvider = (params = {}) => {
  let found = providers.john;
  if (params.providerId && providers[params.providerId]) {
    found = providers[params.providerId];
  } else if (params.name) {
    const match = Object.values(providers).find((p) => p.name === params.name);
    if (match) found = match;
  }
  return withLiveReviews(found, getJourneyState().reviews);
};

// For screens that list providers: all the providers, with live reviews, which update
// as soon as a customer leaves a review.
//   const live = useLiveProviders();   Object.values(live)   live.john
export function useLiveProviders() {
  const { reviews } = useJourney();
  const result = {};
  Object.keys(providers).forEach((key) => {
    result[key] = withLiveReviews(providers[key], reviews);
  });
  return result;
}