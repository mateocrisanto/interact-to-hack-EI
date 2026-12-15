# DESIGN.md · Interact2Hack

Sistema de diseño de la demo. Léelo antes de crear o modificar pantallas o componentes. La fuente para personas es [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html); los tokens de la demo viven en `demo-app/src/theme.ts`.

> **Estado:** propuesta del equipo, no aprobada por el cliente. Nooby se exportó desde el PSD original y se anima sin modificar su arte. No conviertas contenido provisional en información oficial.

## 1. Principios

1. **La marca ya tiene energía.** Usa negro, morado y lima del material oficial; no añadas colores decorativos.
2. **Una señal a la vez.** El lima se reserva para una acción principal, selección, éxito o urgencia; no colorea bloques de texto largos.
3. **Se entiende sin depender del color.** Etiqueta los estados con palabras y símbolos legibles.
4. **La demo no se hace pasar por fuente oficial.** Marca el contenido de muestra y presenta errores si Firestore no tiene el documento esperado.
 5. **No inventes la identidad.** Usa los archivos originales del logo y Nooby; no redibujes ni recolores la mascota.

## 2. Tokens

Los valores coinciden con `demo-app/src/theme.ts` y el brand board. Next Sphere Extra Bold se carga desde un archivo local; los demás textos usan la fuente de sistema.

### Color

| Token | Valor | Uso / contraste mínimo documentado |
| --- | --- | --- |
| `fondo` | `#050307` | Fondo principal |
| `superficie` | `#0B0612` | Tarjetas y campos |
| `superficieElevada` | `#100B18` | Barra de navegación y superficies agrupadas |
| `tinta` | `#FFFFFF` | Texto primario; 20,5:1 sobre `fondo` |
| `tintaSuave` | `#A6A3AA` | Texto secundario; 8,3:1 sobre `fondo` |
| `morado` | `#A46CFB` | Marca, botón primario y foco; 6,0:1 sobre `fondo`; texto `#0B0612` sobre morado: 5,8:1 |
| `moradoProfundo` | `#5B2BB5` | Acento de marca y fondos puntuales; no usar como texto sobre negro |
| `lima` | `#5CF000` | Selección, acción destacada y dato clave; 13,6:1 sobre `fondo`; texto `#0B0612` sobre lima: 13,3:1 |
| `borde` | `#4B4552` | Separadores y contornos; no usar para texto |
| `exito` | `#5CF000` | Estado con texto «Éxito»; contraste con `fondo`: 13,6:1 |
| `error` | `#FF6B6B` | Estado con texto y acción correctiva; contraste con `fondo`: 7,4:1 |
| `aviso` | `#FFD166` | Aviso con texto explícito; contraste con `fondo`: 14,2:1 |

No usar `moradoProfundo`, `borde` ni el color como único indicador de texto/estado. Los contrastes se calcularon para los pares indicados; verifica cualquier combinación nueva antes de usarla.

### Espacio, forma y toque

| Token | Valor | Uso |
| --- | --- | --- |
| `espacio.xs` / `s` / `m` | 4 / 8 / 12 pt | Microespaciado, etiquetas y listas |
| `espacio.l` / `xl` / `xxl` | 16 / 24 / 32 pt | Márgenes, bloques y separación de secciones |
| `radio.control` | 8 pt | Botones, campos y chips |
| `radio.tarjeta` | 14 pt | Tarjetas |
| `radio.pastilla` | 999 pt | Etiquetas redondeadas |
| `toque.minimo` | 44 × 44 pt | Botones, pestañas y objetivos interactivos |

### Texto

| Token | Fuente | Tamaño / interlineado | Uso |
| --- | --- | --- | --- |
| `texto.display` | Next Sphere Extra Bold | 34 / 40 | Portada y títulos breves |
| `texto.titulo` | Sans serif de sistema, 700 | 28 / 34 | Título de pantalla |
| `texto.subtitulo` | Sans serif de sistema, 700 | 18 / 24 | Título de tarjeta |
| `texto.cuerpo` | Sans serif de sistema | 16 / 24 | Texto general y campos |
| `texto.etiqueta` | Sans serif de sistema, 700 | 13 / 18 | Categoría, estado y navegación |
| `texto.dato` | Sans serif de sistema, 700 | 14 / 20 | Hora, fecha y cifras |

## 3. Componentes

Todos los controles deben tener una etiqueta accesible, foco visible, área tocable mínima de 44 × 44 pt y estado legible.

### `Boton`

- Props: `label`, `onPress`, `variant: 'primary' | 'secondary' | 'text'`, `disabled?`, `loading?`.
- Primario: fondo `morado`, texto `#0B0612`; secundario: borde morado y texto blanco; texto: sin caja.
- `accessibilityRole="button"`; `loading` anuncia «Cargando» y desactiva la acción.

### `CampoTexto`

- Props: `label`, `value`, `onChangeText`, `error?`, `hint?`, `keyboardType?`.
- Etiqueta persistente; error visible en texto, no solo con borde rojo. Altura mínima 44 pt.

### `NavegacionPrincipal`

- Pestañas: Agenda, Retos, Mapa, Anuncios y Aliados.
- `accessibilityRole="tab"` y estado seleccionado anunciado. Perfil se abre desde el encabezado.
- La pestaña activa usa texto y línea lima, no solo un cambio de color.

### `TarjetaActividad`

- Props: `time`, `title`, `place`, `state: 'past' | 'current' | 'upcoming'`.
- Hora y ubicación separadas del título. El estado actual lleva texto «AHORA» y borde/acento lima.

### `TarjetaReto`

- Props: `title`, `category?`, `summary?`, `status`.
- Mientras el cliente no confirme la publicación, mostrar «Contenido por confirmar»; no inventar una fecha de revelación.

### `TarjetaAnuncio`

- Props: `title`, `body`, `publishedAt?`, `urgent`.
- Urgente añade texto «URGENTE» y acento lima; no simula notificaciones push.

### `TarjetaAliado`

- Props: `name`, `kind: 'sponsor' | 'mentor'`, `detail?`, `logo?`.
- El logo de un auspiciante se presenta sin alteración. Las tarjetas de mentor incluyen «Elegir una cita presencial» y «Abrir chat». Primero solicitan el identificador de grupo; no inventes disponibilidad ni confirmes una solicitud antes de que el mentor la acepte.
- Los botones tienen etiquetas explícitas, estado deshabilitado legible cuando corresponda y área táctil mínima de 44 × 44 pt.

### `HorarioMentor` y `HiloChat`

- Un horario muestra fecha, hora y lugar publicados por el mentor, y el estado de la solicitud («Pendiente», «Confirmada» o «Rechazada»).
- El hilo muestra autor («Tú» o el rol de la otra persona), mensaje y hora local. Mantén los mensajes breves y no solicites nombres ni datos de contacto.
- Los avisos de error y de conversación vacía se muestran como texto. No simules mensajes enviados ni citas confirmadas.

### `EstadoPantalla`

- Props: `type: 'loading' | 'empty' | 'error'`, `message`, `action?`.
- Carga anuncia «Cargando». Vacío explica qué falta. Error dice qué ocurrió y permite reintentar si la acción es segura.

### `EstadoConexion`

- Props: `mode: 'demo' | 'connected' | 'error'`, `message`.
- Siempre explica si los datos son de muestra, vienen de Firebase o no pudieron cargarse. No presenta datos cacheados como recientes.

## 4. Pantallas

| Sección | Componentes y contenido |
| --- | --- |
| Splash | Logo original, título del evento, CTA y Nooby animado en idle. La animación solo mueve y gira el asset original; no cambia su diseño. |
| Registro | Pedir acceso con una cuenta participante Email/Password y permitir que la persona encargada registre un grupo preformado. Mostrar su ID y estado «Pendiente de verificación»; no presentar el registro como aprobado. No mostrar ni generar un QR de registro. |
| Agenda | Encabezado, EstadoConexion y TarjetaActividad. La vista de administrador dentro de la app permite cargar y editar la agenda; el contenido de muestra se marca y los horarios oficiales siguen pendientes. |
| Retos | Encabezado, EstadoConexion y TarjetaReto. La vista de administrador dentro de la app permite cargar y editar retos; reglas y fechas no se inventan. |
| Mapa | Mapa interactivo de Google Maps con tema oscuro, cinco sedes de Interact2Hack 2027 y puntos personalizados de retos visibles al mismo tiempo. Permite filtrar por categoría, consultar detalles y abrir rutas externas. Administración agrega, edita y elimina puntos; el usuario público solo consulta. |
| Auspiciantes y mentores | Encabezado y TarjetaAliado. El panel del mentor permite ingresar el ID grupal, elegir un horario publicado o abrir un chat en tiempo real. La bandeja autenticada del mentor publica horarios, confirma/rechaza citas y responde chats. No ofrecer contacto con auspiciantes como función confirmada. |
| Anuncios | Encabezado, EstadoConexion y TarjetaAnuncio. La vista de administrador dentro de la app permite cargar y editar anuncios; no simular notificaciones push. |
| Perfil | Permitir crear cuenta e iniciar sesión, vincular una cuenta al grupo con su ID y mostrar el estado de revisión. Mostrar nombres solo si está pendiente o verificado; al rechazar, mostrar el resultado sin recuperar datos personales. El ID es una credencial compartida; no asignar IDs individuales ni generar QR. |

La vista de administrador y la bandeja de mentores son accesos dentro de la app, no secciones públicas adicionales. El panel administrativo muestra conteos de agenda, retos y anuncios, permite revisar grupos y organiza la edición en pestañas accesibles; los cambios se publican al guardar. Las notificaciones sobre el estado del grupo aparecen en el perfil; no simules email ni push.

## 5. Logo y Nooby

- Utiliza `docs/diseno/marca/logo-i2h-v2.png` o `logo.png` tal como fueron entregados. No recolorear, deformar, recortar ni redibujar.
- Mantén el área de protección de la guía de marca (X = altura del «2») y un ancho mínimo de pantalla de 96 px.
- Fondos recomendados: `#050307` y `#0B0612`; usa morado profundo solo en elementos puntuales. Sobre foto debe haber tratamiento oscuro y contraste suficiente.
- Nooby debe usarse como asset original, sin alterar. La app usa la capa exportada desde `ARTE MADRE.psd` y aplica movimiento/rotación mediante código. No redibujes ni recolores el asset.
- El cursor de `ARTE MADRE.psd` se usa solo como decoración de baja opacidad. Los logos institucionales aparecen en encabezados y pie; la señalética de IA y videojuegos acompaña los retos; dos imágenes de premios aparecen en la portada. No incorpores el resto del material gráfico sin aprobación.

## 6. Voz y textos

- Tuteo, verbos concretos y frases breves: «Ver agenda», «Abrir mapa».
- No uses «Ahora» o «Urgente» sin dato confirmado.
- Vacío: «Todavía no hay anuncios publicados.»
- Error: «No pudimos cargar el contenido. Revisa la conexión e inténtalo de nuevo.»
- Modo demo: «Contenido de muestra; no es información oficial del evento.»

## 7. Accesibilidad

- Texto normal con contraste mínimo 4,5:1; los pares de texto principales de la tabla de tokens superan ese mínimo.
- Objetivos táctiles de al menos 44 × 44 pt, etiquetas accesibles y orden de lectura lógico.
- Comunica selección, urgencia, carga, vacío y error con palabras además del color.
- Respeta tamaño de texto del sistema y no uses la mascota o el color como sustituto de instrucciones.

## 8. Sí y no

| Sí | No |
| --- | --- |
| Morado y lima usados como señales puntuales sobre negro | Añadir degradados o colores que compitan con el logo |
| Etiquetar el contenido ficticio «Muestra» | Presentar horarios o personas inventadas como oficiales |
| Mantener texto blanco o gris legible sobre fondos oscuros | Usar morado profundo o gris de borde para texto pequeño |
| Logo y Nooby originales, con proporción intacta | Redibujar, recolorear o inventar la mascota |
| Mostrar estado de conexión y errores explícitos | Ocultar errores tras un estado vacío o éxito |

## 9. Decisiones pendientes

- Campos y validaciones del registro; autenticación y permisos de la vista de administrador.
- Aprobación de quién puede consultar los nombres del perfil grupal y la política para corregirlos o eliminarlos.
- Aprobación del cliente para horarios publicados y confirmación de citas; cancelación y operación, privacidad y retención del chat.
- Confirmar el identificador de grupo como credencial de acceso a citas y conversaciones; compartirlo solo con integrantes.
- Confirmar qué personal responderá y con qué tiempos de atención; D4 usa cuentas individuales de mentor para la demo.
- Confirmar si habrá contacto con auspiciantes, prioridad del MVP y métricas de éxito.
- Confirmación de los fondos/tamaños permitidos para la app y aprobación de la duración/intensidad de la animación.
- Confirmación de la selección curada de señalética y premios antes de usar estos assets en producción.
- Confirmar licencia y redistribución de las fuentes Groupe y Next Sphere.
- Recibir contenidos oficiales (agenda, retos, mapa, aliados, mentores y anuncios).
- Validar finalidad, permisos, retención y eliminación de los nombres de grupo antes de usar datos reales.
- Confirmar estructura de datos y reglas de acceso con la organización antes de desplegarlas en su proyecto Firebase.
- Validar con la organización las coordenadas y datos operativos de las cinco sedes del mapa.
