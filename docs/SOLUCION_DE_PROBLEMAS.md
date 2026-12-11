# Solución de problemas — Frontend

> Los problemas del servidor y la base de datos están en `Backend/docs/SOLUCION_DE_PROBLEMAS.md`.

### La pantalla sale en blanco o dice "No se pudo conectar con el servidor"
1. Verifica que el backend esté corriendo (`npm run dev` en `Backend`).
2. Revisa `VITE_API_URL` en `Frontend/.env`, por ejemplo `http://localhost:4000/api/v1`.
3. **Después de cambiar `.env` hay que reiniciar** `npm run dev`: Vite lee las variables solo al arrancar.

### Error de CORS en la consola del navegador
El puerto en el que corre el frontend (por ejemplo `http://localhost:3001`) debe estar en `CORS_ORIGIN` del `.env` del backend. Si usas varios, sepáralos con comas y reinicia el backend.

### Me saca de la sesión de repente
- El token vence (`JWT_EXPIRES_IN`, por defecto 10 horas). Al vencer, el interceptor de `api/axiosClient.js` cierra la sesión y lleva al login.
- Si el administrador cambió los permisos de tu rol, la sesión se cierra para que entres con los permisos nuevos.

### No veo un menú o un botón
El menú y los botones se esconden según los permisos del rol (`hooks/usePermiso`). Pídele al administrador que revise el rol en **Administración → Roles**. Recuerda que esconder el botón es solo comodidad: la seguridad real está en el backend.

### Cambié un archivo y la pantalla muestra un error raro ("X is not defined")
A veces la recarga en caliente de Vite se queda con una versión vieja de un módulo. Recarga la página con `Ctrl + F5`. Si sigue, detén `npm run dev` y vuelve a arrancarlo.

### Una tabla se ve cortada o con scroll de lado
- En celular las tablas se convierten en tarjetas.
- En tablet y laptop, las columnas menos importantes se esconden con `soloMonitor` u `ocultarEnMovil` en la definición de columnas del componente `Table`.
- Para tablas con muchas columnas, `<Table compacta />` reduce el espacio entre celdas.

### Las gráficas o los contadores del dashboard se quedan en 0
Los contadores se animan con `requestAnimationFrame`, que el navegador pausa cuando la pestaña no está visible. Al volver a la pestaña terminan de contar. Si tienes activada la opción de reducir movimiento del sistema, los números aparecen sin animación.

### El PDF del comprobante o del informe no abre
- Revisa que el navegador no esté bloqueando ventanas emergentes para el sitio.
- Si sale un error, mira la pestaña **Red** de las herramientas del navegador (F12): la respuesta del backend dice qué pasó.

### El lector de códigos de barras no escribe en el punto de venta
Los lectores USB funcionan como un teclado: el cursor debe estar en el buscador del punto de venta. Prueba el lector en un bloc de notas; si ahí tampoco escribe, el problema es del lector, no del sistema.

### `npm run build` falla
Corre primero `npm run lint`: casi siempre el error es una importación que no existe o una variable sin usar. El mensaje dice el archivo y la línea.
