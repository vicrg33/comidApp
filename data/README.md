# Datos compartidos

La aplicación creará `shared.json` mediante la API Contents de GitHub al publicar los datos de un dispositivo desde Ajustes. Contendrá recetas, categorías, preferencias y semanas (menú y compra). No copiar aquí tokens ni credenciales.

El archivo se actualiza con su SHA esperado. Una combinación de tres versiones resuelve cambios independientes; las modificaciones simultáneas de una receta, comida/cena o producto requieren elegir una versión.

Se usa un único JSON para guardar de forma conjunta recetas, menú y compra y evitar actualizaciones parciales entre archivos. Las semanas siguen separadas dentro del modelo y se retienen las cinco anteriores, la actual y las futuras planificadas. El historial Git puede conservar los datos antiguos.

El frontend lee datos frescos desde la API, no desde la copia desplegada de Pages. Los futuros workflows de publicación deberán excluir cambios exclusivos de `data/` para evitar desplegar por cada edición del menú.
