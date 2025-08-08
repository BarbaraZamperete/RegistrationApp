import { Component } from '@angular/core';
import { SqliteService } from '../services/sqlite.service';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page {
  newCategoryName: string = '';
  newCategoryIcon: string = '';
  categories: { id: number; name: string; icon: string }[] = [];

  emojiOptions: string[] = [
    '💊', '🏃‍♀️', '💼', '🍎', '❤️', '🚿', 
    '📖', '🎨', '🧖‍♀️', '🧹', '💻', '🥗', 
    '🏥', '🌞', '🌜', '🌿', '💅', '🏋️‍♀️',
    '👩‍🔬', '🎯', '🧠', '✂️', '💩', '🕯️', 
    '💡', '🤒', '🦷', '📦', '🛒', '🏡'
  ];


  constructor(private sqliteService: SqliteService,  private dataService: DataService) { }

  ionViewWillEnter() {
    this.loadCategories();
  }

  selectEmoji(emoji: string) {
    this.newCategoryIcon = emoji;
  }

  async loadCategories() {
    const result = await this.dataService.service.getCategories();
    this.categories = result || [];
  }

  async addCategory() {
    if (this.newCategoryIcon.trim() === '') {
      console.warn('Selecione um emoji antes de salvar.');
      return;
    }

    try {
      await this.dataService.service.addCategory(this.newCategoryName, this.newCategoryIcon); // nome vazio, ícone selecionado
      this.newCategoryIcon = '';
      this.newCategoryName = '';

      await this.loadCategories();
    } catch (err) {
      console.error('Erro ao adicionar categoria:', err);
    }
  }


  async deleteCategory(id: number) {
    await this.dataService.service.removeCategory(id);
    this.loadCategories();
  }
}
