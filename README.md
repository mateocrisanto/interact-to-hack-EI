# Interact2Hack · Avance 2 + demo

## Equipo

- Mateo Crisanto

## Contenido

- [`docs/cliente/respuestas.md`](docs/cliente/respuestas.md): preguntas y respuestas P1–P5 del Avance 1.
- [`docs/prd/interact2hack.md`](docs/prd/interact2hack.md): PRD actualizado con las decisiones D1–D5 y sus puntos abiertos.
- [`docs/diseno/BRIEF.md`](docs/diseno/BRIEF.md), [`docs/diseno/referencias/`](docs/diseno/referencias/) y [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html): propuesta visual y referencias del evento 2026.
- [`DESIGN.md`](DESIGN.md): instrucciones visuales para el agente.
- [`demo-app/`](demo-app/): demo Expo con mapa esquemático, registro abierto de grupos y flujos D1–D4 de administración y mentoría.

## Abrir el brand board

Abre `docs/diseno/brand-board.html` directamente en un navegador moderno. El logo, las fuentes y las tres referencias están junto al HTML en `docs/diseno/marca/` y `docs/diseno/referencias/`.

## Ejecutar la demo en Expo Go

1. Instala dependencias dentro de `demo-app/`:

   ```powershell
   cd demo-app
   npm install
   ```

2. Copia `.env.example` como `.env.local` y completa la configuración **web/client** de Firebase. No uses una clave de cuenta de servicio:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Sin Firebase, agenda, retos y anuncios funcionan en modo de muestra y no se guardan. El mapa muestra solo la entrada principal, el Hall principal, el Teatro Casa Blanca, el Salón Azul y el Edificio Hayek; sus posiciones son esquemáticas y no están verificadas.

3. En Firebase Console, habilita Email/Password y Anonymous en Authentication. Crea la cuenta del administrador y luego un documento vacío `admins/{uid}` en Firestore, usando como ID el UID de esa cuenta. Revisa y publica las reglas de `demo-app/firestore.rules`. Configura también el documento `events/i2h2027`; el esquema y los pasos se explican en `demo-app/README.md`.

4. Inicia Expo:

   ```powershell
   npx expo start
   ```

   Escanea el QR de Expo Go con un dispositivo conectado a la misma red. En la pantalla Registro se muestra otro QR para compartir el acceso al formulario. Si se escanea desde otro dispositivo, establece `EXPO_PUBLIC_REGISTRATION_URL` en `.env.local` con una URL accesible desde ese dispositivo (IP de la red local durante desarrollo o URL pública desplegada) y reinicia Expo.

La demo implementa D1–D4: administración autenticada de agenda, retos y anuncios; acceso al registro por enlace/QR; registro de grupos; y solicitudes de cita/chat con mentores. En D4 el participante usa el identificador de grupo; el mentor publica horarios y confirma o rechaza solicitudes desde su bandeja. Los chats son en tiempo real. No se piden nombres ni datos de contacto en D4. No compartas el identificador grupal fuera del equipo. D5 (perfil de grupo) no está implementado.

Para habilitar D4, además de los proveedores de Authentication indicados arriba, crea por cada mentor un usuario Email/Password y el documento `mentorAccounts/{uid}` con `{ "mentorId": "<id del mentor en events/i2h2027>" }`. El documento lo administra la organización desde Firebase Console; el cliente no puede otorgarse el rol. Consulta los detalles en `demo-app/README.md`. La operación de horarios y el uso del identificador de grupo son decisiones de implementación aprobadas para esta demo, aún sujetas a confirmación del cliente.

## Uso de IA y estado de revisión

Se usó IA para ordenar las respuestas del cliente, redactar el PRD, proponer el brand board y `DESIGN.md`, y construir la demo. Las decisiones D1–D5 se trazan a las respuestas registradas; los detalles no confirmados siguen marcados como abiertos. Los valores visuales son una propuesta del equipo y deben revisarse y aprobarse.

El logo se copió sin modificar desde los recursos. No se encontró el archivo original de Nooby; no se creó un sustituto. La propuesta del evento 2027 confirma fechas, campus y modalidad, pero no aforo, agenda, conectividad ni datos de los retos. El mapa esquemático no representa coordenadas ni rutas verificadas.

## Repositorio y entrega

Este workspace contiene un repositorio Git local con commits separados para la fuente disponible, el PRD y el sistema de diseño. Aún no tiene remoto de GitHub: añade el remoto del equipo y publícalo desde una cuenta con permisos. Si queda privado, agrega al docente como colaborador.
