# PRD · App Interact2Hack 2027

> **Borrador para validar con el cliente.** La fuente disponible contiene las preguntas P1–P5, pero no sus respuestas. Por eso este documento separa datos publicados, propuesta de demo y decisiones pendientes. No debe tratarse como alcance aprobado hasta completar `docs/cliente/respuestas.md`.

- **Versión:** 0.1 · 2 de diciembre de 2026
- **Equipo:** Mateo Crisanto
- **Fuente primaria de decisiones:** [respuestas del Avance 1](../cliente/respuestas.md)
- **Contexto del evento:** `recursos/Interact2Hack 2027 · Propuesta para auspiciantes.html`

## 1. Resumen

Propuesta de app móvil para reunir en un solo lugar información útil del Interact2Hack 2027: agenda, retos, mapa, auspiciantes y mentores, anuncios y perfil. Está pensada para las personas que asisten al evento; la propuesta oficial describe como público a estudiantes de colegio, universitarios y profesionales. El problema que resolvería —consultar horarios, ubicaciones y avisos sin depender de canales separados— es una hipótesis del equipo: el cliente aún no la confirmó en las respuestas disponibles.

## 2. El evento

| Dato | Valor disponible | Fuente y estado |
| --- | --- | --- |
| Fechas | 19, 20 y 21 de febrero de 2027 | Propuesta oficial para auspiciantes; confirmado como dato publicado |
| Duración | Tres días; las horas de inicio y cierre no están indicadas | Propuesta oficial; duración publicada, horarios pendientes |
| Lugar | Campus Cumbayá, Universidad San Francisco de Quito | Propuesta oficial |
| Modalidad | Presencial | Propuesta oficial |
| Asistentes 2027 | Sin cifra confirmada en las fuentes disponibles | Punto abierto |
| Conectividad | Sin información sobre Wi-Fi, cobertura o uso sin conexión | Punto abierto, P1–P5 no lo cubren |
| Resultados anteriores | En abril de 2026 participaron 247 jóvenes durante 32 horas y se construyeron 55 soluciones | Propuesta oficial; cifras de la edición 2026, no extrapolar a 2027 |
| Retos 2027 | La propuesta menciona cinco retos; no incluye en estas fuentes su contenido final | Propuesta oficial; temas, reglas y publicación pendientes |

## 3. Usuarios y roles

La propuesta del evento menciona estudiantes de colegio, universitarios y profesionales como asistentes. No confirma todavía qué grupos tendrán cuenta ni permisos dentro de la app.

| Rol candidato | Uso propuesto | Qué está confirmado |
| --- | --- | --- |
| Participante | Consultar las secciones públicas del evento y, si se aprueba, gestionar un perfil | Es parte del público del evento; registro, datos y permisos siguen abiertos (P2, P3, P5) |
| Mentor | Consultar su perfil publicado y atender a participantes; la reserva de turnos está sin decidir | La pregunta P4 plantea estas opciones, sin respuesta |
| Organizador | Mantener agenda, retos y anuncios | La pregunta P1 plantea dónde administrar el contenido, sin respuesta |
| Auspiciante | Aparecer en la sección de auspiciantes | La propuesta describe paquetes de auspicio; no confirma acceso ni acciones dentro de la app |

No se deben implementar permisos de administración ni flujos de reserva, equipos o credenciales hasta recibir confirmación.

## 4. Secciones de la app

La siguiente tabla es una **propuesta de contenido para la demo**, no una descripción de decisiones ya aprobadas. “Responsable por confirmar” significa que las fuentes no indican quién editará ese dato.

| Sección | Qué haría en la propuesta | Información prevista | Quién actualiza |
| --- | --- | --- | --- |
| Splash con Nooby | Presentar la identidad del evento al abrir la app | Logo oficial y mascota Nooby sin modificar | Identidad fija; archivo original de Nooby no está en los recursos localizados |
| Registro | Recoger solo los datos que el cliente autorice | Campos, verificación y acceso todavía por definir | Organización / participante, por confirmar (P2) |
| Agenda | Permitir consultar actividades por día y hora | Actividad, hora, lugar y descripción, si la organización entrega esos datos | Organización; mecanismo por confirmar (P1) |
| Retos | Presentar retos y sus condiciones | Nombre, descripción, reglas, fechas y contenido que se autorice publicar | Organización; mecanismo y visibilidad por confirmar (P1, P2) |
| Mapa | Ayudar a encontrar los espacios del evento | Plano y puntos de interés; el plano no está en los recursos revisados | Organización / equipo, por confirmar |
| Auspiciantes y mentores | Mostrar aliados y perfiles de mentoría | Nombre, marca, especialidad y disponibilidad solo si se confirman esos datos | Organización; alcance de mentoría por confirmar (P4) |
| Anuncios | Presentar avisos del evento | Texto, fecha/hora y nivel de urgencia, si el cliente define niveles | Organización; mecanismo por confirmar (P1) |
| Perfil | Mostrar la identidad del asistente | Datos y credencial/QR por decidir | Participante / organización, por confirmar (P2, P5) |

## 5. Reglas de negocio (decisiones del cliente)

No se registra ninguna regla como decisión del cliente: el archivo de la sesión contiene preguntas sin respuestas. No hay decisiones D1, D2… verificables todavía. Las respuestas a P1–P5 deben agregarse primero al archivo fuente y luego convertirse en reglas numeradas con una acción observable en la app.

## 6. Alcance del MVP

**Estado: propuesta de trabajo no aprobada.** Las ocho secciones anteriores forman el perímetro solicitado para la demo de curso. Las fuentes disponibles no permiten declarar cuáles son imprescindibles para el día del evento, cuáles pueden esperar ni qué queda fuera.

| Categoría | Propuesta provisional | Validación necesaria |
| --- | --- | --- |
| Demo actual | Recorrer las ocho secciones con contenido de muestra señalado como no oficial | Confirmar usuarios, datos y flujos con el cliente |
| Imprescindible el día del evento | Sin priorización confirmada | Preguntar al cliente qué tarea debe resolver primero |
| Puede esperar | Sin priorización confirmada | Acordar orden de entrega |
| Fuera de alcance | Sin exclusiones confirmadas | Acordar explícitamente si habrá equipos, reservas, administración, notificaciones y credenciales |

## 7. Requisitos no funcionales

- **Plataformas:** pendiente de confirmación del cliente. La demo se ejecutará con Expo Go para revisión del curso; eso no confirma por sí solo las plataformas finales.
- **Idioma:** español para esta demo; idioma final pendiente de confirmación.
- **Accesibilidad:** propuesta de diseño: contraste mínimo 4,5:1 para texto normal, objetivos táctiles de al menos 44 × 44 puntos y estados anunciados con texto además de color. Estos criterios se aplican al prototipo y no se atribuyen al cliente.
- **Funcionamiento sin conexión:** no confirmado. La demo no promete disponibilidad offline ni sincronización en segundo plano.
- **Privacidad:** no se persistirán datos personales en la demo. Antes de activar el registro se deben definir finalidad, campos, acceso, retención y eliminación de datos.
- **Restricción técnica del curso:** la demo se construye con React Native, Expo y Firebase. Es una restricción de implementación del curso, no una decisión del cliente.

## 8. Métricas de éxito

No hay metas ni métricas cuantitativas confirmadas. Para la prueba con el cliente, se propone observar si una persona puede encontrar la siguiente actividad, ubicar un espacio y reconocer un anuncio en la demo. El equipo debe acordar tareas, participantes y umbrales antes de presentarlas como métricas de éxito del producto.

## 9. Supuestos y puntos abiertos

### Supuestos de trabajo del equipo

- **S1.** Las ocho secciones indicadas en la consigna se mostrarán en la demo aunque su contenido esté incompleto.
- **S2.** El contenido de demostración es ficticio y se marcará como tal; no representa horarios, lugares, retos, personas ni anuncios oficiales.
- **S3.** El documento de Firebase `events/i2h2027` se usará como contrato provisional de lectura para cargar contenido público. El cliente no ha aprobado este esquema.

### Puntos abiertos

| ID | Pregunta pendiente | A quién consultar | Referencia |
| --- | --- | --- | --- |
| A1 | ¿Dónde y quién administra agenda, retos y anuncios? | Cliente / organización | P1 |
| A2 | ¿Quién puede registrarse y cómo se valida su inscripción? | Cliente / organización | P2 |
| A3 | ¿Los equipos existen fuera de la app o se crean/gestionan dentro? | Cliente / organización | P3 |
| A4 | ¿Los mentores solo se consultan o se pueden reservar? ¿Hay comunicación con auspiciantes? | Cliente / organización | P4 |
| A5 | ¿Qué datos muestra el perfil? ¿Se requiere QR o credencial? | Cliente / organización | P5 |
| A6 | ¿Cuál es la cantidad prevista de asistentes, el horario exacto y el estado de conectividad? | Organización | Propuesta del evento no lo especifica |
| A7 | ¿Qué plano y puntos de interés se deben mostrar? | Organización | No aparece en los recursos revisados |
| A8 | ¿Qué datos personales se recogen, quién los consulta y cuándo se eliminan? | Cliente / responsable de datos | Sin respuesta disponible |
| A9 | ¿Cuál es el archivo original de Nooby y cuáles son las reglas aprobadas para su uso? | Cliente | No se encontró en `recursos/` |
