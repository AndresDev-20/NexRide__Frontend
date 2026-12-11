import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerAlertas } from '../services/alertas.service';
import { prepararSonido, sonar } from '../utils/sonido';
import { useToast } from '../../../hooks/useToast';
import { EVENTO_DATOS_CAMBIARON } from '../../../api/axiosClient';

const CADA = 60000;
// Después de guardar algo se espera un momento, por si vienen varios cambios seguidos
const ESPERA_CAMBIO = 1500;
const ORDEN = { critica: 0, advertencia: 1, info: 2 };

const leer = (clave, porDefecto) => {
  try {
    const valor = localStorage.getItem(clave);
    return valor === null ? porDefecto : JSON.parse(valor);
  } catch {
    return porDefecto;
  }
};

const guardar = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento: se recuerda solo mientras la pestaña esté abierta
  }
};

/**
 * El centro de alertas del usuario en sesión.
 * - Consulta GET /alertas cada 60 s, al volver a la pestaña y poco después de guardar cualquier cosa.
 * - La primera consulta solo aprende lo que ya había. Desde ahí, una alerta con un id que no se había
 *   visto es "nueva": suena (si el sonido está activo), la campana timbra y, si es crítica, sale un aviso.
 * - "Leídas" y "sonido" se guardan en este navegador, por usuario. Una alerta resuelta desaparece sola.
 */
export function useAlertas(usuarioId) {
  const toast = useToast();
  const navigate = useNavigate();
  const claveLeidas = `nexride:alertas-leidas:${usuarioId}`;
  const claveSonido = `nexride:alertas-sonido:${usuarioId}`;

  const [datos, setDatos] = useState({ alertas: [], totales: null, generadoEn: null });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [leidas, setLeidas] = useState(() => new Set(leer(claveLeidas, [])));
  const [sonido, setSonido] = useState(() => leer(claveSonido, true));
  // Sube cada vez que llega algo nuevo: la campana lo usa para volver a timbrar
  const [timbre, setTimbre] = useState(0);

  // Copias para leer el valor actual dentro de la consulta sin reiniciar el intervalo
  const conocidas = useRef(null);
  const leidasRef = useRef(leidas);
  const sonidoRef = useRef(sonido);
  useEffect(() => {
    leidasRef.current = leidas;
    sonidoRef.current = sonido;
  }, [leidas, sonido]);

  const avisar = useCallback((nuevas) => {
    const masGrave = [...nuevas].sort((a, b) => ORDEN[a.nivel] - ORDEN[b.nivel])[0];
    if (sonidoRef.current) sonar(masGrave.nivel);
    setTimbre((t) => t + 1);

    const criticas = nuevas.filter((a) => a.nivel === 'critica');
    if (criticas.length === 1) {
      const [a] = criticas;
      toast.error(a.mensaje, { titulo: a.titulo, duracion: 10000, accion: { texto: 'Ver', onClick: () => navigate(a.enlace) } });
    } else if (criticas.length > 1) {
      toast.error(`${criticas.length} alertas críticas nuevas. Toca la campana para verlas.`, { titulo: '¡Atención!', duracion: 10000 });
    }
  }, [toast, navigate]);

  const consultar = useCallback(() => {
    if (document.hidden) return;
    obtenerAlertas()
      .then((respuesta) => {
        const ids = respuesta.alertas.map((a) => a.id);
        if (conocidas.current) {
          const nuevas = respuesta.alertas.filter((a) => !conocidas.current.has(a.id) && !leidasRef.current.has(a.id));
          if (nuevas.length) avisar(nuevas);
        }
        conocidas.current = new Set(ids);
        // Las leídas que ya se resolvieron se olvidan: si el problema vuelve, vuelve a avisar
        if ([...leidasRef.current].some((id) => !conocidas.current.has(id))) {
          setLeidas((actual) => {
            const vigentes = new Set([...actual].filter((id) => conocidas.current.has(id)));
            guardar(claveLeidas, [...vigentes]);
            return vigentes;
          });
        }
        setDatos(respuesta);
        setError(null);
      })
      .catch((e) => setError(e.message ?? 'No se pudieron cargar las alertas'))
      .finally(() => setCargando(false));
  }, [avisar, claveLeidas]);

  useEffect(() => {
    let temporizador;
    const trasCambio = () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(consultar, ESPERA_CAMBIO);
    };
    consultar();
    const intervalo = setInterval(consultar, CADA);
    document.addEventListener('visibilitychange', consultar);
    window.addEventListener(EVENTO_DATOS_CAMBIARON, trasCambio);
    // El audio solo se puede activar después de un toque o una tecla del usuario
    window.addEventListener('pointerdown', prepararSonido, { once: true });
    window.addEventListener('keydown', prepararSonido, { once: true });
    return () => {
      clearInterval(intervalo);
      clearTimeout(temporizador);
      document.removeEventListener('visibilitychange', consultar);
      window.removeEventListener(EVENTO_DATOS_CAMBIARON, trasCambio);
      window.removeEventListener('pointerdown', prepararSonido);
      window.removeEventListener('keydown', prepararSonido);
    };
  }, [consultar]);

  // Guarda solo las leídas que siguen existiendo, para que la lista no crezca para siempre
  const actualizarLeidas = useCallback((cambiar) => {
    setLeidas((actual) => {
      const vigentes = new Set(datos.alertas.map((a) => a.id));
      const nuevo = new Set([...cambiar(actual)].filter((id) => vigentes.has(id)));
      guardar(claveLeidas, [...nuevo]);
      return nuevo;
    });
  }, [datos.alertas, claveLeidas]);

  const marcarLeida = useCallback((id) => actualizarLeidas((actual) => new Set(actual).add(id)), [actualizarLeidas]);
  const marcarTodas = useCallback(() => actualizarLeidas(() => new Set(datos.alertas.map((a) => a.id))), [actualizarLeidas, datos.alertas]);

  const alternarSonido = useCallback(() => {
    setSonido((actual) => {
      guardar(claveSonido, !actual);
      // Al activarlo suena una vez para que se sepa cómo suena
      if (!actual) {
        prepararSonido();
        setTimeout(() => sonar('advertencia'), 60);
      }
      return !actual;
    });
  }, [claveSonido]);

  const resumen = useMemo(() => {
    const noLeidas = datos.alertas.filter((a) => !leidas.has(a.id));
    return {
      noLeidas: noLeidas.length,
      criticasNoLeidas: noLeidas.filter((a) => a.nivel === 'critica').length
    };
  }, [datos.alertas, leidas]);

  return {
    ...datos,
    ...resumen,
    cargando,
    error,
    leidas,
    sonido,
    timbre,
    marcarLeida,
    marcarTodas,
    alternarSonido,
    recargar: consultar
  };
}
