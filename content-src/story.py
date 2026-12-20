"""Historia: Safety First, un apocalipsis zombie. build.py usa estos capítulos en lugar de los de cada unidad."""
from lib import CH

C = {}
def ch(uid, kicker, title, paragraphs, questions): C[uid] = CH(kicker, title, paragraphs, questions)

# ---------- Temporada 1: Day Zero (A0 a A2) ----------
ch("u1", "Capítulo 1, Day Zero", "Tu primer día en la estación",
 [("Mafe arrives at North Station, in the mountains. It's cold and dark.", "Mafe llega a la Estación Norte, en las montañas. Hace frío y está oscuro."),
  ("A man is at the gate. He has a radio and a hard hat. \"Hello! I'm Chief Ortiz. What's your name?\"", "Un hombre está en la puerta. Tiene un radio y un casco. \"¡Hola! Soy el jefe Ortiz. ¿Cómo te llamas?\""),
  ("\"Hello, I'm Mafe. I'm the new safety officer.\"", "\"Hola, soy Mafe. Soy la nueva oficial de seguridad.\""),
  ("The radio is on. A woman says: \"A new virus is in the city. Sick people bite. Stay inside.\"", "El radio está encendido. Una mujer dice: \"Hay un virus nuevo en la ciudad. Los enfermos muerden. Quédense adentro.\""),
  ("Chief Ortiz looks at Mafe. \"Welcome. We need you. The world is not safe.\"", "El jefe Ortiz mira a Mafe. \"Bienvenida. Te necesitamos. El mundo no es seguro.\"")],
 [("Where is North Station?", ["In the city", "In the mountains", "At the beach"], 1),
  ("What is Mafe's job?", ["Doctor", "Safety officer", "Pilot"], 1),
  ("What do sick people do?", ["They sleep", "They bite", "They sing"], 1)])

ch("u2", "Capítulo 2, The Red Light", "La luz roja del laboratorio",
 [("The next morning, Mafe goes to the lab with Dr. Kim.", "A la mañana siguiente, Mafe va al laboratorio con la doctora Kim."),
  ("\"What do you do here?\" \"I'm a scientist. I study the virus. Infected people don't die. They walk. They are hungry.\"", "\"¿Qué haces aquí?\" \"Soy científica. Estudio el virus. Los infectados no mueren. Caminan. Tienen hambre.\""),
  ("\"Zombies?\" asks Mafe. Dr. Kim doesn't answer. A red light is on.", "\"¿Zombis?\", pregunta Mafe. La doctora Kim no responde. Hay una luz roja encendida."),
  ("Mafe checks the room. The door is broken and there is no first aid kit.", "Mafe revisa el cuarto. La puerta está dañada y no hay botiquín."),
  ("\"This is a big risk. I'm responsible for safety here.\"", "\"Esto es un riesgo grande. Yo soy responsable de la seguridad aquí.\"")],
 [("Who is Dr. Kim?", ["A pilot", "A scientist", "A cook"], 1),
  ("What do infected people do?", ["They walk and are hungry", "They fly", "They sleep all day"], 0),
  ("What is broken?", ["The radio", "The door", "The light"], 1)])

ch("u3", "Capítulo 3, Routine", "Una rutina extraña",
 [("Every day at the station is the same. Mafe wakes up at six.", "Cada día en la estación es igual. Mafe se despierta a las seis."),
  ("She drinks coffee, listens to the news and checks the doors. The news is always bad: more zombies in more cities.", "Toma café, escucha las noticias y revisa las puertas. Las noticias siempre son malas: más zombis en más ciudades."),
  ("But today Sam, the mechanic, doesn't come to breakfast. He never misses breakfast.", "Pero hoy Sam, el mecánico, no viene al desayuno. Él nunca se pierde el desayuno."),
  ("Mafe goes to his room. The door is open. There is blood on the floor.", "Mafe va a su cuarto. La puerta está abierta. Hay sangre en el piso.")],
 [("What time does Mafe wake up?", ["At six", "At nine", "At noon"], 0),
  ("Who is Sam?", ["The chief", "The mechanic", "The doctor"], 1),
  ("What is on the floor?", ["Coffee", "Water", "Blood"], 2)])

ch("u4", "Capítulo 4, The Code", "El código de la puerta",
 [("The lab door has a code. Dr. Kim says the numbers fast: \"Four, seven, thirteen, ninety.\"", "La puerta del laboratorio tiene un código. La doctora Kim dice los números rápido: \"Cuatro, siete, trece, noventa\"."),
  ("\"Thirteen or thirty?\" Mafe asks. \"Thirteen. One, three.\"", "\"¿Trece o treinta?\", pregunta Mafe. \"Trece. Uno, tres.\""),
  ("The door opens at 11:45 p.m. Inside, the calendar says January 3rd. Someone wrote: DAY ZERO.", "La puerta se abre a las 11:45 p.m. Adentro, el calendario dice 3 de enero. Alguien escribió: DÍA CERO."),
  ("On the TV, a city is on fire. Thousands of zombies walk in the streets.", "En el televisor, una ciudad está en llamas. Miles de zombis caminan por las calles.")],
 [("What is the third number?", ["Thirty", "Thirteen", "Three"], 1),
  ("What time does the door open?", ["11:45 p.m.", "9:00 a.m.", "1:00 p.m."], 0),
  ("What is on the TV?", ["A football game", "A city on fire", "A movie"], 1)])

ch("u5", "Capítulo 5, The Radio", "Una voz en el radio",
 [("At night, the radio makes a noise. A voice speaks very fast.", "De noche, el radio hace un ruido. Una voz habla muy rápido."),
  ("\"Sorry, can you speak more slowly?\" Mafe says.", "\"Perdón, ¿puede hablar más despacio?\", dice Mafe."),
  ("\"This is Sam. I'm in the garage. Something bit me. I don't feel well.\"", "\"Habla Sam. Estoy en el garaje. Algo me mordió. No me siento bien.\""),
  ("\"Stay there, Sam. Don't open the door.\" Mafe calls Chief Ortiz. The apocalypse is here.", "\"Quédate ahí, Sam. No abras la puerta.\" Mafe llama al jefe Ortiz. El apocalipsis está aquí.")],
 [("Where is Sam?", ["In the kitchen", "In the garage", "In the lab"], 1),
  ("What happened to Sam?", ["Something bit him", "He is hungry", "He lost his radio"], 0),
  ("What does Mafe say?", ["Open the door", "Don't open the door", "Come to the kitchen"], 1)])

ch("u6", "Capítulo 6, The Map", "El mapa de la estación",
 [("Mafe draws a map of the station. There is a lab, a kitchen, a garage and twelve rooms.", "Mafe dibuja un mapa de la estación. Hay un laboratorio, una cocina, un garaje y doce cuartos."),
  ("The garage is next to the kitchen. That is a problem.", "El garaje está al lado de la cocina. Eso es un problema."),
  ("Outside, there is a fence. Behind the fence, there are zombies. Five, maybe six.", "Afuera hay una cerca. Detrás de la cerca hay zombis. Cinco, tal vez seis."),
  ("There are two exits, but one exit is behind the garage. \"We need a new plan,\" says Mafe.", "Hay dos salidas, pero una está detrás del garaje. \"Necesitamos un plan nuevo\", dice Mafe.")],
 [("Where is the garage?", ["Next to the kitchen", "Next to the lab", "Outside"], 0),
  ("What is behind the fence?", ["Trees", "Zombies", "A car"], 1),
  ("How many exits are there?", ["One", "Two", "Three"], 1)])

ch("u7", "Capítulo 7, Risk Map", "El mapa de riesgos",
 [("Mafe walks around the station with a checklist.", "Mafe recorre la estación con una lista de chequeo."),
  ("In the kitchen there are wet floors and hot oil. In the lab there are chemicals without labels.", "En la cocina hay pisos mojados y aceite caliente. En el laboratorio hay químicos sin etiqueta."),
  ("At the fence, a zombie is pushing. The fence is old. That's a high risk.", "En la cerca, un zombi está empujando. La cerca es vieja. Eso es un riesgo alto."),
  ("In the garage she hears a noise. Something can't open the door. Yet. She writes: Garage, risk level: extreme.", "En el garaje oye un ruido. Algo no puede abrir la puerta. Todavía. Escribe: Garaje, nivel de riesgo: extremo.")],
 [("What is in the lab?", ["Chemicals without labels", "Food", "Zombies"], 0),
  ("Why is the fence a high risk?", ["It's new", "It's old and a zombie is pushing", "It's red"], 1),
  ("What is the risk level of the garage?", ["Low", "Medium", "Extreme"], 2)])

ch("u8", "Capítulo 8, Gear Up", "Equipo completo",
 [("The chief calls a meeting. \"We must protect ourselves.\"", "El jefe convoca una reunión. \"Debemos protegernos.\""),
  ("Mafe explains the rules. Everyone must wear gloves, goggles and long sleeves. A bite can't go through thick fabric.", "Mafe explica las reglas. Todos deben usar guantes, gafas y manga larga. Una mordida no atraviesa tela gruesa."),
  ("\"You mustn't go outside alone,\" she says. Dr. Kim has to wear a mask in the lab all the time.", "\"No deben salir solos\", dice. La doctora Kim tiene que usar mascarilla en el laboratorio todo el tiempo."),
  ("Nobody complains. They saw Sam's eyes on the camera. They were white.", "Nadie se queja. Vieron los ojos de Sam en la cámara. Eran blancos.")],
 [("What must everyone wear?", ["Gloves, goggles and long sleeves", "Shorts", "Nothing new"], 0),
  ("What mustn't they do?", ["Eat together", "Go outside alone", "Use the radio"], 1),
  ("What color were Sam's eyes?", ["Blue", "Red", "White"], 2)])

ch("u9", "Capítulo 9, The Plan", "El plan de evacuación",
 [("Mafe writes the evacuation plan step by step.", "Mafe escribe el plan de evacuación paso a paso."),
  ("First, sound the alarm. Then, go to the north exit. Don't run. Zombies follow noise.", "Primero, suena la alarma. Luego, ve a la salida norte. No corras. Los zombis siguen el ruido."),
  ("After that, count everyone at the meeting point. Finally, call the base by radio.", "Después, cuenta a todos en el punto de encuentro. Por último, llama a la base por radio."),
  ("They practice twice. On the second time, they are ready.", "Practican dos veces. La segunda vez, están listos.")],
 [("What is the first step?", ["Call the base", "Sound the alarm", "Run"], 1),
  ("Why don't they run?", ["Zombies follow noise", "The floor is wet", "They are tired"], 0),
  ("How many times do they practice?", ["Once", "Twice", "Ten times"], 1)])

ch("u10", "Capítulo 10, The Incident", "El incidente",
 [("Last night the garage door opened. Sam walked to the kitchen.", "Anoche se abrió la puerta del garaje. Sam caminó hasta la cocina."),
  ("He was very slow and very hungry. He wasn't Sam anymore. He was a zombie.", "Estaba muy lento y muy hambriento. Ya no era Sam. Era un zombi."),
  ("Mafe saw him on the camera and sounded the alarm. Everyone went to the meeting point. Laura locked the kitchen door.", "Mafe lo vio en la cámara y sonó la alarma. Todos fueron al punto de encuentro. Laura cerró la puerta de la cocina."),
  ("Nobody was hurt. In the morning, Mafe wrote the incident report. The plan worked.", "Nadie salió herido. En la mañana, Mafe escribió el reporte del incidente. El plan funcionó.")],
 [("Where did Sam go?", ["To the kitchen", "To the lab", "Outside"], 0),
  ("Who locked the kitchen door?", ["Mafe", "Laura", "Dr. Kim"], 1),
  ("Was anyone hurt?", ["Yes, Laura", "Yes, the chief", "No"], 2)])

ch("u11", "Chapter 11, Lockdown", "Encierro total",
 [("The base says: \"The station is in lockdown. Nobody can leave. There are thousands of zombies on the roads.\"", "La base dice: \"La estación está en encierro. Nadie puede salir. Hay miles de zombis en las carreteras.\""),
  ("Mafe has worked in safety for years, but she has never seen anything like this.", "Mafe ha trabajado en seguridad por años, pero nunca ha visto algo así."),
  ("Dr. Kim has studied the virus for three weeks. \"Have you found a cure?\" Mafe asks. \"Not yet,\" she says.", "La doctora Kim ha estudiado el virus por tres semanas. \"¿Has encontrado una cura?\", pregunta Mafe. \"Todavía no\", responde."),
  ("Mafe makes a list of everything they have: food, water, fuel, and four tired people.", "Mafe hace una lista de todo lo que tienen: comida, agua, combustible y cuatro personas cansadas.")],
 [("Can they leave the station?", ["Yes", "No", "Only at night"], 1),
  ("How long has Dr. Kim studied the virus?", ["Three days", "Three weeks", "Three years"], 1),
  ("Has she found a cure?", ["Yes", "Not yet", "She stopped"], 1)])

ch("u12", "Chapter 12, Committee", "El comité",
 [("Every morning the team has a meeting in the kitchen. Mafe opens: \"Let's start. First item: food.\"", "Cada mañana el equipo se reúne en la cocina. Mafe abre: \"Empecemos. Primer punto: comida.\""),
  ("Laura says: \"In my opinion, we have food for ten days.\" Chief Ortiz counts the zombies at the fence: twenty-three.", "Laura dice: \"En mi opinión, tenemos comida para diez días.\" El jefe Ortiz cuenta los zombis en la cerca: veintitrés."),
  ("Dr. Kim interrupts: \"Sorry to interrupt, but I need more time in the lab.\"", "La doctora Kim interrumpe: \"Perdón por interrumpir, pero necesito más tiempo en el laboratorio.\""),
  ("They agree on a plan. Mafe writes the minutes. Nobody fights. That's rare in an apocalypse.", "Acuerdan un plan. Mafe escribe el acta. Nadie pelea. Eso es raro en un apocalipsis.")],
 [("How many days of food do they have?", ["Five", "Ten", "Twenty"], 1),
  ("How many zombies are at the fence?", ["Three", "Twenty-three", "A hundred"], 1),
  ("What does Mafe write?", ["A song", "The minutes", "A letter"], 1)])

ch("u13", "Chapter 13, The Rescue Plan", "El plan de rescate",
 [("The base calls: \"A helicopter is going to arrive in ten days. It will take you to Haven, a safe zone.\"", "La base llama: \"Un helicóptero va a llegar en diez días. Los llevará a Haven, una zona segura.\""),
  ("Mafe makes a plan. \"We are going to clear the landing zone. The zombies will hear the helicopter.\"", "Mafe hace un plan. \"Vamos a despejar la zona de aterrizaje. Los zombis oirán el helicóptero.\""),
  ("\"I'll help,\" says Laura. \"I'll bring the tools.\"", "\"Yo ayudo\", dice Laura. \"Yo traigo las herramientas.\""),
  ("Dr. Kim is going to finish the cure before the helicopter comes. For the first time in weeks, everyone smiles.", "La doctora Kim va a terminar la cura antes de que llegue el helicóptero. Por primera vez en semanas, todos sonríen.")],
 [("When is the helicopter going to arrive?", ["Tomorrow", "In ten days", "Never"], 1),
  ("What is Haven?", ["A safe zone", "A hospital", "A city on fire"], 0),
  ("What will Laura bring?", ["Food", "The tools", "The radio"], 1)])

ch("u14", "Chapter 14, The Vote", "La votación",
 [("Dr. Kim wants to test the cure on Sam. He is still locked in the garage.", "La doctora Kim quiere probar la cura en Sam. Sigue encerrado en el garaje."),
  ("Laura disagrees: \"I think it's too dangerous. He's a zombie now.\"", "Laura no está de acuerdo: \"Creo que es demasiado peligroso. Ahora es un zombi.\""),
  ("Chief Ortiz says: \"On the other hand, Sam is our friend. He needs help.\"", "El jefe Ortiz dice: \"Por otro lado, Sam es nuestro amigo. Necesita ayuda.\""),
  ("Mafe listens to everyone. \"Let's vote,\" she says. Three votes for yes, one for no. Tomorrow they will try.", "Mafe escucha a todos. \"Votemos\", dice. Tres votos por el sí, uno por el no. Mañana lo intentarán.")],
 [("Where is Sam?", ["In the garage", "In the lab", "Outside"], 0),
  ("Who thinks it's too dangerous?", ["Laura", "Chief Ortiz", "Dr. Kim"], 0),
  ("What is the result of the vote?", ["One for yes", "Three for yes, one for no", "Nobody votes"], 1)])

ch("u15", "Chapter 15, The Test", "La prueba",
 [("Mafe holds Sam with a long pole. Dr. Kim gives him the cure. Everyone waits.", "Mafe sostiene a Sam con una vara larga. La doctora Kim le aplica la cura. Todos esperan."),
  ("One hour later, Sam opens his eyes. They aren't white. \"Is there coffee?\" he asks. Everyone laughs and cries.", "Una hora después, Sam abre los ojos. No están blancos. \"¿Hay café?\", pregunta. Todos ríen y lloran."),
  ("But there is a new problem: the generator is failing, and its noise brings more zombies to the fence.", "Pero hay un problema nuevo: el generador está fallando, y su ruido atrae más zombis a la cerca."),
  ("\"We should turn off the lab,\" Mafe suggests. \"It uses too much power.\" The solution works. The lights stay on.", "\"Deberíamos apagar el laboratorio\", sugiere Mafe. \"Usa demasiada energía.\" La solución funciona. Las luces siguen encendidas.")],
 [("Did the cure work?", ["Yes", "No", "Nobody knows"], 0),
  ("What does Sam ask for?", ["Water", "Coffee", "His radio"], 1),
  ("Why is the generator a problem?", ["Its noise brings zombies", "It's too cold", "It's new"], 0)])

ch("u16", "Chapter 16, The Final Report", "El reporte final",
 [("The helicopter arrives tomorrow. The Director of Haven wants a report.", "El helicóptero llega mañana. El director de Haven quiere un reporte."),
  ("Mafe writes: \"Dear Director, I am writing to report the events at North Station.\"", "Mafe escribe: \"Estimado director, le escribo para reportar los eventos en la Estación Norte.\""),
  ("She describes the outbreak, the incident, the actions and the results: one person infected, one person cured, zero deaths.", "Describe el brote, el incidente, las acciones y los resultados: una persona infectada, una persona curada, cero muertes."),
  ("\"Please find attached the full report. Best regards, Mafe.\" She presses send.", "\"Adjunto encontrará el reporte completo. Saludos cordiales, Mafe.\" Presiona enviar.")],
 [("Who wants a report?", ["The Director of Haven", "Sam", "The pilot"], 0),
  ("How many people were cured?", ["Zero", "One", "Four"], 1),
  ("How many deaths were there?", ["Zero", "One", "Two"], 0)])

ch("u17", "Chapter 17, Evacuation", "Evacuación",
 [("The helicopter lands at 9 a.m. The noise is terrible. Zombies come running from the trees.", "El helicóptero aterriza a las 9 a.m. El ruido es terrible. Los zombis salen corriendo de los árboles."),
  ("Mafe stays calm and follows the plan. She counts everyone: Chief Ortiz, Dr. Kim, Laura, Sam. Five people. All on board.", "Mafe mantiene la calma y sigue el plan. Cuenta a todos: el jefe Ortiz, la doctora Kim, Laura, Sam. Cinco personas. Todos a bordo."),
  ("The helicopter takes off. Below them, the station disappears in the snow.", "El helicóptero despega. Abajo, la estación desaparece en la nieve."),
  ("The pilot says: \"The Director wants to meet you, Mafe. He wants to offer you a job. But first, an interview.\"", "El piloto dice: \"El director quiere conocerte, Mafe. Quiere ofrecerte un trabajo. Pero primero, una entrevista.\"")],
 [("What time does the helicopter land?", ["9 a.m.", "9 p.m.", "Noon"], 0),
  ("How many people are on board?", ["Four", "Five", "Six"], 1),
  ("What does the Director want?", ["A report", "To offer her a job", "The cure"], 1)])

ch("u18", "Chapter 18, The Director", "El director",
 [("Haven is a city behind high walls. Inside, people work, study and grow food.", "Haven es una ciudad detrás de muros altos. Adentro, la gente trabaja, estudia y cultiva comida."),
  ("The Director's office is big and quiet. \"What are your strengths?\" he asks.", "La oficina del director es grande y silenciosa. \"¿Cuáles son sus fortalezas?\", pregunta."),
  ("\"I stay calm in emergencies. Five people survived a zombie outbreak with me. You can ask my team.\"", "\"Mantengo la calma en emergencias. Cinco personas sobrevivieron a un brote zombi conmigo. Puede preguntarle a mi equipo.\""),
  ("\"And your weaknesses?\" Mafe smiles. \"My English. But I'm working on it every day.\" The Director laughs. \"Your English is very good.\"", "\"¿Y sus debilidades?\" Mafe sonríe. \"Mi inglés. Pero trabajo en él cada día.\" El director ríe. \"Su inglés es muy bueno.\"")],
 [("What is Haven?", ["A city behind walls", "A station", "A hospital"], 0),
  ("What is Mafe's strength?", ["She stays calm", "She runs fast", "She cooks well"], 0),
  ("What is her weakness, she says?", ["Her English", "Her team", "Zombies"], 0)])

ch("u19", "Chapter 19, What Would You Do?", "¿Qué harías?",
 [("The Director gives Mafe three cases.", "El director le da a Mafe tres casos."),
  ("\"What would you do if a guard refused to wear his gloves at the wall?\" \"I would stop the work and talk to him first.\"", "\"¿Qué haría si un guardia se negara a usar guantes en el muro?\" \"Detendría el trabajo y hablaría primero con él.\""),
  ("\"And if your boss asked you to ignore a hole in the wall?\" \"I wouldn't do it. Safety comes first.\"", "\"¿Y si su jefe le pidiera ignorar un hueco en el muro?\" \"No lo haría. La seguridad es primero.\""),
  ("\"Last one: a zombie horde is coming and the gate is open.\" \"I'd close the gate, sound the alarm and count my people.\" The Director writes something and nods.", "\"Último: viene una horda de zombis y la puerta está abierta.\" \"Cerraría la puerta, sonaría la alarma y contaría a mi gente.\" El director escribe algo y asiente.")],
 [("How many cases does the Director give?", ["Two", "Three", "Five"], 1),
  ("Would Mafe ignore a hole in the wall?", ["Yes", "No", "Maybe"], 1),
  ("What would she do first if the gate is open?", ["Run", "Close the gate", "Call her mother"], 1)])

ch("u20", "Chapter 20, Day One", "Día uno",
 [("A week later, Mafe gets an email: \"Congratulations! You got the job.\"", "Una semana después, Mafe recibe un correo: \"¡Felicitaciones! Obtuvo el trabajo.\""),
  ("She is the new Head of Safety of Haven, the largest safe zone in the country.", "Es la nueva jefa de seguridad de Haven, la zona segura más grande del país."),
  ("Her team is waiting: Chief Ortiz, Laura, Dr. Kim and Sam.", "Su equipo la espera: el jefe Ortiz, Laura, la doctora Kim y Sam."),
  ("\"Good morning, everyone. Let's get started,\" she says. In English. Day Zero is over. Day One begins.", "\"Buenos días a todos. Empecemos\", dice. En inglés. El Día Cero terminó. Empieza el Día Uno.")],
 [("What is Mafe's new job?", ["Head of Safety of Haven", "Pilot", "Scientist"], 0),
  ("Who is waiting for her?", ["Her team", "The Director", "Zombies"], 0),
  ("What language does she speak?", ["Spanish", "English", "French"], 1)])

# ---------- Temporada 2: Haven (B1) ----------
ch("u21", "Season 2, Chapter 1", "Nuevas reglas en Haven",
 [("Haven has three walls, forty thousand people and one big rule: nobody goes out at night.", "Haven tiene tres muros, cuarenta mil personas y una gran regla: nadie sale de noche."),
  ("Mafe's new assistant, Priya, shows her around and introduces the team of guards.", "Su nueva asistente, Priya, le muestra el lugar y le presenta al equipo de guardias."),
  ("Everyone speaks fast, but Mafe doesn't panic. She asks questions and takes notes.", "Todos hablan rápido, pero Mafe no entra en pánico. Hace preguntas y toma notas."),
  ("At the end of the day, she has a list of twenty names and one mystery: South Outpost stopped reporting three days ago.", "Al final del día tiene una lista de veinte nombres y un misterio: el Puesto Sur dejó de reportar hace tres días.")],
 [("What is Haven's big rule?", ["Nobody goes out at night", "No music", "No phones"], 0),
  ("Who is Priya?", ["Her boss", "Her assistant", "A zombie"], 1),
  ("What is the mystery?", ["A missing helicopter", "South Outpost stopped reporting", "A broken wall"], 1)])

ch("u22", "Season 2, Chapter 2", "El puesto en silencio",
 [("Mafe calls South Outpost by radio. Nobody answers.", "Mafe llama al Puesto Sur por radio. Nadie contesta."),
  ("She leaves a message and sends an email marked urgent.", "Deja un mensaje y envía un correo marcado como urgente."),
  ("Two hours later, a reply arrives: \"Everything is fine. Don't come.\"", "Dos horas después llega una respuesta: \"Todo está bien. No vengan.\""),
  ("Mafe reads it twice. The email has no signature. She prepares a truck and a team.", "Mafe lo lee dos veces. El correo no tiene firma. Prepara un camión y un equipo.")],
 [("Does anybody answer the radio?", ["Yes", "No", "Priya does"], 1),
  ("What does the reply say?", ["Help us", "Don't come", "Call later"], 1),
  ("What does Mafe do?", ["Ignores it", "Prepares a truck and a team", "Goes to sleep"], 1)])

ch("u23", "Season 2, Chapter 3", "El Puesto Sur",
 [("When Mafe arrived, the wind was blowing and the lights were flickering.", "Cuando Mafe llegó, el viento soplaba y las luces parpadeaban."),
  ("A man was waiting at the gate. He was holding a shovel. \"We were cleaning the snow,\" he said.", "Un hombre esperaba en la puerta. Sostenía una pala. \"Estábamos limpiando la nieve\", dijo."),
  ("But there was no snow on the shovel. There was blood.", "Pero no había nieve en la pala. Había sangre."),
  ("While he was talking, Mafe noticed something behind him: a room full of zombies in cages. Someone had been keeping them.", "Mientras él hablaba, Mafe notó algo detrás de él: un cuarto lleno de zombis en jaulas. Alguien los había estado guardando.")],
 [("What was the man holding?", ["A radio", "A shovel", "A box"], 1),
  ("What was on the shovel?", ["Snow", "Blood", "Nothing"], 1),
  ("What did Mafe notice?", ["Zombies in cages", "A helicopter", "A dog"], 0)])

ch("u24", "Season 2, Chapter 4", "La grabación",
 [("Mafe finds a video on the outpost's computer.", "Mafe encuentra un video en el computador del puesto."),
  ("In the video, the outpost manager is speaking quickly and looks nervous.", "En el video, el gerente del puesto habla rápido y se ve nervioso."),
  ("\"If anyone watches this: the zombies in the cages are for research. We have hidden a stronger cure in the basement.\"", "\"Si alguien ve esto: los zombis de las jaulas son para investigación. Escondimos una cura más fuerte en el sótano.\""),
  ("Mafe turns on the subtitles and watches it again, slowly. Then she goes down to the basement.", "Mafe activa los subtítulos y lo vuelve a ver, despacio. Luego baja al sótano.")],
 [("What does Mafe find?", ["A letter", "A video", "A map"], 1),
  ("Why are the zombies in cages?", ["For research", "For food", "For fun"], 0),
  ("Where is the cure?", ["In the basement", "In the lab", "In the truck"], 0)])

ch("u25", "Season 2, Chapter 5", "La presentación",
 [("Mafe has to present the South Outpost case to the Haven council.", "Mafe tiene que presentar el caso del Puesto Sur al consejo de Haven."),
  ("She has prepared ten slides and practiced three times.", "Preparó diez diapositivas y practicó tres veces."),
  ("\"Good morning. Today I'd like to talk about the new cure, and how we can produce it safely.\"", "\"Buenos días. Hoy quisiera hablar de la nueva cura y de cómo podemos producirla de forma segura.\""),
  ("Twenty minutes later, the council applauds. They approve her plan: a cure factory inside the walls.", "Veinte minutos después, el consejo aplaude. Aprueban su plan: una fábrica de cura dentro de los muros.")],
 [("Who does Mafe present to?", ["The council", "Her team", "Students"], 0),
  ("How many times did she practice?", ["Once", "Twice", "Three times"], 2),
  ("What does the council approve?", ["A cure factory", "A new wall", "A party"], 0)])

ch("u26", "Season 2, Chapter 6", "El trato",
 [("The council wants to cut the safety budget by thirty percent to build more farms.", "El consejo quiere recortar el presupuesto de seguridad un treinta por ciento para construir más granjas."),
  ("Mafe prepares her arguments. Every rule at the wall was written for a reason, and some were written in blood.", "Mafe prepara sus argumentos. Cada regla del muro fue escrita por una razón, y algunas fueron escritas con sangre."),
  ("\"If you cut training, the guards will make mistakes. I can offer a ten percent cut.\"", "\"Si recortan la capacitación, los guardias cometerán errores. Puedo ofrecer un recorte del diez por ciento.\""),
  ("After two hours, they reach an agreement: fifteen percent.", "Después de dos horas, llegan a un acuerdo: quince por ciento.")],
 [("Why does the council want to cut the budget?", ["To build farms", "To buy cars", "To have a party"], 0),
  ("What does Mafe offer first?", ["10%", "15%", "30%"], 0),
  ("What is the final agreement?", ["10%", "15%", "30%"], 1)])

ch("u27", "Season 2, Chapter 7", "Día de examen",
 [("Radio contact with other safe zones is in English. Haven needs certified operators.", "El contacto por radio con otras zonas seguras es en inglés. Haven necesita operadores certificados."),
  ("Mafe decides to take the B1 exam. The night before, she reviews her notes and goes to bed early.", "Mafe decide presentar el examen B1. La noche anterior repasa sus notas y se acuesta temprano."),
  ("In the speaking test, the examiner asks about her job. She smiles. She has survived zombies. She can survive this.", "En la prueba oral, el examinador pregunta por su trabajo. Ella sonríe. Sobrevivió a zombis. Puede sobrevivir a esto.")],
 [("Why does Haven need English?", ["For radio contact with other safe zones", "For movies", "For fun"], 0),
  ("What does she do the night before?", ["Goes out", "Reviews and sleeps early", "Watches a series"], 1),
  ("What does the examiner ask about?", ["Her family", "Her job", "Her city"], 1)])

ch("u28", "Season 2, Chapter 8", "El resultado",
 [("Three weeks after the exam, an email arrives. She passed. B1.", "Tres semanas después del examen llega un correo. Aprobó. B1."),
  ("That night, Priya and Tom take her out for dinner to celebrate.", "Esa noche, Priya y Tom la invitan a cenar para celebrar."),
  ("Suddenly, the radio in the restaurant comes on. A voice with a British accent: \"This is London Safe Zone. Is anyone out there?\"", "De repente, el radio del restaurante se enciende. Una voz con acento británico: \"Habla la Zona Segura de Londres. ¿Hay alguien ahí?\""),
  ("Mafe picks up the microphone. \"This is Haven. We hear you. And we have a cure.\"", "Mafe toma el micrófono. \"Habla Haven. Los escuchamos. Y tenemos una cura.\"")],
 [("What level does she get?", ["A2", "B1", "C1"], 1),
  ("Who speaks on the radio?", ["London Safe Zone", "The Director", "Sam"], 0),
  ("What does Mafe say Haven has?", ["A cure", "A helicopter", "Food"], 0)])

# ---------- Temporada 3: The Cure (B2) ----------
ch("u29", "Season 3, Chapter 1", "La conferencia",
 [("Survivors from twelve safe zones meet on a ship in the Atlantic. Mafe is invited to speak.", "Sobrevivientes de doce zonas seguras se reúnen en un barco en el Atlántico. Invitan a Mafe a hablar."),
  ("The topic is controversial: should people who have been bitten be locked up immediately?", "El tema es polémico: ¿deberían encerrar de inmediato a las personas mordidas?"),
  ("A speaker from another zone argues that strict control saves lives.", "Un expositor de otra zona argumenta que el control estricto salva vidas."),
  ("Mafe partly agrees, but she believes that if people fear being locked up, they'll hide their bites.", "Mafe está parcialmente de acuerdo, pero cree que si la gente teme ser encerrada, esconderá sus mordidas.")],
 [("Where do the survivors meet?", ["On a ship", "In Haven", "In London"], 0),
  ("What is the debate about?", ["Food", "Locking up bitten people", "Holidays"], 1),
  ("What does Mafe believe?", ["People will hide their bites", "Control is always good", "Nothing"], 0)])

ch("u30", "Season 3, Chapter 2", "Qué tal si",
 [("On the way back, Mafe can't sleep.", "En el camino de regreso, Mafe no puede dormir."),
  ("She thinks about South Outpost. If she hadn't gone, the stronger cure would have been lost.", "Piensa en el Puesto Sur. Si no hubiera ido, la cura más fuerte se habría perdido."),
  ("If she had believed the email, thousands of people would still be zombies.", "Si le hubiera creído al correo, miles de personas seguirían siendo zombis."),
  ("She opens her notebook and writes: Trust your instinct.", "Abre su cuaderno y escribe: Confía en tu instinto.")],
 [("Where is Mafe?", ["On the way back", "At home", "In a meeting"], 0),
  ("What would have happened if she hadn't gone?", ["Nothing", "The cure would have been lost", "She'd be promoted"], 1),
  ("What does she write?", ["Trust your instinct", "Never travel", "Call the police"], 0)])

ch("u31", "Season 3, Chapter 3", "La conversación difícil",
 [("One of Mafe's supervisors, Ray, keeps skipping the bite checks at the gate.", "Uno de los supervisores de Mafe, Ray, sigue saltándose la revisión de mordidas en la puerta."),
  ("Mafe could shout. Instead, she invites him for coffee.", "Mafe podría gritar. En lugar de eso, lo invita a un café."),
  ("\"Help me understand what's going on,\" she says. Ray is quiet. Then he tells her: his brother is still out there, among the zombies.", "\"Ayúdame a entender qué está pasando\", dice. Ray se queda callado. Luego le cuenta: su hermano sigue allá afuera, entre los zombis."),
  ("They agree on a plan: a rescue team, and strict checks at the gate. Ray leaves with a small smile.", "Acuerdan un plan: un equipo de rescate y revisiones estrictas en la puerta. Ray sale con una pequeña sonrisa.")],
 [("What is Ray's problem at work?", ["He's late", "He skips the bite checks", "He's rude"], 1),
  ("Where is Ray's brother?", ["Outside, among the zombies", "In London", "In the lab"], 0),
  ("How does it end?", ["With a plan", "With a fight", "With a resignation"], 0)])

ch("u32", "Season 3, Chapter 4", "El reporte mundial",
 [("The World Council of Safe Zones asks Mafe for a full report on the cure.", "El Consejo Mundial de Zonas Seguras le pide a Mafe un reporte completo sobre la cura."),
  ("She writes it in formal English: findings, causes, recommendations.", "Lo escribe en inglés formal: hallazgos, causas, recomendaciones."),
  ("Her report is used to write the first global safety law since Day Zero.", "Su reporte se usa para redactar la primera ley global de seguridad desde el Día Cero.")],
 [("Who asks for the report?", ["The World Council", "Her boss", "Priya"], 0),
  ("What does the report include?", ["Findings, causes, recommendations", "Photos only", "A song"], 0),
  ("What is the report used for?", ["A global law", "A movie", "Nothing"], 0)])

ch("u33", "Season 3, Chapter 5", "Charla en Londres",
 [("At a dinner in London Safe Zone, Mafe sits next to a British engineer named Oliver.", "En una cena en la Zona Segura de Londres, Mafe se sienta junto a un ingeniero británico llamado Oliver."),
  ("He uses idioms all the time: \"piece of cake\", \"under the weather\", \"call it a day\".", "Usa modismos todo el tiempo: \"pan comido\", \"indispuesto\", \"dar por terminado\"."),
  ("He tells her how London survived: they ran out of food twice, and came up with a plan to farm on the roofs.", "Le cuenta cómo sobrevivió Londres: se quedaron sin comida dos veces e idearon un plan para cultivar en los techos."),
  ("Mafe understands most of it. When she doesn't, she just asks. By dessert, they're laughing like old friends.", "Mafe entiende casi todo. Cuando no, simplemente pregunta. Para el postre, se ríen como viejos amigos.")],
 [("Where is the dinner?", ["London Safe Zone", "Haven", "On a ship"], 0),
  ("What did London come up with?", ["Farms on the roofs", "A new wall", "A helicopter"], 0),
  ("What does Mafe do when she doesn't understand?", ["She asks", "She leaves", "She nods"], 0)])

ch("u34", "Season 3, Chapter 6", "En la radio",
 [("A radio show that reaches every safe zone invites Mafe for a one-hour interview.", "Un programa de radio que llega a todas las zonas seguras invita a Mafe a una entrevista de una hora."),
  ("There's no script. Just questions and her answers.", "No hay guion. Solo preguntas y sus respuestas."),
  ("She tells her story: from a cold station on Day Zero to Head of Safety of Haven, in English.", "Cuenta su historia: desde una estación fría en el Día Cero hasta jefa de seguridad de Haven, en inglés."),
  ("At the end, the host says: \"Your English is amazing.\" She laughs: \"On Day Zero, I couldn't say hello.\"", "Al final, el presentador dice: \"Tu inglés es increíble\". Ella ríe: \"En el Día Cero no sabía decir hola\".")],
 [("How long is the interview?", ["10 minutes", "One hour", "All day"], 1),
  ("Is there a script?", ["Yes", "No", "Half"], 1),
  ("What does Mafe say at the end?", ["On Day Zero, I couldn't say hello", "I'm tired", "Thank you, goodbye"], 0)])

ch("u35", "Season 3, Chapter 7", "La noche antes",
 [("Tomorrow is the B2 exam. The cure trucks leave Haven at dawn, and Mafe leads the convoy right after the test.", "Mañana es el examen B2. Los camiones de la cura salen de Haven al amanecer, y Mafe dirige el convoy justo después de la prueba."),
  ("Her phone buzzes. It's a message from Mike: \"You've practiced for two years. You're ready. Sleep well.\"", "Suena su celular. Es un mensaje de Mike: \"Has practicado dos años. Estás lista. Duerme bien.\""),
  ("She closes the app, puts on her favorite song, and falls asleep.", "Cierra la app, pone su canción favorita y se duerme.")],
 [("What is tomorrow?", ["The B2 exam", "Her birthday", "A party"], 0),
  ("Who sends a message?", ["Priya", "Mike", "Oliver"], 1),
  ("What does she do?", ["Studies all night", "Listens to music and sleeps", "Goes out"], 1)])

ch("u36", "Season 3, Chapter 8", "Día dos mil",
 [("Day Two Thousand. The cure has reached every city. The last zombies are walking slowly into treatment centers, and walking out as people.", "Día dos mil. La cura llegó a todas las ciudades. Los últimos zombis entran despacio a los centros de tratamiento, y salen como personas."),
  ("The email arrives on a Monday. B2. Passed.", "El correo llega un lunes. B2. Aprobado."),
  ("Mafe calls Mike first. Then she calls her mother. Then she screams a little.", "Mafe llama primero a Mike. Luego a su mamá. Luego grita un poquito."),
  ("That night, she types her last sentence in the app: \"I did it. Mafe al poder.\"", "Esa noche escribe su última frase en la app: \"Lo logré. Mafe al poder\".")],
 [("What has happened to the zombies?", ["The cure has reached them", "They won", "Nothing"], 0),
  ("What level does she pass?", ["B1", "B2", "C2"], 1),
  ("What does she type?", ["I did it. Mafe al poder.", "Goodbye", "Help"], 0)])
