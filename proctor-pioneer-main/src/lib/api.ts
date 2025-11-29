import axios from 'axios';
import { mockAPI } from './mockData';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false'; // Default to true

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface RegisterData {
  name: string;
  phone: string;
  email: string;
  technology: string;
}

export interface OTPData {
  phone: string;
  phoneOTP: string;
  email: string;
  emailOTP: string;
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer?: number;
}

export interface TestSubmission {
  technology: string;
  answers: Record<number, number>;
  timeTaken: number;
}

export const registerUser = async (data: RegisterData) => {
  if (USE_MOCK_DATA) {
    return await mockAPI.register(data);
  }
  const response = await api.post('/register', data);
  return response.data;
};

export const sendOTP = async (phone: string) => {
  if (USE_MOCK_DATA) {
    return await mockAPI.sendOTP(phone);
  }
  const response = await api.post('/send-otp', { phone });
  return response.data;
};

export const sendEmailOTP = async (email: string) => {
  if (USE_MOCK_DATA) {
    return await mockAPI.sendEmailOTP(email);
  }
  const response = await api.post('/send-email-otp', { email });
  return response.data;
};

export const verifyOTP = async (data: OTPData) => {
  if (USE_MOCK_DATA) {
    return await mockAPI.verifyOTP(data);
  }
  const response = await api.post('/verify-otp', data);
  return response.data;
};

export const getQuestions = async (technology: string): Promise<Question[]> => {
  if (USE_MOCK_DATA) {
    return await mockAPI.getQuestions(technology);
  }
  const response = await api.get(`/questions?tech=${technology}`);
  return response.data;
};

export const submitTest = async (data: TestSubmission) => {
  if (USE_MOCK_DATA) {
    return await mockAPI.submitTest(data);
  }
  const response = await api.post('/submit-test', data);
  return response.data;
};
