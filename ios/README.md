# ThermaBio iOS & iPadOS (Swift / WKWebView)

Aplicación nativa universal para iPhone y iPad (`iOS 15+`) que ejecuta la versión v12 del biorreactor sin conexión y se adapta a cada tamaño de pantalla, orientación, isla dinámica/notch (`safeAreaInsets`) y multitarea Split View/Slide Over en iPad.

## Compilación en macOS / Xcode

1. Abre `ios/ThermaBio.xcodeproj` en Xcode 15+.
2. Selecciona un equipo de firma en **Signing & Capabilities**.
3. Compila para tu iPhone/iPad o simulador (`Cmd + R`).

Antes de compilar tras modificar la versión HTML fuente, ejecuta en la raíz:

```bash
node scripts/sync-platforms.js
```
