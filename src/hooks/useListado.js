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
    reemplazar
  };
}
