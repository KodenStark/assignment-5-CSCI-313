import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TransactionService } from '../../../core/services/transaction';
import { Auth } from '../../../core/services/auth';
import { Transaction } from '../../../core/model';
import { filter } from 'rxjs/operators';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  @ViewChild('pieCanvas') pieCanvas!: ElementRef;
  @ViewChild('barCanvas') barCanvas!: ElementRef;

  private charts: Chart[] = [];
  transactions: Transaction[] = [];
  totalIncome = 0;
  totalExpenses = 0;
  balance = 0;

  constructor(
    private transactionService: TransactionService,
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    // Re-fetch data every time we navigate to the dashboard
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.loadData();
    });
  }

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    const user = this.authService.currentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }
    this.transactions = await this.transactionService.getTransactions(user.uid);
    this.calculateTotals();
    this.cdr.detectChanges(); // Ensure the view updates before building charts

    setTimeout(() => {
      this.charts.forEach((c) => c.destroy());
      this.charts = [];
      this.buildCharts();
    }, 300);
  }

  calculateTotals() {
    this.totalIncome = this.transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    this.totalExpenses = this.transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    this.balance = this.totalIncome - this.totalExpenses;
  }

  buildCharts() {
    this.buildPieChart();
    this.buildBarChart();
  }

  buildPieChart() {
    const expenses = this.transactions.filter((t) => t.type === 'expense');

    // Group spending by category
    const categoryTotals: { [key: string]: number } = {};
    expenses.forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    this.charts.push(
      new Chart(this.pieCanvas.nativeElement, {
        type: 'pie',
        data: {
          labels: Object.keys(categoryTotals),
          datasets: [
            {
              data: Object.values(categoryTotals),
              backgroundColor: [
                '#FF5722',
                '#3F51B5',
                '#009688',
                '#E91E63',
                '#4CAF50',
                '#FF9800',
                '#8BC34A',
                '#607D8B',
                '#9E9E9E',
              ],
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'bottom' },
          },
        },
      }),
    );
  }

  buildBarChart() {
    // Get last 6 months
    const months: string[] = [];
    const incomeData: number[] = [];
    const expenseData: number[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = date.toISOString().slice(0, 7); // e.g. "2025-03"
      const label = date.toLocaleString('default', { month: 'short', year: '2-digit' });

      months.push(label);

      const monthTransactions = this.transactions.filter((t) => t.date.startsWith(monthStr));

      incomeData.push(
        monthTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
      );
      expenseData.push(
        monthTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
      );
    }

    this.charts.push(
      new Chart(this.barCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: months,
          datasets: [
            {
              label: 'Income',
              data: incomeData,
              backgroundColor: '#4CAF50',
            },
            {
              label: 'Expenses',
              data: expenseData,
              backgroundColor: '#F44336',
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'top' },
          },
          scales: {
            y: { beginAtZero: true },
          },
        },
      }),
    );
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
