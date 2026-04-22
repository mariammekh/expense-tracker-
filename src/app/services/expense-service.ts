import { Injectable } from '@angular/core';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy,
  getDocs,
  getFirestore
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { Transaction, Category, DEFAULT_CATEGORIES } from '../models/expense';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private db = db;
  private auth = getAuth();

  private getTransactionsRef() {
    const userId = this.auth.currentUser?.uid;
    if (!userId) throw new Error('User not authenticated');
    return collection(this.db, 'users', userId, 'transactions');
  }

  async getTransactions(): Promise<Transaction[]> {
    try {
      const q = query(
        this.getTransactionsRef(),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Transaction));
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    }
  }

  async addTransaction(transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Promise<string> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const newTransaction = {
        ...transaction,
        userId,
        createdAt: new Date()
      };
      
      const docRef = await addDoc(collection(this.db, 'users', userId, 'transactions'), newTransaction);
      return docRef.id;
    } catch (error) {
      console.error('Error adding transaction:', error);
      throw error;
    }
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<void> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const docRef = doc(this.db, 'users', userId, 'transactions', id);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  async deleteTransaction(id: string): Promise<void> {
    try {
      const userId = this.auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');
      
      const docRef = doc(this.db, 'users', userId, 'transactions', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  async getTransactionsByMonth(year: number, month: number): Promise<Transaction[]> {
    const allTransactions = await this.getTransactions();
    return allTransactions.filter(t => {
      const date = new Date(t.date);
      return date.getFullYear() === year && date.getMonth() === month;
    });
  }

  
  async getCategories(): Promise<Category[]> {

    return DEFAULT_CATEGORIES;
  }

  async loadCategories(): Promise<void> {

    console.log('Categories loaded');
  }
}