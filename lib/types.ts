// ============================================
// Core Type Definitions
// ============================================

export type GradePoint = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface Subject {
  id: string;
  name: string;
  credit: number;
  grade: string;
  gradePoint: number;
}

export interface Semester {
  id: string;
  name: string;
  subjects: Subject[];
  spi: number;
  totalCredits: number;
}

/**
 * University Configuration Interface
 * Each university gets its own config file implementing this interface
 */
export interface UniversityConfig {
  key: string;
  name: string;
  gradeMap: Record<string, number>;
  calculateSPI: (subjects: Subject[]) => number;
  calculateCPI: (semesters: Semester[]) => number;
  calculatePercentage: (cpi: number) => number;
  getClass: (cpi: number) => string;
}

/**
 * Academic State for Context
 */
export interface AcademicState {
  semesters: Semester[];
  cpi: number;
  isPremium: boolean;
}

/**
 * User Types for Future Auth
 */
export interface User {
  id: string;
  email: string;
  name: string;
  university: string;
  isPremium: boolean;
}

/**
 * Payment Subscription Types
 */
export interface Subscription {
  id: string;
  userId: string;
  plan: 'free' | 'premium';
  status: 'active' | 'cancelled' | 'expired';
  startDate: Date;
  endDate: Date;
}