import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  if (score >= 40) return 'text-orange-600'
  return 'text-red-600'
}

export function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-100 text-green-800'
  if (score >= 60) return 'bg-yellow-100 text-yellow-800'
  if (score >= 40) return 'bg-orange-100 text-orange-800'
  return 'bg-red-100 text-red-800'
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'ممتاز'
  if (score >= 60) return 'جيد'
  if (score >= 40) return 'مقبول'
  return 'يحتاج تحسين'
}

export const JOB_FIELDS = [
  'تقنية المعلومات',
  'المحاسبة والمالية',
  'الهندسة',
  'الطب والرعاية الصحية',
  'التسويق والإعلام',
  'الموارد البشرية',
  'المبيعات',
  'التعليم والتدريب',
  'القانون',
  'العمارة والتصميم',
  'الإدارة والأعمال',
  'الصناعة والتصنيع',
  'البيئة والطاقة',
  'السياحة والضيافة',
  'أخرى',
]

export const INTERVIEW_TYPES = {
  hr: 'مقابلة الموارد البشرية',
  behavioral: 'مقابلة سلوكية',
  technical: 'مقابلة تقنية',
  mixed: 'مقابلة شاملة',
  salary_negotiation: 'تفاوض الراتب',
}

export const DIFFICULTY_LEVELS = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
}

export const CITIES_SA = [
  'الرياض',
  'جدة',
  'مكة المكرمة',
  'المدينة المنورة',
  'الدمام',
  'الخبر',
  'الظهران',
  'تبوك',
  'أبها',
  'بريدة',
  'الطائف',
  'الجبيل',
  'ينبع',
  'حائل',
  'نجران',
  'أخرى',
]
