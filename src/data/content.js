export const EVENT = {
  company: 'Moledecc Transformation Ventures Limited',
  shortName: 'Moledecc',
  title: 'Official Inauguration Ceremony',
  tagline: 'Molding Leaders, Developing Capacity, Impacting Communities and Lives',
  dateISO: '2027-02-27T10:00:00+03:00',
  dateLabel: 'Saturday, 27 February 2027',
  timeLabel: '10:00 a.m. EAT',
  venue: 'ACK Mombasa Memorial Cathedral',
  city: 'Mombasa, Kenya',
  currency: 'KSh',
  salesOpen: true,
  salesDeadline: '26 February 2027, 11:59 p.m.',
  bookingFee: 50,
  maxPerBooking: 10,
  capacity: 800, // shared venue pool — all categories draw from this
  ceo: 'Revd Canon Richard Otieno',
  book: {
    title: 'From the Valley to the Pulpit',
    cover: '/images/cover-book.png',
    blurb:
      'A story of a man who endured years of hardship as preparation for ministry — and the leadership lessons learnt along the way.',
  },
  contact: {
    email: 'moledeccleadership@gmail.com',
    phone: '0723 463 564',
    whatsapp: '0723 463 564',
    rsvp: [
      { name: 'Mr. Emmanuel Ochieng', role: 'Board Chairman', phone: '0726 533 403' },
      { name: 'Mr. Felix Nyambu', role: 'Event Planning Chairman', phone: '0722 682 798' },
      { name: 'Revd Canon Richard Otieno', role: 'Founder & CEO', phone: '0723 463 564' },
    ],
  },
}

export const HERO_SLIDES = [
  '/images/street.jpeg',
  '/images/transform.png',
  '/images/card.jpeg',
]

export const TICKET_CATEGORIES = [
  {
    id: 'standard',
    name: 'Standard',
    price: 500,
    seatsPerUnit: 1,
    seatLimit: null, // no cap — draws from the shared venue pool
    accent: 'brand',
    tag: 'General Admission',
    benefits: [
      'General admission to the inauguration ceremony',
      'Access to the full launch programme',
      'Commemorative event programme',
      'Refreshments during the networking session',
    ],
  },
  {
    id: 'vip',
    name: 'VIP',
    price: 1000,
    seatsPerUnit: 1,
    seatLimit: 200, // directors' cap within the shared pool
    accent: 'gold',
    tag: 'Priority Experience',
    benefits: [
      'Everything in Standard',
      'Priority reserved seating near the front',
      'Signed programme and VIP souvenir pack',
      'VIP reception and photo session with the Board',
    ],
  },
  {
    id: 'group',
    name: 'Group of 10',
    price: 5000,
    seatsPerUnit: 10,
    maxUnits: 1, // one group booking admits exactly 10 guests
    seatLimit: null,
    accent: 'emerald',
    tag: 'Delegations & Teams',
    benefits: [
      'Admits exactly 10 guests under one reference',
      'Individual QR code for every group member',
      'Check in together or separately at the door',
      'Reserved group seating where available',
      'All Standard benefits included',
    ],
  },
]

// Merchandise sold through the same checkout — no venue seat, no admission QR.
export const BOOK_PRODUCT = {
  id: 'book',
  name: 'From the Valley to the Pulpit',
  price: 1000,
  seatsPerUnit: 0,
  seatLimit: null,
  accent: 'gold',
  tag: 'Book launch',
}

export const JOURNEY = [
  {
    year: '2007',
    title: 'A word at Makadara Grounds',
    text: 'It began as a simple habit — taking a car to be cleaned by the car wash boys at Makadara Grounds, Mombasa. Then came the challenge that changed everything: “Why not start a ministry to these boys?”',
  },
  {
    year: 'The first seeds',
    title: 'One boy at a time',
    text: 'Starting with what was at hand — awards, small talks and encouragement — lives began to change, one boy at a time.',
  },
  {
    year: 'Doors open',
    title: 'Ministry in the workplace',
    text: 'Invitations followed to pray with Safaricom employees across all Mombasa branches every month. There, a deeper need became clear — workers hungry for encouragement, mentorship and prayer.',
  },
  {
    year: 'A team forms',
    title: 'Professionals join the vision',
    text: 'The work grew beyond one person. Friends — teachers, counsellors, managers, finance experts — were drawn in to serve alongside.',
  },
  {
    year: 'Wider reach',
    title: 'Schools, forums & mentorship',
    text: 'Speaking engagements in schools, staff mentorship programmes, capacity building sessions and student forums such as those at SOS Schools.',
  },
  {
    year: 'Community impact',
    title: 'Pro bono service & conferences',
    text: 'Online forums addressing socio-economic, political, gender and mental-health issues — then physical conferences. The feedback was overwhelming: lives were being transformed.',
  },
  {
    year: 'Global family',
    title: 'Associate Members worldwide',
    text: 'A commitment to recruit professionals as Associate Members locally and abroad — honoured with a growing network across the globe.',
  },
  {
    year: 'Seven years',
    title: 'MOLEDECC Initiative institutionalised',
    text: 'The vision was structured as the MOLEDECC Leadership and Transformational Development Initiative, operating under that name for seven years.',
  },
  {
    year: 'Incorporated',
    title: 'A legal entity is born',
    text: 'The Government of Kenya issued a Certificate of Incorporation, advising the new name — MOLEDECC TRANSFORMATION VENTURES LIMITED — with a Board of Directors providing oversight. The Executive Director became Chief Executive Officer.',
  },
  {
    year: '27 Feb 2027',
    title: 'The Official Inauguration',
    text: 'At ACK Mombasa Memorial Cathedral, the Board is unveiled and the CEO launches his book, “From the Valley to the Pulpit.” You are invited.',
  },
]

export const SERVICES = [
  {
    title: 'Leadership Development',
    text: 'Forming principled leaders through structured training and character formation.',
    icon: 'compass',
  },
  {
    title: 'Capacity Building',
    text: 'Equipping teams and institutions with skills, systems and confidence to grow.',
    icon: 'layers',
  },
  {
    title: 'Community Transformation',
    text: 'Grassroots initiatives that uplift communities and restore dignity.',
    icon: 'globe',
  },
  {
    title: 'Mentorship & Coaching',
    text: 'Walking with individuals and staff teams toward clarity and excellence.',
    icon: 'users',
  },
  {
    title: 'Transformational Talks & Conferences',
    text: 'Gatherings that challenge mindsets and spark lasting change.',
    icon: 'mic',
  },
  {
    title: 'Institutional Documentation & Research',
    text: 'Helping organisations capture knowledge, policy and practice rigorously.',
    icon: 'book',
  },
]

export const BOARD = [
  { name: 'Emmanuel Ochieng', role: 'Board Chairman', photo: '/images/emmanuel.jpeg' },
  { name: 'Lucy Nyambura', role: 'Vice Chairperson', photo: '/images/lucy(2).png' },
  { name: 'Revd Canon Richard Otieno', role: 'Chief Executive Officer', photo: '/images/otieno(2).png' },
  { name: 'Annie Komora', role: 'Board Secretary', photo: '/images/komora.jpeg' },
  { name: 'Peninah Mwenda', role: 'Finance Director', photo: '/images/peninah2.jpeg' },
  { name: 'Florence Nyambu', role: 'Partnership & Resource Mobilization Lead', photo: '/images/nyambu.jpeg' },
  { name: "Fredrick Akong'o", role: 'Strategy Advisor', photo: '/images/fredrick.jpeg' },
  { name: 'Judy Kiongo', role: 'Communication & Media', photo: '/images/kiongo-passport.png' },
  { name: 'Caroline Maina', role: 'Programs Lead', photo: '/images/caroline.jpeg' },
]

export const GUESTS = [
  { name: 'Rt. Rev. Dr. Alphonce Mwaro Baya', role: 'Chief Guest', photo: '/images/baya.jpg' },
  { name: 'Archbishop Martin Kivuva Musonde', role: 'Archbishop, Catholic Diocese of Mombasa', photo: '/images/kivuva.jpg' },
  { name: 'HE. Abdulswamad Shariff Nassir', role: 'Governor, Mombasa County', photo: '/images/shariff.jpg' },
  { name: 'Hon. DG. Francis Thoya', role: 'Deputy Governor, Mombasa County', photo: '/images/thoya.jpg' },
  { name: 'Rt. Rev. Dr. Reuben Katite', role: 'Bishop, ACK Malindi Diocese', photo: '/images/reuben.jpg' },
  { name: 'Hon. Flora Chibule', role: 'Deputy Governor, Kilifi County', photo: '/images/chibule.jpg' },
  { name: 'Hon. Owen Baya', role: 'MP, Kilifi North Constituency', photo: '/images/owen.jpg' },
  { name: 'Hon. Sen. Hassan Omar', role: 'MP, EALA', photo: '/images/hassano.jpg' },
  { name: 'Rt. Rev. Dr. Samson Mwaluda', role: 'Bishop Emeritus, ACK Taita Taveta Diocese', photo: '/images/mwaluda(2).png' },
  { name: 'Revd Canon Richard Otieno', role: 'Chief Executive Officer', photo: '/images/otieno(2).png' },
  { name: 'Ven. Dr. Simon Oriedo, HSC', role: 'Chief Book Reviewer', photo: '/images/simon(2).png' },
  { name: 'Dr. Eric Katana', role: 'CEO, Bandari Maritime Academy', photo: '/images/katana.jpg' },
  { name: 'Prof. Laila Uweso Abubakar', role: 'Vice-Chancellor, Technical University of Mombasa', photo: '/images/laila.jpg' },
]

export const PROGRAM = [
  { time: '10:00–10:10', item: 'Arrival, registration and seating' },
  { time: '10:10–10:15', item: 'Processional hymn and entrance of clergy, bishops and dignitaries' },
  { time: '10:15–10:25', item: 'Opening prayers, welcome and introduction' },
  { time: '10:25–10:40', item: 'Scripture readings, hymn and sermon' },
  { time: '10:40–10:55', item: 'Thanksgiving and formal inauguration of the company' },
  { time: '10:55–11:10', item: 'Unveiling and dedication of the Board of Directors' },
  { time: '11:10–11:20', item: 'Special prayers for the CEO and family' },
  { time: '11:20–11:30', item: 'Speeches by the Event Planning Chair, the Board Chairman and CEO' },
  { time: '11:30–12:00', item: 'Official launch of “From the Valley to the Pulpit”' },
  { time: '12:00–12:15', item: 'Selected goodwill messages' },
  { time: '12:15–12:25', item: 'Corporate dedication, final prayers and blessing' },
  { time: '12:25–12:35', item: 'Closing hymn and recessional' },
  { time: '12:35–1:30', item: 'Photography, book signing, refreshments and fellowship' },
]

export const FAQS = [
  {
    q: 'How do I order a copy of the book?',
    a: 'Choose “Buy the book” on this site, pick the number of copies you want (up to 10 per order) and complete checkout. Payment is by M-Pesa — enter your Safaricom number, approve the STK push on your phone, and your order is confirmed instantly.',
  },
  {
    q: 'When and how do I receive my book?',
    a: 'Copies are collected at the book signing during the inauguration — 12:35–1:30 p.m. at ACK Mombasa Memorial Cathedral. Your order confirmation, sent to your email, carries the reference you show at collection.',
  },
  {
    q: 'Can I buy copies for others?',
    a: 'Yes — you can order up to 10 copies in a single order. Just tell us who the books are for during registration, or collect them all yourself at the signing.',
  },
  {
    q: 'I lost my order confirmation. What do I do?',
    a: 'Use the “Find my order” option on this site with your email and phone number, or contact the events team and they will resend your confirmation.',
  },
  {
    q: 'What is the refund policy?',
    a: 'Unopened copies may be returned for a refund up to 14 days before the event. If you believe you were charged incorrectly, contact the events team with your order reference.',
  },
]
