import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Transaction } from '../../models/expense';

@Component({
  selector: 'app-expense-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expense-item.html',
  styles: [`
    .expense-item {
      background: white;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .expense-info h4 {
      margin: 0 0 5px 0;
    }
    .category, .date {
      font-size: 12px;
      color: #666;
      margin-right: 10px;
    }
    .expense-amount {
      font-size: 18px;
      font-weight: bold;
    }
    .income {
      color: #4CAF50;
    }
    .btn-edit, .btn-delete {
      padding: 5px 15px;
      margin-left: 10px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .btn-edit {
      background: #2196F3;
      color: white;
    }
    .btn-delete {
      background: #F44336;
      color: white;
    }
  `]
})
export class ExpenseItemComponent {
  @Input() transaction!: Transaction;
  @Output() onEdit = new EventEmitter<Transaction>();
  @Output() onDelete = new EventEmitter<string>();
}