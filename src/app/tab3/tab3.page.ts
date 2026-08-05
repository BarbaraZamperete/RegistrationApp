import { Component } from '@angular/core';
import { DataService } from '../services/data.service';

interface Category {
  id: number;
  name: string;
  icon: string;
}

interface EventRecord {
  id: number;
  date: string;
  category: number;
}

interface MonthlyResult {
  label: string;
  count: number;
}

interface CategoryStatistics {
  mostFrequentMonth: MonthlyResult | null;
  leastFrequentMonth: MonthlyResult | null;
  monthlyAverage: number;
  averageInterval: number | null;
  longestStreak: number;
  yearlyTotal: number;
  total: number;
}

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page {
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  isLoading = false;
  currentYear = new Date().getFullYear();
  statistics: CategoryStatistics | null = null;

  constructor(private dataService: DataService) {}

  async ionViewWillEnter() {
    await this.loadCategories();
  }

  async loadCategories() {
    await this.dataService.initDB();
    this.categories = (await this.dataService.service.getCategories()) || [];

    const selectedCategoryStillExists = this.categories.some(
      category => category.id === this.selectedCategoryId,
    );

    if (!selectedCategoryStillExists) {
      this.selectedCategoryId = this.categories[0]?.id ?? null;
    }

    await this.loadStatistics();
  }

  async onCategoryChanged() {
    this.selectedCategoryId = Number(this.selectedCategoryId);
    await this.loadStatistics();
  }

  get selectedCategory(): Category | undefined {
    return this.categories.find(category => category.id === this.selectedCategoryId);
  }

  private async loadStatistics() {
    if (!this.selectedCategoryId) {
      this.statistics = null;
      return;
    }

    this.isLoading = true;
    try {
      const events = (await this.dataService.service.getEventsByCategory(
        this.selectedCategoryId,
      )) as EventRecord[];
      this.statistics = this.calculateStatistics(events || []);
    } finally {
      this.isLoading = false;
    }
  }

  private calculateStatistics(events: EventRecord[]): CategoryStatistics {
    const monthlyCounts = new Map<string, number>();
    const dates = new Set<string>();
    let yearlyTotal = 0;

    for (const event of events) {
      const month = event.date.slice(0, 7);
      monthlyCounts.set(month, (monthlyCounts.get(month) || 0) + 1);
      dates.add(event.date);

      if (event.date.startsWith(`${this.currentYear}-`)) {
        yearlyTotal++;
      }
    }

    const months = [...monthlyCounts.entries()]
      .map(([month, count]) => ({ month, count, label: this.formatMonth(month) }))
      .sort((first, second) => first.month.localeCompare(second.month));

    const mostFrequent = months.reduce<typeof months[number] | null>(
      (result, month) => !result || month.count > result.count ? month : result,
      null,
    );
    const leastFrequent = months.reduce<typeof months[number] | null>(
      (result, month) => !result || month.count < result.count ? month : result,
      null,
    );

    const orderedDates = [...dates].sort();
    const intervals = orderedDates.slice(1).map((date, index) =>
      this.daysBetween(orderedDates[index], date),
    );

    return {
      mostFrequentMonth: mostFrequent,
      leastFrequentMonth: leastFrequent,
      monthlyAverage: months.length ? events.length / months.length : 0,
      averageInterval: intervals.length
        ? intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length
        : null,
      longestStreak: this.calculateLongestStreak(orderedDates),
      yearlyTotal,
      total: events.length,
    };
  }

  private formatMonth(month: string): string {
    const [year, monthNumber] = month.split('-').map(Number);
    const label = new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(year, monthNumber - 1, 1));

    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  private daysBetween(firstDate: string, secondDate: string): number {
    const first = new Date(`${firstDate}T00:00:00`);
    const second = new Date(`${secondDate}T00:00:00`);
    return Math.round((second.getTime() - first.getTime()) / 86_400_000);
  }

  private calculateLongestStreak(orderedDates: string[]): number {
    if (!orderedDates.length) {
      return 0;
    }

    let longestStreak = 1;
    let currentStreak = 1;

    for (let index = 1; index < orderedDates.length; index++) {
      if (this.daysBetween(orderedDates[index - 1], orderedDates[index]) === 1) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }

    return longestStreak;
  }
}
