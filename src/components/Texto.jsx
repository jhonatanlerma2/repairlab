// Texto.jsx — muestra las respuestas de la IA con un formato simple:
// títulos (#), listas (- o 1.) y **negritas**. Sin librerías externas.
function Linea({ texto }) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g)
  return partes.map((p, i) => (p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p))
}

export default function Texto({ children }) {
  const lineas = String(children ?? '').split('\n')
  const bloques = []
  let lista = null

  const cerrarLista = () => { if (lista) { bloques.push(lista); lista = null } }

  lineas.forEach((l, i) => {
    const t = l.trim()
    const vineta = t.match(/^[-*•]\s+(.*)/)
    const numero = t.match(/^(\d+)[.)]\s+(.*)/)
    if (vineta || numero) {
      const tipo = vineta ? 'ul' : 'ol'
      if (!lista || lista.tipo !== tipo) { cerrarLista(); lista = { tipo, items: [], key: i } }
      lista.items.push(vineta ? vineta[1] : numero[2])
      return
    }
    cerrarLista()
    if (!t) return
    const titulo = t.match(/^#{1,4}\s+(.*)/)
    bloques.push(titulo ? { tipo: 'h', texto: titulo[1], key: i } : { tipo: 'p', texto: t, key: i })
  })
  cerrarLista()

  return (
    <div className="ai-text">
      {bloques.map((b) => {
        if (b.tipo === 'h') return <h3 key={b.key}><Linea texto={b.texto} /></h3>
        if (b.tipo === 'p') return <p key={b.key}><Linea texto={b.texto} /></p>
        const L = b.tipo
        return <L key={b.key} className="bullets">{b.items.map((it, j) => <li key={j}><Linea texto={it} /></li>)}</L>
      })}
    </div>
  )
}
