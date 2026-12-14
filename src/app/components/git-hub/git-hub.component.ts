import { Component, HostListener, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface RepoCard {
  nombre: string;
  descripcion: string;
  lenguaje: string;
  colorLenguaje: string;
  estrellas: number;
  forks: number;
  url: string;
  destacado?: boolean;
  temas: string[];
  actualizado: string;
}

interface ComandoGit {
  comando: string;
  descripcion: string;
}

interface TerminalEntry {
  comando: string;
  salida: string;
  explicacion: string;
}

type CategoriaComando = 'inicio' | 'ramas' | 'remotos' | 'deshacer';
type ZonaGit = 'working' | 'staging' | 'local' | 'remoto';

@Component({
  selector: 'app-git-hub',
  standalone: false,
  templateUrl: './git-hub.component.html',
  styleUrl: './git-hub.component.css'
})
export class GitHubComponent implements OnInit {
  readonly usuarioGithub = 'Gato-01';
  readonly urlPerfil = 'https://github.com/Gato-01';

  avatarUrl: string | null = null;
  reposPublicosCount = 6;
  seguidoresCount = 0;
  datosEnVivo = false;

  filtroActivo = 'Todos';
  repoSeleccionado: RepoCard | null = null;

  // Estado del simulador de flujo Git
  zonaActual: ZonaGit = 'working';
  ramaActual = 'main';
  commitsLocales = 0;
  commitsRemotos = 0;
  historialTerminal: TerminalEntry[] = [
    {
      comando: 'git status',
      salida: 'On branch main\nChanges not staged for commit:\n  modified: src/app/components/git-hub/git-hub.component.html',
      explicacion: 'Tienes cambios locales sin preparar todavía en el Working Directory.'
    }
  ];

  // Estado del simulador de ramas
  commitsMain: string[] = ['c1', 'c2'];
  commitsFeature: string[] = [];
  featureCreada = false;
  featureMergeada = false;

  // Cheat sheet de comandos
  categoriaActiva: CategoriaComando = 'inicio';
  comandoCopiado: string | null = null;

  readonly coloresLenguaje: Record<string, string> = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    Python: '#3572a5',
    HTML: '#e34c26',
    CSS: '#563d7c',
    SQL: '#e38c00',
    Angular: '#dd0031'
  };

  repositorios: RepoCard[] = [
    {
      nombre: 'Mi-Protafolio',
      descripcion: 'Portafolio personal desarrollado en Angular con secciones interactivas de Redes, Bases de Datos, Angular y GitHub.',
      lenguaje: 'TypeScript',
      colorLenguaje: '#3178c6',
      estrellas: 1,
      forks: 0,
      url: 'https://github.com/Gato-01/Mi-Protafolio',
      destacado: true,
      temas: ['Angular', 'TypeScript', 'CSS', 'SSR'],
      actualizado: 'Repositorio principal'
    },
    {
      nombre: 'Laboratorios-Packet-Tracer',
      descripcion: 'Topologías de red, direccionamiento IPv4, servicios HTTP, FTP, DNS y correo electrónico simulados en Cisco Packet Tracer.',
      lenguaje: 'HTML',
      colorLenguaje: '#e34c26',
      estrellas: 0,
      forks: 0,
      url: 'https://github.com/Gato-01',
      temas: ['Redes', 'TCP/IP', 'DNS', 'Packet Tracer'],
      actualizado: 'Prácticas de redes'
    },
    {
      nombre: 'Scripts-Python-Seguridad',
      descripcion: 'Colección de utilidades en Python para automatización, análisis básico de red y buenas prácticas de ciberseguridad.',
      lenguaje: 'Python',
      colorLenguaje: '#3572a5',
      estrellas: 0,
      forks: 0,
      url: 'https://github.com/Gato-01',
      temas: ['Python', 'Ciberseguridad', 'CLI'],
      actualizado: 'Automatización'
    },
    {
      nombre: 'Modelos-Bases-de-Datos',
      descripcion: 'Scripts SQL y diseño relacional para consultas, normalización, vistas y procedimientos almacenados en MySQL.',
      lenguaje: 'SQL',
      colorLenguaje: '#e38c00',
      estrellas: 0,
      forks: 0,
      url: 'https://github.com/Gato-01',
      temas: ['MySQL', 'SQL', 'Modelado ER'],
      actualizado: 'Bases de datos'
    }
  ];

  readonly comandosPorCategoria: Record<CategoriaComando, ComandoGit[]> = {
    inicio: [
      { comando: 'git init', descripcion: 'Inicializa un nuevo repositorio Git en la carpeta actual.' },
      { comando: 'git clone <url>', descripcion: 'Descarga una copia completa de un repositorio remoto.' },
      { comando: 'git status', descripcion: 'Muestra archivos modificados, preparados o sin seguimiento.' },
      { comando: 'git add .', descripcion: 'Prepara todos los cambios del directorio para el próximo commit.' },
      { comando: 'git commit -m "mensaje"', descripcion: 'Guarda una nueva versión (snapshot) en el historial local.' }
    ],
    ramas: [
      { comando: 'git branch', descripcion: 'Lista todas las ramas locales y marca la actual.' },
      { comando: 'git checkout -b feature/nueva', descripcion: 'Crea una nueva rama y cambia inmediatamente a ella.' },
      { comando: 'git switch main', descripcion: 'Cambia de forma segura hacia la rama principal.' },
      { comando: 'git merge feature/nueva', descripcion: 'Fusiona los cambios de la rama indicada en tu rama actual.' }
    ],
    remotos: [
      { comando: 'git remote -v', descripcion: 'Muestra las URLs remotas configuradas (fetch y push).' },
      { comando: 'git push -u origin main', descripcion: 'Sube tus commits locales a GitHub por primera vez.' },
      { comando: 'git pull origin main', descripcion: 'Descarga y fusiona los cambios más recientes desde GitHub.' },
      { comando: 'git fetch', descripcion: 'Consulta actualizaciones remotas sin modificar tu código local.' }
    ],
    deshacer: [
      { comando: 'git restore <archivo>', descripcion: 'Descarta cambios no preparados en el archivo indicado.' },
      { comando: 'git restore --staged <archivo>', descripcion: 'Saca un archivo del Staging Area sin borrar tus cambios.' },
      { comando: 'git log --oneline', descripcion: 'Muestra el historial resumido de commits con su identificador.' },
      { comando: 'git revert <id-commit>', descripcion: 'Crea un nuevo commit que revierte un cambio anterior sin borrar historial.' }
    ]
  };

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarDatosGithub();
    }
  }

  private async cargarDatosGithub(): Promise<void> {
    try {
      const [perfilRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${this.usuarioGithub}`),
        fetch(`https://api.github.com/users/${this.usuarioGithub}/repos?sort=updated&per_page=6`)
      ]);

      if (perfilRes.ok) {
        const perfil = await perfilRes.json();
        this.avatarUrl = perfil.avatar_url ?? null;
        this.reposPublicosCount = perfil.public_repos ?? this.reposPublicosCount;
        this.seguidoresCount = perfil.followers ?? 0;
        this.datosEnVivo = true;
      }

      if (reposRes.ok) {
        const reposApi = await reposRes.json();
        if (Array.isArray(reposApi) && reposApi.length > 0) {
          this.repositorios = reposApi.map((repo) => {
            const lenguaje = repo.language || 'TypeScript';
            return {
              nombre: repo.name,
              descripcion: repo.description || 'Proyecto alojado en GitHub.',
              lenguaje,
              colorLenguaje: this.coloresLenguaje[lenguaje] || '#8b949e',
              estrellas: repo.stargazers_count ?? 0,
              forks: repo.forks_count ?? 0,
              url: repo.html_url,
              destacado: repo.name === 'Mi-Protafolio',
              temas: Array.isArray(repo.topics) && repo.topics.length > 0 ? repo.topics : [lenguaje, 'GitHub'],
              actualizado: new Date(repo.updated_at).toLocaleDateString('es-CO', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })
            };
          });
        }
      }
    } catch {
      // Mantiene los proyectos locales si no hay conexión o se supera el límite de la API
    }
  }

  get filtrosDisponibles(): string[] {
    const lenguajes = Array.from(new Set(this.repositorios.map((r) => r.lenguaje)));
    return ['Todos', ...lenguajes];
  }

  get reposFiltrados(): RepoCard[] {
    if (this.filtroActivo === 'Todos') {
      return this.repositorios;
    }
    return this.repositorios.filter((repo) => repo.lenguaje === this.filtroActivo);
  }

  seleccionarFiltro(filtro: string): void {
    this.filtroActivo = filtro;
  }

  abrirModalRepo(repo: RepoCard): void {
    this.repoSeleccionado = repo;
  }

  cerrarModalRepo(): void {
    this.repoSeleccionado = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarModalRepo();
  }

  // Acciones del simulador de flujo Git
  ejecutarComandoSimulador(accion: 'status' | 'add' | 'commit' | 'branch' | 'push' | 'reset'): void {
    if (accion === 'reset') {
      this.zonaActual = 'working';
      this.ramaActual = 'main';
      this.commitsLocales = 0;
      this.commitsRemotos = 0;
      this.historialTerminal = [
        {
          comando: 'git status',
          salida: 'On branch main\nChanges not staged for commit:\n  modified: src/app/components/git-hub/git-hub.component.html',
          explicacion: 'Simulador reiniciado. Hay un archivo modificado en el Working Directory.'
        }
      ];
      return;
    }

    if (accion === 'status') {
      const estados: Record<ZonaGit, string> = {
        working: 'Changes not staged for commit:\n  modified: git-hub.component.html',
        staging: 'Changes to be committed:\n  modified: git-hub.component.html',
        local: `Your branch '${this.ramaActual}' is ahead of 'origin/${this.ramaActual}' by ${this.commitsLocales} commit(s).`,
        remoto: `nothing to commit, working tree clean (sincronizado con GitHub)`
      };
      this.agregarEntradaTerminal('git status', `On branch ${this.ramaActual}\n${estados[this.zonaActual]}`, 'Consulta el estado actual de tu repositorio.');
      return;
    }

    if (accion === 'add') {
      this.zonaActual = 'staging';
      this.agregarEntradaTerminal(
        'git add .',
        'staged: src/app/components/git-hub/git-hub.component.html',
        'Los cambios pasaron al Staging Area, listos para incluirse en el próximo commit.'
      );
      return;
    }

    if (accion === 'commit') {
      if (this.zonaActual === 'working') {
        this.agregarEntradaTerminal(
          'git commit -m "feat: seccion github"',
          'no changes added to commit (use "git add .")',
          'Primero debes ejecutar "git add ." para pasar los cambios al Staging Area.'
        );
        return;
      }
      this.zonaActual = 'local';
      this.commitsLocales += 1;
      this.agregarEntradaTerminal(
        'git commit -m "feat: seccion github"',
        `[${this.ramaActual} a1b2c3${this.commitsLocales}] feat: seccion github\n 1 file changed, 45 insertions(+)`,
        `Se guardó el commit #${this.commitsLocales} en tu repositorio local (${this.ramaActual}).`
      );
      return;
    }

    if (accion === 'branch') {
      this.ramaActual = this.ramaActual === 'main' ? 'feature/ui' : 'main';
      this.agregarEntradaTerminal(
        `git switch -c ${this.ramaActual}`,
        `Switched to branch '${this.ramaActual}'`,
        `Cambiaste a la rama "${this.ramaActual}" para trabajar cambios aislados.`
      );
      return;
    }

    if (accion === 'push') {
      if (this.commitsLocales === 0) {
        this.agregarEntradaTerminal(
          `git push origin ${this.ramaActual}`,
          'Everything up-to-date',
          'No hay commits nuevos locales para subir. Haz "git add ." y "git commit" primero.'
        );
        return;
      }
      this.zonaActual = 'remoto';
      this.commitsRemotos += this.commitsLocales;
      this.commitsLocales = 0;
      this.agregarEntradaTerminal(
        `git push origin ${this.ramaActual}`,
        `Enumerating objects: 5, done.\nTo https://github.com/Gato-01/Mi-Protafolio.git\n   e4f5a6b..a1b2c3d  ${this.ramaActual} -> ${this.ramaActual}`,
        `Tus commits se subieron correctamente al repositorio remoto en GitHub.`
      );
    }
  }

  private agregarEntradaTerminal(comando: string, salida: string, explicacion: string): void {
    this.historialTerminal = [...this.historialTerminal.slice(-4), { comando, salida, explicacion }];
  }

  // Simulador visual de ramas
  agregarCommitMain(): void {
    const siguiente = `c${this.commitsMain.length + this.commitsFeature.length + 1}`;
    this.commitsMain = [...this.commitsMain, siguiente];
  }

  crearOAvanzarFeature(): void {
    this.featureCreada = true;
    this.featureMergeada = false;
    const siguiente = `f${this.commitsFeature.length + 1}`;
    this.commitsFeature = [...this.commitsFeature, siguiente];
  }

  hacerMergeFeature(): void {
    if (!this.featureCreada || this.commitsFeature.length === 0 || this.featureMergeada) {
      return;
    }
    this.featureMergeada = true;
    this.commitsMain = [...this.commitsMain, `merge`];
  }

  reiniciarRamas(): void {
    this.commitsMain = ['c1', 'c2'];
    this.commitsFeature = [];
    this.featureCreada = false;
    this.featureMergeada = false;
  }

  // Cheat sheet
  seleccionarCategoria(categoria: CategoriaComando): void {
    this.categoriaActiva = categoria;
  }

  copiarComando(comando: string): void {
    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(comando).catch(() => {});
    }
    this.comandoCopiado = comando;
    setTimeout(() => {
      if (this.comandoCopiado === comando) {
        this.comandoCopiado = null;
      }
    }, 1800);
  }
}
