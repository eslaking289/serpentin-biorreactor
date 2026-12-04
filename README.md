# ThermaBio
### Diseño térmico e hidráulico de serpentines helicoidales para biorreactores

**ThermaBio** es una aplicación de ingeniería desarrollada para el análisis y dimensionamiento preliminar de sistemas de enfriamiento mediante serpentines helicoidales en biorreactores de fermentación aeróbica.

Integra cálculos de generación de calor metabólico, balances energéticos, transferencia de calor, comportamiento hidráulico y representación geométrica del equipo en una herramienta interactiva.

## Abrir la aplicación HTML

[**Abrir SERPENTÍN-CALC en Chrome**](https://github.com/eslaking289/serpentin-biorreactor/blob/main/public/assets/serpentin-calc.html)

El enlace muestra el archivo en GitHub. Pulsa **Raw** para abrirlo o descargarlo; para usar todas las funciones interactivas, descarga el HTML y ábrelo con Chrome.

El proyecto combina fundamentos de ingeniería bioquímica, fenómenos de transporte y desarrollo de software para facilitar el análisis de sistemas de enfriamiento bajo diferentes condiciones de operación.

---

## Descripción general

Durante una fermentación aeróbica, la actividad metabólica de los microorganismos genera calor que debe retirarse para mantener las condiciones térmicas del proceso.

ThermaBio permite estimar la carga térmica del sistema, determinar los requerimientos de refrigeración y obtener una propuesta geométrica preliminar del serpentín helicoidal.

La aplicación está diseñada para trabajar con parámetros modificables, de manera que el usuario pueda analizar cómo afectan las condiciones de operación al comportamiento térmico e hidráulico del sistema.

### Objetivos del proyecto

- Estimar la generación de calor metabólico durante la fermentación.
- Incorporar los aportes térmicos asociados con la agitación.
- Calcular los requerimientos de refrigeración.
- Analizar la transferencia de calor a través de las paredes del serpentín.
- Estimar las dimensiones y geometría de un serpentín helicoidal.
- Evaluar parámetros hidráulicos del refrigerante.
- Representar gráficamente la configuración propuesta del biorreactor.

---

## Características principales

### 1. Balance térmico y metabólico

Permite determinar la carga térmica generada durante el proceso mediante diferentes métodos de cálculo.

Incluye:

- Calor metabólico específico.
- Consumo de oxígeno y estimación térmica basada en OUR.
- Calor de reacción a partir de una entalpía y consumo molar proporcionados.
- Potencia de agitación disipada.
- Aportes térmicos adicionales.
- Balance energético del sistema.
- Despejes de las variables principales del balance metabólico.

### 2. Diseño del serpentín helicoidal

Calcula los parámetros necesarios para estimar el comportamiento térmico del sistema de enfriamiento.

Incluye:

- Caudal másico de refrigerante requerido.
- Número de Reynolds.
- Número de Prandtl.
- Número de Nusselt.
- Coeficiente individual de transferencia de calor.
- Coeficiente global de transferencia de calor.
- Resistencias térmicas.
- Diferencia media logarítmica de temperatura (LMTD).
- Área de transferencia requerida.
- Longitud del tubo.
- Número de vueltas y altura del serpentín.

### 3. Análisis hidráulico

Incorpora parámetros para evaluar el comportamiento del refrigerante dentro del tubo.

- Velocidad de circulación.
- Régimen de flujo.
- Factor de fricción de Darcy.
- Número de Dean.
- Estimación de caída de presión.
- Advertencias sobre condiciones fuera de los intervalos de aplicación de las correlaciones.

### 4. Representación geométrica y CAD

ThermaBio incorpora una representación paramétrica del biorreactor y del serpentín helicoidal.

Permite visualizar:

- Dimensiones del tanque.
- Nivel estimado del caldo de fermentación.
- Diámetro de la hélice.
- Separación entre vueltas.
- Altura del serpentín.
- Longitud estimada de tubería.
- Ajuste geométrico dentro del recipiente.

También incluye un modelo editable desarrollado en OpenSCAD para explorar la geometría tridimensional del sistema.

---

## Plataformas disponibles

| Plataforma | Disponibilidad |
|---|---|
| Android | APK descargable |
| Windows x64 | Ejecutable descargable |
| iOS / iPadOS | Proyecto de compilación disponible |

### Descargas

| Plataforma | Versión / archivo | Descarga |
|---|---|---|
| Android | ThermaBio 2.4.0 | [Descargar APK](https://github.com/eslaking289/serpentin-biorreactor/releases/download/android-latest/ThermaBio-Android-2.4.0.apk) |
| Windows | Windows x64 2.4.0 | [Descargar ejecutable](https://github.com/eslaking289/serpentin-biorreactor/releases/download/windows-latest/ThermaBio-Windows-x64.exe) |

**Otros recursos:**

- [Historial de versiones](https://github.com/eslaking289/serpentin-biorreactor/releases)
- [Compilaciones y automatizaciones](https://github.com/eslaking289/serpentin-biorreactor/actions)
- [Código fuente](https://github.com/eslaking289/serpentin-biorreactor)

### Instalación en Android

1. Descarga el archivo APK desde GitHub Releases.
2. Abre el archivo desde tu dispositivo.
3. Autoriza la instalación desde esa fuente si Android lo solicita.
4. Completa la instalación y abre ThermaBio.

**Requisitos:** Android 6.0 o posterior (API 23+).

La APK publicada es una compilación de depuración y no está firmada para distribución mediante Google Play.

---

## Arquitectura del proyecto

El proyecto utiliza una arquitectura modular que separa los motores de cálculo, las interfaces de usuario, las plataformas de ejecución y las herramientas de verificación.

```text
serpentin-biorreactor/
│
├── android/
│   └── Aplicación Android y recursos nativos
│
├── windows/
│   └── Aplicación de escritorio WPF
│
├── ios/
│   └── Proyecto nativo para iOS/iPadOS
│
├── cad/
│   └── Modelos geométricos OpenSCAD
│
├── public/
│   └── Recursos compartidos
│
├── lib/
│   └── Bibliotecas y adaptadores
│
├── scripts/
│   └── Automatización y sincronización
│
├── test/
│   └── Pruebas y verificaciones
│
├── core.js
│   └── Motor de cálculo térmico e hidráulico
│
├── bioprocess-core.js
│   └── Motor de cálculos biológicos y energéticos
│
├── balance-metabolico-core.js
│   └── Resolución de balances metabólicos
│
├── MEMORIA.md
│   └── Memoria técnica y registro de desarrollo
│
└── package.json
    └── Dependencias y scripts del proyecto
```

### Motores de cálculo

| Archivo | Responsabilidad |
|---|---|
| `core.js` | Diseño térmico e hidráulico del serpentín. |
| `bioprocess-core.js` | Cinética, oxígeno, calor metabólico y balances energéticos. |
| `balance-metabolico-core.js` | Resolución algebraica de variables del balance metabólico. |

Esta separación facilita el mantenimiento, las pruebas independientes y la reutilización de las ecuaciones.

---

## Fundamentos de ingeniería

El modelo integra diferentes relaciones utilizadas en el análisis de procesos biotecnológicos y transferencia de calor.

### Balance de energía

La carga térmica total considera el calor metabólico y la energía disipada por agitación:

\[
\dot Q_{total}=\dot Q_{met}+P_{ag}
\]

Para el método de calor metabólico basado en consumo de oxígeno:

\[
\dot Q_{met}=
\frac{Y_{Q/O_2}\cdot OUR\cdot V\cdot 1000}{3600}
\]

Donde:

- \(Y_{Q/O_2}\): equivalente térmico del oxígeno.
- \(OUR\): velocidad volumétrica de consumo de oxígeno.
- \(V\): volumen de caldo.

### Caudal de refrigerante

El caudal másico se obtiene mediante un balance sensible:

\[
\dot m_c=
\frac{\dot Q_{diseño}}{C_{p,c}(T_s-T_e)}
\]

### Transferencia de calor

El dimensionamiento térmico considera las resistencias individuales de transferencia y la conducción a través de la pared del tubo.

\[
\dot Q=UA_o\Delta T_{lm}
\]

La superficie necesaria se estima mediante:

\[
A_o=\frac{\dot Q}{U_o\Delta T_{lm}}
\]

### Geometría helicoidal

La longitud del serpentín se relaciona con el número de vueltas, el diámetro de la hélice y el paso:

\[
L=N\sqrt{(\pi D_h)^2+p^2}
\]

Las expresiones anteriores representan parte de la metodología implementada. Para consultar las ecuaciones completas, supuestos y condiciones de aplicación, revisa `MEMORIA.md` y los motores de cálculo.

---

## Instalación para desarrollo

### Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | 18 o posterior |
| npm | Incluido con Node.js |
| JDK | 17 |
| Android SDK | Platform 35 |
| Gradle | 8.9 |
| .NET SDK | 8 |
| Xcode | Requerido para compilar iOS/iPadOS |

### 1. Clonar el repositorio

```bash
git clone https://github.com/eslaking289/serpentin-biorreactor.git
cd serpentin-biorreactor
```

### 2. Instalar dependencias

```bash
npm ci
```

### 3. Ejecutar pruebas

```bash
npm test
```

### 4. Verificar sintaxis

```bash
npm run lint
```

### 5. Ejecutar el servidor de desarrollo

```bash
npm run dev
```

---

## Compilación de aplicaciones

La fuente compartida de SERPENTÍN-CALC es `public/assets/serpentin-calc.html`. Antes de compilar, `npm run build` valida los cálculos y sincroniza el HTML para Android y Windows.

### Android

Desde la raíz del repositorio:

```bash
npm run build
gradle -p android :app:assembleDebug --no-daemon
```

El APK de depuración se genera en:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### Windows

```powershell
npm run build
dotnet publish windows/ThermaBio.Windows.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:EnableCompressionInSingleFile=true -o windows/dist
```

El HTML se integra dentro del ejecutable Windows publicado para que la descarga de un solo archivo pueda iniciar sin recursos externos.

### iOS / iPadOS

```bash
xcodebuild -project ios/ThermaBio.xcodeproj -scheme ThermaBio -configuration Release -sdk iphoneos CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CONFIGURATION_BUILD_DIR=build/ios build
```

---

## Pruebas y verificación

El proyecto incorpora pruebas automatizadas para comprobar el comportamiento de los motores de cálculo y detectar condiciones de entrada inválidas.

Se contemplan verificaciones de:

- Balance térmico.
- Transferencia de calor.
- Propiedades físicas.
- Números adimensionales.
- Correlaciones de transferencia.
- Diferencia media logarítmica de temperatura.
- Geometría del serpentín.
- Caída de presión.
- Valores límite y entradas no válidas.
- Consistencia de componentes y plataformas.

Para ejecutar las verificaciones:

```bash
npm test
```

El proceso de pruebas utiliza los siguientes archivos:

```text
test/
├── verify.js
├── bioprocess-verify.js
└── v12-platforms.test.js
```

La coincidencia entre resultados independientes y los motores de cálculo comprueba la consistencia aritmética de los casos evaluados. No constituye por sí sola una validación experimental del modelo físico.

---

## Consideraciones y limitaciones técnicas

ThermaBio es una herramienta de análisis y dimensionamiento preliminar. Sus resultados dependen de las propiedades físicas, condiciones de operación, supuestos y correlaciones seleccionadas.

Entre las limitaciones del modelo se encuentran:

- Los coeficientes convectivos pueden requerir estimación o introducción manual.
- Las propiedades físicas se consideran constantes en los cálculos correspondientes.
- El modelo no representa completamente la dinámica térmica y la distribución de temperatura del caldo.
- La correlación laminar de referencia no incorpora una corrección validada por curvatura helicoidal.
- Las interpolaciones en régimen transicional son aproximaciones.
- La caída de presión calculada utiliza un equivalente de tubo recto y no incorpora todas las pérdidas adicionales de una hélice.
- La representación geométrica no constituye un plano de fabricación ni incluye una validación estructural del equipo.

Los resultados deben contrastarse con bibliografía técnica, datos experimentales y criterios de diseño aplicables antes de utilizarse en la construcción de equipos reales.

---

## Documentación

El repositorio incluye documentación técnica sobre el desarrollo, metodología, comprobaciones y decisiones de implementación.

| Archivo o recurso | Contenido |
|---|---|
| `README.md` | Descripción, instalación y uso del proyecto. |
| `MEMORIA.md` | Memoria de desarrollo y verificación técnica. |
| `core.js` | Ecuaciones térmicas e hidráulicas. |
| `bioprocess-core.js` | Modelos de bioprocesos. |
| `balance-metabolico-core.js` | Balances metabólicos. |
| `cad/` | Modelos geométricos editables. |
| `test/` | Pruebas automatizadas. |

---

## Soporte y reporte de errores

Si encuentras un error, comportamiento inesperado o tienes alguna propuesta de mejora, puedes utilizar el sistema de incidencias del repositorio.

[**Reportar un problema o sugerir una mejora →**](https://github.com/eslaking289/serpentin-biorreactor/issues)

Al reportar un problema, incluye:

- Plataforma y sistema operativo.
- Versión de ThermaBio.
- Parámetros utilizados.
- Resultado obtenido.
- Comportamiento esperado.
- Capturas de pantalla cuando sean relevantes.

---

## Proyecto

**ThermaBio — Biorreactor con serpentín helicoidal**

Proyecto de desarrollo académico enfocado en la aplicación de los fundamentos de ingeniería en biotecnología, fenómenos de transporte, transferencia de calor y programación para el análisis de sistemas de fermentación aeróbica.

[Repositorio en GitHub](https://github.com/eslaking289/serpentin-biorreactor) · [Descargas](https://github.com/eslaking289/serpentin-biorreactor/releases) · [Incidencias](https://github.com/eslaking289/serpentin-biorreactor/issues)

*Los resultados proporcionados por el software son estimaciones de ingeniería y requieren revisión técnica antes de cualquier aplicación industrial.*
