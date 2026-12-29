import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular/standalone';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, HeaderComponent, FooterComponent],
})
export class HomePage {
  // Must match the hero-line-rise animation duration in home.page.scss.
  private readonly lineCycleSeconds = 255;
  private readonly lineCount = 51;
  readonly lineSpacingSeconds = this.lineCycleSeconds / this.lineCount;
  readonly heroLines = Array.from({ length: this.lineCount }, (_, index) => index);

  constructor() {}

  seeProjects(section: HTMLElement): void {
    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }
}
