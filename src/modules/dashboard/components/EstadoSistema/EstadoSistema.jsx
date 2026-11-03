import { useCallback, useEffect, useState } from 'react';
import Card from '../../../../components/Card/Card';
import Badge from '../../../../components/Badge/Badge';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { obtenerSalud } from '../../services/salud.service';
import { formatearFechaHora } from '../../../../utils/fechas';
import './EstadoSistema.css';

// Formatea segundos como "2 h 15 min"
const formatearTiempo = (segundos) => {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  if (horas > 0) return `${horas} h ${minutos} min`;
  if (minutos > 0) return `${minutos} min`;
  return `${segundos} s`;
};

// Tarjeta que consulta /salud: comprueba de punta a punta que el frontend habla con la API y la API con MySQL
function EstadoSistema() {
  const [estado, setEstado] = useState({ cargando: true, datos: null, error: null });

  const consultar = useCallback(async () => {
    setEstado((actual) => ({ ...actual, cargando: true, error: null }));
    try {
      const datos = await obtenerSalud();
      setEstado({ cargando: false, datos, error: null });
    } catch (error) {
      setEstado({ cargando: false, datos: null, error });
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    obtenerSalud()
      .then((datos) => vigente && setEstado({ cargando: false, datos, error: null }))
      .catch((error) => vigente && setEstado({ cargando: false, datos: null, error }));
    return () => {
      vigente = false;
    };
  }, []);

  const { cargando, datos, error } = estado;

  return (
    <Card
      titulo="Estado del sistema"
      descripcion="Conexión entre la aplicación, el servidor y la base de datos"
      acciones={<Button variante="ghost" tamano="sm" icono="refresh" onClick={consultar} cargando={cargando}>Actualizar</Button>}
      className="estado-sistema"
    >
      {error ? (
        <EmptyState compacto variante="error" titulo="No hay conexión con el servidor" descripcion={error.message} onReintentar={consultar} />
      ) : (
        <ul className="estado-sistema__list">
          <li className="estado-sistema__item">
            <span className="estado-sistema__icon"><Icon nombre="server" /></span>
            <span className="estado-sistema__label">Servidor (API)</span>
            {cargando && !datos ? <Skeleton ancho="5rem" /> : <Badge variante="success" punto>Activo</Badge>}
          </li>
          <li className="estado-sistema__item">
            <span className="estado-sistema__icon"><Icon nombre="database" /></span>
            <span className="estado-sistema__label">Base de datos</span>
            {cargando && !datos ? (
              <Skeleton ancho="5rem" />
            ) : datos?.saludable ? (
              <Badge variante="success" punto>Conectada</Badge>
            ) : (
              <Badge variante="danger" pulso>Sin conexión</Badge>
            )}
          </li>
          {datos && (
            <li className="estado-sistema__meta">
              <span>Entorno: <strong>{datos.entorno}</strong></span>
              <span>Versión: <strong>{datos.version}</strong></span>
              <span>Encendido hace: <strong>{formatearTiempo(datos.tiempoActivoSegundos)}</strong></span>
              <span>Hora del servidor: <strong>{formatearFechaHora(datos.fecha)}</strong></span>
            </li>
          )}
        </ul>
      )}
    </Card>
  );
}

export default EstadoSistema;
