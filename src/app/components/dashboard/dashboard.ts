import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { ExpenseService } from '../../services/expense-service';
import { Transaction } from '../../models/expense';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  totalIncome = 0;
  totalExpense = 0;
  balance = 0;
  recentTransactions: Transaction[] = [];
  

  public pieChartLabels: string[] = [];
  public pieChartData: number[] = [];
  public pieChartType: ChartType = 'pie';
  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.raw as number;
            const total = this.totalExpense;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${context.label}: $${value} (${percentage}%)`;
          }
        }
      }
    }
  };
  

  public barChartLabels: string[] = ['Income', 'Expense'];
  public barChartData: number[] = [];
  public barChartType: ChartType = 'bar';
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `$${context.raw}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Amount ($)' }
      }
    }
  };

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

    this.barChartData = [this.totalIncome, this.totalExpense];
    
   
    this.updatePieChart(transactions);
  }
  
  updatePieChart(transactions: Transaction[]) {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryMap = new Map<string, number>();
    
    expenses.forEach(expense => {
      const current = categoryMap.get(expense.category) || 0;
      categoryMap.set(expense.category, current + expense.amount);
    });
    
    this.pieChartLabels = Array.from(categoryMap.keys());
    this.pieChartData = Array.from(categoryMap.values());
  }
}