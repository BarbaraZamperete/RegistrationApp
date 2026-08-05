import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';
import { IonRouterOutlet, Platform } from '@ionic/angular';
import { DataService } from './services/data.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  @ViewChild(IonRouterOutlet, { static: true }) routerOutlet!: IonRouterOutlet;

  constructor(
    private platform: Platform,
    private router: Router,
    private dataService: DataService,
  ) {
    this.initializeApp();
  }

  async initializeApp() {
    await this.platform.ready();
    await this.dataService.initDB();
    this.configureAndroidBackButton();
    console.log('Database initialized');
  }

  private configureAndroidBackButton() {
    this.platform.backButton.subscribeWithPriority(10, () => {
      if (!this.platform.is('android')) {
        return;
      }

      if (this.routerOutlet.canGoBack()) {
        this.routerOutlet.pop();
        return;
      }

      if (this.router.url !== '/tabs/tab2') {
        this.router.navigateByUrl('/tabs/tab2');
        return;
      }

      void App.exitApp();
    });
  }
}
