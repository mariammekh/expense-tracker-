import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense-service';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './budget.component.html',
  styleUrls: ['./budget.component.css']
})
export class BudgetComponent implements OnInit {
  budgets: any[] = [];
  alerts: any[] = [];
  transactions: any[] = [];
  newBudget = {
    category: 'Food',
    limit: 0,
    month: new Date().toISOString().slice(0, 7)
  };

  constructor(private expenseService: ExpenseService) {}

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    
    this.transactions = await this.expenseService.getTransactions();
    
    console.log('All transactions:', this.transactions);
    
  
    const saved = localStorage.getItem('budgets');
    this.budgets = saved ? JSON.parse(saved) : [];
    
    console.log('Budgets:', this.budgets);
    

    for (const budget of this.budgets) {

      const categoryTransactions = this.transactions.filter(t => {
        const transactionDate = new Date(t.date).toISOString().slice(0, 7);
        const matches = t.type === 'expense' && 
                        t.category.toLowerCase() === budget.category.toLowerCase() &&
                        transactionDate === budget.month;
        
        if (matches) {
          console.log(`Found transaction for ${budget.category}:`, t);
        }
        return matches;
      });
      
      const spent = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      budget.spent = spent;
      
      console.log(`Budget ${budget.category} for ${budget.month}: spent $${spent}`);
    }
    

    localStorage.setItem('budgets', JSON.stringify(this.budgets));
    

    this.checkAlerts();
  }

  checkAlerts() {
    this.alerts = [];
    for (const budget of this.budgets) {
      if (budget.limit > 0) {
        const percent = (budget.spent / budget.limit) * 100;
        if (percent >= 80) {
          this.alerts.push({
            category: budget.category,
            message: percent >= 100 
              ? ` EXCEEDED ${budget.category} budget! Spent $${budget.spent} of $${budget.limit}` 
              : ` ${budget.category}: ${percent.toFixed(0)}% used ($${budget.spent} of $${budget.limit})`,
            exceeded: percent >= 100
          });
        }
      }
    }
  }

  addBudget() {
    if (this.newBudget.limit <= 0) {
      alert('Please enter a valid budget amount');
      return;
    }
    
 
    const existing = this.budgets.find(b => 
      b.category === this.newBudget.category && b.month === this.newBudget.month
    );
    
    if (existing) {
      alert(`You already have a budget for ${this.newBudget.category} in ${this.newBudget.month}`);
      return;
    }
    
    const budget = {
      id: Date.now().toString(),
      category: this.newBudget.category,
      limit: this.newBudget.limit,
      month: this.newBudget.month,
      spent: 0
    };
    
    this.budgets.push(budget);
    localStorage.setItem('budgets', JSON.stringify(this.budgets));
    

    this.newBudget.limit = 0;
    
  
    this.loadData();
  }

  async deleteBudget(id: string) {
    if (confirm('Delete this budget?')) {
      this.budgets = this.budgets.filter(b => b.id !== id);
      localStorage.setItem('budgets', JSON.stringify(this.budgets));
      await this.loadData();
    }
  }

  getPercent(budget: any): number {
    if (budget.limit === 0) return 0;
    return (budget.spent / budget.limit) * 100;
  }

  getRemaining(budget: any): number {
    return budget.limit - budget.spent;
  }
}