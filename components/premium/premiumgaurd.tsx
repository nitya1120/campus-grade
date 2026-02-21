"use client";

import { Lock } from "lucide-react";
import { useAcademic } from "@/context/academiccontext";

interface PremiumGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PremiumGuard = ({ children, fallback }: PremiumGuardProps) => {
  const { isPremium } = useAcademic();

  if (isPremium) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  return (
    <div className="relative p-6 border-2 border-dashed border-yellow-600/50 rounded-xl bg-yellow-900/10 overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center backdrop-blur-[1px] z-10">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="p-3 bg-yellow-500/20 rounded-full">
            <Lock className="w-6 h-6 text-yellow-500" />
          </div>
          <div>
            <h3 className="font-bold text-yellow-500 text-lg">Premium Feature</h3>
            <p className="text-gray-400 text-sm mt-1 max-w-xs">
              Upgrade to unlock advanced analytics, predictions, and downloadable reports.
            </p>
          </div>
        </div>
      </div>
      <div className="blur-sm select-none pointer-events-none opacity-50">
        {children}
      </div>
    </div>
  );
};