# Mi Reto

App móvil para seguir una rutina diaria, empezar a hacer deporte y comer con orden.

Hecha con [Expo](https://expo.dev) (React Native) y TypeScript. Los datos se guardan en el móvil.

## Qué hace

- Onboarding editable desde Ajustes, con horarios distintos cada día.
- Plan semanal creado con reglas: coloca el deporte y las tareas de casa en los huecos libres.
- Pantalla **Hoy** para marcar lo completado.
- **Menú** semanal con platos reutilizables y copia de la semana anterior.
- Registro diario del peso, con gráfico y objetivo con fecha.
- **Calendario** con el cumplimiento de cada día.

## Pendiente

Recordatorios y datos del reloj mediante Health Connect.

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
