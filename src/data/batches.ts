export type ExamCategory = "IIT JEE" | "NEET" | "MHT CET";
export type BatchType = "Offline" | "Online" | "Hybrid";

export type Faculty = {
  name: string;
  subject: string;
  experience: string;
  avatar: string;
};

export type Batch = {
  id: string;
  slug: string;
  title: string;
  category: ExamCategory;
  type: BatchType;
  price: number;
  mrp: number;
  duration: string;
  startDate: string;
  schedule: string;
  location: string;
  thumbnail: string;
  tagline: string;
  description: string;
  subjects: string[];
  teachers: Faculty[];
  features: string[];
  outcomes: string[];
  syllabus: { module: string; topics: string[] }[];
  demoVideos: { title: string; provider: "YouTube" | "Vimeo"; url: string }[];
  faqs: { question: string; answer: string }[];
};

export const teachers: Faculty[] = [
  {
    name: "Prof. Aniket Patil",
    subject: "Physics",
    experience: "12+ years, JEE Advanced rank mentor",
    avatar: "AP",
  },
  {
    name: "Dr. Sneha Kulkarni",
    subject: "Biology",
    experience: "NEET specialist, 8k+ learners taught",
    avatar: "SK",
  },
  {
    name: "Prof. Rohan Deshmukh",
    subject: "Mathematics",
    experience: "CET speed strategy and calculus expert",
    avatar: "RD",
  },
  {
    name: "Ms. Kavya Joshi",
    subject: "Chemistry",
    experience: "Organic chemistry and NCERT mastery coach",
    avatar: "KJ",
  },
];

const sharedFaqs = [
  {
    question: "Do I need to register before buying a batch?",
    answer:
      "Yes. Students must create an account and log in before payment so batch access can be granted securely.",
  },
  {
    question: "Will I get recorded lectures?",
    answer:
      "Online and Hybrid batches include recorded lecture access. Offline batches include revision recordings and notes.",
  },
  {
    question: "Is the payment gateway in test mode?",
    answer:
      "The checkout is wired for Cashfree Sandbox/Test flow and stores access records in Firestore after payment simulation.",
  },
];

export const batches: Batch[] = [
  {
    id: "jee-rankers-hybrid-2027",
    slug: "jee-rankers-hybrid-2027",
    title: "JEE Rankers Hybrid Batch 2027",
    category: "IIT JEE",
    type: "Hybrid",
    price: 24999,
    mrp: 39999,
    duration: "12 months",
    startDate: "June 15, 2026",
    schedule: "Mon-Sat, 6:00 PM live + Sunday offline tests",
    location: "Dnyansagar Classes campus + learning app",
    thumbnail:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=85",
    tagline: "Advanced problem solving with classroom discipline and app access.",
    description:
      "A premium JEE Main and Advanced track with hybrid learning, weekly test analytics, mentor intervention, and deep concept revision.",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    teachers: [teachers[0], teachers[2], teachers[3]],
    features: [
      "Offline doubt counters",
      "Live online backup classes",
      "Chapter-wise DPPs and test analytics",
      "Personal mentor review every 15 days",
      "Recorded lecture access for revision",
    ],
    outcomes: ["JEE Main percentile growth", "Advanced problem confidence", "Stronger test temperament"],
    syllabus: [
      { module: "Physics", topics: ["Mechanics", "Electrodynamics", "Modern physics"] },
      { module: "Chemistry", topics: ["Physical chemistry", "Organic reactions", "Inorganic NCERT"] },
      { module: "Mathematics", topics: ["Algebra", "Calculus", "Coordinate geometry"] },
    ],
    demoVideos: [
      { title: "JEE strategy class", provider: "YouTube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
      { title: "Calculus speed demo", provider: "Vimeo", url: "https://vimeo.com/76979871" },
    ],
    faqs: sharedFaqs,
  },
  {
    id: "neet-ncert-online-2027",
    slug: "neet-ncert-online-2027",
    title: "NEET NCERT Mastery Online Batch",
    category: "NEET",
    type: "Online",
    price: 17999,
    mrp: 28999,
    duration: "10 months",
    startDate: "June 22, 2026",
    schedule: "Daily live classes, 7:00 PM",
    location: "Dnyansagar learning app",
    thumbnail:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85",
    tagline: "NCERT-first biology, chemistry, and physics prep for NEET.",
    description:
      "A structured online NEET program with daily live sessions, NCERT line-by-line practice, test discussion rooms, and doubt resolution.",
    subjects: ["Biology", "Chemistry", "Physics"],
    teachers: [teachers[1], teachers[3], teachers[0]],
    features: [
      "Daily live lectures",
      "NCERT marked notes and PDF sheets",
      "Full syllabus mock tests",
      "Recorded lecture library",
      "Doubt support on WhatsApp",
    ],
    outcomes: ["NCERT retention", "Biology accuracy", "Physics confidence"],
    syllabus: [
      { module: "Biology", topics: ["Human physiology", "Genetics", "Ecology"] },
      { module: "Chemistry", topics: ["Mole concept", "Chemical bonding", "Organic basics"] },
      { module: "Physics", topics: ["Kinematics", "Optics", "Current electricity"] },
    ],
    demoVideos: [
      { title: "Biology memory map", provider: "YouTube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
      { title: "NEET physics demo", provider: "Vimeo", url: "https://vimeo.com/76979871" },
    ],
    faqs: sharedFaqs,
  },
  {
    id: "cet-offline-target-2026",
    slug: "cet-offline-target-2026",
    title: "MHT CET Target Offline Batch",
    category: "MHT CET",
    type: "Offline",
    price: 14999,
    mrp: 22999,
    duration: "6 months",
    startDate: "June 8, 2026",
    schedule: "Mon-Sat, 5:30 PM at campus",
    location: "Dnyansagar Classes offline center",
    thumbnail:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    tagline: "Classroom speed practice for Maharashtra CET aspirants.",
    description:
      "A campus-first CET batch with board-synced teaching, rapid practice cycles, offline tests, and teacher-led paper solving.",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    teachers: [teachers[2], teachers[3], teachers[0]],
    features: [
      "Offline classroom sessions",
      "Printed practice sheets",
      "Weekly CET pattern tests",
      "Board exam alignment",
      "Parent progress updates",
    ],
    outcomes: ["Faster solving", "CET formula recall", "Higher mock consistency"],
    syllabus: [
      { module: "CET Physics", topics: ["Waves", "Thermodynamics", "Semiconductors"] },
      { module: "CET Chemistry", topics: ["Solutions", "Electrochemistry", "Biomolecules"] },
      { module: "CET Maths", topics: ["Differentiation", "Vectors", "Probability"] },
    ],
    demoVideos: [
      { title: "CET speed solving", provider: "YouTube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
      { title: "Maths mock analysis", provider: "Vimeo", url: "https://vimeo.com/76979871" },
    ],
    faqs: sharedFaqs,
  },
  {
    id: "neet-hybrid-repeaters-2027",
    slug: "neet-hybrid-repeaters-2027",
    title: "NEET Repeaters Hybrid Batch",
    category: "NEET",
    type: "Hybrid",
    price: 21999,
    mrp: 34999,
    duration: "11 months",
    startDate: "July 1, 2026",
    schedule: "Alternate offline tests + live concept classes",
    location: "Campus and learning app",
    thumbnail:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=85",
    tagline: "A repeater-focused NEET system with accountability.",
    description:
      "Built for repeaters who need disciplined revision, strong test review, and focused support around weak chapters.",
    subjects: ["Biology", "Physics", "Chemistry"],
    teachers: [teachers[1], teachers[0], teachers[3]],
    features: [
      "Repeater-specific revision map",
      "Offline full-length tests",
      "Daily app assignments",
      "Mentor calls after every mock",
      "Recorded crash revision",
    ],
    outcomes: ["Score recovery", "Reduced negative marking", "Stronger revision discipline"],
    syllabus: [
      { module: "Revision Sprint", topics: ["NCERT biology", "High-yield chemistry", "Formula physics"] },
      { module: "Testing", topics: ["Full mocks", "Error notebooks", "Time split drills"] },
    ],
    demoVideos: [
      { title: "Repeater planning session", provider: "YouTube", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    ],
    faqs: sharedFaqs,
  },
];

export function getBatchBySlug(slug: string) {
  return batches.find((batch) => batch.slug === slug);
}

export function getBatchById(id: string) {
  return batches.find((batch) => batch.id === id);
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}
