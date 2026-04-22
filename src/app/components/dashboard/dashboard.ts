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
  }
}