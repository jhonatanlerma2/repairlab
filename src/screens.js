// Lista de módulos de la app. "phase" indica en qué fase del plan se construyó cada uno.
export const SCREENS = {
  inicio: { title: 'Inicio', icon: '🏠' },
  equipos: { title: 'Mis equipos', icon: '📱', phase: 1 },
  'reparacion-nueva': { title: 'Nueva reparación', icon: '🩺', phase: 1 },
  registro: { title: 'Registro de reparaciones', icon: '📋', phase: 1 },
  herramientas: { title: 'Herramientas', icon: '🧰', phase: 1 },
  ajustes: { title: 'Ajustes', icon: '⚙️', phase: 1 },
  diagnostico: { title: 'Diagnóstico guiado', icon: '🔍', phase: 2 },
  biblioteca: { title: 'Biblioteca de componentes', icon: '📚', phase: 2 },
  calculadora: { title: 'Calculadora de reparación', icon: '💲', phase: 2 },
  aprender: { title: 'Aprender', icon: '🎓', phase: 3 },
  progreso: { title: 'Mi progreso', icon: '📈', phase: 3 }
}

// Pestañas de la barra inferior.
export const NAV_LABELS = { inicio: 'Inicio', equipos: 'Equipos', aprender: 'Aprender', registro: 'Registro' }
