import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { SqliteService } from './services/sqlite.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor( private platfrom: Platform, private dbService: SqliteService) {
    this.initializeApp();
  }

  async initializeApp() {
    await this.platfrom.ready();
    await this.dbService.initDB();
    console.log('Database initialized');
  }
}
