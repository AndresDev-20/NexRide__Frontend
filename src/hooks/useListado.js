import { useCallback, useEffect, useState } from 'react';

/**
 * Carga un listado paginado y lo vuelve a pedir cuando cambian los filtros.
 *
 *   const { datos, meta, cargando, error, recargar, reemplazar } =
 *     useListado(listarUsuarios, { q, rolId, page });
 *
 * - `servicio(filtros)` debe devolver { datos, meta } (así lo hacen los services de los módulos).
 * - `reemplazar(item)` actualiza una fila en pantalla sin volver a pedir todo (por ejemplo, al
 *   activar un usuario con el switch).
 * - `refrescar()` vuelve a pedir la misma página sin mostrar el skeleton (para listados que se
 *   actualizan solos, como la cola de pedidos de la caja). Si falla, deja lo que había.
 * - Si llega una respuesta vieja después de cambiar los filtros, se ignora.
 */
export function useListado(servicio, filtros) {
  const [version, setVersion] = useState(0);
  const claveFiltros = JSON.stringify(filtros);
  const clave = `${claveFiltros}#${version}`;

  const [resultado, setResultado] = useState({ clave: null, datos: [], meta: null, error: null });

  useEffect(() => {
    let vigente = true;
    const actual = `${claveFiltros}#${version}`;

    servicio(JSON.parse(claveFiltros))
      .then(({ datos, meta }) => {
        if (vigente) setResultado({ clave: actual, datos, meta, error: null });
      })
      .catch((error) => {
        if (vigente) setResultado((previo) => ({ ...previo, clave: actual, error }));
      });

    return () => {
      vigente = false;
    };
  }, [servicio, claveFiltros, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  const refrescar = useCallback(async () => {
    try {
      const { datos, meta } = await servicio(JSON.parse(claveFiltros));
      setResultado((previo) => (previo.clave === clave ? { ...previo, datos, meta, error: null } : previo));
    } catch {
      // Se reintenta en el siguiente refresco
    }
  }, [servicio, claveFiltros, clave]);

  const reemplazar = useCallback((item, claveId = 'id') => {
    setResultado((previo) => ({
      ...previo,
      datos: previo.datos.map((fila) => (fila[claveId] === item[claveId] ? { ...fila, ...item } : fila))
    }));
  }, []);

  return {
    datos: resultado.datos,
    meta: resultado.meta,
    error: resultado.clave === clave ? resultado.error : null,
    cargando: resultado.clave !== clave,
    recargar,
    refrescar,
    reemplazar
  };
}
