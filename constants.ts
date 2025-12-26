
import { AppState, InstitutionSettings, ClassSection, Student, PaymentRecord, ContextData } from './types';

const createDefaultSettings = (name: string, affiliation: string = ''): InstitutionSettings => ({
  name,
  email: 'info@edu-erp.com',
  phone: '9214453953',
  website: 'www.edu-erp.in',
  address: 'Institution Campus, Rajasthan',
  registrationNo: 'REG-2025-001',
  affiliationCode: affiliation,
  logo: 'https://picsum.photos/200/200?random=' + Math.floor(Math.random() * 100),
  academicSession: '2025-26',
});

const emptyContext = (name: string, affiliation: string = ''): ContextData => ({
  students: [],
  payments: [],
  settings: createDefaultSettings(name, affiliation),
  classes: [],
  fees: []
});

// Mock data for School English
const schoolEngClasses: ClassSection[] = [
  // Fixed: Added mandatory 'optionalSubjects' property
  { id: 'c1', name: 'Class 1', sections: ['A', 'B'], subjects: ['English', 'Hindi', 'Mathematics'], optionalSubjects: [] },
  // Fixed: Added mandatory 'optionalSubjects' property
  { id: 'c11', name: 'Class 11', sections: ['A'], streams: ['Science', 'Commerce'], subjects: ['English Core'], optionalSubjects: [] },
];

const schoolEngStudents: Student[] = [
  {
    id: 'STU-ENG-001',
    srNo: 'SR-101',
    admissionNo: 'ADM-101',
    formNo: 'F-101',
    registryDate: '2025-01-15',
    applicationType: 'New Admission',
    academicSession: '2025-26',
    firstName: 'John',
    lastName: 'Doe',
    dob: '2018-05-12',
    gender: 'Male',
    bloodGroup: 'A+',
    nationality: 'Indian',
    photo: null,
    aadhaarNo: '112233445566',
    religion: 'Other',
    category: 'General',
    annualIncome: '500000',
    minorityStatus: false,
    targetClass: 'Class 1',
    section: 'A',
    medium: 'English',
    rollNo: '01',
    prevAcademicStatus: 'Pass',
    baseAcademicFee: 20000,
    institutionalDiscount: 0,
    scholarship: 0,
    carryForwardDues: 0,
    arrears: 0,
    totalNetDue: 20000,
    paidAmount: 5000,
    // Fix: Added missing transportation fee properties
    transportTotalFee: 0,
    transportPaidAmount: 0,
    fatherName: 'Robert Doe',
    fatherContact: '9998887770',
    fatherOccupation: 'Business',
    motherName: 'Sarah Doe',
    motherContact: '9998887771',
    motherOccupation: 'Homemaker',
    guardianName: '',
    guardianContact: '',
    guardianRelation: '',
    guardianAddress: '',
    mobile: '9998887770',
    altContact: '',
    resAddress: 'English Campus Lane',
    corrAddress: 'English Campus Lane',
    pincode: '302001',
    state: 'Rajasthan',
    district: 'Jaipur',
    prevInstitution: '',
    lastGrade: '',
    maxMarks: '',
    obtMarks: '',
    resultProfile: '',
    adminRemarks: '',
    status: 'Active'
  }
];

export const INITIAL_STATE: AppState = {
  mode: 'school',
  language: 'English',
  contexts: {
    school: {
      English: {
        students: schoolEngStudents,
        payments: [],
        settings: createDefaultSettings('Rana Royals English School', 'AFF-ENG-123'),
        classes: schoolEngClasses,
        fees: [
          {
            id: 'FEE-ENG-C1',
            classId: 'Class 1',
            // Fixed: Removed 'section' property as it is not part of FeeStructure type
            medium: 'English',
            baseFee: 20000,
            installments: [
              { name: 'Installment 1', amount: 10000, fromMonth: 'April', toMonth: 'June' },
              { name: 'Installment 2', amount: 10000, fromMonth: 'July', toMonth: 'September' }
            ]
          }
        ]
      },
      Hindi: {
        students: [],
        payments: [],
        settings: createDefaultSettings('राणा रॉयल्स हिंदी स्कूल', 'AFF-HIN-456'),
        classes: [
          // Fixed: Added mandatory 'optionalSubjects' property
          { id: 'h1', name: 'कक्षा 1', sections: ['अ', 'ब'], subjects: ['हिंदी', 'गणित', 'अंग्रेजी'], optionalSubjects: [] }
        ],
        fees: []
      }
    },
    college: {
      English: emptyContext('Rana Royals English College', 'UNI-ENG-789'),
      Hindi: emptyContext('राणा रॉयल्स हिंदी कॉलेज', 'UNI-HIN-012')
    }
  }
};
