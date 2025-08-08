import { ChangeDetectorRef, Component } from '@angular/core';
import { SqliteService } from '../services/sqlite.service';
import { DataService } from '../services/data.service';


@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page {

  selectedDate = new Date();
  weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
  calendarDays: {
    date: Date;
    isToday: boolean;
    categoryIcons: string[];
  }[] = [];

  categories: { id: number; name: string; icon: string }[] = [];
  categoryIcons: string[] = [];

  events: { id: number; date: string; category: number; name: string; icon: string }[] = [];

  currentDate: Date = new Date();
  eventsForSelectedDate: { id: number; date: string; category: number; name: string; icon: string }[] = [];
  newEventCategory: string = '';
  newEventTitle: string = '';

  constructor(private cdRef: ChangeDetectorRef, private sqliteService: SqliteService, private dataService: DataService) { }

  async ngAfterViewInit() {
    await this.loadCategories(); // <== carregar eventos do mês atual
    await this.generateCalendar();
    this.cdRef.detectChanges();
  }

  ionViewWillEnter() {
    this.loadCategories();
  }

  async loadCategories() {
    const result = await this.dataService.service.getCategories();
    this.categories = result || [];
  }

  async loadEventsForMonth(year = this.currentDate.getFullYear(), month = this.currentDate.getMonth()) {
    console.log('Carregando eventos para o mês:', month+1);
    this.events = await this.dataService.service.getEventsByMonth(year, month + 1);
    console.log('Eventos carregados para o mês atual:', this.events);
  }

  changeMonth(direction: number) {
    const newDate = new Date(this.currentDate);
    newDate.setMonth(this.currentDate.getMonth() + direction);
    this.currentDate = newDate;
    console.log('Data alterado para:', this.currentDate);
    this.events = [];
    this.generateCalendar();
    this.cdRef.detectChanges();
  }

  get currentMonthName(): string {
    const raw = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(this.currentDate);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  async generateCalendar() {
    await this.loadEventsForMonth();
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendar: any[] = [];

    for (let i = 0; i < startDay; i++) {
      calendar.push({ date: null });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isoDate = date.toISOString().split('T')[0];
      const dayEvents = this.events.filter(e => e.date === isoDate);
      // const categoryIcons = Array.from(
      //   new Set(dayEvents.map(e => e.icon).filter(Boolean))
      // );
      const categoryIcons = dayEvents.map(e => e.icon).filter(Boolean);

      const isToday = this.isSameDate(date, new Date());

      calendar.push({ date, isToday, categoryIcons });
    }

    this.calendarDays = calendar;
  }

  isSameDate(d1: Date, d2: Date) {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  }

  async selectDay(day: any) {
    if (day.date) {
      this.selectedDate = day.date;
      await this.loadEventsForDate();
    }
  }

  isSelected(day: any): boolean {
    return (
      day.date &&
      this.selectedDate &&
      this.isSameDate(day.date, this.selectedDate)
    );
  }

  async addEvent() {
    if (this.newEventCategory && this.selectedDate) {
      const selected = this.selectedDate.toISOString().split('T')[0];

      await this.dataService.service.addEvent(selected, parseInt(this.newEventCategory));
      await this.loadEventsForDate();

      this.newEventCategory = '';
      this.newEventTitle = '';
      await this.generateCalendar();
    }
  }

  async loadEventsForDate() {
    const selected = this.selectedDate.toISOString().split('T')[0];
    console.log('Carregando eventos para a data:', selected);

    this.eventsForSelectedDate = [];

    this.eventsForSelectedDate = await this.dataService.service.getEventsByDate(selected);
    this.eventsForSelectedDate = this.eventsForSelectedDate || [];
  }

  onDateSelected(date: Date){
    this.selectedDate = date;
    this.loadEventsForDate();
  }


  async removeEvent(eventToRemove: { id: number; date: string }) {
    await this.dataService.service.removeEvent(eventToRemove.id);
    await this.loadEventsForDate();
  }

}