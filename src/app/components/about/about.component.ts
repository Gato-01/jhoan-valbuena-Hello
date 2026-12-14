import { Component, HostListener } from '@angular/core';

interface EtapaHistoria {
  id: string;
  etiqueta: string;
  titulo: string;
  texto: string;
}

interface PasionTech {
  id: string;
  titulo: string;
  resumen: string;
  herramientas: string[];
}

interface FotoGaleria {
  src: string;
  alt: string;
  titulo: string;
  subtitulo: string;
}

interface GaleriaPasatiempo {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  fotos: FotoGaleria[];
}

interface Pasatiempo {
  id: string;
  nombre: string;
  frase: string;
  detalle: string;
  acento: string;
  ctaLabel?: string;
  galeria?: GaleriaPasatiempo;
}

@Component({
  selector: 'app-about',
  standalone: false,
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class AboutComponent {
  etapaActiva = 'hoy';
  pasionActiva = 'datos';
  pasatiempoActivo = 'running';
  galeriaAbierta: GaleriaPasatiempo | null = null;

  readonly etapas: EtapaHistoria[] = [
    {
      id: 'hoy',
      etiqueta: 'Hoy',
      titulo: 'Ingeniero de Sistemas · UNIMINUTO',
      texto:
        'Soy Jhoan Stevan Valbuena Salamanca. Me enfoco en crear soluciones prácticas que unan el análisis de datos, el desarrollo web y la seguridad informática.'
    },
    {
      id: 'compensar',
      etiqueta: 'Compensar',
      titulo: 'Analítica, Dashboards y Linux',
      texto:
        'Como practicante desarrollé aplicaciones analíticas para Gestión Integral de Activos (GIA) con Python, Dash, Plotly, Pandas y despliegue en Ubuntu Server.'
    },
    {
      id: 'claro',
      etiqueta: 'Claro',
      titulo: 'Infraestructura y Soporte',
      texto:
        'Inicié mi experiencia práctica dando soporte sobre infraestructura, firewall corporativo y atención de incidentes técnicos.'
    }
  ];

  readonly pasionesTech: PasionTech[] = [
    {
      id: 'datos',
      titulo: 'Convertir datos en decisiones',
      resumen:
        'Disfruto tomar bases de datos extensas, limpiarlas y transformarlas en indicadores claros y dashboards interactivos.',
      herramientas: ['Python', 'Pandas', 'Plotly / Dash', 'SQL Server', 'MySQL']
    },
    {
      id: 'redes',
      titulo: 'Entender y proteger redes',
      resumen:
        'Me apasiona experimentar en entornos Linux/Kali, configurar topologías en Packet Tracer y analizar cómo viaja y se resguarda la información.',
      herramientas: ['Linux', 'Kali / VirtualBox', 'Packet Tracer', 'Nmap', 'TCP/IP']
    },
    {
      id: 'web',
      titulo: 'Construir apps con impacto real',
      resumen:
        'Me gusta diseñar interfaces fluidas y útiles, desde este portafolio en Angular hasta proyectos con Machine Learning como SIPRED-DIA.',
      herramientas: ['Angular', 'TypeScript', 'Django', 'Git & GitHub', 'Docker']
    }
  ];

  readonly pasatiempos: Pasatiempo[] = [
    {
      id: 'running',
      nombre: 'Running',
      frase: 'Despejar la mente kilómetro a kilómetro',
      detalle:
        'Salir a correr me ayuda a mantener disciplina, constancia y energía para afrontar retos técnicos complejos con la mente fresca.',
      acento: '#0284c7',
      ctaLabel: 'Ver fotos y logros →',
      galeria: {
        etiqueta: 'Pasatiempo · Running',
        titulo: 'Correr para superar metas',
        descripcion:
          'El running me ha enseñado que la constancia y la disciplina lo cambian todo, tanto en el deporte como en la ingeniería. Entrenar para carreras en Bogotá —como la Media Maratón de Bogotá (21K) y la Allianz 15K— me ayuda a mantener enfoque, resistencia y una mente despejada.',
        fotos: [
          {
            src: '/Imagenes/media-maraton.jpg',
            alt: 'Media Maratón de Bogotá',
            titulo: 'Media Maratón de Bogotá (21K)',
            subtitulo: 'Meta cumplida con medalla en mano'
          },
          {
            src: '/Imagenes/allianz-15k.jpg',
            alt: 'Carrera Allianz 15K Bogotá',
            titulo: 'Carrera Allianz 15K Bogotá',
            subtitulo: 'Medalla oficial 15K · Tu motivo, tu carrera'
          }
        ]
      }
    },
    {
      id: 'bicicleta',
      nombre: 'Bicicleta',
      frase: 'Rutas nuevas y movimiento al aire libre',
      detalle:
        'Montar en bicicleta es mi forma favorita de desconectarme de las pantallas, subir puertos exigentes y recargar baterías.',
      acento: '#10b981',
      ctaLabel: 'Ver fotos y rutas →',
      galeria: {
        etiqueta: 'Pasatiempo · Ciclismo',
        titulo: 'Subiendo los puertos de Bogotá',
        descripcion:
          'Cada ascenso en bicicleta es un reto de paciencia, ritmo y resistencia. Disfruto salir a rodar hacia subidas icónicas como el Alto de Patios y el Alto de Guadalupe para desconectar, respirar aire puro y disfrutar la montaña.',
        fotos: [
          {
            src: '/Imagenes/alto-de-patios.jpg',
            alt: 'Ascenso al Alto de Patios en bicicleta',
            titulo: 'Alto de Patios',
            subtitulo: 'Puerto clásico de ruta en Bogotá'
          },
          {
            src: '/Imagenes/alto-guadalupe.jpg',
            alt: 'Ascenso a Guadalupe en bicicleta',
            titulo: 'Alto de Guadalupe',
            subtitulo: 'Subida exigente rodeada de montaña'
          }
        ]
      }
    },
    {
      id: 'videojuegos',
      nombre: 'Videojuegos',
      frase: 'Estrategia, reflejos y buenas historias',
      detalle:
        'Los videojuegos despiertan mi curiosidad por la lógica, la resolución rápida de problemas y, por supuesto, el buen entretenimiento.',
      acento: '#8b5cf6'
    }
  ];

  get etapaSeleccionada(): EtapaHistoria {
    return this.etapas.find((e) => e.id === this.etapaActiva) ?? this.etapas[0];
  }

  get pasionSeleccionada(): PasionTech {
    return this.pasionesTech.find((p) => p.id === this.pasionActiva) ?? this.pasionesTech[0];
  }

  get pasatiempoSeleccionado(): Pasatiempo {
    return this.pasatiempos.find((h) => h.id === this.pasatiempoActivo) ?? this.pasatiempos[0];
  }

  seleccionarPasatiempo(hobby: Pasatiempo): void {
    this.pasatiempoActivo = hobby.id;
    if (hobby.galeria) {
      this.galeriaAbierta = hobby.galeria;
    }
  }

  cerrarGaleria(): void {
    this.galeriaAbierta = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarGaleria();
  }
}
