// Une clases CSS ignorando las vacías: cx('button', activo && 'button--activo') → 'button button--activo'
export const cx = (...clases) => clases.filter(Boolean).join(' ');
