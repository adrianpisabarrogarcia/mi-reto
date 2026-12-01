# Mi Reto

App móvil para seguir una rutina diaria, empezar a hacer deporte y comer con orden.

Hecha con [Expo](https://expo.dev) (React Native) y TypeScript. Los datos se guardan en el móvil.

## Qué hace

- Onboarding editable desde Ajustes, con horarios distintos cada día.
- Deporte propuesto por la app o con días y actividades elegidos a mano.
- Plan semanal creado con reglas: coloca el deporte y las tareas de casa en los huecos libres.
- Pantalla **Hoy** para marcar lo completado.
- **Menú** semanal con platos reutilizables y copia de la semana anterior.
- Tema claro, oscuro o automático, ilustraciones propias y animaciones.
- Pestaña de peso con registro diario, gráfico por periodos, tendencia, medias por mes y objetivo con fecha.
- Tareas del día a día, programables para otros días y que se pueden posponer.
- **Calendario** con el cumplimiento de cada día.

## Pendiente

Recordatorios y datos del reloj mediante Health Connect.

## Copia en Google Drive

Solo funciona en la versión propia de Android. En un proyecto de Google Cloud hay que:

1. Activar la API de Google Drive.
2. Configurar la pantalla de consentimiento con el permiso `.../auth/drive.appdata`.
3. Crear un cliente OAuth de tipo Android con el paquete `com.mireto.app` y la huella SHA-1 de la clave con la que se firma la app.

Los cambios de cada versión están en el [CHANGELOG](CHANGELOG.md).

## Cómo arrancarla

```bash
npm install
npx expo start
```

## Comprobaciones

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

## Licencia

Todavía no se ha elegido una licencia para el proyecto. `LICENSE-EXPO-TEMPLATE` es el aviso de la plantilla de Expo de la que parte.
