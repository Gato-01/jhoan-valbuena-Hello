import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-bd',
  standalone: false,
  templateUrl: './bd.component.html',
  styleUrl: './bd.component.css'
})
export class BDComponent {
  mostrarModalSql: boolean = false;
  mostrarModalMysql: boolean = false;
  mostrarMo: boolean = false;

  cerrarModales(): void {
    this.mostrarModalSql = false;
    this.mostrarModalMysql = false;
    this.mostrarMo = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarModales();
  }
}
