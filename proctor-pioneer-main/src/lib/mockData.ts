import { Question } from './api';

// Common aptitude questions for all technologies
const aptitudeQuestions: Question[] = [
  {
    id: 1,
    question: 'A shopkeeper offers a 20% discount on an item priced at ₹1500. What is the selling price?',
    options: ['1200', '1250', '1300', '1350'],
    correctAnswer: 0,
  },
  {
    id: 2,
    question: 'If 4 men can complete a task in 12 days, how long will 6 men take (work efficiency same)?',
    options: ['6 days', '8 days', '10 days', '12 days'],
    correctAnswer: 1,
  },
  {
    id: 3,
    question: 'What is the simple interest on ₹5000 at 8% per annum for 2 years?',
    options: ['600', '700', '800', '900'],
    correctAnswer: 2,
  },
  {
    id: 4,
    question: 'A sum becomes ₹720 in 2 years at 10% simple interest. What is the principal?',
    options: ['550', '600', '650', '700'],
    correctAnswer: 1,
  },
  {
    id: 5,
    question: 'Solve: √144 + √81 = ?',
    options: ['12', '15', '21', '18'],
    correctAnswer: 2,
  },
  {
    id: 6,
    question: 'A train 200 m long crosses a pole in 10 seconds. What is its speed?',
    options: ['20 m/s', '25 m/s', '18 m/s', '15 m/s'],
    correctAnswer: 0,
  },
  {
    id: 7,
    question: 'Ratio of boys to girls is 5:7. If total students = 96, number of boys = ?',
    options: ['35', '40', '45', '50'],
    correctAnswer: 1,
  },
  {
    id: 8,
    question: 'A box has 5 red, 3 blue and 2 green balls. Probability of picking a blue ball?',
    options: ['1/5', '3/10', '3/8', '1/3'],
    correctAnswer: 1,
  },
  {
    id: 9,
    question: 'Find the next number: 3, 6, 12, 24, ?',
    options: ['36', '46', '48', '50'],
    correctAnswer: 2,
  },
  {
    id: 10,
    question: 'If A = 1, B = 3, C = 5, D = 7 ... then J = ?',
    options: ['15', '17', '19', '21'],
    correctAnswer: 2,
  },
  {
    id: 11,
    question: 'Statements: All roses are flowers. Some flowers fade quickly. Conclusion: Some roses fade quickly.',
    options: ['Only 1', 'Only 2', 'Both', 'None'],
    correctAnswer: 3,
  },
  {
    id: 12,
    question: 'In a code language, CAT = 24. DOG = 21. What is BAT = ?',
    options: ['17', '18', '19', '20'],
    correctAnswer: 2,
  },
  {
    id: 13,
    question: 'Which one is different?',
    options: ['Square', 'Rectangle', 'Triangle', 'Cube'],
    correctAnswer: 3,
  },
  {
    id: 14,
    question: 'If "+" means "×", "–" means "+", "×" means "–", then solve: 10 + 5 – 2 × 1',
    options: ['13', '15', '18', '20'],
    correctAnswer: 0,
  },
  {
    id: 15,
    question: 'A student scored 80, 75, 90, and 85 in four tests. What is the average?',
    options: ['80', '82.5', '83', '85'],
    correctAnswer: 1,
  },
  {
    id: 16,
    question: 'A pie chart shows that 40% of expenses are on rent. If total expenses = ₹20,000, rent = ?',
    options: ['6000', '7000', '8000', '9000'],
    correctAnswer: 2,
  },
  {
    id: 17,
    question: 'A quantity increases from 500 to 650. What is the percentage increase?',
    options: ['20%', '25%', '30%', '35%'],
    correctAnswer: 2,
  },
  {
    id: 18,
    question: 'Choose the correct spelling:',
    options: ['Accomodate', 'Accommodate', 'Acomodate', 'Acommmodate'],
    correctAnswer: 1,
  },
  {
    id: 19,
    question: 'Fill in the blank: She is very good ___ mathematics.',
    options: ['in', 'at', 'on', 'with'],
    correctAnswer: 1,
  },
  {
    id: 20,
    question: 'Find the synonym of "Benevolent":',
    options: ['Cruel', 'Kind', 'Lazy', 'Weak'],
    correctAnswer: 1,
  },
];

// Mock questions - same for all technologies
export const mockQuestions: Record<string, Question[]> = {
  JavaScript: aptitudeQuestions,
  Python: aptitudeQuestions,
  Java: aptitudeQuestions,
  React: aptitudeQuestions,
  'Node.js': aptitudeQuestions,
  'Data Science': aptitudeQuestions,
};

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock OTP storage (in real app this would be on backend)
const mockOTPStore: Record<string, { phone: string; email: string }> = {};

export const mockAPI = {
  register: async (data: any) => {
    await delay(500);
    
    // Check if user already completed test
    const completedUsers = JSON.parse(localStorage.getItem('completedUsers') || '[]');
    const userKey = `${data.phone}-${data.email}`;
    
    if (completedUsers.includes(userKey)) {
      throw new Error('You have already completed the test with this phone number and email. Please use different credentials.');
    }
    
    // Generate mock OTPs
    mockOTPStore[data.phone] = {
      phone: '123456',
      email: '123456',
    };
    return { success: true, message: 'Registration successful' };
  },

  sendOTP: async (phone: string) => {
    await delay(300);
    console.log('📱 Mock OTP for phone:', phone, '-> 123456');
    return { success: true, otp: '123456' };
  },

  sendEmailOTP: async (email: string) => {
    await delay(300);
    console.log('📧 Mock OTP for email:', email, '-> 123456');
    return { success: true, otp: '123456' };
  },

  verifyOTP: async (data: any) => {
    await delay(400);
    
    // Check if user already took test
    const completedUsers = JSON.parse(localStorage.getItem('completedUsers') || '[]');
    const userKey = `${data.phone}-${data.email}`;
    
    if (completedUsers.includes(userKey)) {
      throw new Error('You have already completed the test with this phone number and email.');
    }
    
    // In mock mode, accept "123456" as valid OTP
    if (data.phoneOTP === '123456' && data.emailOTP === '123456') {
      return { success: true, message: 'Verification successful' };
    }
    throw new Error('Invalid OTP. Use 123456 for both fields in demo mode.');
  },

  getQuestions: async (technology: string) => {
    await delay(600);
    const questions = mockQuestions[technology] || mockQuestions['JavaScript'];
    return questions;
  },

  submitTest: async (data: any) => {
    await delay(500);
    
    // Mark user as completed
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const userKey = `${userData.phone}-${userData.email}`;
    const completedUsers = JSON.parse(localStorage.getItem('completedUsers') || '[]');
    
    if (!completedUsers.includes(userKey)) {
      completedUsers.push(userKey);
      localStorage.setItem('completedUsers', JSON.stringify(completedUsers));
    }
    
    console.log('📝 Test submitted:', data);
    return { success: true, message: 'Test submitted successfully' };
  },
};
