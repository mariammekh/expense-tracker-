import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense-service';
import { Transaction, Category } from '../../models/expense';

@Component({
  selector: 'app-edit-expense',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Edit Transaction</h2>
        
        <div class="form-group">
          <label>Description</label>
          <input [(ngModel)]="transaction.description" class="input">
        </div>

        <div class="form-group">
          <label>Amount</label>
          <input [(ngModel)]="transaction.amount" type="number" class="input">
        </div>

        <div class="form-group">
          <label>Category</label>
          <input [(ngModel)]="transaction.category" class="input">
        </div>

        <div class="form-group">
          <label>Date</label>
          <input [(ngModel)]="transaction.date" type="date" class="input">
        </div>

        <div class="buttons">
          <button (click)="close()" class="btn btn-secondary">Cancel</button>
          <button (click)="update()" class="btn btn-primary">Update</button>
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
      width: 400px;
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
export class EditExpenseComponent implements OnInit {
  @Input() transactionId?: string;
  transaction: any = {};

  constructor(private expenseService: ExpenseService) {}

  async ngOnInit() {
    if (this.transactionId) {
      const transactions = await this.expenseService.getTransactions();
      this.transaction = transactions.find(t => t.id === this.transactionId);
      if (this.transaction?.date) {
        this.transaction.date = new Date(this.transaction.date).toISOString().split('T')[0];
      }
    }
  }

  async update() {
    if (this.transaction.id) {
      await this.expenseService.updateTransaction(this.transaction.id, {
        description: this.transaction.description,
        amount: this.transaction.amount,
        category: this.transaction.category,
        date: new Date(this.transaction.date)
      });
      window.location.reload();
    }
  }

  close() {
    window.location.reload();
  }
}