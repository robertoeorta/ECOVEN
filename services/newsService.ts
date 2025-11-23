import { GoogleGenAI } from "@google/genai";
import { NewsData, Source, GroundingMetadata } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize the client
// NOTE: In a real production app, ensure this key is guarded or proxied.
const ai = new GoogleGenAI({ apiKey: API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const fetchDailySummary = async (): Promise<NewsData> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please check your configuration.");
  }

  const currentDate = new Date().toLocaleDateString('es-VE', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Prompt specifically targeting the requested sources and structure
  const prompt = `
    Actúa como un analista económico senior especializado en Venezuela.
    Fecha actual: ${currentDate}.
    
    Instrucciones de Comportamiento:
    - NO INCLUYAS saludos ni introducciones. Comienza directamente con la Sección 1.
    - Busca información de los últimos 7 días para la sección semanal y de las últimas 24 horas para la sección diaria.
    - REGLA GLOBAL DE FORMATO: En el resumen de CADA noticia de TODAS las secciones, debes poner en **negrita** las frases más importantes, cifras clave, porcentajes y nombres de actores relevantes.
    - REGLA DE TITULARES: Todos los titulares de noticias individuales deben usar el formato Markdown de título nivel 3 (###) e incluir un EMOJI relevante al principio.
    - REGLA DE IMÁGENES: Si encuentras una URL de imagen válida y relevante para la noticia, inclúyela justo debajo del titular usando formato Markdown: ![Descripción](URL).

    🚨 REGLAS ESTRICTAS DE FUENTES (SEPARACIÓN DE MEDIOS):
    1. **Para las Secciones 1, 2, 3 y 7 (General, Inmobiliario y Sentimiento):** DEBES EXCLUIR TOTALMENTE noticias provenientes de medios del Estado, Gobierno o Pro-Gobierno (ej: VTV, AVN, Telesur, RNV, Últimas Noticias, El Universal, Globovisión, Correo del Orinoco, páginas de ministerios). Usa solo fuentes independientes o internacionales para estas secciones.
    2. **Para la Sección 4 (Portales Oficiales):** Usa EXCLUSIVAMENTE las fuentes excluidas arriba (Medios del Estado y Pro-Gobierno).

    ESTRUCTURA DEL REPORTE:

    ## 📅 Sección 1: Top 10 Noticias Económicas de la Semana (Fuentes Independientes)
    (Últimos 7 días). Excluye medios oficiales.
    Formato para cada noticia:
    ### 🗞️ [Título de la noticia con Emoji]
    ![Imagen](URL_si_disponible)
    [Resumen conciso de 2-3 líneas resaltando cifras y actores. **Usa negritas para lo importante**.]
    🔗 [Fuente](URL)

    ## ☀️ Sección 2: Top 10 Noticias Económicas del Día (Fuentes Independientes)
    (Hoy). Excluye medios oficiales.
    Formato para cada noticia:
    ### ⚡ [Título de la noticia con Emoji]
    ![Imagen](URL_si_disponible)
    [Resumen conciso. **Usa negritas para las frases clave**.]
    🔗 [Fuente](URL)

    ## 🏠 Sección 3: Mercado Inmobiliario Venezolano (Top 10 Noticias)
    Compra/venta, alquileres, construcción. Excluye propaganda oficial si no es un dato técnico relevante.
    Formato para cada noticia:
    ### 🏘️ [Título de la noticia con Emoji]
    ![Imagen](URL_si_disponible)
    [Resumen conciso con **frases clave en negrita**.]
    🔗 [Fuente](URL)

    ## 🏛️ Sección 4: Portales Oficiales (Gobierno y Pro-Gobierno)
    Lista las 7 noticias económicas más destacadas reportadas por VTV, AVN, Últimas Noticias, El Universal, BCV, etc.
    Formato para cada noticia:
    ### 📢 [Título de la noticia con Emoji]
    ![Imagen](URL_si_disponible)
    [Resumen conciso de la versión oficial con **frases clave en negrita**.]
    🔗 [Fuente Oficial](URL)

    ## 🗣️ Sección 5: Opinión de Expertos
    Busca análisis, tweets o artículos recientes de economistas reconocidos (ej: Asdrúbal Oliveros, Luis Vicente León, José Guerra, Henkel García, Francisco Rodríguez) o editoriales financieros.
    Formato:
    ### 🗨️ [Nombre del Experto/Medio]: [Título Breve]
    [Resumen de su postura u opinión con **frases clave en negrita**] 🔗 [Fuente](URL)

    ## 📊 Sección 6: Indicadores Económicos
    Genera dos tablas Markdown.
    REQUISITO: Compara los valores con la semana anterior y coloca una flecha de tendencia (⬆️, ⬇️, ➡️) en la columna de Variación.
    TODOS LOS NOMBRES DE LOS INDICADORES Y LOS VALORES DEBEN ESTAR EN NEGRITA.

    Tabla 1: Tipos de Cambio, Commodities y Petróleo
    | Indicador | Precio/Tasa Actual | Variación (vs Semana Anterior) | Fuente |
    |---|---|---|---|
    | **Dólar BCV** | [Valor] | [Flecha] | Oficial |
    | **Euro BCV** | [Valor] | [Flecha] | Oficial |
    | **Dólar Paralelo** | [Valor] | [Flecha] | Monitor |
    | **USDT (Binance)** | [Valor] | [Flecha] | P2P |
    | **Petróleo Venezolano** | [Valor] | [Flecha] | OPEP/MinPetróleo |

    Tabla 2: Inflación
    | Periodo | Variación % | Tendencia | Fuente |
    |---|---|---|---|
    | **Último Mes** | [Valor] | [Flecha] | OVF/BCV |
    | **Interanual** | [Valor] | [Flecha] | OVF/BCV |

    ## 🧠 Sección 7: Análisis de Sentimiento (Termómetro Económico)
    Basado EXCLUSIVAMENTE en las noticias recopiladas de fuentes independientes (Secciones 1, 2 y 3), define el "tono" de la conversación actual.
    Formato: Tabla Markdown.
    Usa los siguientes indicadores: 🔴 Negativo (Pesimismo/Crisis), 🟡 Neutral (Estabilidad/Incertidumbre), 🟢 Positivo (Crecimiento/Mejora).

    | Tema | Sentimiento | Justificación Breve |
    |---|---|---|
    | **Economía General** | [🔴/🟡/🟢] | [Por qué] |
    | **El Bolívar / Tipo de Cambio** | [🔴/🟡/🟢] | [Por qué] |
    | **Poder Adquisitivo / Salarios** | [🔴/🟡/🟢] | [Por qué] |
    | **Mercado Inmobiliario** | [🔴/🟡/🟢] | [Por qué] |
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType must NOT be set when using googleSearch to allow natural text + grounding
      },
    });

    const text = response.text || "No se pudo generar el resumen. Por favor intenta nuevamente.";
    
    // Extract grounding chunks to display sources in the sidebar as backup
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined;
    const rawSources: Source[] = [];

    if (groundingMetadata?.groundingChunks) {
      groundingMetadata.groundingChunks.forEach((chunk) => {
        if (chunk.web?.uri && chunk.web?.title) {
          rawSources.push({
            title: chunk.web.title,
            uri: chunk.web.uri,
          });
        }
      });
    }

    // Deduplicate sources based on URI
    const uniqueSources = Array.from(new Map(rawSources.map(item => [item.uri, item])).values());

    return {
      summary: text,
      sources: uniqueSources,
      timestamp: new Date().toISOString(),
    };

  } catch (error) {
    console.error("Error fetching news summary:", error);
    throw error;
  }
};