# Mecaviguez — Sistema de Presupuestos Automatizado

Sistema completo para gestionar solicitudes de presupuesto recibidas por email, con análisis IA y revisión humana antes del envío.

## Arquitectura

```
Gmail → [n8n Intake] → Google Sheets → [n8n APIs] → Web App (GitHub Pages)
                                                         ↓ revisión humana
                                                    [n8n Send] → Gmail → Cliente
```

## Componentes

| Componente | Descripción |
|---|---|
| **n8n Workflow 1** | Intake & Analyze: procesa emails entrantes, clasifica con IA, extrae specs |
| **n8n Workflows 2-7** | APIs webhook para la web app |
| **Google Sheets** | Base de datos: Solicitudes, Presupuestos_V2, Materiales, Maquinas, Config |
| **Web App** | Interface de revisión y aprobación (GitHub Pages) |

## Setup inicial

### 1. Google Sheets
1. Abre la spreadsheet existente de Mecaviguez
2. Ve a Extensiones → Apps Script
3. Pega el contenido de `sheets/setup_sheets_v2.gs`
4. Ejecuta `setupMecaviguezV2`
5. **Rellena la hoja Config** con los datos reales de la empresa y el APP_TOKEN

### 2. n8n — Variable de entorno
En tu instancia n8n, añade una variable de entorno:
```
MECA_APP_TOKEN = <mismo token que pusiste en Config hoja de Sheets>
```
(En EasyPanel: Servicios → n8n → Variables de entorno)

### 3. n8n — Credenciales en workflows
En cada workflow, asigna las credenciales:
- **Gmail** → cuenta de Gmail de Mecaviguez
- **Google Sheets** → cuenta de Google con acceso a la spreadsheet
- **OpenAI** → API key de OpenAI

### 4. Activar Workflow 1
En n8n, activa el workflow `[MECA] Intake & Analyze` para que monitorice el correo.

### 5. Web App
La web app ya está desplegada en GitHub Pages tras hacer push a `main`.

Al abrirla por primera vez:
1. Se pedirá la URL de n8n y el APP_TOKEN
2. URL base: `https://n8n-xxx.easypanel.host/webhook` (sin barra final)
3. APP_TOKEN: el mismo que configuraste en Sheets y n8n

## Workflows n8n

| Workflow | ID | Descripción |
|---|---|---|
| [MECA] Intake & Analyze | `yUKnklQpW9UhMmxo` | Gmail trigger → análisis IA → Sheets |
| [MECA] Get Quotes | `llEU4JVozudOxZ1Q` | GET /meca/get-quotes |
| [MECA] Generate Budget | `UWcEuKFMC1IVr7Hl` | POST /meca/generate-budget |
| [MECA] Edit Budget AI | `6pGtN5phSCKlhKnq` | POST /meca/edit-budget |
| [MECA] Generate Email | `HNIeOFMczKo705ZV` | POST /meca/generate-email |
| [MECA] Send Quote | `Cghc8vyrMRNqweG4` | POST /meca/send-quote |
| [MECA] Manage Config | `FacuJMGoZjrwT6K0` | GET+POST /meca/config |

## Google Sheets

**ID**: `1g9DbrXaEdfLdq-auKrzT8Q1xXtZr8stwO4pw4BTBa9k`

| Hoja | Uso |
|---|---|
| Solicitudes | Emails recibidos con solicitudes |
| Presupuestos_V2 | Presupuestos calculados |
| Materiales | Precios de materiales (editable desde web app) |
| Maquinas | Máquinas y tarifas (editable desde web app) |
| Config | Configuración general (empresa, margen, token) |

## Flujo de trabajo

1. Cliente envía email → Gmail → n8n Workflow 1 detecta y clasifica
2. Si es solicitud: extrae specs con IA, guarda en Sheets → notifica al gerente
3. Gerente abre web app → ve solicitud en Dashboard
4. Hace clic en "Generar presupuesto" → n8n calcula con IA + valida aritmética
5. Revisa desglose, puede editar con IA ("sube el margen a 35%") o manualmente
6. Hace clic en "Generar email" → IA redacta email profesional
7. Revisa y edita el email si es necesario
8. Hace clic en "Enviar" → confirma → n8n envía por Gmail
