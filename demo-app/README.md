# Demo Expo · Interact2Hack

## Ejecutar

Desde esta carpeta:

```powershell
npm install
Copy-Item .env.example .env.local
npx expo start
```

`.env.local` es configuración local de la app web de Firebase. No uses ni compartas una clave de cuenta de servicio. Si no completas las variables, la app funciona en modo de muestra y avisa que el contenido no es oficial.

## Esquema Firestore provisional

La demo escucha únicamente `events/i2h2027`. El documento debe tener estos seis campos, todos arreglos (pueden estar vacíos):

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

El esquema es una decisión provisional de implementación, no una regla del cliente. El prototipo no escribe en Firestore, no registra cuentas y no persiste el formulario. La regla de ejemplo `firestore.rules` permite leer solo el documento público de contenido y deniega escrituras; revísala con la organización antes de desplegarla en el proyecto existente.

## Estado de producto

Las respuestas P1–P5 ya están registradas en `docs/cliente/respuestas.md` y el PRD las refleja. Esta demo todavía no implementa la vista de administrador, el registro de grupos, el identificador grupal ni las solicitudes de cita/chat. Mantén visibles los datos de muestra hasta que se implementen y validen esos flujos; no presentes información ficticia como oficial.

Siguen pendientes el contenido oficial del evento 2027, el plano, los campos y permisos de registro, las reglas de privacidad y el asset original de Nooby.
