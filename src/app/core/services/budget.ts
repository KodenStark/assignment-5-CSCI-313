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
} from 'firebase/firestore';
import { db } from '../firebase.config';
import { Budget } from '../model';
@Injectable({
  providedIn: 'root',
})
export class BudgetService {
  private collectionName = 'budgets';

  addBudget(budget: Budget) {
    const ref = collection(db, this.collectionName);
    return addDoc(ref, budget);
  }

  updateBudget(id: string, budget: Partial<Budget>) {
    const ref = doc(db, this.collectionName, id);
    return updateDoc(ref, budget);
  }

  deleteBudget(id: string) {
    const ref = doc(db, this.collectionName, id);
    return deleteDoc(ref);
  }

  async getBudgets(userId: string): Promise<Budget[]> {
    const ref = collection(db, this.collectionName);
    const q = query(ref, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Budget);
  }

  async getBudgetForMonth(userId: string, month: string): Promise<Budget[]> {
    const ref = collection(db, this.collectionName);
    const q = query(ref, where('userId', '==', userId), where('month', '==', month));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Budget);
  }
}
