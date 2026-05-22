# predictor.py
import json
import pandas as pd
import tensorflow as tf


class VocationalPredictor:
    def __init__(
        self,
        model_path: str = "modelo.keras",
        columns_path: str = "columnas.json"
    ):
        self.model = tf.keras.models.load_model(model_path)

        with open(columns_path, "r", encoding="utf-8") as f:
            self.columns = json.load(f)

        self.areas = ["A","B","C","D","E","F","G","H","I","J","K","L"]

        self.areas_nombres = {
            "A": "Tecnología y Programación",
            "B": "Ciencias Naturales",
            "C": "Ciencias de la Salud",
            "D": "Negocios y Administración",
            "E": "Ciencias Sociales",
            "F": "Comunicación y Lenguaje",
            "G": "Arte y Diseño",
            "H": "Ingeniería Aplicada",
            "I": "Preferencias Personales",
            "J": "Pensamiento Analítico",
            "K": "Valores y Humanidades",
            "L": "Control de Consistencia"
        }

        self.universidades_por_ciudad = {
            "Tijuana": ["ITT", "UABC", "IBERO"],
            "Mexicali": ["UABC"],
            "Ensenada": ["UABC"],
            "Tecate": ["UABC", "ITT"],
            "Rosarito": ["UABC", "ITT"]
        }

        self.carreras_por_area = {
            "A": [
                {
                    "nombre": "Ingeniería en Sistemas Computacionales",
                    "universidades": ["ITT","UABC"],
                    "descripcion": "Diseña, desarrolla y administra sistemas de software y hardware.",
                    "materias": ["Programación","Estructuras de Datos","Inteligencia Artificial","Bases de Datos","Redes"],
                    "actitudes": ["Pensamiento lógico","Resolución de problemas","Curiosidad tecnológica","Aprendizaje continuo"],
                    "porque": "Tu alto puntaje en tecnología indica que disfrutas resolver problemas con lógica y programar."
                },
                {
                    "nombre": "Inteligencia Artificial",
                    "universidades": ["UABC"],
                    "descripcion": "Crea sistemas que aprenden y toman decisiones automáticas.",
                    "materias": ["Machine Learning","Deep Learning","Estadística","Python","Visión Computacional"],
                    "actitudes": ["Análisis crítico","Innovación","Paciencia","Curiosidad científica"],
                    "porque": "Tu perfil analítico y tecnológico se alinea con el diseño de algoritmos inteligentes."
                },
                {
                    "nombre": "Ciberseguridad",
                    "universidades": ["ITT","UABC"],
                    "descripcion": "Protege sistemas y redes contra ataques digitales.",
                    "materias": ["Seguridad en Redes","Criptografía","Ethical Hacking","Forense Digital","SO"],
                    "actitudes": ["Atención al detalle","Pensamiento estratégico","Responsabilidad","Actualización constante"],
                    "porque": "Tu interés en tecnología y análisis es ideal para la defensa digital."
                },
                {
                    "nombre": "Ciencia de Datos",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Analiza grandes volúmenes de información para extraer patrones.",
                    "materias": ["Estadística","Python/R","Big Data","Visualización","Machine Learning"],
                    "actitudes": ["Curiosidad analítica","Pensamiento crítico","Comunicación de resultados","Precisión"],
                    "porque": "Tus respuestas muestran afinidad por analizar datos y encontrar patrones."
                },
                {
                    "nombre": "Desarrollo de Software",
                    "universidades": ["ITT","UABC","IBERO"],
                    "descripcion": "Construye aplicaciones web, móviles y de escritorio.",
                    "materias": ["Programación Web","Diseño de Software","APIs","Git","UX/UI"],
                    "actitudes": ["Creatividad técnica","Trabajo en equipo","Orientación al usuario","Mejora continua"],
                    "porque": "Tu perfil tecnológico y creativo es ideal para construir productos digitales."
                }
            ],

            "B": [
                {
                    "nombre": "Biología",
                    "universidades": ["UABC"],
                    "descripcion": "Estudia los seres vivos, sus procesos y evolución.",
                    "materias": ["Biología Celular","Genética","Ecología","Bioquímica","Microbiología"],
                    "actitudes": ["Observación","Paciencia","Método científico","Amor por la naturaleza"],
                    "porque": "Tu curiosidad por la vida a nivel molecular define este perfil."
                },
                {
                    "nombre": "Química",
                    "universidades": ["UABC"],
                    "descripcion": "Investiga la composición y transformación de la materia.",
                    "materias": ["Química Orgánica","Fisicoquímica","Termodinámica","Laboratorio","Análisis Instrumental"],
                    "actitudes": ["Precisión","Curiosidad experimental","Rigor científico","Paciencia"],
                    "porque": "Tu interés en experimentos y reacciones indica vocación científica fuerte."
                },
                {
                    "nombre": "Biotecnología",
                    "universidades": ["UABC"],
                    "descripcion": "Aplica biología y tecnología para productos innovadores.",
                    "materias": ["Biología Molecular","Genómica","Fermentación","Bioinformática","Bioética"],
                    "actitudes": ["Innovación","Rigor científico","Visión aplicada","Trabajo en equipo"],
                    "porque": "Combinas interés científico con visión de impacto real."
                }
            ],

            "C": [
                {
                    "nombre": "Medicina",
                    "universidades": ["UABC"],
                    "descripcion": "Diagnostica, trata y previene enfermedades.",
                    "materias": ["Anatomía","Fisiología","Farmacología","Clínica","Cirugía"],
                    "actitudes": ["Empatía","Responsabilidad","Disciplina","Vocación de servicio"],
                    "porque": "Tu interés en salud y en ayudar a las personas hacen de medicina tu vocación natural."
                },
                {
                    "nombre": "Psicología",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Estudia el comportamiento humano y los procesos mentales.",
                    "materias": ["Psicología Clínica","Neuropsicología","Psicología Social","Terapia","Investigación"],
                    "actitudes": ["Empatía","Escucha activa","Paciencia","Análisis emocional"],
                    "porque": "Tu sensibilidad hacia las personas y tu motivación por comprender el comportamiento definen este perfil."
                },
                {
                    "nombre": "Enfermería",
                    "universidades": ["UABC"],
                    "descripcion": "Brinda cuidados integrales a pacientes.",
                    "materias": ["Anatomía","Farmacología","Cuidados Intensivos","Salud Pública","Ética Médica"],
                    "actitudes": ["Vocación de servicio","Paciencia","Trabajo bajo presión","Compasión"],
                    "porque": "Tu deseo de ayudar directamente a las personas en salud define este perfil."
                },
                {
                    "nombre": "Nutrición",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Promueve la salud a través de la alimentación.",
                    "materias": ["Bioquímica Nutricional","Dietética","Fisiología","Salud Pública","Psicología Alimentaria"],
                    "actitudes": ["Disciplina","Empatía","Interés por la salud","Comunicación"],
                    "porque": "Tu interés en salud y bienestar te orienta hacia la nutrición preventiva."
                }
            ],

            "D": [
                {
                    "nombre": "Administración de Empresas",
                    "universidades": ["ITT","UABC","IBERO"],
                    "descripcion": "Planea, organiza y dirige recursos organizacionales.",
                    "materias": ["Finanzas","Marketing","Recursos Humanos","Estrategia","Contabilidad"],
                    "actitudes": ["Liderazgo","Toma de decisiones","Comunicación","Visión estratégica"],
                    "porque": "Tu afinidad con negocios y liderazgo hacen de esta carrera tu entorno natural."
                },
                {
                    "nombre": "Finanzas",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Gestiona dinero, inversiones y riesgos financieros.",
                    "materias": ["Mercados Financieros","Inversiones","Matemáticas Financieras","Economía","Contabilidad"],
                    "actitudes": ["Análisis numérico","Responsabilidad","Visión de largo plazo","Ética"],
                    "porque": "Tu perfil analítico y de negocios se alinea con la gestión inteligente del dinero."
                },
                {
                    "nombre": "Marketing",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Crea estrategias para conectar productos con el mercado.",
                    "materias": ["Comportamiento del Consumidor","Marketing Digital","Publicidad","Investigación de Mercados","Branding"],
                    "actitudes": ["Creatividad","Comunicación","Empatía con el cliente","Pensamiento estratégico"],
                    "porque": "Tu habilidad de comunicar e interés en negocios te posicionan en marketing."
                }
            ],

            "E": [
                {
                    "nombre": "Derecho",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Estudia leyes para defender derechos y resolver conflictos.",
                    "materias": ["Derecho Civil","Derecho Penal","Derecho Constitucional","Amparo","Ética Jurídica"],
                    "actitudes": ["Argumentación","Justicia","Lectura crítica","Comunicación oral"],
                    "porque": "Tu interés en justicia y capacidad argumentativa son la base del Derecho."
                },
                {
                    "nombre": "Criminología",
                    "universidades": ["UABC"],
                    "descripcion": "Analiza causas y prevención del crimen.",
                    "materias": ["Criminalística","Psicología Criminal","Derecho Penal","Victimología","Investigación Forense"],
                    "actitudes": ["Observación","Pensamiento crítico","Justicia","Responsabilidad social"],
                    "porque": "Tu interés en el sistema social y la justicia se combina con análisis en criminología."
                },
                {
                    "nombre": "Sociología",
                    "universidades": ["UABC"],
                    "descripcion": "Estudia estructuras sociales y fenómenos colectivos.",
                    "materias": ["Teoría Social","Métodos de Investigación","Sociología Política","Estadística Social","Antropología"],
                    "actitudes": ["Empatía social","Pensamiento crítico","Curiosidad","Compromiso comunitario"],
                    "porque": "Tu sensibilidad social y deseo de entender la sociedad apuntan a sociología."
                }
            ],

            "F": [
                {
                    "nombre": "Ciencias de la Comunicación",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Analiza y produce mensajes para medios de comunicación.",
                    "materias": ["Periodismo","Producción Audiovisual","Comunicación Organizacional","Medios Digitales","Semiótica"],
                    "actitudes": ["Expresión verbal","Creatividad","Curiosidad","Adaptabilidad"],
                    "porque": "Tu facilidad para comunicar y tu interés en medios define tu vocación."
                },
                {
                    "nombre": "Docencia / Pedagogía",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Forma personas a través de experiencias educativas.",
                    "materias": ["Didáctica","Psicología Educativa","Planeación Curricular","Evaluación","Tecnología Educativa"],
                    "actitudes": ["Paciencia","Vocación","Comunicación","Creatividad pedagógica"],
                    "porque": "Tu gusto por explicar y enseñar es la señal más clara de vocación docente."
                },
                {
                    "nombre": "Periodismo",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Investiga y difunde información de interés público.",
                    "materias": ["Redacción Periodística","Ética","Periodismo Digital","Fotografía","Investigación"],
                    "actitudes": ["Curiosidad","Objetividad","Responsabilidad","Comunicación escrita"],
                    "porque": "Tu interés en comunicar y tu curiosidad por los hechos te llevan al periodismo."
                }
            ],

            "G": [
                {
                    "nombre": "Diseño Gráfico",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Crea soluciones visuales para comunicar mensajes.",
                    "materias": ["Diseño Editorial","Identidad Visual","Ilustración","Diseño Digital","Fotografía"],
                    "actitudes": ["Creatividad","Atención al detalle","Estética","Comunicación visual"],
                    "porque": "Tu perfil creativo y visual es ideal para transformar ideas en experiencias visuales."
                },
                {
                    "nombre": "Arquitectura",
                    "universidades": ["ITT","UABC","IBERO"],
                    "descripcion": "Diseña espacios habitables funcionales y estéticos.",
                    "materias": ["Diseño Arquitectónico","Estructuras","Urbanismo","Historia de la Arquitectura","Dibujo Técnico"],
                    "actitudes": ["Creatividad espacial","Precisión","Visión artística","Trabajo colaborativo"],
                    "porque": "Tu gusto por crear y tu pensamiento espacial te posicionan en arquitectura."
                },
                {
                    "nombre": "Animación Digital",
                    "universidades": ["UABC"],
                    "descripcion": "Crea personajes y mundos para cine, videojuegos y publicidad.",
                    "materias": ["Modelado 3D","Animación","Diseño de Personajes","Narrativa Visual","Motion Graphics"],
                    "actitudes": ["Creatividad","Paciencia","Narrativa visual","Curiosidad tecnológica"],
                    "porque": "Tu creatividad artística e interés tecnológico encajan en animación."
                }
            ],

            "H": [
                {
                    "nombre": "Ingeniería Civil",
                    "universidades": ["ITT","UABC"],
                    "descripcion": "Diseña y construye infraestructura como puentes y edificios.",
                    "materias": ["Mecánica de Materiales","Hidráulica","Topografía","Estructuras","Geotecnia"],
                    "actitudes": ["Precisión","Responsabilidad","Pensamiento espacial","Liderazgo de proyectos"],
                    "porque": "Tu interés en construcción y sistemas físicos define la ingeniería civil."
                },
                {
                    "nombre": "Ingeniería Industrial",
                    "universidades": ["ITT","UABC"],
                    "descripcion": "Optimiza procesos productivos y sistemas organizacionales.",
                    "materias": ["Investigación de Operaciones","Logística","Calidad","Estadística","Ergonomía"],
                    "actitudes": ["Organización","Liderazgo","Análisis de procesos","Mejora continua"],
                    "porque": "Tu perfil organizacional y analítico te orienta a optimizar sistemas."
                },
                {
                    "nombre": "Mecatrónica",
                    "universidades": ["ITT","UABC"],
                    "descripcion": "Integra mecánica, electrónica e informática para sistemas automatizados.",
                    "materias": ["Robótica","Electrónica","Control Automático","Programación","Mecánica"],
                    "actitudes": ["Pensamiento multidisciplinario","Innovación","Precisión","Curiosidad técnica"],
                    "porque": "Tu interés en tecnología y sistemas físicos hace de mecatrónica tu carrera ideal."
                }
            ],

            "I": [
                {
                    "nombre": "Psicología",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Estudia el comportamiento y procesos mentales humanos.",
                    "materias": ["Psicología Clínica","Neuropsicología","Psicología Social","Terapia","Investigación"],
                    "actitudes": ["Empatía","Escucha activa","Paciencia","Análisis emocional"],
                    "porque": "Tu motivación por ayudar y comprender a las personas señala vocación psicológica."
                },
                {
                    "nombre": "Recursos Humanos",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Gestiona el talento humano dentro de las organizaciones.",
                    "materias": ["Comportamiento Organizacional","Selección de Personal","Derecho Laboral","Capacitación","Liderazgo"],
                    "actitudes": ["Empatía","Comunicación","Liderazgo","Organización"],
                    "porque": "Tu gusto por trabajar con personas y tu habilidad organizacional encajan en RRHH."
                }
            ],

            "J": [
                {
                    "nombre": "Matemáticas",
                    "universidades": ["UABC"],
                    "descripcion": "Investiga estructuras abstractas y desarrolla modelos matemáticos.",
                    "materias": ["Álgebra","Cálculo","Probabilidad","Topología","Análisis Numérico"],
                    "actitudes": ["Pensamiento abstracto","Precisión","Paciencia","Rigor lógico"],
                    "porque": "Tu mente analítica y tu disfrute de los problemas lógicos apuntan a matemáticas."
                },
                {
                    "nombre": "Estadística",
                    "universidades": ["UABC"],
                    "descripcion": "Analiza datos para extraer conclusiones y apoyar decisiones.",
                    "materias": ["Probabilidad","Inferencia Estadística","Regresión","R/Python","Muestreo"],
                    "actitudes": ["Análisis numérico","Precisión","Pensamiento crítico","Comunicación de datos"],
                    "porque": "Tu perfil analítico y tu gusto por patrones en datos te llevan a la estadística."
                },
                {
                    "nombre": "Economía",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Analiza sistemas económicos para entender y mejorarlos.",
                    "materias": ["Microeconomía","Macroeconomía","Econometría","Finanzas Públicas","Teoría de Juegos"],
                    "actitudes": ["Pensamiento analítico","Visión sistémica","Curiosidad social","Rigor cuantitativo"],
                    "porque": "Tu combinación de análisis lógico e interés social define el perfil del economista."
                }
            ],

            "K": [
                {
                    "nombre": "Filosofía",
                    "universidades": ["UABC","IBERO"],
                    "descripcion": "Reflexiona sobre el conocimiento, la ética y la sociedad.",
                    "materias": ["Lógica","Ética","Epistemología","Filosofía Política","Historia de la Filosofía"],
                    "actitudes": ["Pensamiento crítico","Curiosidad intelectual","Apertura mental","Rigor argumentativo"],
                    "porque": "Tu interés por valores y ética es el corazón de la filosofía."
                },
                {
                    "nombre": "Trabajo Social",
                    "universidades": ["UABC"],
                    "descripcion": "Interviene en situaciones de vulnerabilidad social.",
                    "materias": ["Política Social","Intervención Comunitaria","Derecho Social","Psicología","Metodología"],
                    "actitudes": ["Empatía","Compromiso social","Resiliencia","Liderazgo comunitario"],
                    "porque": "Tu sentido de justicia y deseo de servir te orienta al trabajo social."
                }
            ],

            "L": [
                {
                    "nombre": "Orientación personalizada recomendada",
                    "universidades": [],
                    "descripcion": "Tu perfil sugiere explorar varias áreas con un orientador vocacional.",
                    "materias": [],
                    "actitudes": [],
                    "porque": "Las respuestas del área de control sugieren explorar más opciones con apoyo profesional."
                }
            ]
        }

    def filtrar_carreras_por_ciudad(self, carreras: list, ciudad: str):
        ciudad = ciudad.strip().title()
        universidades_validas = self.universidades_por_ciudad.get(ciudad, [])

        carreras_filtradas = []

        for carrera in carreras:
            universidades_carrera = carrera.get("universidades", [])

            universidades_filtradas = [
                u for u in universidades_carrera if u in universidades_validas
            ]

            if len(universidades_filtradas) > 0:
                carrera_nueva = carrera.copy()
                carrera_nueva["universidades"] = universidades_filtradas
                carreras_filtradas.append(carrera_nueva)

        return carreras_filtradas

    def _build_input_vector(self, respuestas: dict, sexo: str, edad: int, ciudad: str):
        fila = {col: 0 for col in self.columns}

        # respuestas default
        for col in self.columns:
            if col.startswith("r"):
                fila[col] = float(respuestas.get(col, 3))

        # sexo y edad
        fila["sexo"] = 1 if sexo.upper() == "M" else 0
        fila["edad"] = edad

        # ciudad one-hot
        col_ciudad = f"ciudad_{ciudad.strip().title()}"
        if col_ciudad in fila:
            fila[col_ciudad] = 1

        # sobrescribir respuestas reales
        for k, v in respuestas.items():
            col = f"r{k}" if isinstance(k, int) else str(k)
        if col in fila:
            fila[col] = int(v)

        X = pd.DataFrame([fila])[self.columns].values
        return X

    def predict(self, respuestas: dict, sexo: str, edad: int, ciudad: str):
        X = self._build_input_vector(respuestas, sexo, edad, ciudad)
        y_pred = self.model.predict(X, verbose=0)[0]

        scores = {self.areas[i]: float(y_pred[i]) for i in range(len(self.areas))}

        ranking = sorted(
            [(a, s) for a, s in scores.items()],
            key=lambda x: x[1],
            reverse=True
        )

        ranking_filtrado = [(a, s) for a, s in ranking if a != "L"]

        top3 = ranking_filtrado[:3]

        carreras_recomendadas = []
        universidades_validas = self.universidades_por_ciudad.get(ciudad.strip().title(), [])
        universidad_recomendada = universidades_validas[0] if universidades_validas else None

        for area, _ in top3:
            carreras_area = self.carreras_por_area.get(area, [])
            carreras_recomendadas.extend(carreras_area[:2])

        if scores["L"] >= 0.7:
            carreras_recomendadas = self.carreras_por_area["L"]
        else:
            carreras_recomendadas = self.filtrar_carreras_por_ciudad(carreras_recomendadas, ciudad)

        result = {
            "scores": scores,
            "ranking": [
                {
                    "area": a,
                    "nombre_area": self.areas_nombres[a],
                    "score": round(s, 4),
                    "porcentaje": round(s * 100, 2)
                }
                for a, s in ranking
            ],
            "universidad_recomendada": universidad_recomendada,
            "universidades_disponibles": universidades_validas,
            "top_3_areas": [
                {
                    "area": a,
                    "nombre_area": self.areas_nombres[a],
                    "porcentaje": round(s * 100, 2)
                }
                for a, s in top3
            ],
            "carreras_recomendadas": carreras_recomendadas
        }

        return result

    def generar_texto_avatar(self, pred_result: dict):
        top3 = pred_result["top_3_areas"]
        carreras = pred_result["carreras_recomendadas"]

        texto = "Tus resultados indican mayor afinidad con "

        texto += f"{top3[0]['nombre_area']} con {top3[0]['porcentaje']} por ciento"
        texto += f", seguido de {top3[1]['nombre_area']} con {top3[1]['porcentaje']} por ciento"
        texto += f", y {top3[2]['nombre_area']} con {top3[2]['porcentaje']} por ciento. "

        if len(carreras) > 0:
            texto += "Las carreras recomendadas para ti son: "
            texto += ", ".join([c["nombre"] for c in carreras]) + "."

        return texto