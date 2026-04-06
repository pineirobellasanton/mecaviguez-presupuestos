/**
 * MECAVIGUEZ - Setup inicial de Google Sheets
 * ─────────────────────────────────────────────
 * Cómo usar:
 *  1. En el Google Sheets, ve a Extensiones → Apps Script
 *  2. Borra el contenido que haya y pega TODO este código
 *  3. Pulsa el triángulo ▶ (Ejecutar) con la función "setupMecaviguez" seleccionada
 *  4. Autoriza los permisos cuando te lo pida
 *  5. En ~5 segundos verás un mensaje de éxito
 *
 * Crea 3 hojas:
 *  · Materiales  → catálogo de materiales con precios por barra
 *  · Maquinas    → tarifas de máquinas por hora
 *  · Presupuestos → historial de presupuestos generados
 *
 * Los precios son APROXIMADOS. Actualiza con los reales de Mecaviguez.
 */

function setupMecaviguez() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // ── HOJA 1: MATERIALES ──────────────────────────────────────────────────────
  var matSheet = ss.getSheetByName('Materiales');
  if (!matSheet) matSheet = ss.insertSheet('Materiales');
  matSheet.clearContents();
  matSheet.clearFormats();

  var matHeaders = [
    'material_tipo', 'diametro_mm', 'precio_barra_EUR',
    'fecha_actualizacion', 'proveedor', 'notas'
  ];

  // Datos de ejemplo — actualiza con los precios reales de tus proveedores
  var matData = [
    // Acero al carbono F114 (el más común en mecanizados)
    ['Acero F114',   20,  28.50, '2025-03-01', 'Hierros García',  'Barra 3m'],
    ['Acero F114',   25,  35.00, '2025-03-01', 'Hierros García',  'Barra 3m'],
    ['Acero F114',   30,  42.00, '2025-03-01', 'Hierros García',  'Barra 3m'],
    ['Acero F114',   40,  58.00, '2025-03-01', 'Hierros García',  'Barra 3m'],
    ['Acero F114',   50,  78.00, '2025-03-01', 'Hierros García',  'Barra 3m'],
    ['Acero F114',   60, 102.00, '2025-03-01', 'Hierros García',  'Barra 3m'],
    // Acero inoxidable 316L
    ['Inox 316L',    20,  52.00, '2025-03-01', 'AcerosPlus',      'Barra 3m'],
    ['Inox 316L',    30,  78.00, '2025-03-01', 'AcerosPlus',      'Barra 3m'],
    ['Inox 316L',    40, 112.00, '2025-03-01', 'AcerosPlus',      'Barra 3m'],
    // Aluminio 6061-T6
    ['Aluminio 6061', 20, 18.00, '2025-03-01', 'AlumSur',         'Barra 4m'],
    ['Aluminio 6061', 30, 26.00, '2025-03-01', 'AlumSur',         'Barra 4m'],
    ['Aluminio 6061', 40, 38.00, '2025-03-01', 'AlumSur',         'Barra 4m'],
    ['Aluminio 6061', 50, 54.00, '2025-03-01', 'AlumSur',         'Barra 4m'],
    // Latón CW614N
    ['Laton CW614N', 20,  38.00, '2025-03-01', 'MetalesSur',      'Barra 3m'],
    ['Laton CW614N', 30,  58.00, '2025-03-01', 'MetalesSur',      'Barra 3m'],
    ['Laton CW614N', 40,  82.00, '2025-03-01', 'MetalesSur',      'Barra 3m'],
    // Bronce
    ['Bronce',       20,  52.00, '2025-03-01', 'MetalesSur',      'Barra 2m'],
    ['Bronce',       30,  78.00, '2025-03-01', 'MetalesSur',      'Barra 2m'],
    // POM (plástico técnico)
    ['POM',          20,  12.00, '2025-03-01', 'PlasticsIbérica', 'Barra 2m'],
    ['POM',          30,  18.00, '2025-03-01', 'PlasticsIbérica', 'Barra 2m'],
    ['POM',          40,  28.00, '2025-03-01', 'PlasticsIbérica', 'Barra 2m']
  ];

  matSheet.getRange(1, 1, 1, matHeaders.length).setValues([matHeaders]);
  matSheet.getRange(2, 1, matData.length, matHeaders.length).setValues(matData);

  // Formato cabecera
  var matHeaderRange = matSheet.getRange(1, 1, 1, matHeaders.length);
  matHeaderRange.setFontWeight('bold').setBackground('#1565C0').setFontColor('white').setHorizontalAlignment('center');
  matSheet.setFrozenRows(1);
  matSheet.setColumnWidth(1, 160);
  matSheet.setColumnWidth(4, 140);
  matSheet.setColumnWidth(5, 150);

  // ── HOJA 2: MAQUINAS ────────────────────────────────────────────────────────
  var maqSheet = ss.getSheetByName('Maquinas');
  if (!maqSheet) maqSheet = ss.insertSheet('Maquinas');
  maqSheet.clearContents();
  maqSheet.clearFormats();

  var maqHeaders = ['maquina_id', 'nombre', 'tarifa_hora_EUR', 'descripcion'];

  // Tarifas de ejemplo — ajusta a las de Mecaviguez
  var maqData = [
    ['TORN-01', 'Torno CNC',           45, 'Torneado CNC de precisión'],
    ['TORN-02', 'Torno convencional',   30, 'Torneado convencional para piezas simples'],
    ['FRES-01', 'Fresadora CNC',        50, 'Fresado, cajeras y contornos CNC'],
    ['FRES-02', 'Fresadora convencional', 35, 'Fresado convencional'],
    ['TALAD-01', 'Taladro columna',     25, 'Taladrado y roscado manual'],
    ['RECT-01', 'Rectificadora',        55, 'Rectificado cilíndrico y plano'],
    ['MAND-01', 'Mandrinadora',         60, 'Mandrinado de alta precisión'],
    ['SIERRA-01', 'Sierra de cinta',    20, 'Corte de barras y perfiles']
  ];

  maqSheet.getRange(1, 1, 1, maqHeaders.length).setValues([maqHeaders]);
  maqSheet.getRange(2, 1, maqData.length, maqHeaders.length).setValues(maqData);

  var maqHeaderRange = maqSheet.getRange(1, 1, 1, maqHeaders.length);
  maqHeaderRange.setFontWeight('bold').setBackground('#2E7D32').setFontColor('white').setHorizontalAlignment('center');
  maqSheet.setFrozenRows(1);
  maqSheet.setColumnWidth(2, 200);
  maqSheet.setColumnWidth(4, 260);

  // ── HOJA 3: PRESUPUESTOS (historial) ────────────────────────────────────────
  var preSheet = ss.getSheetByName('Presupuestos');
  if (!preSheet) preSheet = ss.insertSheet('Presupuestos');
  preSheet.clearContents();
  preSheet.clearFormats();

  var preHeaders = [
    'presupuesto_id', 'email_cliente', 'nombre_cliente', 'fecha',
    'total_EUR', 'estado', 'analysis_source', 'attachment_filename', 'notas'
  ];

  preSheet.getRange(1, 1, 1, preHeaders.length).setValues([preHeaders]);
  var preHeaderRange = preSheet.getRange(1, 1, 1, preHeaders.length);
  preHeaderRange.setFontWeight('bold').setBackground('#E65100').setFontColor('white').setHorizontalAlignment('center');
  preSheet.setFrozenRows(1);
  preSheet.setColumnWidth(1, 160);
  preSheet.setColumnWidth(2, 220);

  // ── MENSAJE FINAL ────────────────────────────────────────────────────────────
  SpreadsheetApp.getUi().alert(
    '✅  Mecaviguez - Sheets configuradas\n\n' +
    '📋  Materiales: ' + matData.length + ' materiales de ejemplo\n' +
    '🔧  Maquinas:   ' + maqData.length + ' máquinas configuradas\n' +
    '📄  Presupuestos: lista vacía lista para recibir datos\n\n' +
    '⚠️  Recuerda actualizar los precios con los reales de Mecaviguez.'
  );
}
