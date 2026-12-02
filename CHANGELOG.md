# Changelog

Los cambios importantes del proyecto se apuntan aquí. Sigue el formato de
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
[versionado semántico](https://semver.org/lang/es/).

## [1.1.0] - 2026-12-02

### Añadido

- **Tareas del día a día:** se añaden desde Hoy o desde el Calendario, con hora opcional, cuentan en el porcentaje, se pueden programar para otros días o posponer, y las de días anteriores sin hacer aparecen como pendientes.
- **Menú semanal:** botón para repetir un plato en los huecos de la semana, y selector de las comidas para las que la IA propone platos.
- **Descarga del modelo de Gemini Nano** con barra de progreso, megas descargados y diagnóstico. Mantener pulsado el título de la tarjeta lanza una descarga simulada.
- **Tarjeta de IA** con el modelo del móvil y la versión de Android cuando no está disponible.

### Corregido

- En la APK autónoma, la optimización del código eliminaba partes de ML Kit y rompía la consulta a Gemini Nano.
- Al conectar con Google, si la conexión no se completa ahora se muestra un mensaje, en lugar de no hacer nada.
- El formulario de tareas aparecía pegado a la barra de estado.

## [1.0.0] - 2026-12-01

Primera versión. Todavía no se ha publicado en una tienda.

### Añadido

- **Onboarding** ilustrado, que guarda el avance y se puede cambiar después desde Ajustes.
- **Horarios** distintos cada día para el trabajo y el tiempo en pareja.
- **Plan semanal** creado con reglas, que busca huecos para el deporte y las tareas de casa.
- **Deporte** propuesto por la app, con revisión cada dos semanas, o con días, actividad y duración elegidos a mano. Actividades nuevas: gimnasio, pádel, fútbol y yoga.
- **Pantalla Hoy** con anillo de progreso, actividad destacada con el color de su categoría y todo marcable.
- **Calendario** con una escala de colores según el porcentaje cumplido.
- **Menú semanal** con platos reutilizables y copia de la semana anterior.
- **Almuerzo y merienda** activados.
- **Peso:** pestaña propia, gráfico por periodos, media de 7 días, tendencia, medias por mes y objetivo con fecha. «Pesarte» forma parte de la rutina.
- **Apariencia** clara, oscura o automática, animaciones y confeti al completar el día.
- **Icono** y pantalla de arranque propios.
- **Acerca de** en Ajustes, con la versión y el creador.

### En pruebas

- **Propuesta de menú con Gemini Nano**, procesada en el móvil, Compila, pero falta probarla en un dispositivo compatible.
- **Copia en Google Drive** con aviso si hay cambios en los dos lados. Compila, pero falta configurar el acceso en Google Cloud y probarla.

### Corregido

- La compilación de la APK autónoma fallaba al aplicar el tema fuera del móvil.

### Pendiente

- Recordatorios con notificaciones locales.
- Datos del reloj mediante Health Connect.
- Clave de firma propia antes de distribuir la app.
