import Icon from '../../../../components/Icon/Icon';
import { urlArchivo } from '../../../../utils/archivos';
import { cx } from '../../../../utils/clases';
import './ProductoMiniatura.css';

// Foto pequeña del producto; sin foto, un ícono de caja. Tamaños: sm, md, lg
function ProductoMiniatura({ imagenUrl, nombre = '', tamano = 'sm', className }) {
  const url = urlArchivo(imagenUrl);
  return (
    <span className={cx('producto-miniatura', `producto-miniatura--${tamano}`, className)}>
      {url
        ? <img src={url} alt={nombre} loading="lazy" className="producto-miniatura__img" />
        : <Icon nombre="box" tamano={tamano === 'lg' ? 48 : 20} />}
    </span>
  );
}

export default ProductoMiniatura;
