import { useEffect, useState } from 'react';
import { obtenerEstadoPedidos } from '../services/pedidos.service';

const CADA = 15000;
const INACTIVO = { activo: false, pendientes: 0, ultimo: null, cargando: false };

/**
 * ¿Están activos los pedidos a caja, cuántos esperan y cuál fue el último? Se consulta cada 15
 * segundos, al volver a la pestaña y cada vez que la app avisa un cambio (enviar, cobrar o
 * cancelar un pedido). `ultimo` ({ id, numero, total, vendedor }) sirve para la alerta.
 * Si `habilitado` es false (el usuario no tiene permisos de pedidos) no consulta nada.
 */
export function usePedidosCaja(habilitado = true) {
  const [estado, setEstado] = useState({ activo: false, pendientes: 0, ultimo: null, cargando: true });

  useEffect(() => {
    if (!habilitado) return undefined;
    let vigente = true;
    const consultar = () => {
      if (document.hidden) return;
      obtenerEstadoPedidos()
        .then((e) => vigente && setEstado({ ...e, cargando: false }))
        .catch(() => vigente && setEstado((actual) => ({ ...actual, cargando: false })));
    };
    consultar();
    const intervalo = setInterval(consultar, CADA);
    window.addEventListener('nexride:pedidos', consultar);
    document.addEventListener('visibilitychange', consultar);
    return () => {
      vigente = false;
      clearInterval(intervalo);
      window.removeEventListener('nexride:pedidos', consultar);
      document.removeEventListener('visibilitychange', consultar);
    };
  }, [habilitado]);

  return habilitado ? estado : INACTIVO;
}
