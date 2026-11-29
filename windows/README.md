# ThermaBio Windows (WPF + WebView2)

Aplicación nativa de escritorio para Windows 10/11 que empaqueta la versión v12 del biorreactor sin conexión y se adapta dinámicamente al tamaño del monitor, escala DPI (Per-Monitor V2), cambio de tamaño, pantalla completa (`F11`) y tema claro/oscuro de la barra de título.

## Compilación local en Windows

Requisitos: `.NET 8 SDK` (`net8.0-windows`) y runtime Microsoft Edge WebView2 (incluido en Windows 11).

```powershell
dotnet publish windows/ThermaBio.Windows.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o windows/dist
```

Antes de compilar tras modificar la versión HTML fuente, ejecuta en la raíz:

```bash
node scripts/sync-platforms.js
```
