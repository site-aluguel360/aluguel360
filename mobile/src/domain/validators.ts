import { onlyDigits } from './formatters';
import { UFS } from './labels';

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export const isCep = (s: string) => onlyDigits(s).length === 8;
export const isUF = (s: string) => UFS.includes(s.trim().toUpperCase());
export const isPhone = (s: string) => { const n = onlyDigits(s).length; return n === 10 || n === 11; };
export const isOtp = (s: string) => /^\d{6}$/.test(s.trim());
