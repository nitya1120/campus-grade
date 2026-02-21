import { UniversityConfig, Subject, Semester } from "@/lib/types";

// ============================================
// DDU (Dharmsinh Desai University) Configuration
// ============================================

const GRADE_MAP: Record<string, number> = {
  "AA": 10,
  "AB": 9,
  "BB": 8,
  "BC": 7,
  "CC": 6,
  "CD": 5,
  "DD": 4,
  "FF": 0,
};

export const dduConfig: UniversityConfig = {
  key: "ddu",
  name: "Dharmsinh Desai University",
  gradeMap: GRADE_MAP,

  /**
   * SPI = Sum(Credit × GradePoint) / Sum(Credits)
   * Rounded to 2 decimal places
   */
  calculateSPI: (subjects: Subject[]): number => {
    if (subjects.length === 0) return 0;

    const totalCredits = subjects.reduce((acc, sub) => acc + sub.credit, 0);
    if (totalCredits === 0) return 0;

    const weightedSum = subjects.reduce((acc, sub) => {
      const gradePoint = sub.gradePoint || GRADE_MAP[sub.grade] || 0;
      return acc + (sub.credit * gradePoint);
    }, 0);

    return Number((weightedSum / totalCredits).toFixed(2));
  },

  /**
   * CPI = ((Old CPI × Old Credits) + (Current SPI × Current Credits)) / (Total Credits)
   * Or simply: Sum of (SPI × Credits) / Total Credits
   */
  calculateCPI: (semesters: Semester[]): number => {
    if (semesters.length === 0) return 0;

    let totalWeightedPoints = 0;
    let totalCredits = 0;

    semesters.forEach((sem) => {
      const semCredits = sem.subjects.reduce((acc, sub) => acc + sub.credit, 0);
      // We need to calculate SPI for this semester if not already calculated
      const semSPI = dduConfig.calculateSPI(sem.subjects);
      
      totalWeightedPoints += (semSPI * semCredits);
      totalCredits += semCredits;
    });

    if (totalCredits === 0) return 0;
    return Number((totalWeightedPoints / totalCredits).toFixed(2));
  },

  /**
   * Percentage = (CPI - 0.75) × 10
   * DDU specific formula
   */
  calculatePercentage: (cpi: number): number => {
    const percentage = (cpi - 0.75) * 10;
    return Number(percentage.toFixed(2));
  },

  /**
   * Class Classification based on CPI
   */
  getClass: (cpi: number): string => {
    if (cpi >= 7.50) return "First Class with Distinction";
    if (cpi >= 7.00) return "First Class";
    if (cpi >= 6.00) return "Second Class";
    if (cpi >= 5.00) return "Pass Class";
    return "Fail";
  },
};