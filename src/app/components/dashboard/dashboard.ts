import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../../services/expense-service';
import { Transaction } from '../../models/expense';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  totalIncome = 0;
  totalExpense = 0;
  balance = 0;
  recentTransactions: Transaction[] = [];
  categorySpending: { name: string; amount: number; percentage: number }[] = [];

  constructor(private expenseService: ExpenseService) {}

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    const transactions = await this.expenseService.getTransactions();
    this.recentTransactions = transactions.slice(0, 5);
    
    this.totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
      
    this.totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
      
    this.balance = this.totalIncome - this.totalExpense;
    

    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryMap = new Map<string, number>();
    
    expenses.forEach(expense => {
      const current = categoryMap.get(expense.category) || 0;
      categoryMap.set(expense.category, current + expense.amount);
    });
    
    this.categorySpending = Array.from(categoryMap.entries())
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: this.totalExpense > 0 ? (amount / this.totalExpense) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  getIncomePercent(): number {
    const max = Math.max(this.totalIncome, this.totalExpense);
    if (max === 0) return 50;
    return (this.totalIncome / max) * 100;
  }

  getExpensePercent(): number {
    const max = Math.max(this.totalIncome, this.totalExpense);
    if (max === 0) return 50;
    return (this.totalExpense / max) * 100;
  }

  getColor(category: string): string {
    const colors: {[key: string]: string} = {
      'Food': '#FF5722',
      'Shopping': '#FF9800',
      'Transport': '#2196F3',
      'Entertainment': '#9C27B0',
      'Bills': '#F44336',
      'Health': '#4CAF50',
      'Salary': '#4CAF50'
    };
    return colors[category] || '#2196F3';
  }

  getPieRotation(index: number): number {
    let total = 0;
    for (let i = 0; i < index; i++) {
      total += this.categorySpending[i]?.percentage || 0;
    }
    return (total / 100) * 360;
  }
}