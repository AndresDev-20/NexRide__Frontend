import { useState } from 'react';
import Icon from '../../components/Icon/Icon';
import Avatar from '../../components/Avatar/Avatar';
import Dropdown from '../../components/Dropdown/Dropdown';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { urlArchivo } from '../../utils/archivos';
import './SelectorEmpresa.css';

/**
 * Selector de empresa en la barra superior. Solo aparece si el usuario pertenece a varias.
 * Al escoger otra, la API abre una sesión nueva en esa empresa y la app se recarga para que
 * no quede en pantalla nada de la empresa anterior.
 */
function SelectorEmpresa() {
  const { empresa, empresas, cambiarEmpresa } = useAuth();
  const toast = useToast();
  const [cambiando, setCambiando] = useState(false);

  const otras = empresas.filter((e) => !e.actual && !e.suspendida);
  if (!empresa || otras.length === 0) return null;

  const cambiar = async (destino) => {
    setCambiando(true);
    try {
      await cambiarEmpresa(destino.uuid);
    } catch (error) {
      toast.error(error.message);
      setCambiando(false);
    }
  };

  const logo = urlArchivo(empresa.logoUrl);

  return (
    <Dropdown
      alinear="derecha"
      disparador={(props) => (
        <button
          type="button"
          className={`selector-empresa${cambiando ? ' selector-empresa--cambiando' : ''}`}
          aria-label={`Empresa actual: ${empresa.nombre}. Cambiar de empresa`}
          disabled={cambiando}
          {...props}
        >
          {logo
            ? <img src={logo} alt="" className="selector-empresa__logo" />
            : <Avatar nombre={empresa.nombre} tamano="sm" />}
          <span className="selector-empresa__nombre">{empresa.nombre}</span>
          <Icon nombre={cambiando ? 'refresh' : 'chevron-down'} tamano={16} className="selector-empresa__chevron" />
        </button>
      )}
      encabezado={(
        <div className="selector-empresa__encabezado">
          <span className="selector-empresa__titulo">Cambiar de empresa</span>
          <span className="selector-empresa__actual">Estás en {empresa.nombre}</span>
        </div>
      )}
      opciones={otras.map((destino) => ({
        etiqueta: destino.rol ? `${destino.nombre} · ${destino.rol}` : destino.nombre,
        icono: 'store',
        onClick: () => cambiar(destino)
      }))}
    />
  );
}

export default SelectorEmpresa;
