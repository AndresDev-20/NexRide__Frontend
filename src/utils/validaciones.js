// Reglas de react-hook-form que se repiten en varios formularios.
// Deben coincidir con las del backend (Backend/src/utils/password.js).

export const REGLA_PASSWORD = {
  required: 'La contraseña es obligatoria',
  minLength: { value: 8, message: 'Mínimo 8 caracteres' },
  maxLength: { value: 72, message: 'Máximo 72 caracteres' },
  validate: (valor) => (/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(valor) && /\d/.test(valor)) || 'Debe tener al menos una letra y un número'
};

export const REGLA_EMAIL = {
  required: 'El email es obligatorio',
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'El email no es válido' }
};
