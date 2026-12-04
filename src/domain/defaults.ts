import type { Category } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'market', name: 'Market', type: 'expense', icon: 'cart-outline', color: '#16a34a', budget: 600000 },
  { id: 'rent', name: 'Kira', type: 'expense', icon: 'home-outline', color: '#7c3aed', budget: null },
  { id: 'bills', name: 'Faturalar', type: 'expense', icon: 'flash-outline', color: '#d97706', budget: 250000 },
  { id: 'transport', name: 'Ulaşım', type: 'expense', icon: 'bus-outline', color: '#0284c7', budget: 150000 },
  { id: 'food', name: 'Yeme-İçme', type: 'expense', icon: 'restaurant-outline', color: '#e11d48', budget: 300000 },
  { id: 'fun', name: 'Eğlence', type: 'expense', icon: 'game-controller-outline', color: '#db2777', budget: 150000 },
  { id: 'health', name: 'Sağlık', type: 'expense', icon: 'medkit-outline', color: '#0d9488', budget: null },
  { id: 'education', name: 'Eğitim', type: 'expense', icon: 'school-outline', color: '#4f46e5', budget: null },
  { id: 'other-expense', name: 'Diğer', type: 'expense', icon: 'ellipsis-horizontal', color: '#64748b', budget: null },
  { id: 'salary', name: 'Maaş', type: 'income', icon: 'wallet-outline', color: '#059669', budget: null },
  { id: 'freelance', name: 'Serbest iş', type: 'income', icon: 'laptop-outline', color: '#2563eb', budget: null },
  { id: 'other-income', name: 'Diğer gelir', type: 'income', icon: 'cash-outline', color: '#65a30d', budget: null },
];
