import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { ExpenseListComponent } from './components/expense-list/expense-list';
import { LoginComponent } from './components/login/login';
import { BudgetComponent } from './components/budget/budget.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'transactions', component: ExpenseListComponent },
  { path: 'budget', component: BudgetComponent }
];