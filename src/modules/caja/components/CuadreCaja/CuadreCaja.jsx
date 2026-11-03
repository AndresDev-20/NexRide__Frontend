import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../../../components/Card/Card';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import StatCard from '../../../../components/StatCard/StatCard';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import TablaTurnos from '../TablaTurnos/TablaTurnos';
import { obtenerCuadre, exportarCuadre } from '../../services/caja.service';
import { useToast } from '../../../../hooks/useToast';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { hoyBogota } from '../../../../utils/fechas';
import './CuadreCaja.css';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// La fecha que pide la API según el periodo: AAAA-MM-DD, AAAA-MM o AAAA
const fechaParaPeriodo = (periodo, fecha) => (periodo === 'anio' ? fecha.slice(0, 4) : periodo === 'mes' ? fecha.slice(0, 7) : fecha);

// Etiqueta corta del eje: "02" (día del mes) o "nov" (mes del año)
const etiquetaGrupo = (periodo) => (clave) => (periodo === 'anio' ? MESES[Number(clave.slice(5, 7)) - 1] : clave.slice(8, 10));

/**
 * Cuadre de caja por día, mes o año: tarjetas (ventas en efectivo, ingresos, retiros, sobrantes,
 * faltantes y diferencia neta), gráfica por día o por mes, turnos del periodo y descarga a Excel.
 */
function CuadreCaja() {
  const toast = useToast();
  const [periodo, setPeriodo] = useState('dia');
  const [fecha, setFecha] = useState(hoyBogota());
  const [carga, setCarga] = useState({ clave: null, datos: null, error: null });
  const [exportando, setExportando] = useState(false);
  const [version, setVersion] = useState(0);

  const consulta = { periodo, fecha: fechaParaPeriodo(periodo, fecha) };
  const clave = `${consulta.periodo}|${consulta.fecha}|${version}`;

  useEffect(() => {
    let vigente = true;
    const actual = `${periodo}|${fechaParaPeriodo(periodo, fecha)}|${version}`;
    obtenerCuadre({ periodo, fecha: fechaParaPeriodo(periodo, fecha) })
      .then((datos) => vigente && setCarga({ clave: actual, datos, error: null }))
      .catch((error) => vigente && setCarga({ clave: actual, datos: null, error }));
    return () => {
      vigente = false;
    };
  }, [periodo, fecha, version]);

  const cargando = carga.clave !== clave;
  const { datos, error } = carga;
  const r = datos?.resumen;

  const exportar = async () => {
    setExportando(true);
    try {
      await exportarCuadre(consulta);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExportando(false);
    }
  };

  return (
    <div className="cuadre-caja">
      <div className="cuadre-caja__filtros">
        <SegmentedControl
          etiqueta="Periodo"
          valor={periodo}
          onCambiar={setPeriodo}
          opciones={[{ valor: 'dia', etiqueta: 'Día' }, { valor: 'mes', etiqueta: 'Mes' }, { valor: 'anio', etiqueta: 'Año' }]}
        />
        {periodo === 'dia' && <Input etiqueta="Fecha" type="date" max={hoyBogota()} value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} />}
        {periodo === 'mes' && <Input etiqueta="Mes" type="month" max={hoyBogota().slice(0, 7)} value={fecha.slice(0, 7)} onChange={(e) => e.target.value && setFecha(`${e.target.value}-01`)} />}
        {periodo === 'anio' && (
          <Input etiqueta="Año" type="number" min={2020} max={Number(hoyBogota().slice(0, 4))} value={fecha.slice(0, 4)} onChange={(e) => /^\d{4}$/.test(e.target.value) && setFecha(`${e.target.value}-01-01`)} />
        )}
        <Button variante="secondary" icono="download" onClick={exportar} cargando={exportando} className="cuadre-caja__exportar">Exportar a Excel</Button>
      </div>

      {error ? (
        <EmptyState variante="error" descripcion={error.message} onReintentar={() => setVersion((v) => v + 1)} />
      ) : (
        <>
          <section className="cuadre-caja__tarjetas" aria-label="Resumen del cuadre">
            <StatCard titulo={`Turnos${r?.porConfirmar ? ` · ${r.porConfirmar} por confirmar` : ''}`} valor={r?.turnos ?? 0} icono="wallet" cargando={cargando} />
            <StatCard titulo="Ventas en efectivo" valor={r?.ventasEfectivo ?? 0} formato="moneda" icono="cart" color="success" cargando={cargando} />
            <StatCard titulo="Otros ingresos" valor={r?.ingresos ?? 0} formato="moneda" icono="arrow-down" color="accent" cargando={cargando} />
            <StatCard titulo="Retiros" valor={r?.egresos ?? 0} formato="moneda" icono="arrow-up" color="warning" cargando={cargando} />
            <StatCard titulo="Sobrantes" valor={r?.sobrantes ?? 0} formato="moneda" icono="trending-up" color="success" cargando={cargando} />
            <StatCard titulo="Faltantes" valor={r?.faltantes ?? 0} formato="moneda" icono="trending-down" color="danger" cargando={cargando} />
          </section>

          {r && !cargando && (
            <p className="cuadre-caja__neto">
              Diferencia neta del periodo:{' '}
              <strong className={r.diferencia < 0 ? 'cuadre-caja__neto--falta' : 'cuadre-caja__neto--ok'}>
                {r.diferencia === 0 ? 'cuadra' : `${r.diferencia > 0 ? '+' : '−'} ${formatoMoneda(Math.abs(r.diferencia))}`}
              </strong>
              {' · '}Efectivo esperado {formatoMoneda(r.montoEsperado)} · contado {formatoMoneda(r.montoContado)}
            </p>
          )}

          {periodo !== 'dia' && datos?.grupos?.length > 0 && !cargando && (
            <Card titulo={periodo === 'mes' ? 'Ventas en efectivo por día' : 'Ventas en efectivo por mes'}>
              <div className="cuadre-caja__grafica" role="img" aria-label="Gráfica de ventas en efectivo del periodo">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={datos.grupos} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                    <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="clave" tickFormatter={etiquetaGrupo(periodo)} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} stroke="var(--color-border)" />
                    <YAxis tickFormatter={(v) => `${formatoNumero(v / 1000)}k`} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} stroke="var(--color-border)" width={48} />
                    <Tooltip
                      formatter={(valor) => [formatoMoneda(valor), 'Ventas en efectivo']}
                      contentStyle={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 10, color: 'var(--color-text)' }}
                      cursor={{ fill: 'var(--color-surface-hover)' }}
                    />
                    <Bar dataKey="ventasEfectivo" fill="var(--color-primary)" radius={[6, 6, 0, 0]} animationDuration={700} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          <Card titulo="Turnos del periodo" sinPadding>
            <TablaTurnos turnos={datos?.turnos ?? []} cargando={cargando} />
          </Card>
        </>
      )}
    </div>
  );
}

export default CuadreCaja;
