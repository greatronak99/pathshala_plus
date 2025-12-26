
export type AppMode = 'school' | 'college';
export type Language = 'English' | 'Hindi';

export interface InstitutionSettings {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  registrationNo: string;
  affiliationCode?: string; 
  universityAffiliationCode?: string; 
  approvalAuthority?: string; 
  logo: string;
  academicSession: string;
}

export interface ClassSection {
  id: string;
  name: string; 
  sections: string[]; 
  subjects: string[]; 
  optionalSubjects: string[]; 
  streams?: string[]; 
}

export interface FeeInstallment {
  name: string;
  amount: number;
  fromMonth: string;
  toMonth: string;
}

export interface FeeStructure {
  id: string;
  classId: string;
  stream?: string;
  optionalSubjectId?: string; 
  medium: Language | 'Other';
  baseFee: number;
  installments: FeeInstallment[];
}

export interface Student {
  id: string;
  srNo: string;
  admissionNo: string;
  formNo: string;
  registryDate: string;
  applicationType: 'New Admission' | 'Re-Admission' | 'Transfer';
  academicSession: string;
  
  // Personal
  firstName: string;
  lastName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  nationality: string;
  photo: string | null;
  
  // Identity & Socio
  aadhaarNo: string;
  religion: string;
  category: string;
  annualIncome: string;
  minorityStatus: boolean;
  
  // Academic
  targetClass: string;
  section: string;
  stream?: string;
  selectedOptionalSubjects?: string[];
  medium: Language | 'Other';
  rollNo: string;
  prevAcademicStatus: 'Pass' | 'Fail' | 'Appearing';
  
  // Financial - Tuition
  baseAcademicFee: number;
  institutionalDiscount: number;
  scholarship: number;
  carryForwardDues: number;
  arrears: number;
  totalNetDue: number;
  paidAmount: number;

  // Financial - Transportation (Separated as per rules)
  transportTotalFee: number;
  transportPaidAmount: number;
  
  // Parental & Guardian
  fatherName: string;
  fatherContact: string;
  fatherOccupation: string;
  motherName: string;
  motherContact: string;
  motherOccupation: string;
  guardianName: string;
  guardianContact: string;
  guardianRelation: string;
  guardianAddress: string;
  
  // Address
  mobile: string;
  altContact: string;
  resAddress: string;
  corrAddress: string;
  pincode: string;
  state: string;
  district: string;

  // History
  prevInstitution: string;
  lastGrade: string;
  maxMarks: string;
  obtMarks: string;
  resultProfile: string;
  adminRemarks: string;

  status: 'Active' | 'Promoted' | 'Inactive';
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  fatherName: string;
  className: string;
  section: string;
  amount: number;
  mode: 'Cash' | 'Cheque' | 'UPI' | 'Net Banking' | 'Debit Card' | 'Credit Card';
  feeType: 'Tuition' | 'Transportation'; // Mandatory separation
  date: string;
  installments: string[]; 
  receiptNo: string;
  remarks?: string;
}

export interface ContextData {
  students: Student[];
  payments: PaymentRecord[];
  settings: InstitutionSettings;
  classes: ClassSection[];
  fees: FeeStructure[];
}

export interface AppState {
  mode: AppMode;
  language: Language;
  contexts: {
    school: {
      English: ContextData;
      Hindi: ContextData;
    };
    college: {
      English: ContextData;
      Hindi: ContextData;
    };
  };
}
