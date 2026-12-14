import { Component, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface ConceptoLinux {
  id: string;
  titulo: string;
  resumen: string;
  detalle: string;
  ejemplo: string;
}

interface DirectorioLinux {
  ruta: string;
  nivel: number;
  etiquetaCorta: string;
  descripcion: string;
  usoSeguridad: string;
}

interface PasoVirtualBox {
  id: string;
  numero: string;
  titulo: string;
  resumen: string;
  pasos: string[];
  comando?: string;
}

interface ComandoLinux {
  comando: string;
  descripcion: string;
}

interface PuertoInfo {
  puerto: string;
  protocolo: string;
  servicio: string;
  riesgoDefensa: string;
}

interface NmapModo {
  id: string;
  etiqueta: string;
  comando: string;
  explicacion: string;
  salida: string;
}

interface TemaSeguridad {
  id: string;
  titulo: string;
  subtitulo: string;
  resumen: string;
  puntos: string[];
}

type CategoriaComandoLinux = 'archivos' | 'permisos' | 'red';

@Component({
  selector: 'app-angular',
  standalone: false,
  templateUrl: './angular.component.html',
  styleUrl: './angular.component.css'
})
export class AngularComponent {
  // Módulo 1: Conceptos Linux y árbol de directorios
  conceptoAbierto: string | null = 'kernel';
  directorioSeleccionado: DirectorioLinux;

  // Módulo 2: Paso a paso VirtualBox
  pasoVbAbierto: string | null = 'vb1';

  // Módulo 3: Comandos y puertos
  categoriaComando: CategoriaComandoLinux = 'archivos';
  comandoCopiado: string | null = null;

  // Módulo 4: Nmap interactivo
  nmapSeleccionado: string = 'basico';

  // Módulo 5: Modal de Ingeniería Social / Privacidad / Hacking Ético
  temaModal: TemaSeguridad | null = null;

  readonly conceptosLinux: ConceptoLinux[] = [
    {
      id: 'kernel',
      titulo: '1. Kernel (Núcleo)',
      resumen: 'Puente entre el software y el hardware físico (CPU, RAM, disco).',
      detalle:
        'Cuando un programa necesita acceder al disco duro, la memoria o la CPU, no habla directo con el hardware: le hace una petición al kernel. Gestiona procesos, memoria y seguridad del sistema.',
      ejemplo: 'uname -r  # Muestra la versión del kernel Linux'
    },
    {
      id: 'terminal',
      titulo: '2. Terminal / Consola',
      resumen: 'Aplicación de texto para escribir comandos y ver respuestas.',
      detalle:
        'Es la ventana o interfaz gráfica que te permite interactuar con el sistema operativo mediante línea de comandos, enviando tus instrucciones al shell.',
      ejemplo: 'Atajo en Kali Linux: Ctrl + Alt + T'
    },
    {
      id: 'shell',
      titulo: '3. Shell (Intérprete)',
      resumen: 'El "cerebro" que interpreta los comandos detrás de la terminal.',
      detalle:
        'Recibe el texto que escribes en la terminal, lo interpreta, verifica sintaxis/variables y le indica al sistema operativo qué programa ejecutar (ej. Bash o Zsh en Kali).',
      ejemplo: 'echo $SHELL  # Muestra el shell activo (/bin/zsh o /bin/bash)'
    },
    {
      id: 'directorio',
      titulo: '4. Directorio y Root (/)',
      resumen: 'Carpetas jerárquicas que cuelgan todas del directorio raíz "/".',
      detalle:
        'Un directorio es una carpeta que organiza archivos y subcarpetas en forma de árbol. El más importante es "/" (Root), del cual nace todo el sistema (no confundirlo con el usuario administrador root).',
      ejemplo: 'cd / && ls  # Ir a la raíz y listar directorios principales'
    },
    {
      id: 'binarios',
      titulo: '5. Binarios',
      resumen: 'Programas ya compilados listos para ejecutarse.',
      detalle:
        'Son archivos ejecutables en lenguaje máquina. Cuando escribes comandos como ls, cat o nmap, en realidad estás ejecutando un archivo binario guardado en /bin o /usr/bin.',
      ejemplo: 'which nmap  # Muestra la ruta del binario (/usr/bin/nmap)'
    },
    {
      id: 'script',
      titulo: '6. Script',
      resumen: 'Archivo de texto con comandos que el shell ejecuta línea por línea.',
      detalle:
        'A diferencia de un binario compilado, un script es legible por humanos (por ejemplo en Bash o Python) y sirve para automatizar tareas repetitivas o auditorías.',
      ejemplo: './escaneo.sh  # Ejecuta un script con permiso +x'
    },
    {
      id: 'sudo',
      titulo: '7. Sudo (SuperUser DO)',
      resumen: 'Ejecuta un comando puntual con privilegios de administrador.',
      detalle:
        'Permite a un usuario normal ejecutar tareas administrativas (como instalar paquetes o realizar ciertos escaneos de red) sin tener que iniciar sesión permanente como usuario root.',
      ejemplo: 'sudo apt update  # Actualiza repositorios como administrador'
    }
  ];

  readonly arbolDirectorios: DirectorioLinux[] = [
    {
      ruta: '/',
      nivel: 0,
      etiquetaCorta: 'Raíz del sistema',
      descripcion: 'Directorio principal de más alto nivel del cual cuelgan todos los demás directorios de Linux.',
      usoSeguridad: 'Punto de partida absoluto para cualquier ruta; distinto del usuario administrador root.'
    },
    {
      ruta: '/bin',
      nivel: 1,
      etiquetaCorta: 'Enlace a /usr/bin (comandos básicos)',
      descripcion: 'Contiene comandos esenciales del sistema disponibles para todos los usuarios (ls, cp, cat, bash).',
      usoSeguridad: 'Verificar integridad de binarios básicos ayuda a detectar reemplazos maliciosos (rootkits).'
    },
    {
      ruta: '/boot',
      nivel: 1,
      etiquetaCorta: 'Archivos de arranque: kernel, GRUB',
      descripcion: 'Almacena el kernel Linux, imágenes de arranque y la configuración del gestor GRUB.',
      usoSeguridad: 'Proteger GRUB con contraseña evita modificaciones físicas en el arranque.'
    },
    {
      ruta: '/dev',
      nivel: 1,
      etiquetaCorta: 'Dispositivos: discos, USBs',
      descripcion: 'Representa dispositivos físicos y virtuales como archivos (/dev/sda, /dev/null, /dev/usb).',
      usoSeguridad: 'Permite inspeccionar discos montados o generar salidas descartadas con /dev/null.'
    },
    {
      ruta: '/etc',
      nivel: 1,
      etiquetaCorta: 'Archivos de configuración',
      descripcion: 'Guarda la configuración global del sistema y servicios (red, usuarios, SSH, hosts).',
      usoSeguridad: 'Archivos críticos como /etc/passwd, /etc/shadow, /etc/hosts y /etc/ssh/sshd_config.'
    },
    {
      ruta: '/home',
      nivel: 1,
      etiquetaCorta: 'Directorios de usuarios (/home/tu_usuario)',
      descripcion: 'Espacio personal de cada usuario estándar para sus documentos, descargas y configuraciones.',
      usoSeguridad: 'En Kali Linux moderno trabajas normalmente desde /home/kali con privilegios controlados.'
    },
    {
      ruta: '/lib',
      nivel: 1,
      etiquetaCorta: 'Librerías esenciales',
      descripcion: 'Bibliotecas compartidas necesarias para que funcionen los binarios de /bin y /sbin.',
      usoSeguridad: 'Incluye módulos del kernel y librerías críticas del sistema.'
    },
    {
      ruta: '/media',
      nivel: 1,
      etiquetaCorta: 'Montaje automático de USBs/CDs',
      descripcion: 'Punto donde el entorno gráfico monta automáticamente memorias USB o discos externos.',
      usoSeguridad: 'Útil para analizar dispositivos extraíbles en entornos controlados.'
    },
    {
      ruta: '/mnt',
      nivel: 1,
      etiquetaCorta: 'Montaje manual temporal',
      descripcion: 'Carpeta destinada a montar manualmente particiones, imágenes ISO o carpetas compartidas.',
      usoSeguridad: 'Común al montar carpetas compartidas de VirtualBox o imágenes forenses en solo lectura.'
    },
    {
      ruta: '/opt',
      nivel: 1,
      etiquetaCorta: 'Software de terceros (Chrome, herramientas)',
      descripcion: 'Almacena aplicaciones externas o herramientas adicionales descargadas manualmente.',
      usoSeguridad: 'Muy usado en Kali para guardar suites o scripts clonados desde GitHub.'
    },
    {
      ruta: '/proc',
      nivel: 1,
      etiquetaCorta: 'Sistema y procesos en tiempo real (virtual)',
      descripcion: 'Sistema de archivos virtual en RAM con información viva de CPU, memoria y cada proceso.',
      usoSeguridad: 'Permite inspeccionar procesos en ejecución y parámetros del kernel (/proc/cpuinfo).'
    },
    {
      ruta: '/root',
      nivel: 1,
      etiquetaCorta: 'Home del administrador root',
      descripcion: 'Carpeta personal exclusiva del superusuario root (no confundir con la raíz "/").',
      usoSeguridad: 'Solo accesible con privilegios máximos; aquí no deberían guardarse archivos cotidianos.'
    },
    {
      ruta: '/sbin',
      nivel: 1,
      etiquetaCorta: 'Comandos de administración',
      descripcion: 'Binarios reservados para tareas de administración del sistema (red, particiones, firewall).',
      usoSeguridad: 'Contiene utilidades como iptables, fdisk o ip que suelen requerir sudo.'
    },
    {
      ruta: '/tmp',
      nivel: 1,
      etiquetaCorta: 'Archivos temporales',
      descripcion: 'Espacio compartido donde cualquier usuario o programa puede escribir archivos temporales.',
      usoSeguridad: 'En auditorías se revisa con frecuencia porque suele usarse para pruebas o scripts temporales.'
    },
    {
      ruta: '/usr',
      nivel: 1,
      etiquetaCorta: 'Programas y recursos de usuario',
      descripcion: 'Contiene la mayoría de aplicaciones, librerías, documentación y herramientas instaladas.',
      usoSeguridad: 'Incluye wordlists comunes en Kali como /usr/share/wordlists.'
    },
    {
      ruta: '/usr/bin',
      nivel: 2,
      etiquetaCorta: 'La mayoría de comandos',
      descripcion: 'Aloja la mayor parte de los comandos ejecutables de usuario (nmap, python3, git, curl).',
      usoSeguridad: 'Principal ruta dentro del $PATH para lanzar herramientas de seguridad.'
    },
    {
      ruta: '/usr/lib',
      nivel: 2,
      etiquetaCorta: 'Librerías de /usr',
      descripcion: 'Bibliotecas utilizadas por los programas instalados en /usr/bin y /usr/sbin.',
      usoSeguridad: 'Soporta dependencias de intérpretes como Python y herramientas de red.'
    },
    {
      ruta: '/usr/local',
      nivel: 2,
      etiquetaCorta: 'Software instalado manualmente',
      descripcion: 'Programas compilados o instalados localmente por el administrador fuera del gestor apt.',
      usoSeguridad: 'Mantiene separadas las herramientas propias de las instaladas por el sistema.'
    },
    {
      ruta: '/var',
      nivel: 1,
      etiquetaCorta: 'Datos variables',
      descripcion: 'Almacena datos que cambian constantemente mientras el sistema opera (logs, colas, web).',
      usoSeguridad: 'Clave en análisis forense e incidentes por contener registros y servicios.'
    },
    {
      ruta: '/var/log',
      nivel: 2,
      etiquetaCorta: 'Archivos de registro (muy importante)',
      descripcion: 'Guarda los logs de sistema, autenticaciones, firewall y servicios.',
      usoSeguridad: 'Indispensable para detectar intentos de intrusión o fallos (auth.log, syslog).'
    },
    {
      ruta: '/var/www',
      nivel: 2,
      etiquetaCorta: 'Páginas web para un servidor',
      descripcion: 'Carpeta estándar donde Apache o Nginx alojan los archivos de un sitio web local.',
      usoSeguridad: 'Útil para montar laboratorios web locales de práctica en VirtualBox.'
    }
  ];

  readonly pasosVirtualBox: PasoVirtualBox[] = [
    {
      id: 'vb1',
      numero: '01',
      titulo: 'Levantar Kali Linux en VirtualBox',
      resumen: 'Crea un entorno aislado para practicar sin poner en riesgo tu sistema principal.',
      pasos: [
        'Descarga la imagen oficial de Kali Linux para VirtualBox (.ova / pre-built VM) desde kali.org.',
        'En VirtualBox haz clic en Archivo > Importar servicio virtualizado (o Nueva VM con ISO).',
        'Asigna al menos 2 a 4 GB de RAM, 2 núcleos de CPU y 30 GB de disco dinámico.',
        'Haz un Snapshot (Instantánea) inicial para poder volver atrás si algo falla en tus prácticas.'
      ]
    },
    {
      id: 'vb2',
      numero: '02',
      titulo: 'Configurar la red del laboratorio',
      resumen: 'Define cómo se comunica tu máquina Kali con tu equipo o con otras VMs de prueba.',
      pasos: [
        'NAT / Red NAT: Kali tiene salida a internet para actualizar paquetes, aislada de la red externa.',
        'Red Interna / Solo-Anfitrión: ideal para conectar Kali contra otra VM vulnerable (ej. Metasploitable) de forma segura.',
        'Adaptador Puente: le da a Kali una IP dentro de tu red local real (útil solo en redes propias).'
      ]
    },
    {
      id: 'vb3',
      numero: '03',
      titulo: 'Abrir consola y preparar herramientas',
      resumen: 'Inicia sesión, abre la terminal y verifica conectividad y repositorios.',
      pasos: [
        'Inicia sesión (usuario por defecto en imagen precompilada: kali / kali) y cámbialo con passwd.',
        'Abre la terminal con Ctrl + Alt + T o desde el icono de consola en la barra superior.',
        'Verifica tu dirección IP y actualiza los índices de paquetes del sistema.'
      ],
      comando: 'ip a && sudo apt update && sudo apt upgrade -y'
    }
  ];

  readonly comandosPorCategoria: Record<CategoriaComandoLinux, ComandoLinux[]> = {
    archivos: [
      { comando: 'pwd', descripcion: 'Muestra la ruta completa del directorio actual.' },
      { comando: 'ls -la', descripcion: 'Lista archivos, ocultos (.) y sus permisos detallados.' },
      { comando: 'cd /var/log', descripcion: 'Cambia de directorio hacia la ruta indicada.' },
      { comando: 'cat /etc/os-release', descripcion: 'Muestra el contenido de un archivo en la consola.' },
      { comando: 'grep -i "error" syslog', descripcion: 'Filtra líneas que contengan una palabra clave.' }
    ],
    permisos: [
      { comando: 'whoami', descripcion: 'Muestra el usuario con el que estás ejecutando la sesión.' },
      { comando: 'sudo su', descripcion: 'Inicia una sesión temporal con privilegios de administrador.' },
      { comando: 'chmod +x script.sh', descripcion: 'Asigna permiso de ejecución a un script.' },
      { comando: 'chown usuario:grupo archivo', descripcion: 'Cambia el propietario y grupo de un archivo.' },
      { comando: 'passwd', descripcion: 'Cambia la contraseña del usuario actual.' }
    ],
    red: [
      { comando: 'ip a', descripcion: 'Muestra interfaces de red y direcciones IP asignadas.' },
      { comando: 'ping -c 4 192.168.1.1', descripcion: 'Comprueba conectividad ICMP enviando 4 paquetes.' },
      { comando: 'ss -tulnp', descripcion: 'Lista puertos TCP/UDP abiertos y procesos escuchando.' },
      { comando: 'curl -I https://ejemplo.com', descripcion: 'Consulta las cabeceras HTTP de un servidor web.' },
      { comando: 'ps aux', descripcion: 'Muestra todos los procesos activos en el sistema.' }
    ]
  };

  readonly puertosClave: PuertoInfo[] = [
    {
      puerto: '21',
      protocolo: 'TCP',
      servicio: 'FTP',
      riesgoDefensa: 'Transfiere credenciales en texto plano. Se recomienda migrar a SFTP (puerto 22).'
    },
    {
      puerto: '22',
      protocolo: 'TCP',
      servicio: 'SSH',
      riesgoDefensa: 'Acceso remoto cifrado. Endurecer con llaves SSH, Fail2ban y deshabilitar login root.'
    },
    {
      puerto: '53',
      protocolo: 'UDP / TCP',
      servicio: 'DNS',
      riesgoDefensa: 'Resolución de nombres. Limitar transferencias de zona (AXFR) solo a servidores autorizados.'
    },
    {
      puerto: '80 / 443',
      protocolo: 'TCP',
      servicio: 'HTTP / HTTPS',
      riesgoDefensa: 'Servicios web. Usar TLS actualizado en 443, cabeceras seguras y redirección desde 80.'
    },
    {
      puerto: '445',
      protocolo: 'TCP',
      servicio: 'SMB',
      riesgoDefensa: 'Compartición de archivos Windows. Nunca exponer a internet y mantener parcheado.'
    },
    {
      puerto: '3306',
      protocolo: 'TCP',
      servicio: 'MySQL',
      riesgoDefensa: 'Motor de base de datos. Restringir acceso a localhost o red privada con firewall.'
    }
  ];

  readonly modosNmap: NmapModo[] = [
    {
      id: 'basico',
      etiqueta: 'Escaneo básico',
      comando: 'nmap 192.168.56.101',
      explicacion: 'Escanea los 1000 puertos TCP más comunes de un equipo en tu red de laboratorio VirtualBox.',
      salida:
        'Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for 192.168.56.101\nHost is up (0.0012s latency).\nNot shown: 996 closed tcp ports\nPORT     STATE SERVICE\n22/tcp   open  ssh\n80/tcp   open  http\n3306/tcp open  mysql'
    },
    {
      id: 'versiones',
      etiqueta: 'Detectar versiones (-sV)',
      comando: 'nmap -sV 192.168.56.101',
      explicacion: 'Consulta qué software y versión exacta corre en cada puerto abierto para verificar si hay actualizaciones pendientes.',
      salida:
        'PORT     STATE SERVICE VERSION\n22/tcp   open  ssh     OpenSSH 8.9p1 Ubuntu\n80/tcp   open  http    Apache httpd 2.4.52\n3306/tcp open  mysql   MySQL 8.0.35'
    },
    {
      id: 'puertos',
      etiqueta: 'Puertos específicos (-p)',
      comando: 'nmap -p 21,22,80,443 192.168.56.101',
      explicacion: 'Limita el análisis únicamente a los puertos indicados, acelerando la auditoría.',
      salida:
        'PORT    STATE  SERVICE\n21/tcp  closed ftp\n22/tcp  open   ssh\n80/tcp  open   http\n443/tcp closed https'
    },
    {
      id: 'red',
      etiqueta: 'Descubrir hosts (-sn)',
      comando: 'nmap -sn 192.168.56.0/24',
      explicacion: 'Realiza un barrido Ping sin escanear puertos para saber qué máquinas están activas dentro de la subred del laboratorio.',
      salida:
        'Nmap scan report for 192.168.56.1\nHost is up (0.0004s latency).\nNmap scan report for 192.168.56.101\nHost is up (0.0011s latency).\nNmap done: 256 IP addresses (2 hosts up) scanned.'
    },
    {
      id: 'os',
      etiqueta: 'Detectar SO (-O)',
      comando: 'sudo nmap -O 192.168.56.101',
      explicacion: 'Intenta identificar el sistema operativo analizando la huella de red TCP/IP (requiere privilegios sudo).',
      salida:
        'Device type: general purpose\nRunning: Linux 5.X\nOS CPE: cpe:/o:linux:linux_kernel:5.15\nOS details: Linux 5.15 - 6.1'
    }
  ];

  readonly temasSeguridad: TemaSeguridad[] = [
    {
      id: 'hacking',
      titulo: 'Hacking Ético (Metodología)',
      subtitulo: 'Auditoría autorizada para encontrar y corregir fallos antes que un atacante.',
      resumen:
        'El hacking ético siempre se realiza con autorización explícita y en entornos controlados siguiendo fases ordenadas.',
      puntos: [
        '1. Reconocimiento: recopilar información pública o de red del objetivo autorizado.',
        '2. Escaneo y enumeración: identificar hosts activos, puertos y versiones de servicios (ej. Nmap).',
        '3. Evaluación de vulnerabilidades: comprobar configuraciones débiles o software desactualizado.',
        '4. Mitigación y reporte: documentar hallazgos y aplicar parches o reglas de firewall.'
      ]
    },
    {
      id: 'ingenieria-social',
      titulo: 'Ingeniería Social',
      subtitulo: 'Manipulación psicológica para obtener acceso o información confidencial.',
      resumen:
        'En lugar de atacar un fallo técnico del software, busca engañar a la persona para que entregue contraseñas o ejecute archivos.',
      puntos: [
        'Phishing / Smishing: correos o SMS falsos que imitan bancos o servicios para robar credenciales.',
        'Pretexting: crear una historia falsa (falso soporte técnico) para pedir códigos o accesos.',
        'Baiting: dejar memorias USB o descargas llamativas ("facturas", "software gratis").',
        'Defensa clave: verificar remitentes y dominios, usar autenticación multifactor (MFA) y desconfiar de la urgencia.'
      ]
    },
    {
      id: 'privacidad-ip',
      titulo: 'Privacidad y Protección de IP',
      subtitulo: 'Cómo funciona el enmascaramiento de IP y tráfico cifrado en red.',
      resumen:
        'Tu IP pública identifica tu conexión ante los servidores. Existen mecanismos legítimos de privacidad y anonimato para proteger comunicaciones.',
      puntos: [
        'IP Pública vs Privada: la privada identifica tu equipo en tu red local (192.168.x.x); la pública te representa en internet.',
        'VPN (Red Privada Virtual): crea un túnel cifrado hacia un servidor intermedio que oculta tu IP real frente al destino.',
        'Proxy / Proxychains: redirige el tráfico de aplicaciones específicas a través de uno o varios servidores intermediarios.',
        'Red Tor: enruta paquetes cifrados en capas por múltiples nodos voluntarios para maximizar el anonimato en red.'
      ]
    }
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.directorioSeleccionado = this.arbolDirectorios[0];
  }

  alternarConcepto(id: string): void {
    this.conceptoAbierto = this.conceptoAbierto === id ? null : id;
  }

  seleccionarDirectorio(dir: DirectorioLinux): void {
    this.directorioSeleccionado = dir;
  }

  alternarPasoVb(id: string): void {
    this.pasoVbAbierto = this.pasoVbAbierto === id ? null : id;
  }

  seleccionarCategoriaComando(cat: CategoriaComandoLinux): void {
    this.categoriaComando = cat;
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

  get nmapActivo(): NmapModo {
    return this.modosNmap.find((m) => m.id === this.nmapSeleccionado) ?? this.modosNmap[0];
  }

  seleccionarNmap(id: string): void {
    this.nmapSeleccionado = id;
  }

  abrirTemaModal(tema: TemaSeguridad): void {
    this.temaModal = tema;
  }

  cerrarTemaModal(): void {
    this.temaModal = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarTemaModal();
  }
}
