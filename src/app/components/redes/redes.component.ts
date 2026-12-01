import { Component } from '@angular/core';

@Component({
  selector: 'app-redes',
  standalone: false,
  templateUrl: './redes.component.html',
  styleUrl: './redes.component.css'
})
export class RedesComponent {
  protocoloAbierto: string | null = null;
}
