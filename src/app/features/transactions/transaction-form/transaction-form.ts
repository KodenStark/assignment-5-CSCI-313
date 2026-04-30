import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { TransactionService } from '../../../core/services/transaction';
import { CategoryService } from '../../../core/services/category';
import { Auth } from '../../../core/services/auth';
import { Transaction, Category } from '../../../core/model';

@Component({
  selector: 'app-transaction-form',
  imports: [CommonModule, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatRadioModule, MatSelectModule],
  templateUrl: './transaction-form.html',
  styleUrl: './transaction-form.css',
})
export class TransactionForm implements OnInit {
  transaction: Transaction = {
    amount: 0,
    category: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    type: 'expense',
    userId: '',
  };

  categories: Category[] = [];
  error = '';

  constructor(
    private transactionService: TransactionService,
    private categoryService: CategoryService,
    private authService: Auth,
    private router: Router,
  ) {}

  async ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.transaction.userId = user.uid;
      this.categories = await this.categoryService.getCategories(user.uid);
    }
  }

  async onSubmit() {
    if (!this.transaction.amount || !this.transaction.category) {
      this.error = 'Please fill in all required fields.';
      return;
    }
    try {
      await this.transactionService.addTransaction(this.transaction);
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err.message;
    }
  }

  onCancel(){
    this.router.navigate(['/dashboard']);
  }
}
