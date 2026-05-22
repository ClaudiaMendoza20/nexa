import json
import os
import math

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def cargar_carreras():
    path = os.path.join(BASE_DIR, "data", "carreras.json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def calcular_promedio(calificaciones):
    return sum(calificaciones.values()) / len(calificaciones)

def softmax(resultados, temperatura=20):
    max_val = max(resultados.values())
    
    exp_vals = {
        k: math.exp((v - max_val) / temperatura)
        for k, v in resultados.items()
    }
    
    total = sum(exp_vals.values())
    
    return {
        k: round((v / total) * 100, 2)
        for k, v in exp_vals.items()
    }

def detectar_fortalezas(calificaciones):
    return sorted(calificaciones, key=calificaciones.get, reverse=True)[:2]

def generar_explicacion(mejor, fortalezas):
    materias = ", ".join(fortalezas)
    return f"Se recomienda {mejor} debido a tu alto desempeño en {materias}."

def evaluar_alumno(calificaciones):
    carreras = cargar_carreras()
    promedio = calcular_promedio(calificaciones)

    resultados = {}

    for carrera, pesos in carreras.items():
        score = 0

        for materia, peso in pesos.items():
            valor = calificaciones.get(materia, promedio)
            score += valor * peso

        resultados[carrera] = score

    probabilidades = softmax(resultados)

    mejor = max(probabilidades, key=probabilidades.get)

    fortalezas = detectar_fortalezas(calificaciones)

    explicacion = generar_explicacion(mejor, fortalezas)

    return {
        "mejor_carrera": mejor,
        "probabilidades": probabilidades,
        "fortalezas": fortalezas,
        "explicacion": explicacion
    }