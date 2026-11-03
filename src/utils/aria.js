// Atributos de accesibilidad de un campo de formulario según tenga error o texto de ayuda.
// Los ids coinciden con los que pinta FormField.
export const atributosAria = (id, error, ayuda) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined
});
