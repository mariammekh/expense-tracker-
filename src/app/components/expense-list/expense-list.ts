import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense-service';
import { Transaction, CATEGORIES } from '../../models/expense';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-list.html',
  styleUrls: ['./expense-list.css']
})
export class ExpenseListComponent implements OnInit {
  transactions: Transaction[] = [];
  newTransaction = {
    description: '',
    amount: 0,
    type: 'expense' as 'income' | 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  };

  constructor(private expenseService: ExpenseService) {}

  async ngOnInit() {
    await this.loadTransactions();
  }

  async loadTransactions() {
    this.transactions = await this.expenseService.getTransactions();
  }

  getCategories() {
    return this.newTransaction.type === 'income' ? CATEGORIES.income : CATEGORIES.expense;
  }

  async addTransaction() {
    if (this.newTransaction.description && this.newTransaction.amount > 0) {
      await this.expenseService.addTransaction({
        ...this.newTransaction,
        date: new Date(this.newTransaction.date)
      });
      await this.loadTransactions();
      this.resetForm();
    }
  }

  async deleteTransaction(id: string) {
    if (confirm('Are you sure you want to delete this transaction?')) {
      await this.expenseService.deleteTransaction(id);
      await this.loadTransactions();
    }
  }

  resetForm() {
    this.newTransaction = {
      description: '',
      amount: 0,
      type: 'expense',
      category: 'Food',
      date: new Date().toISOString().split('T')[0],
      notes: ''
    };
  }
}
