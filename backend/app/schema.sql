-- ============================================================
-- SISTEMA DE ORIENTACIÓN VOCACIONAL - SUPABASE SQL SCHEMA
-- ============================================================

-- Deshabilitar RLS (Row Level Security) en todas las tablas

-- Tabla: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    sexo TEXT,
    edad INT,
    ciudad TEXT,
    estado TEXT,
    escuela TEXT,
    nivel_educativo TEXT,
    grado TEXT,
    primera_opcion TEXT,
    segunda_opcion TEXT,
    timestamp_inicio TIMESTAMP DEFAULT NOW(),
    timestamp_fin TIMESTAMP,
    tiempo_total INT
);

ALTER TABLE usuarios DISABLE ROW LEVEL SECURITY;

-- Tabla: respuestas
CREATE TABLE IF NOT EXISTS respuestas (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    numero_pregunta INT NOT NULL,
    area TEXT NOT NULL,
    respuesta INT NOT NULL,
    tiempo_pregunta INT DEFAULT 0,
    cambio_respuesta BOOLEAN DEFAULT FALSE
);

ALTER TABLE respuestas DISABLE ROW LEVEL SECURITY;

-- Tabla: resultados
CREATE TABLE IF NOT EXISTS resultados (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    area_mayor TEXT NOT NULL,
    area_menor TEXT,
    ranking_areas JSONB,
    carrera_sugerida TEXT,
    porcentaje NUMERIC(5,2),
    timestamp TIMESTAMP DEFAULT NOW()
);

ALTER TABLE resultados DISABLE ROW LEVEL SECURITY;

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_respuestas_usuario_id ON respuestas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_resultados_usuario_id ON resultados(usuario_id);
