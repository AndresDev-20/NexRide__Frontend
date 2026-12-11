import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Modal from '../../../components/Modal/Modal';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import PdfVista from '../../../components/PdfVista/PdfVista';
import FiltrosInforme from '../components/FiltrosInforme/FiltrosInforme';
import IndicadorInforme from '../components/IndicadorInforme/IndicadorInforme';
import GraficaInforme from '../components/GraficaInforme/GraficaInforme';
import TablaInforme from '../components/TablaInforme/TablaInforme';
import { obtenerInforme, descargarInforme, obtenerInformePdf } from '../services/informes.service';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatearFecha } from '../../../utils/fechas';
import { cx } from '../../../utils/clases';
import './InformePage.css';

const CAMPOS = ['desde', 'hasta', 'agrupar', 'limite'];
const AGRUPAR = { dia: 'por día', mes: 'por mes', anio: 'por año' };

/**
 * Visor de un informe (cualquiera de los 7: todos llegan con la misma forma).
 * - Filtros arriba; quedan en la URL (?desde=…&hasta=…), así el informe se puede recargar o compartir.
 * - Resumen con contadores, gráficas según el tipo de cada serie (las donas van de a dos) y tablas.
 * - Con informes.exportar: descargar Excel o PDF y ver el PDF en un modal.
 */
function InformePage() {
  const { tipo } = useParams();
  const toast = useToast();
  const puedeExportar = usePermiso(PERMISOS.INFORMES_EXPORTAR);
  const [parametros, setParametros] = useSearchParams();
  const filtros = Object.fromEntries(CAMPOS.map((c) => [c, parametros.get(c) ?? '']));
  const clave = `${tipo}?${parametros.toString()}`;

  const [carga, setCarga] = useState({ clave: null, informe: null, error: null });
  const [reintento, setReintento] = useState(0);
  const [descargando, setDescargando] = useState(null);
  const [vistaPdf, setVistaPdf] = useState(false);

  useEffect(() => {
    let vigente = true;
    const actuales = Object.fromEntries(CAMPOS.map((c) => [c, parametros.get(c) ?? '']));
    obtenerInforme(tipo, actuales)
      .then((informe) => vigente && setCarga({ clave, informe, error: null }))
      .catch((error) => vigente && setCarga({ clave, informe: null, error }));
    return () => {
      vigente = false;
    };
  }, [tipo, parametros, clave, reintento]);

  const cambiarFiltros = (cambios) => {
    const nuevos = { ...filtros, ...cambios };
    setParametros(Object.fromEntries(Object.entries(nuevos).filter(([, v]) => v)), { replace: true });
  };

  const descargar = async (formato) => {
    setDescargando(formato);
    try {
      await descargarInforme(tipo, filtros, formato);
    } catch (error) {
      toast.error(error.message, { titulo: 'No se pudo descargar' });
    } finally {
      setDescargando(null);
    }
  };

  const { informe, error } = carga;
  const cargando = carga.clave !== clave;
  // Mientras llega uno nuevo se sigue viendo el anterior (atenuado), sin saltos
  const mostrado = informe && (carga.clave?.split('?')[0] === tipo) ? informe : null;
  const barrasYLineas = mostrado?.series.filter((s) => s.tipo !== 'dona') ?? [];
  const donas = mostrado?.series.filter((s) => s.tipo === 'dona') ?? [];

  return (
    <div className="informe">
      <PageHeader
        titulo={mostrado ? `Informe de ${mostrado.titulo.toLowerCase()}` : 'Informe'}
        descripcion={mostrado?.descripcion}
        volverA="/informes"
        acciones={puedeExportar && mostrado && (
          <>
            <Button variante="secondary" icono="eye" onClick={() => setVistaPdf(true)}>Ver PDF</Button>
            <Button variante="secondary" icono="download" cargando={descargando === 'excel'} onClick={() => descargar('excel')}>Excel</Button>
            <Button icono="download" cargando={descargando === 'pdf'} onClick={() => descargar('pdf')}>PDF</Button>
          </>
        )}
      />

      <Card className="informe__filtros">
        <FiltrosInforme key={tipo} tipo={tipo} filtros={filtros} onCambiar={cambiarFiltros} />
        {mostrado && (
          <p className="informe__rango" aria-live="polite">
            {tipo === 'comparativos'
              ? `Referencia: ${formatearFecha(mostrado.filtros.hasta)}`
              : `Del ${formatearFecha(mostrado.filtros.desde)} al ${formatearFecha(mostrado.filtros.hasta)} · ${AGRUPAR[mostrado.filtros.agrupar]}`}
          </p>
        )}
      </Card>

      {error && !cargando && (
        <EmptyState
          variante="error"
          titulo={error.status === 404 ? 'Este informe no existe' : error.status === 403 ? 'No tienes permiso para este informe' : undefined}
          descripcion={error.message}
          onReintentar={[403, 404].includes(error.status) ? undefined : () => setReintento((r) => r + 1)}
        />
      )}

      {!mostrado && !error && (
        <div className="informe__cargando">
          <div className="informe__resumen">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="4.5rem" />)}</div>
          <Skeleton forma="rectangulo" alto="18rem" />
          <Skeleton forma="rectangulo" alto="14rem" />
        </div>
      )}

      {mostrado && !(error && !cargando) && (
        <div className={cx('informe__contenido', cargando && 'informe__contenido--actualizando')} aria-busy={cargando}>
          <section className="informe__resumen" aria-label="Resumen">
            {mostrado.resumen.map((dato, i) => <IndicadorInforme key={dato.clave} dato={dato} indice={i} />)}
          </section>

          {barrasYLineas.map((serie) => <GraficaInforme key={serie.clave} serie={serie} />)}
          {donas.length > 0 && (
            <div className={cx('informe__donas', donas.length === 1 && 'informe__donas--una')}>
              {donas.map((serie) => <GraficaInforme key={serie.clave} serie={serie} />)}
            </div>
          )}

          {mostrado.tablas.map((tabla) => <TablaInforme key={tabla.clave} tabla={tabla} />)}
        </div>
      )}

      <Modal
        abierto={vistaPdf}
        onClose={() => setVistaPdf(false)}
        titulo={mostrado ? `Informe de ${mostrado.titulo.toLowerCase()}` : 'Informe'}
        tamano="lg"
        pie={<Button icono="download" cargando={descargando === 'pdf'} onClick={() => descargar('pdf')}>Descargar PDF</Button>}
      >
        {vistaPdf && <PdfVista cargar={() => obtenerInformePdf(tipo, filtros)} clave={clave} titulo="Vista previa del informe" />}
      </Modal>
    </div>
  );
}

export default InformePage;
