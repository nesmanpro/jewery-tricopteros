import './Manifesto.css'

export default function Manifesto() {
  return (
    <section className="manifesto" id="manifiesto" data-nav="green">
      <p className="manifesto__text display">
        Llevan 200 millones de años construyendo su casa bajo el agua. Nosotros solo cambiamos la
        arena por oro.
      </p>

      <aside className="manifesto__aside">
        <p>
          La idea es del artista Hubert Duprat, que en los años 80 ofreció pan de oro y piedras a
          las larvas de tricóptero para que las incorporaran a sus estuches.
        </p>
      </aside>
    </section>
  )
}
