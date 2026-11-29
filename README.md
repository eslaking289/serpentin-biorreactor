# Biorreactor con serpentín helicoidal

Aplicación para estimar el diseño térmico e hidráulico de un serpentín helicoidal y explorar un modelo 3D interactivo de un biorreactor. La interfaz funciona sin conexión en Android, Windows, iOS/iPadOS y navegador.

## Descargar

- **Android (APK, versión 2.1.1):** [Descargar desde GitHub Releases](https://github.com/eslaking289/serpentin-biorreactor/releases/download/android-latest/ThermaBio-Android-2.1.1.apk)
- **Windows x64:** [Descargar desde GitHub Releases](https://github.com/eslaking289/serpentin-biorreactor/releases/download/windows-latest/ThermaBio-Windows-x64.exe)
- **Historial de versiones y artefactos:** [Releases](https://github.com/eslaking289/serpentin-biorreactor/releases) · [GitHub Actions](https://github.com/eslaking289/serpentin-biorreactor/actions)

El enlace de Android apunta a la última APK publicada. Cuando cambia la app o su workflow, GitHub compila el paquete, lo abre en un emulador Android 16 y solo lo publica si carga correctamente la interfaz.

## Instalar en Android

1. Descarga el APK desde el enlace anterior en el teléfono o tablet.
2. Abre el archivo y permite la instalación desde esa fuente si Android lo solicita.
3. Para pasar de la versión antigua 2.1.0 a esta 2.1.1, desinstala primero la app anterior y después instala el APK nuevo. Esta compilación tiene otra firma de depuración; Android borra los datos locales al desinstalar.

La aplicación necesita Android 6.0 o posterior (API 23+) y no necesita conexión a internet. El paquete de GitHub es una compilación de depuración para instalación directa; no está firmado para Google Play.

## Funciones

- Calcula geometría, transferencia de calor, caudal y pérdidas de presión del serpentín.
- Muestra el biorreactor en 3D y permite cambiar sus parámetros y componentes.
- Incluye balances biológicos y de energía con validación de entradas y unidades.
- Guarda o comparte el informe en PDF desde los controles nativos de cada plataforma.

Los resultados son estimaciones de ingeniería. Verifica supuestos, propiedades, unidades y aplicabilidad de correlaciones antes de usar los cálculos para dimensionar equipo real.

## Desarrollo

### Requisitos

- Node.js 18 o posterior para pruebas, sincronización y servidor web.
- JDK 17, Android SDK Platform 35 y Gradle 8.9 para Android.
- .NET 8 SDK para Windows.
- macOS y Xcode para compilar iOS/iPadOS.

Instala dependencias de Node y ejecuta las verificaciones:

```bash
npm ci
npm test
npm run lint
```

Al editar el HTML principal, sincroniza las copias utilizadas por las plataformas y ejecuta las pruebas:

```bash
npm run sync
npm test
```

### Compilar Android

Desde la raíz del repositorio, con Gradle 8.9 instalado:

```bash
gradle -p android :app:assembleDebug --no-daemon
```

APK de depuración: `android/app/build/outputs/apk/debug/app-debug.apk`.

El workflow de Android compila el APK y prueba el arranque de la actividad y la carga del HTML local en un emulador Android 16 antes de publicar la descarga `android-latest`.

### Compilar Windows

```powershell
dotnet publish windows/ThermaBio.Windows.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:EnableCompressionInSingleFile=true -o windows/dist
```

### Compilar iOS/iPadOS

```bash
xcodebuild -project ios/ThermaBio.xcodeproj -scheme ThermaBio -configuration Release -sdk iphoneos CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CONFIGURATION_BUILD_DIR=build/ios build
```

### Estructura principal

- `public/assets/aistudio/`: HTML fuente de la interfaz interactiva.
- `public/`: versión web y núcleo térmico compartido.
- `bioprocess-core.js`, `balance-metabolico-core.js`: cálculos biológicos y balances.
- `android/`: actividad Android, HTML empaquetado y workflow de APK.
- `windows/`: aplicación WPF y vista WebView2.
- `ios/`: aplicación Swift con WKWebView.
- `scripts/sync-platforms.js`: adapta y sincroniza el HTML fuente en las plataformas.
- `test/`: pruebas de cálculo, integración y consistencia entre plataformas.

## Ayuda y errores

Si la aplicación se cierra o no abre, indica en un issue el modelo del dispositivo, la versión de Android y la versión de la APK. Para verificar la descarga, compara la versión con la que aparece en [GitHub Releases](https://github.com/eslaking289/serpentin-biorreactor/releases/tag/android-latest); los builds y sus registros están en [GitHub Actions](https://github.com/eslaking289/serpentin-biorreactor/actions).
