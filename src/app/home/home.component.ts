import { Component, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  backgroundImageUrl: string = 'https://images.pexels.com/photos/33314204/pexels-photo-33314204.jpeg';
  mostrarHojaVida = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  abrirHojaVida(): void {
    this.mostrarHojaVida = true;
  }

  cerrarHojaVida(): void {
    this.mostrarHojaVida = false;
  }

  imprimirHojaVida(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.print();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarHojaVida();
  }
}
