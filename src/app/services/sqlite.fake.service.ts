import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SqliteFakeService {
  private categories: { id: number; name: string; icon: string }[] = [];
  private events: { id: number; date: string; category: number; name: string; icon: string }[] = [];
  private nextCategoryId = 1;
  private nextEventId = 1;

  async initDB() {
    // Não faz nada no fake, mas simula inicialização
    this.categories = [];
    this.events = [];
    this.nextCategoryId = 1;
    this.nextEventId = 1;
  }

  async addCategory(name: string, icon: string) {
    this.categories.push({ id: this.nextCategoryId++, name, icon });
  }

  async getCategories() {
    return this.categories;
  }

  async removeCategory(id: number) {
    this.categories = this.categories.filter(c => c.id !== id);
    this.events = this.events.filter(e => e.category !== id);
  }

  async addEvent(date: string, categoryId: number) {
    const cat = this.categories.find(c => c.id === categoryId);
    if (!cat) return;
    this.events.push({
      id: this.nextEventId++,
      date,
      category: categoryId,
      name: cat.name,
      icon: cat.icon,
    });
  }

  async getEvents() {
    return this.events;
  }

  async getEventsByDate(date: string) {
    return this.events.filter(e => e.date === date);
  }

  async getEventsByCategory(categoryId: number) {
    return this.events.filter(e => e.category === categoryId);
  }

  async getEventsByMonth(year: number, month: number) {
    const monthStr = month < 10 ? '0' + month : '' + month;
    const start = `${year}-${monthStr}-01`;
    const endDay = new Date(year, month, 0).getDate();
    const end = `${year}-${monthStr}-${endDay}`;

    return this.events.filter(e => e.date >= start && e.date <= end);
  }

  async removeEvent(id: number) {
    this.events = this.events.filter(e => e.id !== id);
  }
}
