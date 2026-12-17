import { CivicReport, IssueCategory, Language, Severity } from '../types';

export const SAMPLE_POTHOLE_URL =
  'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=900&q=80';

export const INITIAL_REPORTS: CivicReport[] = [
  {
    id: 'rep-101',
    category: 'Pothole',
    severity: 'Critical',
    status: 'Reported',
    location: 'MG Road, near Benz Circle, Vijayawada',
    lat: 16.5062,
    lng: 80.648,
    description: 'Deep pothole in the middle lane causing two-wheelers to swerve.',
    upvotes: 14,
    createdAt: '2 hours ago',
    sourceLabel: 'Community-Supported',
  },
  {
    id: 'rep-102',
    category: 'Streetlight',
    severity: 'Medium',
    status: 'In Progress',
    location: 'Eluru Road, Opposite Bus Stop',
    lat: 16.5125,
    lng: 80.6321,
    description: 'Three consecutive streetlights have been off since last night.',
    upvotes: 9,
    createdAt: '1 day ago',
    sourceLabel: 'AI-Assisted',
  },
  {
    id: 'rep-103',
    category: 'Garbage',
    severity: 'Medium',
    status: 'Reported',
    location: 'Patamata High School Lane',
    lat: 16.4981,
    lng: 80.6592,
    description: 'Overflowing community bin blocking half the pedestrian footpath.',
    upvotes: 7,
    createdAt: '3 hours ago',
    sourceLabel: 'Community-Supported',
  },
  {
    id: 'rep-104',
    category: 'Water Leak',
    severity: 'Low',
    status: 'Resolved',
    location: 'Governorpet, 4th Cross Street',
    lat: 16.5142,
    lng: 80.625,
    description: 'Minor pipeline leak repaired by municipal water board.',
    upvotes: 5,
    createdAt: '3 days ago',
    sourceLabel: 'Resolved by Admin',
  },
];

export function generateMockComplaint(
  category: IssueCategory,
  severity: Severity,
  location: string,
  description: string,
  language: Language
): string {
  const loc = location.trim() || '[Insert Street / Area Name]';
  const desc = description.trim() || `a ${category.toLowerCase()} issue requiring attention`;

  if (language === 'Telugu') {
    return `గౌరవనీయులైన మున్సిపల్ కమిషనర్ గారికి,

విషయం: ${loc} వద్ద ${category} సమస్యపై అత్యవసర ఫిర్యాదు (తీవ్రత: ${severity})

మహోదయా,
${loc} ప్రాంతంలో "${desc}" సమస్య ఉన్నట్లు మా దృష్టికి వచ్చింది. దీనివల్ల స్థానికులు మరియు ప్రయాణికులు తీవ్ర ఇబ్బందులు ఎదుర్కొంటున్నారు. దయచేసి సంబంధిత అధికారులను పంపి, ఈ సమస్యను త్వరగా పరిష్కరించాలని కోరుతున్నాము.

ఇట్లు,
బాధ్యతాయుత పౌరుడు`;
  }

  if (language === 'Hindi') {
    return `प्रति, माननीय नगर आयुक्त,

विषय: ${loc} पर ${category} की समस्या के संबंध में शिकायत (गंभीरता: ${severity})

महोदय/महोदया,
मैं आपका ध्यान ${loc} में मौजूद इस समस्या की ओर दिलाना चाहता/चाहती हूँ: "${desc}"। इससे आम नागरिकों और यात्रियों को काफी असुविधा हो रही है और सुरक्षा का खतरा भी है। कृपया संबंधित विभाग को शीघ्र कार्रवाई करने का निर्देश दें।

भवदीय,
एक जागरूक नागरिक`;
  }

  return `To,
The Municipal Commissioner,

Subject: Urgent Complaint Regarding ${category} Issue at ${loc} (Suggested Severity: ${severity})

Respected Sir/Madam,

I am writing to bring to your kind attention a civic issue observed at ${loc}: ${desc}. This issue poses an inconvenience and potential safety risk to residents and commuters in the area.

I kindly request the concerned department to inspect the location and take necessary action to resolve this at the earliest.

Sincerely,
A Concerned Citizen`;
}
