import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import { obtenerConfiguracion } from '../../../configuracion/services/configuracion.service';
import { listarMetodosPago } from '../../../configuracion/services/metodosPago.service';
import { listarUsuarios } from '../../../administracion/services/usuarios.service';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { cx } from '../../../../utils/clases';
import './PrimerosPasos.css';

// Mensaje que trae el comprobante por defecto (ver el seeder de configuración)
const MENSAJE_POR_DEFECTO = '¡Gracias por su compra! Este documento no es una factura electrónica.';

// Un método de pago se considera revisado si alguno fue editado, desactivado o agregado
const metodosRevisados = (metodos) => metodos.length !== 5 || metodos.some((m) => !m.activo || m.createdAt !== m.updatedAt);

/**
 * Lista de primeros pasos para dejar el sistema listo. Cada paso se marca solo según
 * la configuración real, y lleva a la pantalla donde se hace.
 * Solo se muestra a quien puede ver la configuración. Al completarse todo, desaparece.
 */
function PrimerosPasos() {
  const puedeVerUsuarios = usePermiso(PERMISOS.USUARIOS_VER);
  const [pasos, setPasos] = useState(null);

  useEffect(() => {
    let vigente = true;
    Promise.all([
      obtenerConfiguracion(),
      listarMetodosPago(),
      puedeVerUsuarios ? listarUsuarios({ limit: 1 }) : Promise.resolve(null)
    ]).then(([config, metodos, usuarios]) => {
      if (!vigente) return;
      setPasos([
        { id: 'datos', titulo: 'Datos del negocio', texto: 'NIT y dirección para el comprobante', hecho: Boolean(config.nit && config.direccion), ruta: '/configuracion?tab=negocio' },
        { id: 'logo', titulo: 'Logo', texto: 'Sale en el comprobante y en el sistema', hecho: Boolean(config.logoUrl), ruta: '/configuracion?tab=negocio' },
        { id: 'comprobante', titulo: 'Comprobante de venta', texto: 'Prefijo, numeración y mensaje del pie', hecho: config.mensajeComprobante !== MENSAJE_POR_DEFECTO, ruta: '/configuracion?tab=comprobantes' },
        { id: 'metodos', titulo: 'Métodos de pago', texto: 'Activa solo los que usa el almacén', hecho: metodosRevisados(metodos), ruta: '/configuracion?tab=metodos-pago' },
        ...(usuarios ? [{ id: 'usuarios', titulo: 'Usuarios', texto: 'Crea los usuarios de tus vendedores', hecho: usuarios.meta.total > 1, ruta: '/administracion/usuarios' }] : [])
      ]);
    }).catch(() => vigente && setPasos([]));
    return () => {
      vigente = false;
    };
  }, [puedeVerUsuarios]);

  if (pasos && (pasos.length === 0 || pasos.every((p) => p.hecho))) return null;

  const hechos = pasos ? pasos.filter((p) => p.hecho).length : 0;
  const total = pasos ? pasos.length : 1;

  return (
    <Card
      titulo="Primeros pasos"
      descripcion="Deja el sistema listo para vender"
      acciones={pasos && <span className="primeros-pasos__count tabular">{hechos} de {total}</span>}
      className="primeros-pasos"
    >
      <div className="primeros-pasos__progress" aria-hidden="true">
        <span className="primeros-pasos__bar" style={{ transform: `scaleX(${hechos / total})` }} />
      </div>

      <ul className="primeros-pasos__list">
        {!pasos
          ? Array.from({ length: 4 }, (_, i) => <li key={i}><Skeleton forma="rectangulo" alto="3.25rem" /></li>)
          : pasos.map((paso, indice) => (
            <li key={paso.id} className="cascade-item" style={{ '--stagger-index': indice }}>
              <Link to={paso.ruta} className={cx('primeros-pasos__item', paso.hecho && 'primeros-pasos__item--done')}>
                <span className="primeros-pasos__check">
                  <Icon nombre={paso.hecho ? 'check' : 'chevron-right'} tamano={16} />
                </span>
                <span className="primeros-pasos__text">
                  <span className="primeros-pasos__title">{paso.titulo}</span>
                  <span className="primeros-pasos__description">{paso.texto}</span>
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </Card>
  );
}

export default PrimerosPasos;
