export interface Transaction {
  id?: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
  type: 'income' | 'expense';
  userId: string;
}

export interface Category {
  id?: string;
  name: string;
  icon: string;
  color: string;
  userId: string;
}

export interface Budget {
  id?: string;
  category: string;
  amount: number;
  month: string;
  userId: string;
}
