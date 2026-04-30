import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BudgetService } from '../../../core/services/budget';
import { TransactionService } from '../../../core/services/transaction';
import { CategoryService } from '../../../core/services/category';
import { Auth } from '../../../core/services/auth';
import { Budget, Category } from '../../../core/model';

@Component({
  selector: 'app-budget-planner',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatProgressBarModule,
    RouterLink
  ],
  templateUrl: './budget-planner.html',
  styleUrl: './budget-planner.css',
})
export class BudgetPlanner {
  budgets: Budget[] = [];
  categories: Category[] = [];
  spendingMap: { [category: string]: number } = {};
  currentMonth = new Date().toISOString().slice(0, 7);
  error = '';
  success = '';

  newBudget: Budget = {
    category: '',
    amount: 0,
    month: this.currentMonth,
    userId: '',
  };

  constructor(
    private budgetService: BudgetService,
    private transactionService: TransactionService,
    private categoryService: CategoryService,
    private authService: Auth,
    private cdr: ChangeDetectorRef,
  ) {}

  async ngOnInit() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.newBudget.userId = user.uid;
    this.categories = await this.categoryService.getCategories(user.uid);
    this.budgets = await this.budgetService.getBudgetForMonth(user.uid, this.currentMonth);

    // Calculate actual spending per category for this month
    const transactions = await this.transactionService.getTransactionsByDateRange(
      user.uid,
      this.currentMonth + '-01',
      this.currentMonth + '-31',
    );

    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        this.spendingMap[t.category] = (this.spendingMap[t.category] || 0) + t.amount;
      });

      this.cdr.detectChanges(); // Ensure the view updates with budgets and spending
  }

  async onAddBudget() {
    if (!this.newBudget.category || !this.newBudget.amount) {
      this.error = 'Please fill in all fields.';
      return;
    }
    try {
      await this.budgetService.addBudget(this.newBudget);
      this.success = 'Budget saved!';
      this.budgets = await this.budgetService.getBudgetForMonth(
        this.newBudget.userId,
        this.currentMonth,
      );
      this.newBudget.category = '';
      this.newBudget.amount = 0;
    } catch (err: any) {
      this.error = err.message;
    }
    this.cdr.detectChanges();
  }

  // Returns how much of the budget has been spent as a percentage
  getSpendingPercent(budget: Budget): number {
    const spent = this.spendingMap[budget.category] || 0;
    return Math.min((spent / budget.amount) * 100, 100);
  }

  // Returns the actual amount spent for a category
  getSpent(budget: Budget): number {
    return this.spendingMap[budget.category] || 0;
  }

  // Returns true if spending is over 80% of budget
  isNearLimit(budget: Budget): boolean {
    return this.getSpendingPercent(budget) >= 80;
  }

  async onDeleteBudget(id: string) {
    await this.budgetService.deleteBudget(id);
    this.budgets = this.budgets.filter((b) => b.id !== id);
  }
}
