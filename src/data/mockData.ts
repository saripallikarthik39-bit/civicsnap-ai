import { CivicReport, IssueCategory, Language, Severity } from '../types';

export const SAMPLE_POTHOLE_URL =
  'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=900&q=80';

export const INITIAL_REPORTS: CivicReport[] = [];

export const DEPARTMENT_MAP: Record<IssueCategory, string> = {
  Pothole: 'Roads & Highways Maintenance Office',
  Streetlight: 'Municipal Electrical & Streetlight Office',
  Garbage: 'Sanitation & Solid Waste Management Office',
  'Water Leak': 'Municipal Water Supply & Drainage Board',
  Other: 'General Municipal Grievance Cell',
};

export function generateMockComplaint(
  category: IssueCategory,
  severity: Severity,
  location: string,
  description: string,
  language: Language
): string {
  const loc = location.trim() || '[Road / Street Name]';
  const desc = description.trim() || `${category} issue requiring urgent repair`;
  const dept = DEPARTMENT_MAP[category];

  const templates: Record<Language, string> = {
    English: `To: ${dept}\nSubject: Urgent ${category} Complaint at ${loc} (${severity})\n\nRespected Officer,\nA civic issue has been reported at ${loc}: ${desc}. Kindly inspect the site and assign a repair team to complete the work immediately.\n\nDispatched via CivicSnap AI`,
    Telugu: `కు: ${dept}\nవిషయం: ${loc} వద్ద ${category} సమస్యపై అత్యవసర ఫిర్యాదు (${severity})\n\nమహోదయా,\n${loc} వద్ద "${desc}" సమస్య గుర్తించబడింది. దయచేసి వెంటనే మరమ్మత్తు బృందాన్ని పంపి ఈ పనిని పూర్తి చేయండి.\n\nCivicSnap AI ద్వారా పంపబడింది`,
    Hindi: `प्रति: ${dept}\nविषय: ${loc} पर ${category} की तत्काल शिकायत (${severity})\n\nमहोदय/महोदया,\n${loc} पर "${desc}" की समस्या पाई गई है। कृपया तुरंत मरम्मत टीम भेजकर कार्य पूर्ण कराएं।\n\nCivicSnap AI द्वारा प्रेषित`,
    Tamil: `பெறுநர்: ${dept}\nபொருள்: ${loc} பகுதியில் ${category} அவசர புகார் (${severity})\n\nமதிப்பிற்குரிய அதிகாரி,\n${loc} பகுதியில் "${desc}" பிரச்சினை கண்டறியப்பட்டுள்ளது. உடனடியாக பழுதுபார்க்கும் குழுவை அனுப்பி சரி செய்யவும்.\n\nCivicSnap AI மூலம் அனுப்பப்பட்டது`,
    Kannada: `ಗೆ: ${dept}\nವಿಷಯ: ${loc} ನಲ್ಲಿ ${category} ತುರ್ತು ದೂರು (${severity})\n\nಮಾನ್ಯ ಅಧಿಕಾರಿ,\n${loc} ನಲ್ಲಿ "${desc}" ಸಮಸ್ಯೆ ವರದಿಯಾಗಿದೆ. ದಯವಿಟ್ಟು ತಕ್ಷಣ ದುರಸ್ತಿ ತಂಡವನ್ನು ಕಳುಹಿಸಿ ಕೆಲಸ ಪೂರ್ಣಗೊಳಿಸಿ.\n\nCivicSnap AI ಮೂಲಕ ಕಳುಹಿಸಲಾಗಿದೆ`,
    Malayalam: `ഇതിലേക്ക്: ${dept}\nവിഷയം: ${loc} ഭാഗത്തെ ${category} അടിയന്തര പരാതി (${severity})\n\nബഹുമാനപ്പെട്ട ഉദ്യോഗസ്ഥൻ,\n${loc} എന്ന സ്ഥലത്ത് "${desc}" പ്രശ്നം റിപ്പോർട്ട് ചെയ്തിട്ടുണ്ട്. ദയവായി ഉടൻ അറ്റകുറ്റപ്പണി നടത്തുക.\n\nCivicSnap AI വഴി അയച്ചത്`,
    Marathi: `प्रति: ${dept}\nविषय: ${loc} येथील ${category} बाबत तातडीची तक्रार (${severity})\n\nमहोदय,\n${loc} येथे "${desc}" ही समस्या आढळली आहे. कृपया तात्काळ दुरुस्ती पथक पाठवून काम पूर्ण करावे.\n\nCivicSnap AI द्वारे पाठवले`,
    Bengali: `প্রাপক: ${dept}\nবিষয়: ${loc} এলাকায় ${category} সংক্রান্ত জরুরি অভিযোগ (${severity})\n\nমাননীয় কর্মকর্তা,\n${loc} এলাকায় "${desc}" সমস্যাটি রিপোর্ট করা হয়েছে। অনুগ্রহ করে দ্রুত মেরামতের দল পাঠান।\n\nCivicSnap AI এর মাধ্যমে প্রেরিত`,
    Gujarati: `પ્રતિ: ${dept}\nવિષય: ${loc} ખાતે ${category} અંગે તાત્કાલિક ફરિયાદ (${severity})\n\nસાહેબ,\n${loc} ખાતે "${desc}" ની સમસ્યા નોંધાઈ છે. કૃપા કરીને તાત્કાલિક સમારકામ ટીમ મોકલી કામ પૂર્ણ કરો.\n\nCivicSnap AI દ્વારા મોકલેલ`,
    Spanish: `Para: ${dept}\nAsunto: Reporte urgente de ${category} en ${loc} (${severity})\n\nEstimado funcionario,\nSe ha reportado el siguiente problema en ${loc}: ${desc}. Por favor envíe un equipo de reparación lo antes posible.\n\nEnviado vía CivicSnap AI`,
  };

  return templates[language];
}

export const DEMO_REPORTS: CivicReport[] = [
  {
    id: 'REP-10421',
    category: 'Pothole',
    severity: 'Critical',
    status: 'Dispatched',
    location: 'MG Road, near Benz Circle, Vijayawada',
    lat: 16.5062,
    lng: 80.648,
    description: 'Deep pothole causing traffic slowdown and two-wheeler skids near the junction.',
    complaintLetter: generateMockComplaint(
      'Pothole',
      'Critical',
      'MG Road, near Benz Circle, Vijayawada',
      'Deep pothole causing traffic slowdown and two-wheeler skids near the junction.',
      'English'
    ),
    department: DEPARTMENT_MAP.Pothole,
    language: 'English',
    reportedBy: 'Ananya Rao (ananya.rao@example.com)',
    upvotes: 14,
    createdAt: '18 Dec 2026, 09:15 AM',
  },
  {
    id: 'REP-10422',
    category: 'Streetlight',
    severity: 'Medium',
    status: 'In Progress',
    location: 'Eluru Road, Governorpet, Vijayawada',
    lat: 16.5125,
    lng: 80.631,
    description: 'Four consecutive streetlights not working at night near the bus stop.',
    complaintLetter: generateMockComplaint(
      'Streetlight',
      'Medium',
      'Eluru Road, Governorpet, Vijayawada',
      'Four consecutive streetlights not working at night near the bus stop.',
      'Telugu'
    ),
    department: DEPARTMENT_MAP.Streetlight,
    language: 'Telugu',
    reportedBy: 'Suresh Babu (+91 98480 12345)',
    upvotes: 9,
    createdAt: '18 Dec 2026, 10:40 AM',
  },
  {
    id: 'REP-10423',
    category: 'Water Leak',
    severity: 'Critical',
    status: 'Dispatched',
    location: 'Auto Nagar Main Road, Vijayawada',
    lat: 16.4945,
    lng: 80.6685,
    description: 'Major drinking water pipeline leakage flooding the service lane.',
    complaintLetter: generateMockComplaint(
      'Water Leak',
      'Critical',
      'Auto Nagar Main Road, Vijayawada',
      'Major drinking water pipeline leakage flooding the service lane.',
      'Hindi'
    ),
    department: DEPARTMENT_MAP['Water Leak'],
    language: 'Hindi',
    reportedBy: 'Prakash Sharma (prakash.s@example.com)',
    upvotes: 18,
    createdAt: '18 Dec 2026, 11:20 AM',
  },
  {
    id: 'REP-10424',
    category: 'Garbage',
    severity: 'Medium',
    status: 'Completed',
    location: 'Besant Road Market Entrance, Vijayawada',
    lat: 16.5101,
    lng: 80.6275,
    description: 'Overflowing community dustbin cleared by sanitation team.',
    complaintLetter: generateMockComplaint(
      'Garbage',
      'Medium',
      'Besant Road Market Entrance, Vijayawada',
      'Overflowing community dustbin cleared by sanitation team.',
      'English'
    ),
    department: DEPARTMENT_MAP.Garbage,
    language: 'English',
    reportedBy: 'Kavitha Devi (kavitha@example.com)',
    upvotes: 6,
    createdAt: '17 Dec 2026, 04:10 PM',
  },
  {
    id: 'REP-10425',
    category: 'Other',
    severity: 'Critical',
    status: 'Dispatched',
    location: 'Siddhartha College Road, Moghalrajpuram',
    lat: 16.5018,
    lng: 80.6422,
    description: 'Broken concrete manhole cover creating hazard for pedestrians and students.',
    complaintLetter: generateMockComplaint(
      'Other',
      'Critical',
      'Siddhartha College Road, Moghalrajpuram',
      'Broken concrete manhole cover creating hazard for pedestrians and students.',
      'English'
    ),
    department: DEPARTMENT_MAP.Other,
    language: 'English',
    reportedBy: 'Karthik Saripalli (saripallikarthik39@gmail.com)',
    upvotes: 11,
    createdAt: '18 Dec 2026, 01:05 PM',
  },
  {
    id: 'REP-10426',
    category: 'Pothole',
    severity: 'Low',
    status: 'Completed',
    location: 'Kanaka Durga Flyover Service Road',
    lat: 16.5162,
    lng: 80.6064,
    description: 'Minor asphalt crack patched and leveled by road maintenance crew.',
    complaintLetter: generateMockComplaint(
      'Pothole',
      'Low',
      'Kanaka Durga Flyover Service Road',
      'Minor asphalt crack patched and leveled by road maintenance crew.',
      'English'
    ),
    department: DEPARTMENT_MAP.Pothole,
    language: 'English',
    reportedBy: 'Ravi Kumar (+91 99890 54321)',
    upvotes: 4,
    createdAt: '16 Dec 2026, 02:30 PM',
  },
];
