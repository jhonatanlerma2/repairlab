// App.jsx — decide qué pantalla mostrar y dibuja la barra de navegación inferior.
// La pantalla actual se guarda en el "#" de la dirección, por ejemplo:
//   #equipos            → lista de equipos
//   #equipo/3           → ficha del equipo número 3
//   #reparacion/7       → reparación número 7
// Así el botón "atrás" del teléfono funciona sin librerías extra.
import { useEffect, useState } from 'react'
import Home from './screens/Home.jsx'
import Placeholder from './screens/Placeholder.jsx'
import { EquiposLista, EquipoForm, EquipoDetalle } from './screens/Equipos.jsx'
import { ReparacionNueva, ReparacionDetalle, Registro } from './screens/Reparaciones.jsx'
import { Herramientas } from './screens/Herramientas.jsx'
import { Ajustes } from './screens/Ajustes.jsx'
import { BibliotecaLista, ComponenteDetalle } from './screens/Biblioteca.jsx'
import { DiagnosticoLista, GuiaRunner } from './screens/Diagnostico.jsx'
import { Calculadora } from './screens/Calculadora.jsx'
import { Ruta, Leccion, Practica, Progreso } from './screens/Aprender.jsx'
import { Analizador, Tutor } from './screens/IA.jsx'
import { SCREENS, NAV_LABELS } from './screens.js'

function leerRuta() {
  const [nombre = '', param] = window.location.hash.replace('#', '').split('/')
  // Los registros de la base usan números; las fichas de la biblioteca y las guías usan texto.
  const id = param === undefined ? undefined : (/^\d+$/.test(param) ? Number(param) : param)
  return { nombre: nombre || 'inicio', id }
}

export default function App() {
  const [ruta, setRuta] = useState(leerRuta)

  useEffect(() => {
    const onHash = () => { setRuta(leerRuta()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // go('equipo/3') cambia de pantalla. Con { replace: true } no deja la pantalla actual en el historial.
  const go = (destino, { replace = false } = {}) => {
    const hash = destino === 'inicio' ? '' : `#${destino}`
    if (replace) { history.replaceState(null, '', hash || window.location.pathname); setRuta(leerRuta()) }
    else window.location.hash = hash
  }

  const { nombre, id } = ruta
  let pantalla
  switch (nombre) {
    case 'inicio': pantalla = <Home go={go} />; break
    case 'equipos': pantalla = <EquiposLista go={go} />; break
    case 'equipo-nuevo': pantalla = <EquipoForm go={go} />; break
    case 'equipo-editar': pantalla = <EquipoForm id={id} go={go} />; break
    case 'equipo': pantalla = <EquipoDetalle key={id} id={id} go={go} />; break
    case 'reparacion-nueva': pantalla = <ReparacionNueva equipoId={id} go={go} />; break
    case 'reparacion': pantalla = <ReparacionDetalle key={id} id={id} go={go} />; break
    case 'registro': pantalla = <Registro go={go} />; break
    case 'herramientas': pantalla = <Herramientas />; break
    case 'ajustes': pantalla = <Ajustes />; break
    case 'biblioteca': pantalla = <BibliotecaLista go={go} />; break
    case 'componente': pantalla = <ComponenteDetalle id={id} go={go} />; break
    case 'diagnostico': pantalla = <DiagnosticoLista go={go} />; break
    case 'guia': pantalla = <GuiaRunner key={id} guiaId={id} go={go} />; break
    case 'calculadora': pantalla = <Calculadora go={go} />; break
    case 'aprender': pantalla = <Ruta go={go} />; break
    case 'leccion': pantalla = <Leccion key={id} id={id} go={go} />; break
    case 'practica': pantalla = <Practica key={id} id={id} go={go} />; break
    case 'progreso': pantalla = <Progreso go={go} />; break
    case 'analizador': pantalla = <Analizador go={go} />; break
    case 'tutor': pantalla = <Tutor key={id ?? 'general'} leccionId={id} go={go} />; break
    default:
      pantalla = SCREENS[nombre] ? <Placeholder screen={SCREENS[nombre]} go={go} /> : <Home go={go} />
  }

  // Qué pestaña de la barra inferior se marca como activa.
  const pestana = nombre.startsWith('equipo') ? 'equipos'
    : nombre.startsWith('reparacion') ? 'registro'
    : ['leccion', 'practica', 'progreso'].includes(nombre) ? 'aprender'
    : nombre

  return (
    <div className="app">
      <main className="content">{pantalla}</main>
      <nav className="bottom-nav" aria-label="Navegación principal">
        {Object.keys(NAV_LABELS).map((nid) => (
          <button key={nid} className={pestana === nid ? 'active' : ''} onClick={() => go(nid)}>
            <span aria-hidden="true">{SCREENS[nid].icon}</span>
            <small>{NAV_LABELS[nid]}</small>
          </button>
        ))}
      </nav>
    </div>
  )
}
