/**
 * MECAVIGUEZ - Setup Google Sheets v2
 * Crea/actualiza las 5 hojas necesarias para el sistema de presupuestos con revisión humana.
 *
 * INSTRUCCIONES:
 * 1. Abre la spreadsheet: https://docs.google.com/spreadsheets/d/1g9DbrXaEdfLdq-auKrzT8Q1xXtZr8stwO4pw4BTBa9k
 * 2. Extensiones → Apps Script → reemplaza todo el código → Ejecutar "setupMecaviguezV2"
 * 3. Autoriza cuando te lo pida
 * 4. Listo — verás un mensaje de éxito
 *
 * IMPORTANTE: Este script NO borra las hojas existentes Materiales y Maquinas.
 * Solo añade las hojas nuevas y actualiza Presupuestos si existe.
 */

function setupMecaviguezV2() {
  const SPREADSHEET_ID = '1g9DbrXaEdfLdq-auKrzT8Q1xXtZr8stwO4pw4BTBa9k';
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);

  // ── 1. Hoja: Solicitudes ────────────────────────────────────────────────
  setupSolicitudes(ss);

  // ── 2. Hoja: Presupuestos_V2 ────────────────────────────────────────────
  setupPresupuestosV2(ss);

  // ── 3. Hoja: Config ─────────────────────────────────────────────────────
  setupConfig(ss);

  // ── 4. Asegurar que Materiales y Maquinas existen (no borrar) ───────────
  ensureMateriales(ss);
  ensureMaquinas(ss);

  SpreadsheetApp.getUi().alert(
    '✅ Mecaviguez v2 configurado correctamente\n\n' +
    '• Solicitudes — nueva\n' +
    '• Presupuestos_V2 — nueva\n' +
    '• Config — nueva (rellena APP_TOKEN y datos de empresa)\n' +
    '• Materiales — sin cambios\n' +
    '• Maquinas — sin cambios\n\n' +
    '⚠️ Recuerda rellenar la hoja Config con los datos reales de Mecaviguez.'
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HOJA: Solicitudes
// ══════════════════════════════════════════════════════════════════════════════
function setupSolicitudes(ss) {
  let sheet = ss.getSheetByName('Solicitudes');
  if (sheet) {
    // Si ya existe, solo verificar cabeceras
    const existingHeaders = sheet.getRange(1, 1, 1, 11).getValues()[0];
    if (existingHeaders[0] === 'solicitud_id') return; // Ya configurada
    sheet.clearContents();
  } else {
    sheet = ss.insertSheet('Solicitudes');
  }

  const headers = [
    'solicitud_id',
    'fecha_recibida',
    'email_cliente',
    'nombre_cliente',
    'asunto',
    'email_body',
    'attachment_url',
    'attachment_tipo',
    'specs_json',
    'estado',
    'notas_internas'
  ];

  // Cabeceras
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground('#1565C0');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');

  // Anchos de columna
  sheet.setColumnWidth(1, 160);  // solicitud_id
  sheet.setColumnWidth(2, 180);  // fecha_recibida
  sheet.setColumnWidth(3, 220);  // email_cliente
  sheet.setColumnWidth(4, 180);  // nombre_cliente
  sheet.setColumnWidth(5, 250);  // asunto
  sheet.setColumnWidth(6, 80);   // email_body (truncado)
  sheet.setColumnWidth(7, 80);   // attachment_url
  sheet.setColumnWidth(8, 120);  // attachment_tipo
  sheet.setColumnWidth(9, 80);   // specs_json (JSON)
  sheet.setColumnWidth(10, 120); // estado
  sheet.setColumnWidth(11, 200); // notas_internas

  // Validación de datos para columna "estado"
  const estadoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['pendiente', 'en_revision', 'aprobado', 'enviado', 'rechazado'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 10, 500, 1).setDataValidation(estadoRule);

  sheet.setFrozenRows(1);
  Logger.log('✅ Hoja Solicitudes configurada');
}

// ══════════════════════════════════════════════════════════════════════════════
// HOJA: Presupuestos_V2
// ══════════════════════════════════════════════════════════════════════════════
function setupPresupuestosV2(ss) {
  let sheet = ss.getSheetByName('Presupuestos_V2');
  if (sheet) {
    const existingHeaders = sheet.getRange(1, 1, 1, 15).getValues()[0];
    if (existingHeaders[0] === 'presupuesto_id') return;
    sheet.clearContents();
  } else {
    sheet = ss.insertSheet('Presupuestos_V2');
  }

  const headers = [
    'presupuesto_id',
    'solicitud_id',
    'fecha_generacion',
    'specs_usadas',
    'material_seleccionado',
    'precio_material_EUR',
    'maquina_seleccionada',
    'tiempo_h',
    'coste_maquinado_EUR',
    'margen_pct',
    'total_EUR',
    'explicacion_calculo',
    'email_draft',
    'estado',
    'fecha_envio'
  ];

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground('#2E7D32');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');

  // Anchos
  sheet.setColumnWidth(1, 160);  // presupuesto_id
  sheet.setColumnWidth(2, 160);  // solicitud_id
  sheet.setColumnWidth(3, 180);  // fecha_generacion
  sheet.setColumnWidth(4, 80);   // specs_usadas
  sheet.setColumnWidth(5, 200);  // material_seleccionado
  sheet.setColumnWidth(6, 160);  // precio_material_EUR
  sheet.setColumnWidth(7, 180);  // maquina_seleccionada
  sheet.setColumnWidth(8, 100);  // tiempo_h
  sheet.setColumnWidth(9, 180);  // coste_maquinado_EUR
  sheet.setColumnWidth(10, 110); // margen_pct
  sheet.setColumnWidth(11, 120); // total_EUR
  sheet.setColumnWidth(12, 80);  // explicacion_calculo
  sheet.setColumnWidth(13, 80);  // email_draft
  sheet.setColumnWidth(14, 120); // estado
  sheet.setColumnWidth(15, 180); // fecha_envio

  // Validación estado
  const estadoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['borrador', 'revisado', 'enviado'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 14, 500, 1).setDataValidation(estadoRule);

  // Formato numérico para columnas de euros
  sheet.getRange(2, 6, 500, 1).setNumberFormat('€#,##0.00');  // precio_material
  sheet.getRange(2, 9, 500, 1).setNumberFormat('€#,##0.00');  // coste_maquinado
  sheet.getRange(2, 11, 500, 1).setNumberFormat('€#,##0.00'); // total
  sheet.getRange(2, 10, 500, 1).setNumberFormat('0%');         // margen

  sheet.setFrozenRows(1);
  Logger.log('✅ Hoja Presupuestos_V2 configurada');
}

// ══════════════════════════════════════════════════════════════════════════════
// HOJA: Config
// ══════════════════════════════════════════════════════════════════════════════
function setupConfig(ss) {
  let sheet = ss.getSheetByName('Config');
  if (sheet) {
    const existingHeaders = sheet.getRange(1, 1, 1, 3).getValues()[0];
    if (existingHeaders[0] === 'clave') return;
    sheet.clearContents();
  } else {
    sheet = ss.insertSheet('Config');
  }

  const headers = ['clave', 'valor', 'descripcion'];
  const headerRange = sheet.getRange(1, 1, 1, 3);
  headerRange.setValues([headers]);
  headerRange.setBackground('#E65100');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');

  const configData = [
    ['app_token',         'CAMBIA_ESTE_TOKEN_POR_UNO_SECRETO', 'Token de autenticación para la web app (mínimo 32 chars)'],
    ['margen_default',    '30',                                  'Margen de beneficio por defecto en %'],
    ['email_gerente',     'antonpbee@gmail.com',                 'Email del gerente para notificaciones de nuevas solicitudes'],
    ['empresa_nombre',    'Mecaviguez',                          'Nombre de la empresa para los emails'],
    ['empresa_email',     '',                                    'Email de la empresa desde el que se envían los presupuestos'],
    ['empresa_telefono',  '',                                    'Teléfono de la empresa (aparece en emails)'],
    ['empresa_direccion', 'Vigo, España',                        'Dirección de la empresa (aparece en emails)'],
    ['openai_model',      'gpt-4o',                              'Modelo de OpenAI para análisis y cálculo de presupuestos'],
    ['dias_validez',      '30',                                   'Días de validez del presupuesto (aparece en email al cliente)'],
  ];

  sheet.getRange(2, 1, configData.length, 3).setValues(configData);

  sheet.setColumnWidth(1, 200);
  sheet.setColumnWidth(2, 350);
  sheet.setColumnWidth(3, 400);

  // Destacar la fila del app_token
  sheet.getRange(2, 1, 1, 3).setBackground('#FFF9C4'); // amarillo suave

  sheet.setFrozenRows(1);
  Logger.log('✅ Hoja Config configurada');
}

// ══════════════════════════════════════════════════════════════════════════════
// ASEGURAR Materiales y Maquinas (crear si no existen, no borrar si ya existen)
// ══════════════════════════════════════════════════════════════════════════════
function ensureMateriales(ss) {
  if (ss.getSheetByName('Materiales')) {
    Logger.log('ℹ️ Hoja Materiales ya existe, sin cambios');
    return;
  }
  const sheet = ss.insertSheet('Materiales');
  const headers = ['material_tipo', 'diametro_mm', 'precio_barra_EUR', 'fecha_actualizacion', 'proveedor', 'notas'];
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground('#1565C0');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');

  const ejemplos = [
    ['Acero F114', 20, 18.50, '2025-01-01', 'Hierros García', 'Precio por barra de 3m'],
    ['Acero F114', 30, 28.00, '2025-01-01', 'Hierros García', 'Precio por barra de 3m'],
    ['Acero F114', 40, 42.00, '2025-01-01', 'Hierros García', 'Precio por barra de 3m'],
    ['Inox 316L',  20, 35.00, '2025-01-01', 'AcerosPlus',     'Precio por barra de 3m'],
    ['Inox 316L',  30, 55.00, '2025-01-01', 'AcerosPlus',     'Precio por barra de 3m'],
    ['Aluminio 6061', 20, 14.00, '2025-01-01', 'AlumSur',     'Precio por barra de 3m'],
    ['Aluminio 6061', 30, 22.00, '2025-01-01', 'AlumSur',     'Precio por barra de 3m'],
    ['Latón CW614N',  20, 28.00, '2025-01-01', 'MetalesSur',  'Precio por barra de 3m'],
  ];
  sheet.getRange(2, 1, ejemplos.length, headers.length).setValues(ejemplos);
  sheet.setFrozenRows(1);
  Logger.log('✅ Hoja Materiales creada con datos de ejemplo');
}

function ensureMaquinas(ss) {
  if (ss.getSheetByName('Maquinas')) {
    Logger.log('ℹ️ Hoja Maquinas ya existe, sin cambios');
    return;
  }
  const sheet = ss.insertSheet('Maquinas');
  const headers = ['maquina_id', 'nombre', 'tarifa_hora_EUR', 'descripcion'];
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setBackground('#2E7D32');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');

  const maquinas = [
    ['TORN-01',  'Torno CNC',              45, 'Torneado CNC de precisión'],
    ['TORN-02',  'Torno convencional',     30, 'Torneado manual estándar'],
    ['FRES-01',  'Fresadora CNC',          50, 'Fresado CNC multi-eje'],
    ['FRES-02',  'Fresadora convencional', 35, 'Fresado manual estándar'],
    ['TALAD-01', 'Taladro columna',        25, 'Taladrado y roscado'],
    ['RECT-01',  'Rectificadora',          55, 'Rectificado cilíndrico y plano'],
    ['MAND-01',  'Mandrinadora',           60, 'Mandrinado de alta precisión'],
    ['SIERRA-01','Sierra de cinta',        20, 'Corte de barras y perfiles'],
  ];
  sheet.getRange(2, 1, maquinas.length, headers.length).setValues(maquinas);
  sheet.getRange(2, 3, maquinas.length, 1).setNumberFormat('€#,##0.00');
  sheet.setFrozenRows(1);
  Logger.log('✅ Hoja Maquinas creada con datos de ejemplo');
}
