import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense-service';
import { Transaction, CATEGORIES } from '../../models/expense';
import { getAuth } from 'firebase/auth';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-list.html',
  styleUrls: ['./expense-list.css']
})
export class ExpenseListComponent implements OnInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  showAddForm = false;
  showFilters = false;
  
  // Filter properties
  filterStartDate: string = '';
  filterEndDate: string = '';
  filterCategory: string = '';
  filterMinAmount: number = 0;
  filterMaxAmount: number = 0;
  
  // Categories for filter dropdown
  expenseCategories = CATEGORIES.expense;
  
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
    this.filteredTransactions = [...this.transactions];
  }

  getCategories() {
    return this.newTransaction.type === 'income' ? CATEGORIES.income : CATEGORIES.expense;
  }

  toggleForm() {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) {
      this.resetForm();
    }
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
    if (!this.showFilters) {
      this.clearFilters();
    }
  }

  // APPLY FILTERS - This is the method you need
  applyFilters() {
    let filtered = [...this.transactions];
    
    // Date range filter
    if (this.filterStartDate) {
      filtered = filtered.filter(t => new Date(t.date) >= new Date(this.filterStartDate));
    }
    if (this.filterEndDate) {
      filtered = filtered.filter(t => new Date(t.date) <= new Date(this.filterEndDate));
    }
    
    // Category filter
    if (this.filterCategory) {
      filtered = filtered.filter(t => t.category === this.filterCategory);
    }
    
    // Amount range filter
    if (this.filterMinAmount > 0) {
      filtered = filtered.filter(t => t.amount >= this.filterMinAmount);
    }
    if (this.filterMaxAmount > 0) {
      filtered = filtered.filter(t => t.amount <= this.filterMaxAmount);
    }
    
    this.filteredTransactions = filtered;
  }

  // CLEAR FILTERS
  clearFilters() {
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.filterCategory = '';
    this.filterMinAmount = 0;
    this.filterMaxAmount = 0;
    this.filteredTransactions = [...this.transactions];
  }

  async addTransaction() {
    if (this.newTransaction.description && this.newTransaction.amount > 0) {
      const auth = getAuth();
      const userId = auth.currentUser?.uid;
      
      if (userId) {
        await this.expenseService.addTransaction({
          description: this.newTransaction.description,
          amount: this.newTransaction.amount,
          type: this.newTransaction.type,
          category: this.newTransaction.category,
          date: new Date(this.newTransaction.date),
          notes: this.newTransaction.notes
        });
        await this.loadTransactions();
        this.resetForm();
        this.showAddForm = false;
      }
    } else {
      alert('Please enter description and amount');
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