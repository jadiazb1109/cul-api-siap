import { MigrationInterface, QueryRunner } from 'typeorm';

const datosIniciales: Record<string, unknown[]> = {
  "psi_pruebas": [
    {
      "id": 1,
      "activo": true,
      "nombre": "TEST DASS-21",
      "descripcion": "La Escala de Depresión, Ansiedad y Estrés – 21 (DASS-21) es una medida de autoinforme de 21 ítems diseñada para evaluar la gravedad del malestar psicológico general y los síntomas relacionados con la depresión, la ansiedad y el estrés en adultos y adolescentes mayores (17 años o más). ",
      "instrucciones": "Por favor lea las siguientes afirmaciones y seleccione una respuesta que indica en qué grado le ha ocurrido a usted esta afirmación durante los ultimos 7 dias. ",
      "interpretacion": "Posee tres subescalas: \r\nDepresión (ítems: 3, 5, 10, 13, 16, 17 y 21), \r\nAnsiedad (ítems: 2, 4, 7, 9, 15, 19 y 20),\r\nstrés (ítems: 1, 6, 8, 11, 12, 14 y 18). \r\n\r\nInterpretación: a mayor puntuación general, mayor grado de sintomatología.\r\nPuntos de corte comúnmente utilizados:\r\n\r\nDepresión:\r\n0-4 normal\r\n5-6 depresión leve\r\n7-10 depresión moderada\r\n11-13 depresión severa\r\n14 o más, depresión extremadamente severa.\r\n\r\nAnsiedad:\r\n0-3 normal\r\n4 ansiedad leve\r\n5-7 ansiedad moderada\r\n8-9 ansiedad severa\r\n10 o más, ansiedad extremadamente severa.\r\n\r\nEstrés:\r\n0-7 normal\r\n8-9 estrés leve\r\n10-12 estrés moderado\r\n13-16 estrés severo\r\n17 o más, estrés extremadamente severo."
    }
  ],
  "m_psi_tipos_pregunta": [
    {
      "id": 1,
      "activo": true,
      "descripcion": "TEXT"
    },
    {
      "id": 2,
      "activo": true,
      "descripcion": "DATE"
    },
    {
      "id": 3,
      "activo": true,
      "descripcion": "SELECT"
    },
    {
      "id": 4,
      "activo": true,
      "descripcion": "NUMERIC"
    }
  ],
  "psi_pruebas_preguntas": [
    {
      "id": 1,
      "orden": "1.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Me ha costado mucho descargar la tensión.",
      "prueba_id": 1
    },
    {
      "id": 2,
      "orden": "2.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Me di cuenta que tenía la boca seca.",
      "prueba_id": 1
    },
    {
      "id": 3,
      "orden": "3.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "No podía sentir ningún sentimiento positivo.",
      "prueba_id": 1
    },
    {
      "id": 4,
      "orden": "4.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Se me hizo difícil respirar.",
      "prueba_id": 1
    },
    {
      "id": 5,
      "orden": "5.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Se me hizo difícil tomar la iniciativa para hacer cosas.",
      "prueba_id": 1
    },
    {
      "id": 6,
      "orden": "6.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Reaccioné exageradamente en ciertas situaciones.",
      "prueba_id": 1
    },
    {
      "id": 7,
      "orden": "7.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Sentí que mis manos temblaban.",
      "prueba_id": 1
    },
    {
      "id": 8,
      "orden": "8.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "He sentido que estaba gastando una gran cantidad de energía.",
      "prueba_id": 1
    },
    {
      "id": 9,
      "orden": "9.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Estaba preocupado por situaciones en las cuales podía tener pánico o en las que podría\r\nhacer el ridículo.",
      "prueba_id": 1
    },
    {
      "id": 10,
      "orden": "10.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "He sentido que no había nada que me ilusionara.",
      "prueba_id": 1
    },
    {
      "id": 11,
      "orden": "11.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Me he sentido inquieto.",
      "prueba_id": 1
    },
    {
      "id": 12,
      "orden": "12.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Se me hizo difícil relajarme.",
      "prueba_id": 1
    },
    {
      "id": 13,
      "orden": "13.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Me sentí triste y deprimido.",
      "prueba_id": 1
    },
    {
      "id": 14,
      "orden": "14.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "No toleré nada que no me permitiera continuar con lo que estaba haciendo.",
      "prueba_id": 1
    },
    {
      "id": 15,
      "orden": "15.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Sentí que estaba al punto de pánico.",
      "prueba_id": 1
    },
    {
      "id": 16,
      "orden": "16.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "No me pude entusiasmar por nada.",
      "prueba_id": 1
    },
    {
      "id": 17,
      "orden": "17.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Sentí que valía muy poco como persona.",
      "prueba_id": 1
    },
    {
      "id": 18,
      "orden": "18.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "He tendido a sentirme enfadado con facilidad.",
      "prueba_id": 1
    },
    {
      "id": 19,
      "orden": "19.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Sentí los latidos de mi corazón a pesar de no haber hecho ningún esfuerzo físico.",
      "prueba_id": 1
    },
    {
      "id": 20,
      "orden": "20.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Tuve miedo sin razón.",
      "prueba_id": 1
    },
    {
      "id": 21,
      "orden": "21.00",
      "activo": true,
      "tipo_id": 3,
      "pregunta": "Sentí que la vida no tenía ningún sentido.",
      "prueba_id": 1
    }
  ],
  "psi_pruebas_preguntas_respuestas": [
    {
      "id": 1,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 1
    },
    {
      "id": 2,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 1
    },
    {
      "id": 3,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 1
    },
    {
      "id": 4,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 1
    },
    {
      "id": 5,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 2
    },
    {
      "id": 6,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 2
    },
    {
      "id": 7,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 2
    },
    {
      "id": 8,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 2
    },
    {
      "id": 9,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 3
    },
    {
      "id": 10,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 3
    },
    {
      "id": 11,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 3
    },
    {
      "id": 12,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 3
    },
    {
      "id": 13,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 4
    },
    {
      "id": 14,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 4
    },
    {
      "id": 15,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 4
    },
    {
      "id": 16,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 4
    },
    {
      "id": 17,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 5
    },
    {
      "id": 18,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 5
    },
    {
      "id": 19,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 5
    },
    {
      "id": 20,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 5
    },
    {
      "id": 21,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 6
    },
    {
      "id": 22,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 6
    },
    {
      "id": 23,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 6
    },
    {
      "id": 24,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 6
    },
    {
      "id": 25,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 7
    },
    {
      "id": 26,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 7
    },
    {
      "id": 27,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 7
    },
    {
      "id": 28,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 7
    },
    {
      "id": 29,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 8
    },
    {
      "id": 30,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 8
    },
    {
      "id": 31,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 8
    },
    {
      "id": 32,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 8
    },
    {
      "id": 33,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 9
    },
    {
      "id": 34,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 9
    },
    {
      "id": 35,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 9
    },
    {
      "id": 36,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 9
    },
    {
      "id": 37,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 10
    },
    {
      "id": 38,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 10
    },
    {
      "id": 39,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 10
    },
    {
      "id": 40,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 10
    },
    {
      "id": 41,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 11
    },
    {
      "id": 42,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 11
    },
    {
      "id": 43,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 11
    },
    {
      "id": 44,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 11
    },
    {
      "id": 45,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 12
    },
    {
      "id": 46,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 12
    },
    {
      "id": 47,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 12
    },
    {
      "id": 48,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 12
    },
    {
      "id": 49,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 13
    },
    {
      "id": 50,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 13
    },
    {
      "id": 51,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 13
    },
    {
      "id": 52,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 13
    },
    {
      "id": 53,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 14
    },
    {
      "id": 54,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 14
    },
    {
      "id": 55,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 14
    },
    {
      "id": 56,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 14
    },
    {
      "id": 57,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 15
    },
    {
      "id": 58,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 15
    },
    {
      "id": 59,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 15
    },
    {
      "id": 60,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 15
    },
    {
      "id": 61,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 16
    },
    {
      "id": 62,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 16
    },
    {
      "id": 63,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 16
    },
    {
      "id": 64,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 16
    },
    {
      "id": 65,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 17
    },
    {
      "id": 66,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 17
    },
    {
      "id": 67,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 17
    },
    {
      "id": 68,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 17
    },
    {
      "id": 69,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 18
    },
    {
      "id": 70,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 18
    },
    {
      "id": 71,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 18
    },
    {
      "id": 72,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 18
    },
    {
      "id": 73,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 19
    },
    {
      "id": 74,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 19
    },
    {
      "id": 75,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 19
    },
    {
      "id": 76,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 19
    },
    {
      "id": 77,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 20
    },
    {
      "id": 78,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 20
    },
    {
      "id": 79,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 20
    },
    {
      "id": 80,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 20
    },
    {
      "id": 81,
      "orden": "1.00",
      "valor": "0",
      "activo": true,
      "respuesta": "No me ha ocurrido.",
      "descripcion": "0: No me ha ocurrido.",
      "pregunta_id": 21
    },
    {
      "id": 82,
      "orden": "2.00",
      "valor": "1",
      "activo": true,
      "respuesta": "Me ha ocurrido un poco, o durante parte del tiempo.",
      "descripcion": "1: Me ha ocurrido un poco.",
      "pregunta_id": 21
    },
    {
      "id": 83,
      "orden": "3.00",
      "valor": "2",
      "activo": true,
      "respuesta": "Me ha ocurrido bastante, o durante una buena parte del tiempo.",
      "descripcion": "2: Me ha ocurrido bastante.",
      "pregunta_id": 21
    },
    {
      "id": 84,
      "orden": "4.00",
      "valor": "3",
      "activo": true,
      "respuesta": "Me ha ocurrido mucho, o la mayor parte del tiempo.",
      "descripcion": "3: Me ha ocurrido mucho.",
      "pregunta_id": 21
    }
  ]
};

const tablas = [
  {
    nombre: 'm_psi_tipos_pregunta',
    campos: ['id', 'descripcion', 'activo'],
    tipos: 'id integer, descripcion varchar, activo boolean',
  },
  {
    nombre: 'psi_pruebas',
    campos: ['id', 'nombre', 'descripcion', 'instrucciones', 'interpretacion', 'activo'],
    tipos: 'id integer, nombre varchar, descripcion varchar, instrucciones varchar, interpretacion varchar, activo boolean',
  },
  {
    nombre: 'psi_pruebas_preguntas',
    campos: ['id', 'prueba_id', 'tipo_id', 'orden', 'pregunta', 'activo'],
    tipos: 'id integer, prueba_id integer, tipo_id integer, orden numeric, pregunta varchar, activo boolean',
  },
  {
    nombre: 'psi_pruebas_preguntas_respuestas',
    campos: ['id', 'pregunta_id', 'orden', 'respuesta', 'descripcion', 'valor', 'activo'],
    tipos: 'id integer, pregunta_id integer, orden numeric, respuesta varchar, descripcion varchar, valor varchar, activo boolean',
  },
];

export class DatosInicialesPruebasPsicologicas1795000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`LOCK TABLE ${tablas.map(tabla => tabla.nombre).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);
    for (const tabla of tablas) {
      const datos = JSON.stringify(datosIniciales[tabla.nombre]);
      const columnas = tabla.campos.join(', ');
      const existentes = tabla.campos.map(campo => `actual.${campo}`).join(', ');
      const iniciales = tabla.campos.map(campo => `semilla.${campo}`).join(', ');
      const conflictos: { id: number }[] = await queryRunner.query(`
        SELECT actual.id FROM ${tabla.nombre} actual
        JOIN jsonb_to_recordset($1::jsonb) AS semilla (${tabla.tipos}) ON actual.id = semilla.id
        WHERE ROW(${existentes}) IS DISTINCT FROM ROW(${iniciales})
        LIMIT 1
      `, [datos]);
      if (conflictos.length) {
        throw new Error(`El registro ${conflictos[0].id} de ${tabla.nombre} difiere de los datos iniciales.`);
      }
      await queryRunner.query(`
        INSERT INTO ${tabla.nombre} (${columnas})
        SELECT ${iniciales} FROM jsonb_to_recordset($1::jsonb) AS semilla (${tabla.tipos})
        ON CONFLICT (id) DO NOTHING
      `, [datos]);
      await queryRunner.query(`
        SELECT setval(
          pg_get_serial_sequence($1, 'id'),
          GREATEST(COALESCE((SELECT MAX(id) FROM ${tabla.nombre}), 1),
                   COALESCE(pg_sequence_last_value(pg_get_serial_sequence($1, 'id')::regclass), 1)),
          true
        )
      `, [tabla.nombre]);
    }
  }

  async down(): Promise<void> {
    // Conserva los registros y sus posibles referencias existentes.
  }
}
