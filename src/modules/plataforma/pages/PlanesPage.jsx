import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import PlanFormModal from '../components/PlanFormModal';
import { listarTodosLosPlanes } from '../services/plataforma.service';
import { formatoNumero } from '../../../utils/formatoMoneda';
import { cx } from '../../../utils/clases';
import './PlanesPage.css';

const BASE = ['Inicio', 'Inventario', 'Caja', 'Ventas', 'Administración', 'Configuración'];
const limite = (valor, texto) => (valor == null ? `${texto} sin límite` : `${formatoNumero(valor)} ${texto}`);

/**
 * Planes de la plataforma: qué límites y módulos tiene cada uno y cuántos almacenes lo usan.
 * Un plan solo limita, no cobra. Editarlo cambia al instante a los almacenes que lo tienen;
 * bajar un límite nunca borra datos (solo impide crear más).
 */
function PlanesPage() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const [formulario, setFormulario] = useState({ abierto: false, plan: null, apertura: 0 });

  useEffect(() => {
    let vigente = true;
    listarTodosLosPlanes()
      .then((r) => vigente && setDatos(r))
      .catch((err) => vigente && setError(err));
    return () => {
      vigente = false;
    };
  }, [version]);

  const recargar = useCallback(() => {
    setError(null);
    setVersion((v) => v + 1);
  }, []);

  const abrir = (plan = null) => setFormulario({ abierto: true, plan, apertura: Date.now() });
  const cerrar = () => setFormulario((actual) => ({ ...actual, abierto: false }));
  const nombreModulo = (codigo) => datos?.modulos.find((m) => m.codigo === codigo)?.nombre ?? codigo;

  return (
    <div className="planes-nexoon">
      <PageHeader
        titulo="Planes"
        descripcion="Qué puede usar cada almacén. Un plan solo limita: no cobra nada."
        acciones={<Button icono="plus" onClick={() => abrir()} disabled={!datos}>Nuevo plan</Button>}
      />

      {error && !datos && <EmptyState variante="error" descripcion={error.message} onReintentar={recargar} />}

      <div className="planes-nexoon__lista">
        {!datos && !error && [1, 2, 3].map((i) => <Skeleton key={i} forma="rectangulo" alto="16rem" />)}
        {datos?.planes.map((p) => (
          <Card
            key={p.codigo}
            className={cx('planes-nexoon__plan', p.destacado && 'planes-nexoon__plan--destacado', !p.activo && 'planes-nexoon__plan--inactivo')}
            titulo={p.nombre}
            descripcion={p.descripcion || undefined}
            acciones={<Button variante="ghost" tamano="sm" icono="edit" onClick={() => abrir(p)}>Editar</Button>}
          >
            <div className="planes-nexoon__etiquetas">
              <Badge variante="primary">{formatoNumero(p.empresas)} almacén(es)</Badge>
              {p.destacado && <Badge variante="accent" icono="sparkles">Destacado</Badge>}
              {!p.activo && <Badge>Inactivo</Badge>}
            </div>
            <ul className="planes-nexoon__limites">
              <li>{limite(p.limites.usuarios, 'usuarios')}</li>
              <li>{limite(p.limites.cajas, 'cajas')}</li>
              <li>{limite(p.limites.productos, 'productos')}</li>
            </ul>
            <p className="planes-nexoon__modulos-titulo">Módulos</p>
            <div className="planes-nexoon__modulos">
              {BASE.map((m) => <span key={m} className="planes-nexoon__modulo">{m}</span>)}
              {datos.modulos.map((m) => {
                const incluido = p.modulos == null || p.modulos.includes(m.codigo);
                return (
                  <span key={m.codigo} className={cx('planes-nexoon__modulo', 'planes-nexoon__modulo--extra', !incluido && 'planes-nexoon__modulo--fuera')}>
                    {nombreModulo(m.codigo)}
                  </span>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      {datos && (
        <PlanFormModal
          key={`plan-${formulario.apertura}`}
          abierto={formulario.abierto}
          plan={formulario.plan}
          modulos={datos.modulos}
          onClose={cerrar}
          onGuardado={() => {
            cerrar();
            recargar();
          }}
        />
      )}
    </div>
  );
}

export default PlanesPage;
