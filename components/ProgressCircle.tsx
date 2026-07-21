
import React from 'react';

interface ProgressCircleProps {
  score: number;
  total: number;
  size?: number;
}

const ProgressCircle: React.FC<ProgressCircleProps> = ({ score, total, size = 120 }) => {
  const percentage = (score / total) * 100;
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="text-slate-100 dark:text-slate-800"
          strokeWidth="8"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="text-primary transition-all duration-1000 ease-out"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-slate-800 dark:text-white">{score}/{total}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">ציון סופי</span>
      </div>
    </div>
  );
};

export default ProgressCircle;
