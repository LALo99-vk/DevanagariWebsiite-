/**
 * Customer reviews shown on the home page ("Honest Reviews").
 *
 * Real reviews: add them to `reviews` (only ones the client has supplied, with
 * the customer's permission). They show everywhere, and once there is at least
 * one, the samples below are never used.
 *
 * Sample reviews: the placeholder text from the client's mockup (Web.pdf). They
 * are NOT real customers, so they only show on local dev and Vercel preview
 * deployments, never on the live store. Delete them once real reviews arrive.
 */
export type Review = {
  name: string;
  rating: number; // 1 to 5, halves allowed
  text: string;
  product?: string;
  photo?: string; // optional: an imported image or a URL; initials are shown without one
};

export const reviews: Review[] = [];

export const sampleReviews: Review[] = [
  {
    name: "Ananya N.",
    rating: 4,
    text: "Absolutely love the products! The quality is unmatched and they taste so authentic. My only wish is that they were more easily available. Please make it available in my nearest stores soon! I'd buy it every week.",
  },
  {
    name: "Prakash V.",
    rating: 4.5,
    text: "Devanagari's commitment to pure, unrefined ingredients is what drew me in. It feels like genuine, wholesome food I can trust. Taste and quality are both excellent.",
    product: "Health Mix",
  },
  {
    name: "Meera S.",
    rating: 4.5,
    text: "I've been using Devanagari Health Mix for over a year now, and I'm truly satisfied! It's become an essential part of my morning routine. I genuinely feel more energetic and can notice a positive change in my overall well-being. Highly recommend!",
    product: "Health Mix",
  },
  {
    name: "Rahul K.",
    rating: 4.8,
    text: "If you haven't tried their Ennegayi Premix yet, it's a must-try! Such an authentic flavour and incredibly convenient. Makes cooking traditional dishes so much easier. Devanagari is a game-changer!",
    product: "Ennegayi Premix",
  },
];

/** Samples are allowed everywhere except the production build on Vercel. */
const isLiveStore = import.meta.env.PROD && import.meta.env.VITE_VERCEL_ENV !== "preview";

export const visibleReviews: Review[] = reviews.length > 0 ? reviews : isLiveStore ? [] : sampleReviews;
