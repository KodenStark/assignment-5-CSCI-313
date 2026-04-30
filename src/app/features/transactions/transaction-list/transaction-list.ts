import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { TransactionService } from '../../../core/services/transaction';
import { CategoryService } from '../../../core/services/category';
import { Auth } from '../../../core/services/auth';
import { Transaction, Category } from '../../../core/model';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-transaction-list',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    RouterLink,
  ],
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.css',
})
export class TransactionList {
  allTransactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  categories: Category[] = [];

  // Filter values
  filterCategory = '';
  filterStartDate = '';
  filterEndDate = '';
  filterMinAmount: number | null = null;
  filterMaxAmount: number | null = null;

  constructor(
    private transactionService: TransactionService,
    private categoryService: CategoryService,
    private authService: Auth,
    private router: Router,
  ) {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.loadData();
    });
  }

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.allTransactions = await this.transactionService.getTransactions(user.uid);
    this.filteredTransactions = [...this.allTransactions];
    this.categories = await this.categoryService.getCategories(user.uid);
  }

  applyFilters() {
    this.filteredTransactions = this.allTransactions.filter((t) => {
      // Category filter
      if (this.filterCategory && t.category !== this.filterCategory) return false;

      // Date range filter
      if (this.filterStartDate && t.date < this.filterStartDate) return false;
      if (this.filterEndDate && t.date > this.filterEndDate) return false;

      // Amount range filter
      if (this.filterMinAmount !== null && t.amount < this.filterMinAmount) return false;
      if (this.filterMaxAmount !== null && t.amount > this.filterMaxAmount) return false;

      return true;
    });
  }

  clearFilters() {
    this.filterCategory = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.filterMinAmount = null;
    this.filterMaxAmount = null;
    this.filteredTransactions = [...this.allTransactions];
  }

  async onDelete(id: string) {
    await this.transactionService.deleteTransaction(id);
    this.allTransactions = this.allTransactions.filter((t) => t.id !== id);
    this.applyFilters();
  }
}
