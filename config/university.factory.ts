import { dduConfig } from "./universities/ddu.config";
import { UniversityConfig } from "@/lib/types";

// ============================================
// ARCHITECTURE: To add a new university:
// 1. Create a new file in config/universities/
// 2. Export the university config
// 3. Add it to the switch statement below
// ============================================

export const getUniversityConfig = (key?: string): UniversityConfig => {
  // Default to DDU
  const universityKey = key?.toLowerCase() || "ddu";

  switch (universityKey) {
    case "ddu":
      return dduConfig;
    
    // ========================================
    // EXAMPLES FOR FUTURE UNIVERSITIES:
    // ========================================
    
    // case "gujarat-university":
    // case "gu":
    //   return gujaratUniversityConfig;
    
    // case "mumbai-university":
    // case "mu":
    //   return mumbaiUniversityConfig;
    
    // case "anna-university":
    // case "au":
    //   return annaUniversityConfig;
    
    default:
      // Fallback to DDU if unknown university
      console.warn(`University config for "${key}" not found. Falling back to DDU.`);
      return dduConfig;
  }
};

// Get list of all supported universities (for dropdowns)
export const getSupportedUniversities = () => {
  return [
    { key: "ddu", name: "Dharmsinh Desai University" },
    // Add more here as you create configs
  ];
};