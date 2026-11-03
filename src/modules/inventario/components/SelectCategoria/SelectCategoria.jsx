import Select from '../../../../components/Select/Select';

/**
 * Select de categorías agrupado: cada categoría principal es un grupo con sus subcategorías.
 * Se puede escoger la principal o una subcategoría.
 *   <SelectCategoria arbol={categorias} etiqueta="Categoría" placeholder="Sin categoría" {...register('categoriaId')} />
 * `arbol` es la respuesta de listarCategorias({ arbol: true }).
 */
function SelectCategoria({ arbol, placeholder = 'Todas las categorías', textoPrincipal = ' (todas)', ...resto }) {
  return (
    <Select {...resto}>
      <option value="">{placeholder}</option>
      {arbol.map((principal) => (principal.subcategorias.length ? (
        <optgroup key={principal.id} label={principal.nombre}>
          <option value={String(principal.id)}>{principal.nombre}{textoPrincipal}</option>
          {principal.subcategorias.map((sub) => (
            <option key={sub.id} value={String(sub.id)}>{sub.nombre}</option>
          ))}
        </optgroup>
      ) : (
        <option key={principal.id} value={String(principal.id)}>{principal.nombre}</option>
      )))}
    </Select>
  );
}

export default SelectCategoria;
