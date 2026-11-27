export const DEMO_CONTRACTS = [
  {
    id: 'demo-1',
    filename: 'Contrato_Profesional_Futbolista_Delantero.pdf',
    analyzedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    analysis: {
      categoria: 'Jugadores',
      confianza: 98,
      resumen: 'Contrato de trabajo deportivo para futbolista profesional con cesión de derechos de imagen federativos y fijación de cláusula de rescisión.',
      partesInvolucradas: ['Club Deportivo Los Andes S.A.D.', 'Mateo Alejandro Benítez (Jugador)'],
      objetoContrato: 'Prestación de servicios deportivos como futbolista profesional para el primer equipo en competiciones nacionales e internacionales.',
      vigencia: '3 temporadas (1 de Julio 2024 al 30 de Junio 2027)',
      remuneracionOValor: '$180,000 USD anuales brutos + primas por gol y minutos jugados',
      clausulasClave: [
        { titulo: 'Cláusula de Rescisión', descripcion: 'Fijada en $15,000,000 USD para clubes internacionales y $8,000,000 USD nacional.' },
        { titulo: 'Cesión de Imagen', descripcion: 'El jugador cede el 50% de sus derechos de imagen comercial en eventos del club.' },
        { titulo: 'Régimen Disciplinario', descripcion: 'Obligación estricta de cuidar el peso físico y abstenerse de deportes de alto riesgo.' }
      ],
      riesgosOAlertas: [
        'Penalidad del 20% del salario si no se presenta a la pretemporada sin justificación médica certificada.',
        'La cláusula de rescisión puede ser ejecutada unilateralmente si el jugador rescinde sin justa causa.'
      ],
      recomendaciones: [
        'Asegurar la póliza de seguro médico de alta competencia deportiva antes de la pretemporada.',
        'Verificar el visado y transfer internacional (TMS de FIFA).'
      ]
    }
  },
  {
    id: 'demo-2',
    filename: 'Acuerdo_Servicios_Contables_Y_RRHH.docx',
    analyzedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    analysis: {
      categoria: 'Administrativos',
      confianza: 95,
      resumen: 'Contrato de prestación de servicios profesionales de asesoría fiscal, contable y gestión de nóminas de personal administrativo.',
      partesInvolucradas: ['Club Deportivo Los Andes S.A.D.', 'Consultores & Auditores Asociados S.A.S.'],
      objetoContrato: 'Auditoría interna continua, liquidación mensual de nómina y presentación de obligaciones tributarias anuales.',
      vigencia: '12 meses renovables tácitamente salvo aviso previo de 30 días.',
      remuneracionOValor: '$3,500 USD mensuales + IVA contra factura',
      clausulasClave: [
        { titulo: 'Acuerdo de Confidencialidad (NDA)', descripcion: 'Secreto profesional riguroso sobre remuneraciones de directivos y balances financieros.' },
        { titulo: 'SLA y Tiempos de Entrega', descripcion: 'Reportes de nómina a ser entregados antes del día 22 de cada mes calendario.' }
      ],
      riesgosOAlertas: [
        'Renovación automática tácita si no se envía notificación formal 30 días antes de la fecha de corte.',
        'Falta de cláusula clara de indemnización en caso de errores en la declaración tributaria ante la entidad fiscal.'
      ],
      recomendaciones: [
        'Incluir cláusula de responsabilidad civil por multas generadas por errores en declaraciones de impuestos.',
        'Definir calendario de revisiones trimestrales.'
      ]
    }
  },
  {
    id: 'demo-3',
    filename: 'Suministro_Equipamiento_E_Indumentaria.pdf',
    analyzedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    analysis: {
      categoria: 'Proveedores',
      confianza: 99,
      resumen: 'Contrato comercial de suministro de indumentaria técnica deportiva oficial para plantillas, cuerpo técnico y tiendas minoristas.',
      partesInvolucradas: ['Club Deportivo Los Andes S.A.D.', 'Apex Athletics Global Ltd. (Proveedor)'],
      objetoContrato: 'Diseño, manufactura y entrega de kits de entrenamiento, camisetas oficiales de juego y balones para todas las divisiones.',
      vigencia: '2 años a partir del 1 de Enero 2025',
      remuneracionOValor: '$450,000 USD en equipamiento valorado + 15% de regalías sobre ventas de camisetas',
      clausulasClave: [
        { titulo: 'Exclusividad de Marca', descripcion: 'Prohibición de portar marcas deportivas competidoras en recintos del club o ruedas de prensa.' },
        { titulo: 'Tiempos de Despacho y Stock', descripcion: 'Entrega obligatoria de indumentaria de temporada con 45 días de anticipación al inicio del torneo.' }
      ],
      riesgosOAlertas: [
        'Penalización de $2,000 USD por día de retraso en la entrega de kits antes de la fecha de inicio del campeonato.',
        'Garantía de stock mínimo en tienda sujeta a fluctuaciones de importación aduanera.'
      ],
      recomendaciones: [
        'Establecer un inventario de seguridad en bodega local para mitigar demoras en aduanas.',
        'Monitorear trimestralmente el cumplimiento del estándar de calidad de las telas.'
      ]
    }
  }
];

export const CONTRACT_SAMPLES = [
  {
    name: 'Ejemplo Contrato Jugador',
    content: `CONTRATO DE TRABAJO DEPORTIVO PROFESIONAL

En la ciudad de Bogotá D.C., a los 15 días del mes de enero de 2025, comparecen por una parte el CLUB DEPORTIVO ATLÉTICO NACIONAL S.A., en adelante "EL CLUB", y por la otra parte el señor CARLOS ANDRÉS MORENO, futbolista profesional, en adelante "EL JUGADOR".

CLÁUSULA PRIMERA - OBJETO:
EL CLUB contrata los servicios deportivos exclusivos de EL JUGADOR para desempeñarse en el plantel profesional de fútbol masculino, en partidos oficiales, amistosos y entrenamientos.

CLÁUSULA SEGUNDA - VIGENCIA:
El presente contrato tendrá una duración fija de dos (2) temporadas, iniciando el 1 de febrero de 2025 y finalizando el 31 de diciembre de 2026.

CLÁUSULA TERCERA - REMUNERACIÓN:
EL CLUB pagará a EL JUGADOR la suma mensual de $12,000 USD más un bono de $1,000 USD por gol anotado en competiciones oficiales.

CLÁUSULA CUARTA - CLÁUSULA DE RESCISIÓN:
En caso de transferencia definitiva hacia el exterior o rescisión voluntaria por parte de EL JUGADOR, se pacta una indemnización de $5,000,000 USD.

CLÁUSULA QUINTA - OBLIGACIONES Y DERECHOS DE IMAGEN:
EL JUGADOR autoriza al CLUB a utilizar su nombre e imagen con fines de promoción deportiva y patrocinadores oficiales del equipo.`
  },
  {
    name: 'Ejemplo Contrato Administrativo',
    content: `CONTRATO INDIVIDUAL DE TRABAJO A TÉRMINO INDEFINIDO - PERSONAL ADMINISTRATIVO

Entre los suscritos a saber: REPRESENTANTE LEGAL DE LA CORPORACIÓN DEPORTIVA (El Empleador) y LAURA SOFÍA GÓMEZ (La Trabajadora), se celebra el presente contrato laboral bajo los siguientes términos:

1. CARGO Y FUNCIONES: La Trabajadora desempeñará el cargo de DIRECTORA DE RECURSOS HUMANOS Y GESTIÓN DE TALENTO, supervisando contrataciones de oficina, nómina, clima laboral y cumplimiento de normativas de trabajo.
2. JORNADA Y LUGAR: Sede administrativa principal, 44 horas semanales de lunes a viernes.
3. SALARIO: Salario mensual integral de $8,500,000 COP, pagaderos los días 30 de cada mes.
4. CONFIDENCIALIDAD: Toda la información sobre contratos de ejecutivos, salarios y planes estratégicos del club se considera estrictamente confidencial.
5. VIGENCIA: A partir del 1 de marzo de 2025 por tiempo indefinido.`
  },
  {
    name: 'Ejemplo Contrato Proveedor',
    content: `CONTRATO DE SUMINISTRO Y LOGÍSTICA DE TRANSPORTE TERRESTRE

CONTRATANTE: ENTIDAD DEPORTIVA DE ALTO RENDIMIENTO
CONTRATISTA: TRANSPORTES Y LOGÍSTICA VIP S.A.S.

OBJETO: El contratista se obliga a proveer de manera exclusiva el servicio de transporte terrestre en buses de alta gama climatizados con conductor para el traslado de las delegaciones deportivas, juveniles y cuerpo técnico a partidos, concentraciones y aeropuertos.

TARIFA Y FORMA DE PAGO: $450 USD por viaje interurbano y $1,200 USD por gira regional de fin de semana. Facturación mensual a 30 días calendario.
DURACIÓN: Un (1) año calendario a partir de la firma de este documento.
PENALIDADES: En caso de falla mecánica o retraso mayor a 30 minutos respecto a la hora acordada, EL CONTRATISTA pagará una sanción correspondiente al 50% del valor del trayecto más los costos adicionales de transporte de emergencia.`
  }
];
