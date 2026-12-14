import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface FilaDato {
  indice: number;
  nombres: string | null;
  edad: number | null;
  ciudad: string;
  duplicado: boolean;
}

type PasoVista = 'original' | 'head' | 'vacios' | 'resumen' | 'duplicados' | 'limpia';

@Component({
  selector: 'app-python',
  standalone: false,
  templateUrl: './python.component.html',
  styleUrl: './python.component.css'
})
export class PythonComponent {
  readonly datosOriginales: FilaDato[] = [
    { indice: 0, nombres: 'Juan', edad: 28, ciudad: 'Bogotá', duplicado: false },
    { indice: 1, nombres: 'Ana', edad: 22, ciudad: 'Medellín', duplicado: false },
    { indice: 2, nombres: 'Pedro', edad: null, ciudad: 'Cali', duplicado: false },
    { indice: 3, nombres: 'Luisa', edad: 30, ciudad: 'Bogotá', duplicado: false },
    { indice: 4, nombres: 'Ana', edad: 22, ciudad: 'Medellín', duplicado: true },
    { indice: 5, nombres: null, edad: 25, ciudad: 'Cali', duplicado: false }
  ];

  pasoActual: PasoVista = 'original';
  verCodigo = false;
  copiado = false;

  readonly pasos: { id: PasoVista; etiqueta: string; comando: string }[] = [
    { id: 'original', etiqueta: 'Tabla original', comando: 'df' },
    { id: 'head', etiqueta: 'Primeras filas', comando: 'df.head(3)' },
    { id: 'vacios', etiqueta: 'Detectar vacíos', comando: 'df.isnull().sum()' },
    { id: 'resumen', etiqueta: 'Estadísticas', comando: 'df.describe()' },
    { id: 'duplicados', etiqueta: 'Ver duplicados', comando: 'df.duplicated()' },
    { id: 'limpia', etiqueta: 'Limpiar tabla', comando: 'df = df.drop_duplicates()' }
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  seleccionarPaso(paso: PasoVista): void {
    this.pasoActual = paso;
  }

  get filasVisibles(): FilaDato[] {
    if (this.pasoActual === 'head') {
      return this.datosOriginales.slice(0, 3);
    }
    if (this.pasoActual === 'limpia') {
      return this.datosOriginales.filter((f) => !f.duplicado);
    }
    return this.datosOriginales;
  }

  get comandoActual(): string {
    return this.pasos.find((p) => p.id === this.pasoActual)?.comando ?? 'df';
  }

  get explicacionPaso(): string {
    switch (this.pasoActual) {
      case 'original':
        return 'Cargamos 6 registros en un DataFrame (df) con Pandas y NumPy. A simple vista ya hay datos faltantes y una fila repetida.';
      case 'head':
        return 'Con df.head(3) vemos una muestra rápida de las primeras 3 filas sin cargar toda la tabla (o df.tail(n) para las últimas).';
      case 'vacios':
        return 'df.isnull().sum() revisa celda por celda: detectó 1 nombre vacío (None) y 1 edad vacía (np.nan).';
      case 'resumen':
        return 'df.describe() resume automáticamente las columnas numéricas (en este caso la edad) y df.info() muestra tipos de datos.';
      case 'duplicados':
        return 'df.duplicated() marca como True las filas 100% repetidas. Aquí la fila #4 (Ana, 22, Medellín) está duplicada.';
      case 'limpia':
        return 'Regla de oro: df.drop_duplicates() crea una copia limpia; al reasignar df = ... la tabla queda con 5 registros únicos.';
    }
  }

  get codigoActual(): string {
    if (this.pasoActual === 'original') {
      return `import pandas as pd
import numpy as np

mis_datos = {
    'nombres': ['Juan', 'Ana', 'Pedro', 'Luisa', 'Ana', None],
    'edad': [28, 22, np.nan, 30, 22, 25],
    'ciudad': ['Bogotá', 'Medellín', 'Cali', 'Bogotá', 'Medellín', 'Cali']
}

df = pd.DataFrame(mis_datos)`;
    }
    if (this.pasoActual === 'duplicados' || this.pasoActual === 'limpia') {
      return `# 1. Detectar duplicados
print("Duplicados:", df.duplicated().sum())

# 2. Eliminar y guardar en df (Regla de oro)
df = df.drop_duplicates()
print(df)`;
    }
    return `print(df.head(3))        # Primeras filas
print(df.info())         # Columnas y tipos de dato
print(df.isnull().sum()) # Conteo de vacíos
print(df.describe())     # Estadísticas numéricas`;
  }

  get estadisticasEdad(): { count: number; mean: string; min: number; max: number } {
    const edades = this.datosOriginales.map((f) => f.edad).filter((e): e is number => e !== null);
    const total = edades.reduce((a, b) => a + b, 0);
    return {
      count: edades.length,
      mean: (total / edades.length).toFixed(1),
      min: Math.min(...edades),
      max: Math.max(...edades)
    };
  }

  inicialNombre(nombre: string | null): string {
    return nombre ? nombre.charAt(0).toUpperCase() : '?';
  }

  copiarCodigo(): void {
    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(this.codigoActual).catch(() => {});
    }
    this.copiado = true;
    setTimeout(() => {
      this.copiado = false;
    }, 1600);
  }
}
