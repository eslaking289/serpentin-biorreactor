# ThermaBio Windows (WPF + WebView2)

Aplicación nativa de escritorio para Windows 10/11 que empaqueta la versión v12 del biorreactor sin conexión y se adapta dinámicamente al tamaño del monitor, escala DPI (Per-Monitor V2), cambio de tamaño, pantalla completa (`F11`) y tema claro/oscuro de la barra de título.

## Compilación local en Windows

Requisitos: `.NET 8 SDK` (`net8.0-windows`) y runtime Microsoft Edge WebView2 (incluido en Windows 11).

```powershell
dotnet publish windows/ThermaBio.Windows.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o windows/dist
```

La fuente compartida de SERPENTÍN-CALC es `public/assets/serpentin-calc.html`. Antes de compilar después de cambiarla, sincroniza las copias de plataforma y ejecuta las verificaciones desde la raíz:

```bash
npm run build
```

La publicación de un solo archivo integra el HTML; no requiere una carpeta `Assets` junto al ejecutable.
