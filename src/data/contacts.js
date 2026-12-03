// Emergency contacts, compiled from official UP Diliman pages (OVCCA / UPD directory of emergency
// hotlines and the iskomunidad "Emergency Nos." page). Numbers change, so the UI tells people to
// verify them. Where no campus-specific number could be found, we say so instead of guessing.

const TRUNK = '+63289818500'; // UP Diliman trunkline (02) 8981-8500

// A local extension is dialled as the trunkline, a pause (comma), then the extension.
const local = (ext) => `${TRUNK},${ext}`;

export const CONTACTS = [
  {
    id: 'medical',
    icon: 'medical',
    tone: 'green',
    name: { en: 'Medical Assistance', fil: 'Tulong Medikal' },
    unit: {
      en: 'UP Health Service Emergency Room, open 24 hours',
      fil: 'Emergency Room ng UP Health Service, bukas 24 oras',
    },
    numbers: [
      { label: { en: 'Emergency Room', fil: 'Emergency Room' }, display: '(02) 8981-8500 loc. 111', dial: local(111) },
      { label: { en: 'Ambulance', fil: 'Ambulansya' }, display: '(02) 8981-8500 loc. 110', dial: local(110) },
      { label: { en: 'Direct line', fil: 'Direktang linya' }, display: '(02) 8928-3608', dial: '+63289283608' },
    ],
  },
  {
    id: 'fire',
    icon: 'fire',
    tone: 'maroon',
    name: { en: 'Fire Brigade', fil: 'Bumbero' },
    unit: {
      en: 'UP Diliman Fire Station and BFP Quezon City',
      fil: 'UP Diliman Fire Station at BFP Quezon City',
    },
    numbers: [
      { label: { en: 'UPD Fire Station', fil: 'UPD Fire Station' }, display: '(02) 8981-8500 loc. 115', dial: local(115) },
      { label: { en: 'BFP Quezon City', fil: 'BFP Quezon City' }, display: '(02) 8928-8363', dial: '+63289288363' },
      { label: { en: 'BFP Quezon City', fil: 'BFP Quezon City' }, display: '(02) 8924-1922', dial: '+63289241922' },
    ],
  },
  {
    id: 'police',
    icon: 'police',
    tone: 'maroon',
    name: { en: 'Law Enforcement', fil: 'Pulisya' },
    unit: {
      en: 'UP Diliman Police, Public Safety and Security Office',
      fil: 'UP Diliman Police, Public Safety and Security Office',
    },
    numbers: [
      { label: { en: 'UP Diliman Police', fil: 'UP Diliman Police' }, display: '(02) 8928-3615', dial: '+63289283615' },
      { label: { en: 'Trunkline', fil: 'Trunkline' }, display: '(02) 8981-8500 loc. 113', dial: local(113) },
      { label: { en: 'Security Helpline', fil: 'Security Helpline' }, display: '0917 597 1984', dial: '+639175971984' },
    ],
  },
  {
    id: 'bomb',
    icon: 'bomb',
    tone: 'maroon',
    name: { en: 'Bomb Squad', fil: 'Bomb Squad' },
    unit: {
      en: 'No separate campus line is listed. Call the UP Diliman Police or 911; they coordinate bomb disposal units.',
      fil: 'Walang hiwalay na linya sa kampus. Tumawag sa UP Diliman Police o 911; sila ang makikipag-ugnayan sa bomb disposal unit.',
    },
    numbers: [
      { label: { en: 'UP Diliman Police', fil: 'UP Diliman Police' }, display: '(02) 8928-3615', dial: '+63289283615' },
      { label: { en: 'National emergency', fil: 'Pambansang emergency' }, display: '911', dial: '911' },
    ],
  },
  {
    id: 'redcross',
    icon: 'redcross',
    tone: 'maroon',
    name: { en: 'Red Cross', fil: 'Red Cross' },
    unit: { en: 'Philippine Red Cross national hotline', fil: 'Pambansang hotline ng Philippine Red Cross' },
    numbers: [{ label: { en: 'Hotline', fil: 'Hotline' }, display: '143', dial: '143' }],
  },
  {
    id: 'national',
    icon: 'national',
    tone: 'blue',
    name: { en: 'National Emergency Hotline', fil: 'Pambansang Emergency Hotline' },
    unit: { en: 'Police, fire and medical emergencies anywhere in the Philippines', fil: 'Pulis, bumbero at medikal na emergency saanman sa Pilipinas' },
    numbers: [{ label: { en: 'Emergency', fil: 'Emergency' }, display: '911', dial: '911' }],
  },
  {
    id: 'psych',
    icon: 'psych',
    tone: 'blue',
    name: { en: 'Psychological Support', fil: 'Suportang Sikolohikal' },
    unit: {
      en: 'UP Psychological Services (not an emergency line)',
      fil: 'UP Psychological Services (hindi emergency line)',
    },
    numbers: [{ label: { en: 'PsycServ', fil: 'PsycServ' }, display: '0916 757 3157', dial: '+639167573157' }],
  },
];

export const CONTACT_SOURCES = [
  { label: 'UPD Directory of Emergency Hotlines and Essential Services', url: 'https://upd.edu.ph/wp-content/uploads/2020/03/UPD-Directory-of-Emergency-Hotlines-and-Essential-Services.pdf' },
  { label: 'UP Diliman Emergency Nos. (iskomunidad)', url: 'https://iskomunidad.upd.edu.ph/index.php/Emergency_Nos.' },
  { label: 'UP Health Service (OVCCA)', url: 'https://ovcca.upd.edu.ph/services/up-health-service' },
  { label: 'UP Diliman Police (iskomunidad)', url: 'https://iskomunidad.upd.edu.ph/index.php/UP_Diliman_Police' },
];
