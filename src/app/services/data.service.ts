import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { SqliteService } from './sqlite.service';
import { SqliteFakeService } from './sqlite.fake.service';


@Injectable({
  providedIn: 'root'
})
export class DataService {
  private isNative: boolean;
  private initializationPromise?: Promise<void>;

  constructor(
    private platform: Platform,
    private sqliteService: SqliteService,
    private sqliteFakeService: SqliteFakeService
  ) {
    this.isNative = this.platform.is('android') || this.platform.is('ios');
  }

  get service() {
    return this.isNative ? this.sqliteService : this.sqliteFakeService;
  }

  async initDB() {
    if (!this.initializationPromise) {
      this.initializationPromise = this.service.initDB();
    }

    await this.initializationPromise;
  }
}
