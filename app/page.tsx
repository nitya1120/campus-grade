"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Plus, 
  Trash2, 
  Award, 
  TrendingUp, 
  FileText, 
  CreditCard, 
  Lock, 
  Unlock, 
  Download,
  RefreshCw,
  ChevronDown,
  Target,
  Calculator
} from "lucide-react";

// Context & Providers
import { AcademicProvider, useAcademic } from "@/context/academiccontext";

// Components
import { PremiumGuard } from "@/components/premium/premiumgaurd";
import { StatsCard } from "@/components/ui/statscard";

// Config & Utils
import { getSupportedUniversities, getUniversityConfig } from "@/config/university.factory";

// Types
import { Subject } from "@/lib/types";

// ============================================
// Dashboard Component
// ============================================

const Dashboard = () => {
  const { 
    semesters, 
    addSemester, 
    removeSemester,
    updateSemester, 
    calculateMetrics, 
    isPremium, 
    togglePremium,
    resetData,
    currentUniversity,
    setCurrentUniversity
  } = useAcademic();

  const [metrics, setMetrics] = useState({ spi: 0, cpi: 0, percentage: 0, classification: "" });
  const [showUniDropdown, setShowUniDropdown] = useState(false);
  const [targetCPI, setTargetCPI] = useState("");
  const [predictedGrade, setPredictedGrade] = useState("");

  const config = getUniversityConfig(currentUniversity);
  const universities = getSupportedUniversities();

  // Recalculate whenever data changes
  useEffect(() => {
    if (semesters.length > 0) {
      const calculated = calculateMetrics();
      setMetrics(calculated);
    }
  }, [semesters, currentUniversity, calculateMetrics]);

  // ============================================
  // Event Handlers
  // ============================================

  const handleAddSubject = (semId: string) => {
    const semIndex = semesters.findIndex(s => s.id === semId);
    const newSubject: Subject = { 
      id: crypto.randomUUID(), 
      name: "New Subject", 
      credit: 3, 
      grade: "AA", 
      gradePoint: config.gradeMap["AA"] 
    };
    const updatedSem = { 
      ...semesters[semIndex], 
      subjects: [...semesters[semIndex].subjects, newSubject] 
    };
    updateSemester(semId, updatedSem);
  };

  const handleUpdateSubject = (semId: string, subjId: string, field: string, value: any) => {
    const semIndex = semesters.findIndex(s => s.id === semId);
    const gradePoint = field === 'grade' ? config.gradeMap[value] || 0 : value;
    
    const updatedSubjects = semesters[semIndex].subjects.map(s => 
      s.id === subjId ? { ...s, [field]: value, gradePoint } : s
    );
    updateSemester(semId, { ...semesters[semIndex], subjects: updatedSubjects });
  };

  const handleRemoveSubject = (semId: string, subjId: string) => {
    const semIndex = semesters.findIndex(s => s.id === semId);
    const updatedSubjects = semesters[semIndex].subjects.filter(s => s.id !== subjId);
    updateSemester(semId, { ...semesters[semIndex], subjects: updatedSubjects });
  };

  // Chart Data Calculation
  const chartData = semesters.map((sem, idx) => {
    const semSPI = config.calculateSPI(sem.subjects);
    const semCredits = sem.subjects.reduce((acc, s) => acc + s.credit, 0);
    
    const semsForCPI = semesters.slice(0, idx + 1).map(s => ({
      ...s,
      totalCredits: s.subjects.reduce((a, c) => a + c.credit, 0)
    }));
    const cpi = config.calculateCPI(semsForCPI);

    return {
      name: sem.name,
      SPI: semSPI,
      CPI: cpi,
      Credits: semCredits
    };
  });

  const calculateRequiredSPI = () => {
    if (!targetCPI || isNaN(parseFloat(targetCPI))) {
      setPredictedGrade("Please enter a valid target CPI");
      return;
    }

    const target = parseFloat(targetCPI);
    const currentMetrics = calculateMetrics();
    const totalCurrentCredits = semesters.reduce((acc, s) => acc + s.subjects.reduce((a, c) => a + c.credit, 0), 0);
    
    const avgCredits = semesters.length > 0 ? totalCurrentCredits / semesters.length : 20;
    const requiredSPI = ((target * (totalCurrentCredits + avgCredits)) - (currentMetrics.cpi * totalCurrentCredits)) / avgCredits;
    
    if (requiredSPI > 10) {
      setPredictedGrade(`Target not achievable (Required: >10)`);
    } else if (requiredSPI < 0) {
      setPredictedGrade(`Already achieved! Target CPI: ${target}`);
    } else {
      setPredictedGrade(`You need SPI ${requiredSPI.toFixed(2)} in next semester`);
    }
  };

  const gradeOptions = Object.keys(config.gradeMap);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Header */}
      <header className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  CampusGrade
                </h1>
                <p className="text-xs text-gray-400 -mt-1">Academic Intelligence</p>
              </div>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setShowUniDropdown(!showUniDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition-colors"
              >
                <span className="text-sm">{config.name}</span>
                <ChevronDown size={16} className={`transition-transform ${showUniDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showUniDropdown && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-xl shadow-xl overflow-hidden z-50">
                  {universities.map(uni => (
                    <button
                      key={uni.key}
                      onClick={() => {
                        setCurrentUniversity(uni.key);
                        setShowUniDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors ${
                        currentUniversity === uni.key ? 'bg-blue-900/30 text-blue-400' : ''
                      }`}
                    >
                      {uni.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={resetData}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              title="Reset All Data"
            >
              <RefreshCw size={20} />
            </button>
            <button 
              onClick={togglePremium}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                isPremium 
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black' 
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700'
              }`}
            >
              {isPremium ? <Unlock size={18} /> : <Lock size={18} />}
              {isPremium ? "Premium" : "Upgrade"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Current SPI" value={metrics.spi.toFixed(2)} subtitle="Last Semester" icon={TrendingUp} color="blue" />
          <StatsCard title="Cumulative CPI" value={metrics.cpi.toFixed(2)} subtitle="All Semesters" icon={Award} color="purple" />
          <StatsCard title="Percentage" value={`${metrics.percentage.toFixed(2)}%`} subtitle="University Formula" icon={FileText} color="green" />
          <StatsCard 
            title="Classification" 
            value={metrics.classification} 
            subtitle="Based on CPI" 
            icon={CreditCard} 
            color={metrics.classification.includes("Distinction") ? "orange" : metrics.classification.includes("First") ? "green" : "blue"} 
          />
        </div>

        <PremiumGuard>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-6">Performance Trend</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 10]} />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#F3F4F6' }} />
                    <Line type="monotone" dataKey="SPI" stroke="#3B82F6" strokeWidth={3} dot={{ fill: '#3B82F6' }} />
                    <Line type="monotone" dataKey="CPI" stroke="#A855F7" strokeWidth={3} dot={{ fill: '#A855F7' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-purple-500/30 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="text-purple-400" size={20} />
                <h3 className="text-lg font-semibold">Target SPI Predictor</h3>
              </div>
              <input 
                type="number" 
                value={targetCPI}
                onChange={(e) => setTargetCPI(e.target.value)}
                placeholder="Target CPI (e.g. 8.5)"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 mb-3 focus:border-purple-500 outline-none"
              />
              <button onClick={calculateRequiredSPI} className="w-full bg-purple-600 hover:bg-purple-500 py-2 rounded-lg font-medium transition-colors">
                Calculate
              </button>
              {predictedGrade && <div className="mt-3 p-3 bg-gray-800 rounded-lg text-sm text-purple-300">{predictedGrade}</div>}
            </div>
          </div>
        </PremiumGuard>

        {/* Semester Iteration */}
        <div className="space-y-6">
          {semesters.map((semester) => (
            <div key={semester.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="p-4 bg-gray-800/50 flex justify-between items-center">
                <h3 className="font-semibold">{semester.name}</h3>
                <div className="flex gap-2">
                  <button onClick={() => handleAddSubject(semester.id)} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 rounded-lg text-sm">
                    <Plus size={16} /> Add Subject
                  </button>
                  <button onClick={() => removeSemester(semester.id)} className="p-2 text-gray-500 hover:text-red-400">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="text-left text-gray-400 text-sm border-b border-gray-800">
                      <th className="pb-3 w-1/2">Subject</th>
                      <th className="pb-3 text-center">Credits</th>
                      <th className="pb-3 text-center">Grade</th>
                      <th className="pb-3 text-center">Points</th>
                      <th className="pb-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {semester.subjects.map((subject) => (
                      <tr key={subject.id} className="border-b border-gray-800/50 group">
                        <td className="py-3">
                          <input 
                            type="text" 
                            value={subject.name} 
                            onChange={(e) => handleUpdateSubject(semester.id, subject.id, 'name', e.target.value)}
                            className="w-full bg-transparent outline-none"
                          />
                        </td>
                        <td className="py-3 text-center">
                          <input 
                            type="number" 
                            value={subject.credit} 
                            onChange={(e) => handleUpdateSubject(semester.id, subject.id, 'credit', parseInt(e.target.value))}
                            className="w-12 bg-gray-800 text-center rounded"
                          />
                        </td>
                        <td className="py-3 text-center">
                          <select 
                            value={subject.grade} 
                            onChange={(e) => handleUpdateSubject(semester.id, subject.id, 'grade', e.target.value)}
                            className="bg-gray-800 rounded px-1"
                          >
                            {gradeOptions.map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </td>
                        <td className="py-3 text-center font-mono text-blue-400">{subject.gradePoint}</td>
                        <td className="py-3">
                          <button onClick={() => handleRemoveSubject(semester.id, subject.id)} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <button onClick={addSemester} className="w-full py-4 border-2 border-dashed border-gray-800 rounded-xl text-gray-500 hover:bg-gray-900 transition-colors">
            + Add Semester
          </button>
        </div>
      </main>
    </div>
  );
};

export default function Page() {
  return (
    <AcademicProvider>
      <Dashboard />
    </AcademicProvider>
  );
}