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
} from 'firebase/firestore';
import { db } from '../firebase.config';
import { Transaction } from '../model';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private collectionName = 'transactions';

  // Add a new transaction
  addTransaction(transaction: Transaction) {
    const ref = collection(db, this.collectionName);
    return addDoc(ref, transaction);
  }

  // Update an existing transaction
  updateTransaction(id: string, transaction: Partial<Transaction>) {
    const ref = doc(db, this.collectionName, id);
    return updateDoc(ref, transaction);
  }

  // Delete a transaction
  deleteTransaction(id: string) {
    const ref = doc(db, this.collectionName, id);
    return deleteDoc(ref);
  }

  // Get all transactions for a user
  async getTransactions(userId: string): Promise<Transaction[]> {
    const ref = collection(db, this.collectionName);
    const q = query(ref, where('userId', '==', userId), orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Transaction);
  }

  // Filter transactions by date range
  async getTransactionsByDateRange(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<Transaction[]> {
    const ref = collection(db, this.collectionName);
    const q = query(
      ref,
      where('userId', '==', userId),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'desc'),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Transaction);
  }

  // Filter by category
  async getTransactionsByCategory(userId: string, category: string): Promise<Transaction[]> {
    const ref = collection(db, this.collectionName);
    const q = query(ref, where('userId', '==', userId), where('category', '==', category));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Transaction);
  }
}
