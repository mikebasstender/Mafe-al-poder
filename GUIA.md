# Guía del profe: cómo mantener la app sin ayuda

Todo lo que cambias está en la carpeta `content/`. No hay que programar: solo editar archivos de texto (JSON) en GitHub y guardar. La app se actualiza sola en 1 o 2 minutos.

## Cómo editar un archivo en GitHub (computador o celular)

1. Abre https://github.com/mikebasstender/Mafe-al-poder
2. Entra al archivo, por ejemplo `content/teacher.json`.
3. Toca el lápiz (Edit this file).
4. Cambia lo que necesites.
5. Abajo, toca **Commit changes** y confirma.
6. Espera 1 o 2 minutos. Mafe solo tiene que cerrar y abrir la app.

**Regla de oro del JSON:** textos entre comillas dobles `"..."`, una coma entre elementos y **sin coma después del último**. Si algo se rompe, revisa comas y comillas. Para revisar, pega el archivo en https://jsonlint.com antes de guardar.

## 1. Dejar una tarea

Archivo: `content/teacher.json`, lista `assignments`. Copia una tarea, pégala al final y cámbiale el `id` (t3, t4, …). Las tareas se ocultan solas cuando Mafe las completa.

**Tarea de grabación** (Mafe graba un audio y te lo envía por WhatsApp):

```json
{
 "id": "t3", "type": "record", "due": "2027-01-15",
 "title": "Describe tu rutina",
 "text": "Graba un minuto contando tu rutina de un día normal.",
 "hint": ["I wake up at six.", "I go to work by car."]
}
```

**Tarea de frases** (se vuelve una mini sesión con escuchar, hablar y completar):

```json
{
 "id": "t4", "type": "phrases", "due": "2027-01-20",
 "title": "Frases para la reunión",
 "text": "Practica hasta que te salgan sin pensar.",
 "phrases": [
  {"id": "t4-agree", "en": "I agree with you.", "es": "Estoy de acuerdo contigo.", "note": "agree with = estar de acuerdo con.", "gap": "agree"},
  {"id": "t4-late", "en": "Sorry I'm late.", "es": "Perdón por llegar tarde.", "note": "", "gap": "late"}
 ]
}
```

- `due`: fecha límite en formato año-mes-día.
- `gap`: la palabra que Mafe debe completar; tiene que aparecer igualita en la frase.
- Cada frase necesita un `id` único (usa el id de la tarea + una palabra).

## 2. Tu puntaje del reto semanal

En el mismo archivo, en `challenges`, la semana es el número entre comillas. Haz el reto en la app (pestaña Hoy, "Reto semanal") y escribe tu puntaje:

```json
"challenges": { "1": { "mike": 80 }, "2": { "mike": null }, "3": { "mike": 95 } }
```

`null` significa que aún no has jugado. A Mafe le aparece "Profe: 80" y si te ganó.

## 3. Cosas que también puedes cambiar

- **Edad de Mafe:** después del 20 de enero, en `content/units/u1.json` cambia "I'm thirty-five years old." por "I'm thirty-six years old." (y "treinta y cinco" por "treinta y seis").
- **Lección sorpresa con fecha** (cumpleaños, aniversario, Navidad): en `content/course.json`, lista `specials`. Copia la de `cumple36` y cambia `id`, `from`, `to`, frases y diálogo. Aparece sola en esas fechas.
- **Canciones:** `content/songs.json`. Para agregar una, copia una canción y cambia los datos. Por derechos de autor, no pegues la letra: solo vocabulario, expresiones cortas y palabras para cazar.
- **Contenido de las unidades:** el fuente está en `content-src/*.py`. Si lo editas, hay que correr `python3 content-src/build.py` en un computador con Python. Para cambios pequeños puedes editar directo `content/units/uN.json`.

## 4. Cómo está organizado el curso

| Semanas | Etapas | Nivel | Ritmo |
|---|---|---|---|
| 1 a 20 | Day Zero, The Station, Lockdown, Evacuation | A0 a A2+ | Una unidad por semana (meta de mayo 2027) |
| 21 a 60 | Season 2: Settling in, Storytelling, Work like a pro, B1 check | B1 | Una unidad cada 5 semanas |
| 61 a 100 | Season 3: Opinions, Leadership, Fluency, B2 exam | B2 | Una unidad cada 5 semanas |

Las unidades de B1 y B2 tienen 4 lecciones cada una. Como duran 5 semanas, el resto del tiempo lo llenan tus clases, el repaso diario de la app (repetición espaciada), las canciones y las series. Mafe puede avanzar más rápido si quiere: todas las unidades están abiertas.

La inmersión es automática: en la semana 1 hay apoyo en español, de la 2 a la 10 instrucciones en inglés con traducción al tocar, y desde la 11 casi todo en inglés.

## 5. Evaluación

- Cada sesión tiene marcador en vivo (aciertos y errores) y una persecución: cada error acerca al zombi.
- Al terminar todas las lecciones de una unidad aparece en Hoy el **Examen de unidad** (12 preguntas, se aprueba con 70%). Si no aprueba, el examen sigue apareciendo.
- Las notas salen en Progreso, en la Ruta y en el reporte de WhatsApp que te envía.

## 6. Copias de seguridad

El progreso de Mafe vive en su iPhone. En **Progreso > Copia de seguridad** puede copiar un código y guardarlo (por ejemplo, enviártelo por WhatsApp). Si cambia de teléfono o borra Safari, se restaura pegando ese código.

## 7. Si algo falla

1. Revisa que el último archivo que editaste sea JSON válido (jsonlint.com).
2. En GitHub, en la pestaña **Commits**, puedes ver el cambio anterior y deshacerlo copiando el contenido viejo.
3. Si la app no muestra un cambio, en el iPhone cierra la app del todo y ábrela otra vez.

## 8. Voces de la app

Las frases, diálogos, capítulos y canciones suenan con audios grabados por una voz neural abierta (Kokoro, licencia Apache 2.0), guardados en `audio/`. Si agregas frases nuevas (por ejemplo en una tarea), esas usan la voz del iPhone hasta que se regeneren los audios con `tools/tts_gen.py` (necesita Python, `pip install kokoro-onnx soundfile` y los archivos del modelo de https://github.com/thewh1teagle/kokoro-onnx/releases).

## Panel del profe y avance automático

- En el app: Progreso > **Panel del profe** (al final). La primera vez creas una clave en TU celular; ese celular queda marcado como del profe y no envía avance.
- Ahí están todas las presentaciones de clase por semana y la Radio de dictados.
- Avance automático (Google Sheets, gratis):
  1. Crea una hoja nueva en Google Sheets (sheets.new).
  2. Extensiones > Apps Script. Borra lo que haya y pega el contenido de `tools/hoja-avance.gs`. Cambia `CLAVE` por una palabra secreta tuya. Guarda.
  3. Implementar > Nueva implementación > tipo **Aplicación web**. Ejecutar como: **yo**. Quién tiene acceso: **cualquier persona**. Autoriza los permisos. Copia la URL que termina en `/exec`.
  4. En `content/teacher.json` agrega `"sync": "LA_URL"` (o pásame la URL y la pongo yo). Desde ahí, cada vez que Mafe entra o termina algo, se anota una fila en la hoja.
  5. En el Panel del profe pega la URL y tu clave una vez. Verás último uso, días de la semana, promedio, lo que más falla y la actividad.
