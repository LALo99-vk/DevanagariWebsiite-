import anandpatil from "../assets/reviews/anandpatil.webp";
import darshankumar from "../assets/reviews/darshankumar.webp";
import drshruthiraj from "../assets/reviews/drshruthiraj.webp";
import drsyedazharahmed from "../assets/reviews/drsyedazharahmed.webp";
import harshitha from "../assets/reviews/harshitha.webp";
import maanika from "../assets/reviews/maanika.webp";
import monica from "../assets/reviews/monica.webp";
import shailaja from "../assets/reviews/shailaja.webp";
import shashank from "../assets/reviews/shashank.webp";
import sivakrishna from "../assets/reviews/sivakrishna.webp";

/**
 * Customer reviews shown on the home page ("Honest Reviews"), as the guest
 * register. Every entry was supplied by the client (Sree Shivani Foods) over
 * WhatsApp on 2026-12-02, with the customer's name, profession and photo, and
 * is published with their permission. They show in this order (client, 2026-12-04: Dr. Azhar Ahmed first, then
 * Dr. Darshan Kumar; the rest in any order). The text is the customer's own words:
 * keep it as sent. Kannada and Telugu reviews stay in the original language.
 *
 * To add one: put a square face photo in src/assets/reviews/, import it here
 * and add an entry. `photo` is optional; without one the card shows only the name
 * and profession (client: no placeholders).
 *
 * Customers can also send their own from the "Add your review" card; those wait
 * for an admin to publish them and then show after these.
 */
export type Review = {
  id?: string; // set on reviews customers sent from the site (src/services/customerReviews.ts)
  name: string;
  role: string; // profession, as the customer gave it (kept to two lines on the card)
  credentials?: string; // further titles, shown at the end of the opened review
  text: string; // paragraphs separated by a blank line
  product?: "Health Mix" | "Ennegayi Premix";
  photo?: string;
  lang?: "kn" | "te"; // the review's language when it is not English
};

export const reviews: Review[] = [
  {
    name: "Prof. Dr. Syed Azhar Ahmed",
    role: "Director, International Office, Garden City University",
    credentials: "Life Member of the Association of Food Scientists & Technologists India (AFSTI, CSIR-CFTRI) and the Nutrition Society of India (ICMR-NIN)",
    product: "Ennegayi Premix",
    photo: drsyedazharahmed,
    text: `Devanagari Ennegayi Premix has retained the traditional taste of North Karnataka-style stuffed brinjal curry, with an appropriate balance of regional spices and the distinctive nutty flavour of the masala. I liked the pleasant aroma of freshly roasted spices, appropriate thickness and smoothness of the gravy.

I am very happy of the concept of Devanagari Ennegayi Premix on maintaining traditional flavour, ingredient quality, consistency and ease of preparation.

Devanagari Ennegayi Premix represents a promising convenience-food concept that will help preserve and popularise the culinary heritage of North Karnataka. Authenticity of taste and quality of ingredients have remained to express the freshness.

I highly recommend this product as it has given me the aesthetics of the original taste of Karnataka.`,
  },
  {
    name: "Dr. Darshan Kumar",
    role: "MBBS, MD",
    product: "Health Mix",
    photo: darshankumar,
    text: "I would definitely suggest my patients diagnosed with diabetes - Devanagari Health Mix, as it has absolutely Zero Sugar. It also deserves to be a part of our regular diet as it is chemical free and suitable for all ages. Its nutritive nature and absence of artificial flavouring agents are what makes it a trustworthy option for our Kid's health.",
  },
  {
    name: "Dr. Shruthi Raj",
    role: "Singer & Emcee",
    product: "Health Mix",
    photo: drshruthiraj,
    text: `We've been having Devanagari Health Mix for breakfast every morning for a year now. My 8-year-old enjoys it so much that he cannot skip it.

I even used it immediately after surgery as part of a diet plan due to its health benefits.`,
  },
  {
    name: "Maanika",
    role: "COO, Suukyi Infotech",
    product: "Health Mix",
    photo: maanika,
    text: `This was my first time trying a product from Devanagari Food Products, and I must say, it was such a pleasant surprise!

The Health Mix is genuinely unique and quite different from the other health mixes I've tried over the years. Honestly, I wasn't expecting the malt to taste this good! I've tried malt powders from several brands before, but nothing has quite matched this one. It stands out, not just in terms of taste but also in the nutritional value and health benefits it offers.

It's lovely to find a product that brings together good taste, nutrition and quality so beautifully. Really happy with my first experience, and I'm sure this is going to be a long-term addition to my pantry. Looking forward to trying more from Devanagari!`,
  },
  {
    name: "ಶೈಲಜ",
    role: "ಗೃಹಿಣಿ",
    product: "Ennegayi Premix",
    photo: shailaja,
    lang: "kn",
    text: "ನಾನು ದೇವನಗರಿ ಎಣ್ಣೆಗಾಯಿ ಪ್ರಿ ಮಿಕ್ಸ್ ಅನ್ನು ಅಮೆಜಾನ್ ನಲ್ಲಿ ತರಿಸಿಕೊಂಡೆ.. ಮನೆಗೆ guests ಬಂದಾಗ ತುಂಬಾ easy ಯಾಗಿ ,ಅತ್ಯಂತ ಕಡಿಮೆ ಸಮಯದಲ್ಲಿ ರುಚಿಯಾದ ಎಣ್ಣೆಗಾಯಿಯನ್ನು ಮಾಡಬಹುದು. ಟೇಸ್ಟ್ ಕೂಡ ತುಂಬ ಚೆನ್ನಾಗಿದೆ. ನನಗೆ ತುಂಬ ಇಷ್ಟವಾಯ್ತು..",
  },
  {
    name: "Harshitha",
    role: "Architect, Spain",
    product: "Health Mix",
    photo: harshitha,
    text: "Devanagari health mix is a wholesome blend with great taste easy to prepare, quick, delicious and an amazing addition to a healthy diet without much efforts. Like that i can quickly prep and have it on my busy days without compensating on my nutrition.",
  },
  {
    name: "Sivakrishna",
    role: "Founder & CEO, Scinetra Forensics Pvt. Ltd., Andhra Pradesh",
    product: "Ennegayi Premix",
    photo: sivakrishna,
    lang: "te",
    text: "ఎప్పుడైనా కర్ణాటక గుర్తొచ్చినప్పుడు, అమెజాన్‌లో దేవనాగరి ఎన్నెగాయి ప్రీమిక్స్ ఆర్డర్ చేసి వండుకుంటాను. అలా వండుకుని తింటున్న ప్రతిసారీ నా కాలేజీ రోజులు, ఆ మధురమైన జ్ఞాపకాలు మళ్లీ కళ్లముందు మెదులుతాయి. కర్ణాటక వంటకాలలో ఒక అసలైన సంప్రదాయ రుచిని చెప్పాలంటే అది ఎన్నెగాయి! ఎన్నెగాయి అంటే దేవనాగరి, దేవనాగరి అంటే ఎన్నెగాయి! నా పాత మధుర జ్ఞాపకాలను మళ్లీ ఆస్వాదించేలా చేసిన దేవనాగరికి హృదయపూర్వక ధన్యవాదాలు!",
  },
  {
    name: "Shashank S K",
    role: "Administrator, Punarutthana Samsthe",
    product: "Health Mix",
    photo: shashank,
    text: "Devanagari health mix is very nice .. easy to cook for bachelors and rich with natural protein and very supportive for the people who are health cautious.",
  },
  {
    name: "ಆನಂದ್ ಗೌಡ ಪಾಟೀಲ್",
    role: "Musician (National awardee)",
    product: "Health Mix",
    photo: anandpatil,
    lang: "kn",
    text: `ದೇವನಗರಿ ಹೆಲ್ತ್ ಮಿಕ್ಸ್ ಪೌಡರ್ ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ.

ಮಕ್ಕಳು ದೊಡ್ಡವರು ಎಲ್ಲರೂ ಕುಡಿಯ ಬಹುದು.

ಉತ್ತಮ ಆರೋಗ್ಯಕ್ಕಾಗಿ ಈ ಪ್ರಾಡಕ್ಟ್ ತುಂಬಾ ಒಳ್ಳೆಯದು.`,
  },
  {
    name: "Monika P",
    role: "Engineering student",
    product: "Health Mix",
    photo: monica,
    text: "Devanagari health mix is a wonderful option for the students like me who stay away from homes and stay in PGs and feel bored with the PG food ... easy to cook .. nice taste .. 😊",
  },
];
