export const datosPruebasAdicionales: Record<string, unknown[]> = {
  "psi_pruebas": [
    {
      "id": 2,
      "nombre": "TEST ESCALA SAD PERSONS",
      "descripcion": "La escala SAD PERSONS es una herramienta mnemotécnica de 10 ítems creada por Patterson et al. (1983) para apoyar la evaluación del riesgo suicida en adultos.",
      "instrucciones": "Las siguientes preguntas trata sobre cosas que usted ha sentido o hecho. \r\nPor favor seleccione en cada pregunta símplemente \"SÍ\" o \"NO\".",
      "interpretacion": "Cada item puntúa SI= 1 y NO= 0\r\n\r\n0-2 Puntos: Sin riesgo. Alta con seguimiento ambulatorio\r\n3-4 Puntos: Riesgo bajo. Seguimiento ambulatorio intensivo. Considerar ingreso psiquiátrico.\r\n5-6 Puntos: Riesgo medio. Si no hay apoyo familiar estrecho debe internarse.\r\n7-10 Puntos: Riesgo alto. Ingreso. Riesgo de intento inminente.",
      "activo": true
    },
    {
      "id": 3,
      "nombre": "TEST ESCALA DE PLUTCHIK",
      "descripcion": "Instrumento autoadministrado. Consta de 15 ítemes, con respuestas SI, NO. Cada respuesta\r\nafirmativa suma un punto. La puntuación de la escala oscila entre 0 y 15.",
      "instrucciones": "Las siguientes preguntas trata sobre cosas que usted ha sentido o hecho. \r\nPor favor seleccione en cada pregunta símplemente \"SÍ\" o \"NO\".",
      "interpretacion": "A mayor puntuación, mayor riesgo. \r\nLos autores de la validación en español identifican como punto de corte una puntuación igual o mayor a 6.",
      "activo": true
    },
    {
      "id": 4,
      "nombre": "TEST ESCALA DE COLUMBIA",
      "descripcion": "Es un instrumento de evaluación clínica estructurado que identifica y mide la gravedad, frecuencia e evolución de los pensamientos y conductas suicidas en adolescentes y adultos.",
      "instrucciones": "Formule las preguntas 1 y 2.\r\nSi la respuesta es \"Sí\" a la pregunta 2, formule las preguntas 3, 4, 5, y 6. \r\nSi la respuesta es \"No\" continúe a la pregunta 6.\r\nLa pregunta 6 y 7 es de los últimos 3 meses.\r\nTenga encuenta que las repuestas de las preguntas 1 hasta la 5 se basa en el último mes.\r\n",
      "interpretacion": "El C-SSRS no proporciona una puntuación numérica, sino que clasifica los niveles de riesgo en función de las respuestas:\r\n\r\nEl paciente tiene un riesgo bajo si responde SÍ únicamente a las preguntas 1 o 2. \r\nEl paciente tiene un riesgo moderado si responde SÍ a la pregunta 3. \r\nSi el paciente responde SÍ a las preguntas 4, 5 o 6, tiene un alto riesgo de suicidio.\r\n\r\nRiesgo nulo o bajo : No se han reportado ideaciones ni conductas suicidas.\r\nRiesgo moderado : Pensamientos suicidas con cierta intención o planificación, pero sin que se haya llevado a cabo ninguna acción.\r\nAlto riesgo : Ideación suicida con intención, plan o conductas suicidas recientes.",
      "activo": true
    }
  ],
  "psi_pruebas_preguntas": [
    {
      "id": 22,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "1.00",
      "pregunta": "Sexo masculino",
      "activo": true
    },
    {
      "id": 23,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "2.00",
      "pregunta": "Edad menor a 20 años o mayor de 45 años",
      "activo": true
    },
    {
      "id": 24,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "3.00",
      "pregunta": "Depresión",
      "activo": true
    },
    {
      "id": 25,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "4.00",
      "pregunta": "Tentativa suicida previa",
      "activo": true
    },
    {
      "id": 26,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "5.00",
      "pregunta": "Abuso de alcohol",
      "activo": true
    },
    {
      "id": 27,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "6.00",
      "pregunta": "Falta de pensamiento racional (psicosis o trastornos cognitivos)",
      "activo": true
    },
    {
      "id": 28,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "7.00",
      "pregunta": "Carencia de apoyo social",
      "activo": true
    },
    {
      "id": 29,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "8.00",
      "pregunta": "Plan organizado de suicidio",
      "activo": true
    },
    {
      "id": 30,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "9.00",
      "pregunta": "No pareja o cónyuge",
      "activo": true
    },
    {
      "id": 31,
      "prueba_id": 2,
      "tipo_id": 3,
      "orden": "10.00",
      "pregunta": "Enfermedad somática",
      "activo": true
    },
    {
      "id": 32,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "1.00",
      "pregunta": "¿Toma de forma habitual algún medicamento como aspirinas o pastillas para dormir?",
      "activo": true
    },
    {
      "id": 33,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "2.00",
      "pregunta": "¿Tiene dificultades para conciliar el sueño?",
      "activo": true
    },
    {
      "id": 34,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "3.00",
      "pregunta": "¿A veces nota que podría perder el control sobre sí mismo/a?",
      "activo": true
    },
    {
      "id": 35,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "4.00",
      "pregunta": "¿Tiene poco interés en relacionarse con la gente?",
      "activo": true
    },
    {
      "id": 36,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "5.00",
      "pregunta": "¿Ve su futuro con más pesimismo que optimismo?",
      "activo": true
    },
    {
      "id": 37,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "6.00",
      "pregunta": "¿Se ha sentido alguna vez inútil o inservible?",
      "activo": true
    },
    {
      "id": 38,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "7.00",
      "pregunta": "¿Ve su futuro sin ninguna esperanza?",
      "activo": true
    },
    {
      "id": 39,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "8.00",
      "pregunta": "¿Se ha sentido alguna vez tan fracasado/a que sólo quería meterse en la cama y abandonarlo todo?",
      "activo": true
    },
    {
      "id": 40,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "9.00",
      "pregunta": "¿Esta deprimido/a ahora?",
      "activo": true
    },
    {
      "id": 41,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "10.00",
      "pregunta": "¿Está usted separado/a, divorciado/a o viudo/a?",
      "activo": true
    },
    {
      "id": 42,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "11.00",
      "pregunta": "¿Sabe si alguien de su familia ha intentado suicidarse alguna vez?",
      "activo": true
    },
    {
      "id": 43,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "12.00",
      "pregunta": "¿Alguna vez se ha sentido tan enfadado/a que habría sido capaz de matar a alguien?",
      "activo": true
    },
    {
      "id": 44,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "13.00",
      "pregunta": "¿Ha pensado alguna vez en suicidarse?",
      "activo": true
    },
    {
      "id": 45,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "14.00",
      "pregunta": "¿Le ha comentado a alguien, en alguna ocasión, que quería suicidarse?",
      "activo": true
    },
    {
      "id": 46,
      "prueba_id": 3,
      "tipo_id": 3,
      "orden": "15.00",
      "pregunta": "¿Ha intentado alguna vez quitarse la vida?",
      "activo": true
    },
    {
      "id": 47,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "1.00",
      "pregunta": "¿Alguna vez has deseado estar muerto o poder dormirte y no despertar?",
      "activo": true
    },
    {
      "id": 48,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "2.00",
      "pregunta": "¿Has tenido alguna vez pensamientos suicidas?",
      "activo": true
    },
    {
      "id": 49,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "3.00",
      "pregunta": "¿Has pensado en cómo podrías hacerlo?",
      "activo": true
    },
    {
      "id": 50,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "4.00",
      "pregunta": "¿Has tenido estos pensamientos y alguna intención de actuar en consecuencia?",
      "activo": true
    },
    {
      "id": 51,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "5.00",
      "pregunta": "¿Has empezado a trabajar o a elaborar los detalles de cómo suicidarte y tienes intención de llevar a cabo este plan?",
      "activo": true
    },
    {
      "id": 52,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "6.00",
      "pregunta": "En el curso de la vida:\r\n¿Has hecho algo, has empezado a hacer algo o te has preparado para hacer algo para acabar con tu vida?",
      "activo": true
    },
    {
      "id": 53,
      "prueba_id": 4,
      "tipo_id": 3,
      "orden": "7.00",
      "pregunta": "En los últimos 3 meses:\r\n¿Has hecho algo, has empezado a hacer algo o te has preparado para hacer algo para acabar con tu vida?",
      "activo": true
    }
  ],
  "psi_pruebas_preguntas_respuestas": [
    {
      "id": 85,
      "pregunta_id": 22,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 86,
      "pregunta_id": 22,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 87,
      "pregunta_id": 23,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 88,
      "pregunta_id": 23,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 89,
      "pregunta_id": 24,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 90,
      "pregunta_id": 24,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 91,
      "pregunta_id": 25,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 92,
      "pregunta_id": 25,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 93,
      "pregunta_id": 26,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 94,
      "pregunta_id": 26,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 95,
      "pregunta_id": 27,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 96,
      "pregunta_id": 27,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 97,
      "pregunta_id": 28,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 98,
      "pregunta_id": 28,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 99,
      "pregunta_id": 29,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 100,
      "pregunta_id": 29,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 101,
      "pregunta_id": 30,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 102,
      "pregunta_id": 30,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 103,
      "pregunta_id": 31,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 104,
      "pregunta_id": 31,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 105,
      "pregunta_id": 32,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 106,
      "pregunta_id": 32,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 107,
      "pregunta_id": 33,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 108,
      "pregunta_id": 33,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 109,
      "pregunta_id": 34,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 110,
      "pregunta_id": 34,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 111,
      "pregunta_id": 35,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 112,
      "pregunta_id": 35,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 113,
      "pregunta_id": 36,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 114,
      "pregunta_id": 36,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 115,
      "pregunta_id": 37,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 116,
      "pregunta_id": 37,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 117,
      "pregunta_id": 38,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 118,
      "pregunta_id": 38,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 119,
      "pregunta_id": 39,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 120,
      "pregunta_id": 39,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 121,
      "pregunta_id": 40,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 122,
      "pregunta_id": 40,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 123,
      "pregunta_id": 41,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 124,
      "pregunta_id": 41,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 125,
      "pregunta_id": 42,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 126,
      "pregunta_id": 42,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 127,
      "pregunta_id": 43,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 128,
      "pregunta_id": 43,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 129,
      "pregunta_id": 44,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 130,
      "pregunta_id": 44,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 131,
      "pregunta_id": 45,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 132,
      "pregunta_id": 45,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 133,
      "pregunta_id": 46,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 134,
      "pregunta_id": 46,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 136,
      "pregunta_id": 47,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 137,
      "pregunta_id": 47,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 138,
      "pregunta_id": 48,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "1",
      "activo": true
    },
    {
      "id": 139,
      "pregunta_id": 48,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 140,
      "pregunta_id": 49,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "2",
      "activo": true
    },
    {
      "id": 141,
      "pregunta_id": 49,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 142,
      "pregunta_id": 50,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "3",
      "activo": true
    },
    {
      "id": 143,
      "pregunta_id": 50,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 144,
      "pregunta_id": 51,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "3",
      "activo": true
    },
    {
      "id": 145,
      "pregunta_id": 51,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 146,
      "pregunta_id": 52,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "2",
      "activo": true
    },
    {
      "id": 147,
      "pregunta_id": 52,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    },
    {
      "id": 148,
      "pregunta_id": 53,
      "orden": "1",
      "respuesta": "SI",
      "descripcion": "1:SI",
      "valor": "6",
      "activo": true
    },
    {
      "id": 149,
      "pregunta_id": 53,
      "orden": "2",
      "respuesta": "NO",
      "descripcion": "0:NO",
      "valor": "0",
      "activo": true
    }
  ],
  "psi_pruebas_escalas": [
    {
      "id": 4,
      "prueba_id": 2,
      "nombre": "Riesgo suicida",
      "orden": 1,
      "maximo": 10,
      "valor_maximo": 1
    },
    {
      "id": 5,
      "prueba_id": 3,
      "nombre": "Riesgo suicida",
      "orden": 1,
      "maximo": 15,
      "valor_maximo": 1
    },
    {
      "id": 6,
      "prueba_id": 4,
      "nombre": "Severidad suicida",
      "orden": 1,
      "maximo": 18,
      "valor_maximo": 6
    }
  ],
  "psi_pruebas_escalas_preguntas": [
    {
      "escala_id": 4,
      "pregunta_id": 22
    },
    {
      "escala_id": 4,
      "pregunta_id": 23
    },
    {
      "escala_id": 4,
      "pregunta_id": 24
    },
    {
      "escala_id": 4,
      "pregunta_id": 25
    },
    {
      "escala_id": 4,
      "pregunta_id": 26
    },
    {
      "escala_id": 4,
      "pregunta_id": 27
    },
    {
      "escala_id": 4,
      "pregunta_id": 28
    },
    {
      "escala_id": 4,
      "pregunta_id": 29
    },
    {
      "escala_id": 4,
      "pregunta_id": 30
    },
    {
      "escala_id": 4,
      "pregunta_id": 31
    },
    {
      "escala_id": 5,
      "pregunta_id": 32
    },
    {
      "escala_id": 5,
      "pregunta_id": 33
    },
    {
      "escala_id": 5,
      "pregunta_id": 34
    },
    {
      "escala_id": 5,
      "pregunta_id": 35
    },
    {
      "escala_id": 5,
      "pregunta_id": 36
    },
    {
      "escala_id": 5,
      "pregunta_id": 37
    },
    {
      "escala_id": 5,
      "pregunta_id": 38
    },
    {
      "escala_id": 5,
      "pregunta_id": 39
    },
    {
      "escala_id": 5,
      "pregunta_id": 40
    },
    {
      "escala_id": 5,
      "pregunta_id": 41
    },
    {
      "escala_id": 5,
      "pregunta_id": 42
    },
    {
      "escala_id": 5,
      "pregunta_id": 43
    },
    {
      "escala_id": 5,
      "pregunta_id": 44
    },
    {
      "escala_id": 5,
      "pregunta_id": 45
    },
    {
      "escala_id": 5,
      "pregunta_id": 46
    },
    {
      "escala_id": 6,
      "pregunta_id": 47
    },
    {
      "escala_id": 6,
      "pregunta_id": 48
    },
    {
      "escala_id": 6,
      "pregunta_id": 49
    },
    {
      "escala_id": 6,
      "pregunta_id": 50
    },
    {
      "escala_id": 6,
      "pregunta_id": 51
    },
    {
      "escala_id": 6,
      "pregunta_id": 52
    },
    {
      "escala_id": 6,
      "pregunta_id": 53
    }
  ],
  "psi_pruebas_escalas_rangos": [
    {
      "escala_id": 4,
      "nombre": "Sin riesgo",
      "minimo": 0,
      "maximo": 2
    },
    {
      "escala_id": 4,
      "nombre": "Riesgo bajo",
      "minimo": 3,
      "maximo": 4
    },
    {
      "escala_id": 4,
      "nombre": "Riesgo medio",
      "minimo": 5,
      "maximo": 6
    },
    {
      "escala_id": 4,
      "nombre": "Riesgo Alto",
      "minimo": 7,
      "maximo": 10
    },
    {
      "escala_id": 5,
      "nombre": "Sin riesgo",
      "minimo": 0,
      "maximo": 5
    },
    {
      "escala_id": 5,
      "nombre": "Riesgo bajo",
      "minimo": 6,
      "maximo": 8
    },
    {
      "escala_id": 5,
      "nombre": "Riesgo medio",
      "minimo": 9,
      "maximo": 11
    },
    {
      "escala_id": 5,
      "nombre": "Riesgo Alto",
      "minimo": 12,
      "maximo": 15
    },
    {
      "escala_id": 6,
      "nombre": "Riesgo bajo",
      "minimo": 0,
      "maximo": 2
    },
    {
      "escala_id": 6,
      "nombre": "Riego Medio",
      "minimo": 3,
      "maximo": 6
    },
    {
      "escala_id": 6,
      "nombre": "Riesgo Alto",
      "minimo": 7,
      "maximo": 18
    }
  ]
};
