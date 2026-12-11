import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../hooks/useToast';
import { formatoMoneda } from '../../../utils/formatoMoneda';

/**
 * Alerta de pedido nuevo para quien cobra pedidos, en cualquier pantalla del sistema.
 * Recibe el estado de usePedidosCaja ({ activo, ultimo }). Cuando llega un pedido con un número
 * mayor al último visto, muestra un aviso "¡Nuevo pedido para cobrar!" con el botón "Cobrar",
 * que abre ese pedido en Cobrar pedidos. No avisa al cargar la página ni de los pedidos propios.
 */
export function useAlertaPedidos(estado, { habilitado, usuarioId }) {
  const toast = useToast();
  const navigate = useNavigate();
  // El id más alto ya visto (undefined = todavía no se ha consultado)
  const visto = useRef(undefined);
  const ultimo = estado.ultimo;

  useEffect(() => {
    if (!habilitado || estado.cargando || !estado.activo) return;
    const id = ultimo?.id ?? 0;
    const anterior = visto.current;
    visto.current = Math.max(anterior ?? 0, id);
    // La primera consulta solo aprende cuál es el último: no avisa lo que ya estaba
    if (anterior === undefined || id <= anterior) return;
    if (ultimo.vendedor?.id === usuarioId) return;

    toast.info(`${ultimo.numero} de ${ultimo.vendedor?.nombre ?? 'un vendedor'} · ${formatoMoneda(ultimo.total)}`, {
      titulo: '¡Nuevo pedido para cobrar!',
      duracion: 12000,
      accion: { texto: 'Cobrar', onClick: () => navigate(`/pedidos/cobrar?pedido=${id}`) }
    });
  }, [habilitado, estado.cargando, estado.activo, ultimo, usuarioId, toast, navigate]);
}
