import { Component } from '@angular/core';
import { AlertController, Platform } from '@ionic/angular';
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
  readonly emojiOptions = [
    '💊', '🏃‍♀️', '💼', '🍎', '❤️', '🚿',
    '📖', '🎨', '🧖‍♀️', '🧹', '💻', '🥗',
    '🏥', '🌞', '🌜', '🌿', '💅', '🏋️‍♀️',
    '👩‍🔬', '🎯', '🧠', '✂️', '💩', '🕯️',
    '💡', '🤒', '🦷', '📦', '🛒', '🏡',
  ];

  constructor(
    private alertController: AlertController,
    private dataService: DataService,
    private platform: Platform,
  ) { }

  ionViewWillEnter() {
    this.loadCategories();
  }

  async chooseEmoji() {
    if (this.platform.is('android') || this.platform.is('ios')) {
      await this.chooseEmojiFromKeyboard();
      return;
    }

    await this.chooseEmojiFromList();
  }

  private async chooseEmojiFromKeyboard() {
    const alert = await this.alertController.create({
      header: 'Escolha um emoji',
      message: 'Use o teclado do celular para inserir o emoji que desejar.',
      inputs: [{
        name: 'emoji',
        type: 'text',
        value: this.newCategoryIcon,
        placeholder: 'Ex.: 🏃',
      }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: ({ emoji }) => {
            const selectedEmoji = emoji.trim();
            if (!selectedEmoji) {
              return false;
            }
            this.newCategoryIcon = selectedEmoji;
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  private async chooseEmojiFromList() {
    const alert = await this.alertController.create({
      header: 'Escolha um emoji',
      message: 'Selecione um emoji para a categoria.',
      inputs: this.emojiOptions.map(emoji => ({
        name: emoji,
        type: 'radio' as const,
        label: emoji,
        value: emoji,
        checked: emoji === this.newCategoryIcon,
      })),
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: (emoji: string) => {
            if (!emoji) {
              return false;
            }
            this.newCategoryIcon = emoji;
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  async loadCategories() {
    await this.dataService.initDB();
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
