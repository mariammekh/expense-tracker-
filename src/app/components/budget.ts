import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense-service';
import { Budget, BudgetAlert } from '../../models/budget.model';
import { CATEGORIES } from '../../models/expense';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="budget-container">
      <h2>Budget Planning</h2>
      

      <div *ngIf="alerts.length > 0" class="alerts-section">
        <h3>⚠️ Budget Alerts</h3>
        <div *ngFor="let alert of alerts" class="alert" [class.alert-danger]="alert.percentage >= 100" [class.alert-warning]="alert.percentage >= 90 && alert.percentage < 100">
          {{ alert.message }}
        </div>
      </div>


      <div class="set-budget">
        <h3>Set Monthly Budget</h3>
        <div class="budget-form">
          <select [(ngModel)]="newBudget.category" class="input">
            <option *ngFor="let cat of expenseCategories" [value]="cat">{{cat}}</option>
          </select>
          <input [(ngModel)]="newBudget.monthlyLimit" type="number" placeholder="Monthly Limit ($)" class="input">
          <input [(ngModel)]="newBudget.month" type="month" class="input">
          <button (click)="addBudget()" class="btn btn-primary">Set Budget</button>
        </div>
      </div>


      <div class="budget-list">
        <h3>Your Budgets</h3>
        <div *ngFor="let budget of budgets" class="budget-card">
          <div class="budget-header">
            <h4>{{ budget.category }}</h4>
            <button (click)="deleteBudget(budget.id!)" class="btn-delete">Delete</button>
          </div>
          <div class="budget-details">
            <span>Budget: ${{ budget.monthlyLimit }}</span>
            <span>Spent: ${{ budget.spent }}</span>
            <span>Remaining: ${{ budget.monthlyLimit - budget.spent }}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="getBudgetPercentage(budget)" 
                 [class.progress-danger]="getBudgetPercentage(budget) >= 100"
                 [class.progress-warning]="getBudgetPercentage(budget) >= 80 && getBudgetPercentage(budget) < 100">
            </div>
          </div>
          <div class="percentage">{{ getBudgetPercentage(budget).toFixed(1) }}% used</div>
        </div>
        <div *ngIf="budgets.length === 0" class="empty">
          No budgets set. Create your first budget above!
        </div>
      </div>
    </div>
  `,
  styles: [`
    .budget-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h2, h3 {
      color: #333;
      margin-bottom: 20px;
    }
    .alerts-section {
      background: #fff3e0;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
      border-left: 4px solid #FF9800;
    }
    .alert {
      padding: 10px;
      margin-bottom: 10px;
      border-radius: 4px;
    }
    .alert-warning {
      background: #FFF3E0;
      color: #E65100;
    }
    .alert-danger {
      background: #FFEBEE;
      color: #C62828;
    }
    .set-budget {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .budget-form {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .input {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      flex: 1;
      min-width: 150px;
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
    .budget-list {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .budget-card {
      padding: 15px;
      margin-bottom: 15px;
      border: 1px solid #eee;
      border-radius: 8px;
    }
    .budget-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .budget-header h4 {
      margin: 0;
      color: #333;
    }
    .budget-details {
      display: flex;
      gap: 20px;
      margin-bottom: 10px;
      font-size: 14px;
    }
    .progress-bar {
      background: #e0e0e0;
      height: 20px;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 5px;
    }
    .progress-fill {
      height: 100%;
      background: #4CAF50;
      transition: width 0.3s ease;
    }
    .progress-warning {
      background: #FF9800;
    }
    .progress-danger {
      background: #F44336;
    }
    .percentage {
      font-size: 12px;
      color: #666;
    }
    .btn-delete {
      background: #F44336;
      color: white;
      border: none;
      padding: 5px 15px;
      border-radius: 4px;
      cursor: pointer;
    }
    .empty {
      text-align: center;
      padding: 40px;
      color: #999;
    }
  `]
})
export class BudgetComponent implements OnInit {
  budgets: Budget[] = [];
  alerts: BudgetAlert[] = [];
  expenseCategories = CATEGORIES.expense;
  newBudget = {
    category: 'Food',
    monthlyLimit: 0,
    month: new Date().toISOString().slice(0, 7)
  };

  constructor(
    private budgetService: BudgetService,
    private expenseService: ExpenseService
  ) {}

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    const transactions = await this.expenseService.getTransactions();
    this.budgets = await this.budgetService.getBudgets();

    const currentMonth = new Date().toISOString().slice(0, 7);
    for (const budget of this.budgets) {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === budget.category)
        .filter(t => new Date(t.date).toISOString().slice(0, 7) === currentMonth)
        .reduce((sum, t) => sum + t.amount, 0);
      
      budget.spent = spent;
      await this.budgetService.updateBudget(budget.id!, { spent });
    }
    
    this.alerts = await this.budgetService.checkBudgetAlerts(transactions);
  }

  async addBudget() {
    if (this.newBudget.monthlyLimit > 0) {
      await this.budgetService.setBudget(this.newBudget);
      this.newBudget.monthlyLimit = 0;
      await this.loadData();
    }
  }

  async deleteBudget(id: string) {
    if (confirm('Delete this budget?')) {
      await this.budgetService.deleteBudget(id);
      await this.loadData();
    }
  }

  getBudgetPercentage(budget: Budget): number {
    return (budget.spent / budget.monthlyLimit) * 100;
  }
}