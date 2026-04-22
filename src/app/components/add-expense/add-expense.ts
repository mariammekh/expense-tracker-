import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense-service';
import { Category, DEFAULT_CATEGORIES } from '../../models/expense';
import { getAuth } from 'firebase/auth';

@Component({
  selector: 'app-add-expense',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Add Transaction</h2>
        
        <div class="form-group">
          <label>Type</label>
          <select [(ngModel)]="transaction.type" class="input">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div class="form-group">
          <label>Description</label>
          <input [(ngModel)]="transaction.description" placeholder="Enter description" class="input">
        </div>

        <div class="form-group">
          <label>Amount</label>
          <input [(ngModel)]="transaction.amount" type="number" placeholder="0.00" class="input">
        </div>

        <div class="form-group">
          <label>Category</label>
          <select [(ngModel)]="transaction.category" class="input">
            <option *ngFor="let cat of getCategories()" [value]="cat.name">
              {{cat.name}}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Date</label>
          <input [(ngModel)]="transaction.date" type="date" class="input">
        </div>

        <div class="form-group">
          <label>Notes (optional)</label>
          <textarea [(ngModel)]="transaction.notes" class="input" rows="3"></textarea>
        </div>

        <div class="buttons">
          <button (click)="close()" class="btn btn-secondary">Cancel</button>
          <button (click)="save()" class="btn btn-primary">Save</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    .modal-content {
      background: white;
      padding: 30px;
      border-radius: 8px;
      width: 500px;
      max-width: 90%;
    }
    .form-group {
      margin-bottom: 15px;
    }
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }
    .input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }
    .buttons {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 20px;
    }
    .btn {
      padding: 8px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .btn-primary {
      background: #2196F3;
      color: white;
    }
    .btn-secondary {
      background: #ddd;
      color: #333;
    }
  `]
})
export class AddExpenseComponent implements OnInit {
  transaction = {
    description: '',
    amount: 0,
    type: 'expense' as 'income' | 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  };
  
  categories: Category[] = [];

  constructor(private expenseService: ExpenseService) {}

  async ngOnInit() {
    this.categories = await this.expenseService.getCategories();
    if (this.categories.length > 0) {
      this.transaction.category = this.categories[0].name;
    }
  }

  getCategories() {
    if (this.transaction.type === 'income') {
      return this.categories.filter(c => c.name === 'Salary' || c.name === 'Freelance' || c.name === 'Investment');
    }
    return this.categories;
  }

  async save() {
    if (this.transaction.description && this.transaction.amount > 0) {
      const auth = getAuth();
      const userId = auth.currentUser?.uid;
      
      if (userId) {
        await this.expenseService.addTransaction({
          description: this.transaction.description,
          amount: this.transaction.amount,
          type: this.transaction.type,
          category: this.transaction.category,
          date: new Date(this.transaction.date),
          notes: this.transaction.notes
        });
        window.location.reload();
      }
    }
  }

  close() {
    // Implement close logic - you can use a modal service or emit event
    window.location.reload();
  }
}