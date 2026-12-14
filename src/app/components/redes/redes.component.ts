import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-redes',
  standalone: false,
  templateUrl: './redes.component.html',
  styleUrl: './redes.component.css'
})
export class RedesComponent {
  protocoloAbierto: string | null = null;

  abrirProtocolo(protocolo: string): void {
    this.protocoloAbierto = this.protocoloAbierto === protocolo ? null : protocolo;
  }

  cerrarProtocolo(): void {
    this.protocoloAbierto = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarProtocolo();
  }
}
