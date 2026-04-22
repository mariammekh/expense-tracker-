import { Injectable } from '@angular/core';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs,
  getFirestore
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { Budget, BudgetAlert } from '../models/budget.model';
import { Transaction } from '../models/expense';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private db = db;
  private auth = getAuth();

  private getBudgetsRef() {
    const userId = this.auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');
    return collection(this.db, 'users', userId, 'budgets');
  }

  async getBudgets(): Promise<Budget[]> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) return [];
      
      const q = query(collection(this.db, 'users', userId, 'budgets'));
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

  async setBudget(budget: Omit<Budget, 'id' | 'userId'>): Promise<string> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const docRef = await addDoc(collection(this.db, 'users', userId, 'budgets'), {
        ...budget,
        userId,
        spent: 0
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
      
      const docRef = doc(this.db, 'users', userId, 'budgets', id);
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
      
      const docRef = doc(this.db, 'users', userId, 'budgets', id);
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
            ? `⚠️ You have EXCEEDED your ${budget.category} budget! Spent $${spent} / $${budget.monthlyLimit}`
            : `⚠️ You are at ${percentage.toFixed(0)}% of your ${budget.category} budget. Spent $${spent} / $${budget.monthlyLimit}`
        });
      }
    }
    
    return alerts;
  }
}