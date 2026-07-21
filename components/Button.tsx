
import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'primary', disabled, className = '' }) => {
  const baseStyles = "px-6 py-3 rounded-2xl font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:scale-100 flex items-center justify-center";
  
  const variants = {
    primary: "bg-primary text-white shadow-lg shadow-pink-200 dark:shadow-pink-900/20",
    secondary: "bg-white dark:bg-slate-800 text-primary dark:text-primary-dark border border-primary/10 dark:border-slate-700 shadow-sm",
    danger: "bg-[#FF3B30] text-white",
    ghost: "bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {label}
    </button>
  );
};

export default Button;
