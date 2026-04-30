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
import { Category } from '../model'; 

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private collectionName = 'categories';

  // Predefined default categories
  readonly defaultCategories: Category[] = [
    { name: 'Food', icon: '🍔', color: '#FF5722', userId: 'default' },
    { name: 'Rent', icon: '🏠', color: '#3F51B5', userId: 'default' },
    { name: 'Travel', icon: '✈️', color: '#009688', userId: 'default' },
    { name: 'Shopping', icon: '🛍️', color: '#E91E63', userId: 'default' },
    { name: 'Healthcare', icon: '💊', color: '#4CAF50', userId: 'default' },
    { name: 'Utilities', icon: '💡', color: '#FF9800', userId: 'default' },
    { name: 'Salary', icon: '💰', color: '#8BC34A', userId: 'default' },
    { name: 'Bills', icon: '🧾', color: '#607D*B', userId: 'default' },
    { name: 'Other', icon: '📦', color: '#9E9E9E', userId: 'default' },
  ];

  addCategory(category: Category) {
    const ref = collection(db, this.collectionName);
    return addDoc(ref, category);
  }

  updateCategory(id: string, category: Partial<Category>) {
    const ref = doc(db, this.collectionName, id);
    return updateDoc(ref, category);
  }

  deleteCategory(id: string) {
    const ref = doc(db, this.collectionName, id);
    return deleteDoc(ref);
  }

  async getCategories(userId: string): Promise<Category[]> {
    const ref = collection(db, this.collectionName);
    const q = query(ref, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const userCategories = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Category);
    return [...this.defaultCategories, ...userCategories];
  }
}
