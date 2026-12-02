# RepairLab AI

Mi laboratorio personal de electrónica y reparación. App web instalable (PWA) hecha con React + Vite.

## Cómo abrirla en la laptop

Abre PowerShell y ejecuta, uno por uno:

```powershell
cd C:\Users\usuario\repairlab
npm run build
npm run preview
```

Luego abre en el navegador: http://localhost:4173

Para verla en el teléfono (misma red Wi‑Fi), usa la dirección "Network" que muestra la consola, por ejemplo http://192.168.1.15:4173

Para cerrarla: en PowerShell pulsa `Ctrl + C`.

## Modo desarrollo (los cambios se ven al instante)

```powershell
npm run dev
```

## Estructura

```
src/
  main.jsx          arranque de la app
  App.jsx           navegación entre pantallas y barra inferior
  screens.js        lista de pantallas y en qué fase se construyen
  screens/          una archivo por pantalla
  data/safety.js    recordatorios y niveles de riesgo
  styles.css        estilos (tema oscuro)
public/             iconos de la app
```

## Fases

0. Preparación ✅
1. MVP: equipos, reparaciones, herramientas, copias de seguridad ✅
2. Biblioteca de componentes, diagnóstico guiado, calculadora ✅
3. Tutor, prácticas y progreso ✅ (etapas 0–2; las etapas 3–6 se irán agregando)
4. IA: analizador de fotos y tutor conversacional ✅ (requiere tu clave de API en Ajustes; se guarda solo en el dispositivo)
5. Sincronización en la nube
