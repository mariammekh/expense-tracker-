import { Injectable } from '@angular/core';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '../firebase.config';
import { Budget, BudgetAlert } from '../models/budget.model';
import { Transaction } from '../models/expense';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private auth = getAuth();

  private getBudgetsRef() {
    const userId = this.auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');
    return collection(db, 'users', userId, 'budgets');
  }

  async getBudgets(): Promise<Budget[]> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) return [];
      
      const q = query(collection(db, 'users', userId, 'budgets'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Budget));
    } catch (error) {
      console.error('Error getting budgets:', error);
      return [];
    }
  }

  async setBudget(budget: { category: string; monthlyLimit: number; month: string }): Promise<string> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const docRef = await addDoc(collection(db, 'users', userId, 'budgets'), {
        ...budget,
        userId,
        spent: 0,
        alertsEnabled: true
      });
      return docRef.id;
    } catch (error) {
      console.error('Error setting budget:', error);
      throw error;
    }
  }

  async updateBudget(id: string, updates: Partial<Budget>): Promise<void> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const docRef = doc(db, 'users', userId, 'budgets', id);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error('Error updating budget:', error);
      throw error;
    }
  }

  async deleteBudget(id: string): Promise<void> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const docRef = doc(db, 'users', userId, 'budgets', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting budget:', error);
      throw error;
    }
  }

  async checkBudgetAlerts(transactions: Transaction[]): Promise<BudgetAlert[]> {
    const budgets = await this.getBudgets();
    const currentMonth = new Date().toISOString().slice(0, 7);
    const alerts: BudgetAlert[] = [];
    
    const monthlyExpenses: { [key: string]: number } = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const date = new Date(t.date);
        const month = date.toISOString().slice(0, 7);
        if (month === currentMonth) {
          monthlyExpenses[t.category] = (monthlyExpenses[t.category] || 0) + t.amount;
        }
      }
    });
    
    for (const budget of budgets) {
      const spent = monthlyExpenses[budget.category] || 0;
      const percentage = (spent / budget.monthlyLimit) * 100;
      
      if (percentage >= 90) {
        alerts.push({
          category: budget.category,
          budgetLimit: budget.monthlyLimit,
          spent: spent,
          percentage: percentage,
          message: percentage >= 100 
            ? `EXCEEDED ${budget.category} budget! Spent $${spent} / $${budget.monthlyLimit}`
            : `${percentage.toFixed(0)}% of ${budget.category} budget. Spent $${spent} / $${budget.monthlyLimit}`
        });
      }
    }
    
    return alerts;
  }
}