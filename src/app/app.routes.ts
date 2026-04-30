import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { TransactionForm } from './features/transactions/transaction-form/transaction-form';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { BudgetPlanner } from './features/budget/budget-planner/budget-planner';
import { TransactionList } from './features/transactions/transaction-list/transaction-list';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
    title: 'Login',
  },
  {
    path: 'register',
    component: Register,
    title: 'Register',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    component: Dashboard,
    title: 'Dashboard'
  },
  { 
    path: 'add-transaction', 
    component: TransactionForm,
    title: 'TransactionForm'
  },
  {
    path: 'budget',
    component: BudgetPlanner,
    title: 'BudgetPlanner'
  },
  {
    path: 'transactions',
    component: TransactionList,
    title: 'TransactionList'
  }
];
