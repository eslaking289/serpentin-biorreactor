# Biorreactor con serpentín helicoidal

Aplicación multiplataforma (**Web, Windows, Android e iOS/iPadOS**) basada en el modelo interactivo 3D **v12** (`public/assets/aistudio/BiorreactorSerpentinHelicoidal_v12_ca4cfa09.html`). Funciona 100 % sin conexión, se adapta automáticamente al tamaño de pantalla y orientación de cada dispositivo e incluye exportación directa a **PDF con imagen copia del biorreactor en su estado final**.

## Descarga automática (APK y EXE)

Haz clic en cualquiera de los enlaces para iniciar la descarga directa del paquete compilado más reciente desde GitHub Releases (compilado y actualizado automáticamente por GitHub Actions en cada cambio publicado en `main`):

- **Android (.apk · v2.1.1):** [Descargar ThermaBio-Android.apk](https://github.com/eslaking289/serpentin-biorreactor/releases/download/android-latest/ThermaBio-Android.apk)
- **Windows x64 (.exe · v2.1.0):** [Descargar ThermaBio-Windows-x64.exe](https://github.com/eslaking289/serpentin-biorreactor/releases/download/windows-latest/ThermaBio-Windows-x64.exe)
- **Todas las versiones y artefactos CI (incluyendo iOS):** [Ver GitHub Releases](https://github.com/eslaking289/serpentin-biorreactor/releases) · [Ver compilaciones en GitHub Actions](https://github.com/eslaking289/serpentin-biorreactor/actions)

> Si acabas de subir cambios al repositorio, espera ~1–3 minutos a que terminen los workflows **Build ThermaBio Android APK** y **Build ThermaBio Windows EXE** para que la nueva compilación quede publicada en los enlaces directos.

## Instalar

### Android (`.apk`)
1. Pulsa **Descargar ThermaBio-Android.apk** desde tu teléfono o tablet Android.
2. Abre el archivo descargado y autoriza la instalación desde fuentes desconocidas si el sistema lo solicita.

### Windows (`.exe`)
1. Haz clic en **Descargar ThermaBio-Windows-x64.exe** en tu PC con Windows 10 u 11 (64 bits).
2. Ejecuta `ThermaBio-Windows-x64.exe` directamente (archivo autocontenido; si Windows SmartScreen muestra aviso de editor desconocido, elige **Más información → Ejecutar de todas formas**).

## Arquitectura y sincronización

- **Web / núcleo compartido:** `public/index.html` (sincronizado desde el HTML v12 mediante `lib/adapt-v12.js`, `lib/pdf-report.js` y `scripts/sync-platforms.js`).
- **Android (`android/`):** `MainActivity.java` carga `android/app/src/main/assets/biorreactor-v12.html` sin conexión en `WebView`, inyecta márgenes seguros (`safe-area`), sincroniza tema/impresión y guarda el PDF con el selector nativo del sistema (`ACTION_CREATE_DOCUMENT`).
- **Windows (`windows/`):** app WPF + WebView2 (`MainWindow.xaml.cs`) con `windows/Assets/biorreactor-v12.html`, soporte DPI Per-Monitor V2, pantalla completa (`F11`) y guardado nativo de PDF (`SaveFileDialog`).
- **iOS / iPadOS (`ios/`):** `BioreactorViewController.swift` con `WKWebView`, `ios/ThermaBio/Assets/biorreactor-v12.html` y hoja nativa para compartir/guardar PDF (`UIActivityViewController`).

Para resincronizar todas las plataformas tras editar la fuente:

```bash
npm run sync
npm test
```

## Compilar localmente

### Android (`.apk`)
Requisitos: JDK 17, Android SDK 35 y Gradle 8.9.

```powershell
cd android
gradle --no-daemon assembleDebug
```

El APK se genera en `android/app/build/outputs/apk/debug/app-debug.apk`.

### Windows (`.exe`)
Requisitos: `.NET 8 SDK` (`net8.0-windows`) y runtime Microsoft Edge WebView2.

```powershell
dotnet publish windows/ThermaBio.Windows.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:EnableCompressionInSingleFile=true -o windows/dist
```

El ejecutable se genera en `windows/dist/ThermaBio.exe`.

### iOS / iPadOS (`.app`)
Requisitos: macOS con Xcode.

```bash
xcodebuild -project ios/ThermaBio.xcodeproj -scheme ThermaBio -configuration Release -sdk iphoneos CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CONFIGURATION_BUILD_DIR=build/ios build
```
