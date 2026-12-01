export default function Resumen({ pendientes, vencidas, completadas }) {
  return (
    <section className="resumen" aria-label="Resumen">
      <div className="dato">
        <strong>{pendientes}</strong>
        <span>pendientes</span>
      </div>
      <div className="dato dato-vencidas">
        <strong>{vencidas}</strong>
        <span>vencidas</span>
      </div>
      <div className="dato dato-completadas">
        <strong>{completadas}</strong>
        <span>completadas</span>
      </div>
    </section>
  );
}
