import { Link } from 'react-router-dom';
import Icon from '../../../../components/Icon/Icon';
import Badge from '../../../../components/Badge/Badge';
import { useAuth } from '../../../../hooks/useAuth';
import { PERMISOS } from '../../../../utils/permisos';
import { cx } from '../../../../utils/clases';
import './AccesosRapidos.css';

// Accesos del inicio. `pronto` = módulo de una fase futura. Sin `permiso` = visible para todos
const ACCESOS = [
  { titulo: 'Nueva venta', texto: 'Punto de venta', icono: 'cart', ruta: '/pos', permiso: PERMISOS.VENTAS_CREAR },
  { titulo: 'Productos', texto: 'Inventario de repuestos', icono: 'box', ruta: '/inventario/productos', permiso: PERMISOS.PRODUCTOS_VER },
  { titulo: 'Caja', texto: 'Turno y cuadre', icono: 'wallet', ruta: '/caja', permiso: PERMISOS.CAJA_VER },
  { titulo: 'Clientes', texto: 'Quién compra y quién debe', icono: 'users', ruta: '/clientes', permiso: PERMISOS.CLIENTES_VER },
  { titulo: 'Nueva compra', texto: 'Registrar mercancía que llegó', icono: 'truck', ruta: '/compras/nueva', permiso: PERMISOS.COMPRAS_CREAR },
  { titulo: 'Cuentas por pagar', texto: 'Lo que se les debe a proveedores', icono: 'file', ruta: '/compras/cuentas-por-pagar', permiso: PERMISOS.CUENTAS_PAGAR_VER },
  { titulo: 'Configuración', texto: 'Negocio, comprobantes y caja', icono: 'settings', ruta: '/configuracion', permiso: PERMISOS.CONFIGURACION_VER },
  { titulo: 'Usuarios', texto: 'Quién entra al sistema', icono: 'users', ruta: '/administracion/usuarios', permiso: PERMISOS.USUARIOS_VER },
  { titulo: 'Roles', texto: 'Qué puede hacer cada uno', icono: 'shield', ruta: '/administracion/roles', permiso: PERMISOS.ROLES_VER },
  { titulo: 'Mi perfil', texto: 'Mis datos y contraseña', icono: 'user', ruta: '/perfil' }
];

/**
 * Tarjetas de acceso rápido. Solo aparecen las que el rol puede usar;
 * los módulos que aún no existen salen con la insignia "Pronto".
 * `compacto`: íconos en cuadrícula, solo con el nombre (el dashboard del inicio).
 */
function AccesosRapidos({ compacto = false }) {
  const { tienePermiso } = useAuth();
  const visibles = ACCESOS.filter((a) => !a.permiso || tienePermiso(a.permiso));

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
              {acceso.pronto
                ? <Badge className="accesos-rapidos__soon">Pronto</Badge>
                : <Icon nombre="chevron-right" tamano={18} className="accesos-rapidos__arrow" />}
            </>
          );

          return (
            <li key={acceso.ruta} className="cascade-item" style={{ '--stagger-index': indice }}>
              {acceso.pronto ? (
                <span className={cx('accesos-rapidos__card', 'accesos-rapidos__card--soon')} aria-disabled="true">{contenido}</span>
              ) : (
                <Link to={acceso.ruta} className="accesos-rapidos__card">{contenido}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default AccesosRapidos;
