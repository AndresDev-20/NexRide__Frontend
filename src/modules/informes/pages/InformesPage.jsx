import { useEffect, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import TarjetaInforme from '../components/TarjetaInforme/TarjetaInforme';
import { obtenerCatalogo } from '../services/informes.service';
import './InformesPage.css';

/**
 * Centro de informes: una tarjeta por cada informe que el rol puede ver (el catálogo lo da el
 * backend con el permiso de cada uno). Al tocar una se abre el visor del informe.
 */
function InformesPage() {
  const [carga, setCarga] = useState({ cargando: true, informes: [], error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    obtenerCatalogo()
      .then((lista) => vigente && setCarga({ cargando: false, informes: lista.filter((i) => i.permitido), error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, informes: [], error }));
    return () => {
      vigente = false;
    };
  }, [version]);

  const { cargando, informes, error } = carga;

  return (
    <div className="informes">
      <PageHeader titulo="Informes" descripcion="Cómo va el negocio: ventas, ganancias, inventario, compras, cartera y caja. Todos se descargan en Excel y PDF" />

      {error && <EmptyState variante="error" descripcion={error.message} onReintentar={() => setVersion((v) => v + 1)} />}
      {!error && (
        <div className="informes__grilla">
          {cargando && Array.from({ length: 6 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="6rem" />)}
          {!cargando && informes.map((informe, i) => <TarjetaInforme key={informe.tipo} informe={informe} indice={i} />)}
        </div>
      )}
      {!cargando && !error && informes.length === 0 && (
        <EmptyState icono="lock" titulo="No tienes informes disponibles" descripcion="Pídele al administrador que te dé permiso para ver algún informe" />
      )}
    </div>
  );
}

export default InformesPage;
