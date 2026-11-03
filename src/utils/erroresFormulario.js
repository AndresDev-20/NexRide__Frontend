/**
 * Pasa los errores de validación de la API ({ errors: [{ campo, mensaje }] }) a react-hook-form,
 * para que cada mensaje aparezca debajo de su campo.
 *
 *   catch (error) {
 *     if (!aplicarErroresApi(error, setError, ['usuario', 'email'])) toast.error(error.message);
 *   }
 *
 * Devuelve true si pudo poner al menos un error en un campo del formulario.
 */
export const aplicarErroresApi = (error, setError, camposDelFormulario) => {
  const errores = error?.errors || [];
  let aplicados = 0;

  errores.forEach(({ campo, mensaje }) => {
    if (camposDelFormulario && !camposDelFormulario.includes(campo)) return;
    setError(campo, { type: 'server', message: mensaje }, { shouldFocus: aplicados === 0 });
    aplicados += 1;
  });

  return aplicados > 0;
};
