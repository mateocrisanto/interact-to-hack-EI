# Demo Expo · Interact2Hack

## Ejecutar

Desde esta carpeta:

```powershell
npm install
Copy-Item .env.example .env.local
npx expo start
```

`.env.local` es configuración local de la app web de Firebase. No uses ni compartas una clave de cuenta de servicio. Si no completas las variables, la app funciona en modo de muestra y avisa que el contenido no es oficial.

Activa los proveedores **Email/Password** y **Anonymous** en Firebase Authentication. Crea la cuenta del administrador en Authentication y, desde Firestore Console, crea un documento vacío `admins/{uid}` con su UID como ID. La app solo puede leer su propio documento de rol; los roles no se pueden crear desde el cliente.

Revisa y publica `firestore.rules` en Firebase Console antes de probar escrituras. Las reglas permiten lectura pública del contenido del evento, cambios solo a cuentas con documento de administrador, creación de grupos por usuarios anónimos o administradores, y lectura privada de cada grupo por su propietario o un administrador. No permiten listar grupos.

La pantalla Registro muestra un QR que apunta a `EXPO_PUBLIC_REGISTRATION_URL`, si se define. Sin esa variable usa el enlace del entorno actual. Si se escaneará desde otro dispositivo, configura una URL accesible desde ese dispositivo (IP de la red local durante desarrollo o URL pública desplegada) que abra `/registro`, y reinicia Expo.

## Esquema de Firestore

La app escucha `events/i2h2027`. El documento debe tener estos seis campos, todos arreglos (pueden estar vacíos):

```json
{
  "agenda": [
    { "id": "a1", "title": "Actividad", "time": "10:30", "place": "Lugar" , "state": "upcoming" }
  ],
  "challenges": [
    { "id": "r1", "title": "Reto", "category": "Categoría", "summary": "Descripción" }
  ],
  "places": [
    { "id": "p1", "name": "Espacio", "detail": "Indicaciones" }
  ],
  "sponsors": [
    { "id": "s1", "name": "Auspiciantes", "tier": "aliado", "detail": "Descripción" }
  ],
  "mentors": [
    { "id": "m1", "name": "Mentoría", "specialty": "Especialidad", "availability": "Horario por confirmar" }
  ],
  "announcements": [
    { "id": "n1", "title": "Aviso", "body": "Mensaje", "publishedAt": "2027-02-19T10:00:00-05:00", "urgent": false }
  ]
}
```

El esquema es una decisión de implementación, no una regla del cliente. Los administradores pueden crear o editar agenda, retos y anuncios desde la app. El registro guarda nombre del grupo, encargado, integrantes, UID propietario y fecha de creación; cada grupo genera un documento cuyo ID es el identificador grupal. Los datos se guardan solo cuando Firebase está configurado; el modo demo genera un identificador temporal y no persiste el registro.

No se deben usar nombres reales hasta que la organización confirme finalidad, acceso, retención y eliminación de los datos. El formulario solicita confirmación de autorización para registrar los nombres. Las reglas limitan cada registro a 1–8 integrantes y no permiten lectura pública ni consultas de listado.

El mapa incluye únicamente la entrada principal, el Hall principal, el Teatro Casa Blanca, el Salón Azul y el Edificio Hayek. Es un esquema interactivo no a escala: las posiciones son ilustrativas y requieren validación con un plano oficial antes de usarlo para navegación.

## Estado de producto

La demo cubre D1–D3: administración de agenda, retos y anuncios; formulario de grupos accesible por enlace/QR; y registro de grupos preformados con identificador grupal. No implementa D4–D5 (solicitudes a mentores ni vista de perfil del grupo). El contenido de muestra no es información oficial del evento.

Quedan pendientes la validación de privacidad y retención de datos, el plano oficial y ubicaciones exactas, el contenido oficial del evento y el asset original de Nooby.
