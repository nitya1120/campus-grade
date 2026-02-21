"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Semester, Subject } from '@/lib/types';
import { getUniversityConfig } from '@/config/university.factory';

interface AcademicContextType {
  semesters: Semester[];
  currentUniversity: string;
  setCurrentUniversity: (uni: string) => void;
  addSemester: () => void;
  removeSemester: (id: string) => void;
  updateSemester: (id: string, data: Semester) => void;
  calculateMetrics: () => { spi: number; cpi: number; percentage: number; classification: string };
  isPremium: boolean;
  togglePremium: () => void;
  resetData: () => void;
}

const AcademicContext = createContext<AcademicContextType | undefined>(undefined);

export const AcademicProvider = ({ children }: { children: ReactNode }) => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [currentUniversity, setCurrentUniversity] = useState("ddu");
  const [isPremium, setIsPremium] = useState(false);

  // Get university config based on selection
  const config = getUniversityConfig(currentUniversity);

  // Initialize with one semester
  useEffect(() => {
    if (semesters.length === 0) {
      addSemester();
    }
  }, []);

  const addSemester = () => {
    const newSem: Semester = {
      id: crypto.randomUUID(),
      name: `Semester ${semesters.length + 1}`,
      subjects: [],
      spi: 0,
      totalCredits: 0
    };
    setSemesters([...semesters, newSem]);
  };

  const removeSemester = (id: string) => {
    if (semesters.length <= 1) return; // Keep at least one semester
    setSemesters(prev => prev.filter(s => s.id !== id));
  };

  const updateSemester = (id: string, data: Semester) => {
    setSemesters(prev => prev.map(s => s.id === id ? data : s));
  };

  const calculateMetrics = () => {
    // Calculate SPI for each semester
    const updatedSemesters = semesters.map(sem => {
      const spi = config.calculateSPI(sem.subjects);
      const totalCredits = sem.subjects.reduce((acc, sub) => acc + sub.credit, 0);
      return { ...sem, spi, totalCredits };
    });

    // Calculate CPI using all semesters
    const cpi = config.calculateCPI(updatedSemesters);
    
    // Calculate percentage
    const percentage = config.calculatePercentage(cpi);
    
    // Get class
    const classification = config.getClass(cpi);

    return { 
      spi: updatedSemesters[updatedSemesters.length - 1]?.spi || 0, 
      cpi, 
      percentage, 
      classification 
    };
  };

  const togglePremium = () => {
    setIsPremium(!isPremium);
  };

  const resetData = () => {
    setSemesters([]);
    setTimeout(() => addSemester(), 100);
  };

  return (
    <AcademicContext.Provider value={{
      semesters,
      currentUniversity,
      setCurrentUniversity,
      addSemester,
      removeSemester,
      updateSemester,
      calculateMetrics,
      isPremium,
      togglePremium,
      resetData
    }}>
      {children}
    </AcademicContext.Provider>
  );
};

export const useAcademic = () => {
  const context = useContext(AcademicContext);
  if (!context) {
    throw new Error("useAcademic must be used within an AcademicProvider");
  }
  return context;
};