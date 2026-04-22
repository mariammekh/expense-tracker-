export interface Transaction {
  id?: string;
  userId: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: Date;
  notes?: string;
  createdAt: Date;
}

export interface Category {
  id?: string;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
}

export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
  expense: ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Other']
};

export const DEFAULT_CATEGORIES: Category[] = [
  { name: 'Food', icon: 'restaurant', color: '#FF5722', isDefault: true },
  { name: 'Transport', icon: 'directions_car', color: '#2196F3', isDefault: true },
  { name: 'Shopping', icon: 'shopping_cart', color: '#FF9800', isDefault: true },
  { name: 'Entertainment', icon: 'movie', color: '#9C27B0', isDefault: true },
  { name: 'Bills', icon: 'receipt', color: '#F44336', isDefault: true },
  { name: 'Health', icon: 'local_hospital', color: '#E91E63', isDefault: true },
  { name: 'Salary', icon: 'work', color: '#4CAF50', isDefault: true }
];