import { Link } from 'react-router-dom';
import Icon from '../../../../components/Icon/Icon';
import { useAuth } from '../../../../hooks/useAuth';
import { PERMISOS, PERMISOS_INFORMES } from '../../../../utils/permisos';
import { cx } from '../../../../utils/clases';
import './AccesosRapidos.css';

// Accesos del inicio. Sin `permiso` = visible para todos
const ACCESOS = [
  { titulo: 'Nueva venta', texto: 'Punto de venta', icono: 'cart', ruta: '/pos', permiso: PERMISOS.VENTAS_CREAR },
  { titulo: 'Productos', texto: 'Inventario de repuestos', icono: 'box', ruta: '/inventario/productos', permiso: PERMISOS.PRODUCTOS_VER },
  { titulo: 'Caja', texto: 'Turno y cuadre', icono: 'wallet', ruta: '/caja', permiso: PERMISOS.CAJA_VER },
  { titulo: 'Clientes', texto: 'Quién compra y quién debe', icono: 'users', ruta: '/clientes', permiso: PERMISOS.CLIENTES_VER },
  { titulo: 'Cartera', texto: 'Lo que nos deben y los abonos', icono: 'credit-card', ruta: '/cartera', permiso: PERMISOS.CARTERA_VER },
  { titulo: 'Nueva compra', texto: 'Registrar mercancía que llegó', icono: 'truck', ruta: '/compras/nueva', permiso: PERMISOS.COMPRAS_CREAR },
  { titulo: 'Cuentas por pagar', texto: 'Lo que se les debe a proveedores', icono: 'file', ruta: '/compras/cuentas-por-pagar', permiso: PERMISOS.CUENTAS_PAGAR_VER },
  { titulo: 'Gastos', texto: 'Arriendo, servicios y vencimientos', icono: 'receipt', ruta: '/gastos', permiso: PERMISOS.GASTOS_VER },
  { titulo: 'Informes', texto: 'Ventas, ganancias y más', icono: 'chart', ruta: '/informes', permiso: PERMISOS_INFORMES },
  { titulo: 'Configuración', texto: 'Negocio, comprobantes y caja', icono: 'settings', ruta: '/configuracion', permiso: PERMISOS.CONFIGURACION_VER },
  { titulo: 'Usuarios', texto: 'Quién entra al sistema', icono: 'users', ruta: '/administracion/usuarios', permiso: PERMISOS.USUARIOS_VER },
  { titulo: 'Roles', texto: 'Qué puede hacer cada uno', icono: 'shield', ruta: '/administracion/roles', permiso: PERMISOS.ROLES_VER },
  { titulo: 'Mi perfil', texto: 'Mis datos y contraseña', icono: 'user', ruta: '/perfil' }
];

/**
 * Tarjetas de acceso rápido. Solo aparecen las que el rol puede usar.
 * `compacto`: íconos en cuadrícula, solo con el nombre (el dashboard del inicio).
 * `cajaAbierta === false`: el acceso a la caja dice "Abrir caja" (la pantalla de caja tiene el botón).
 */
function AccesosRapidos({ compacto = false, cajaAbierta }) {
  const { tienePermiso } = useAuth();
  const visibles = ACCESOS
    .filter((a) => !a.permiso || tienePermiso(a.permiso))
    .map((a) => (a.ruta === '/caja' && cajaAbierta === false ? { ...a, titulo: 'Abrir caja', texto: 'La caja está cerrada' } : a));

  return (
    <section className={cx('accesos-rapidos', compacto && 'accesos-rapidos--compacto')} aria-label="Accesos rápidos">
      <h2 className="accesos-rapidos__title">Accesos rápidos</h2>
      <ul className="accesos-rapidos__grid">
        {visibles.map((acceso, indice) => {
          const contenido = (
            <>
              <span className="accesos-rapidos__icon"><Icon nombre={acceso.icono} tamano={22} /></span>
              <span className="accesos-rapidos__text">
                <span className="accesos-rapidos__name">{acceso.titulo}</span>
                <span className="accesos-rapidos__description">{acceso.texto}</span>
              </span>
              <Icon nombre="chevron-right" tamano={18} className="accesos-rapidos__arrow" />
            </>
          );

          return (
            <li key={acceso.ruta} className="cascade-item" style={{ '--stagger-index': indice }}>
              <Link to={acceso.ruta} className="accesos-rapidos__card">{contenido}</Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default AccesosRapidos;
