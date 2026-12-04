using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Windows;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;

namespace ThermaBio.Windows;

public partial class MainWindow : Window
{
    private const string VirtualHost = "thermabio.local";
    private const string StartUrl = $"https://{VirtualHost}/serpentin-calc.html";
    private const int DwmaUseImmersiveDarkMode = 20;
    private const int DwmaCaptionColor = 35;

    private bool _isFullScreen;
    private WindowState _restoreState = WindowState.Normal;
    private WindowStyle _restoreStyle = WindowStyle.SingleBorderWindow;

    public MainWindow()
    {
        InitializeComponent();
        AdaptToCurrentScreen();
        Loaded += OnLoaded;
    }

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

    private void AdaptToCurrentScreen()
    {
        Rect workArea = SystemParameters.WorkArea;
        if (workArea.Width <= 1024 || workArea.Height <= 700)
        {
            Width = Math.Max(MinWidth, workArea.Width * 0.96);
            Height = Math.Max(MinHeight, workArea.Height * 0.94);
            Left = workArea.Left + (workArea.Width - Width) / 2.0;
            Top = workArea.Top + (workArea.Height - Height) / 2.0;
            WindowState = WindowState.Maximized;
            return;
        }

        Width = Math.Min(1440, Math.Max(MinWidth, workArea.Width * 0.88));
        Height = Math.Min(960, Math.Max(MinHeight, workArea.Height * 0.90));
        Left = workArea.Left + (workArea.Width - Width) / 2.0;
        Top = workArea.Top + (workArea.Height - Height) / 2.0;
    }

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        ApplyNativeTitleBarTheme(isLight: false);

        string userDataFolder = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "ThermaBio",
            "WebView2");

        CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
        await Browser.EnsureCoreWebView2Async(env);

        CoreWebView2 core = Browser.CoreWebView2;
        core.Settings.AreDefaultContextMenusEnabled = true;
        core.Settings.IsZoomControlEnabled = true;
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.AreDevToolsEnabled = false;

        string assetsDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "ThermaBio",
            "Assets");
        Directory.CreateDirectory(assetsDir);
        string htmlPath = Path.Combine(assetsDir, "serpentin-calc.html");
        using (Stream html = typeof(MainWindow).Assembly.GetManifestResourceStream(
                   "ThermaBio.Windows.Assets.serpentin-calc.html")
               ?? throw new InvalidOperationException("No se encontró la interfaz SERPENTÍN-CALC integrada."))
        using (FileStream output = File.Create(htmlPath))
        {
            await html.CopyToAsync(output);
        }
        core.SetVirtualHostNameToFolderMapping(
            VirtualHost,
            assetsDir,
            CoreWebView2HostResourceAccessKind.Allow);

        core.NavigationStarting += (_, args) =>
        {
            if (Uri.TryCreate(args.Uri, UriKind.Absolute, out Uri? uri))
            {
                bool allowed = string.Equals(uri.Host, VirtualHost, StringComparison.OrdinalIgnoreCase);
                if (!allowed)
                {
                    args.Cancel = true;
                }
            }
        };

        core.NewWindowRequested += (_, args) => args.Handled = true;
        core.WebMessageReceived += OnWebMessageReceived;
        core.Navigate(StartUrl);
    }

    private void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            using JsonDocument doc = JsonDocument.Parse(e.WebMessageAsJson);
            JsonElement root = doc.RootElement;
            if (!root.TryGetProperty("type", out JsonElement typeEl))
            {
                return;
            }

            string? kind = typeEl.GetString();
            if (kind == "theme" && root.TryGetProperty("theme", out JsonElement themeEl))
            {
                bool isLight = string.Equals(themeEl.GetString(), "light", StringComparison.OrdinalIgnoreCase);
                Dispatcher.Invoke(() => ApplyNativeTitleBarTheme(isLight));
            }
            else if (kind == "print")
            {
                Dispatcher.Invoke(() => Browser.CoreWebView2?.ShowPrintUI(CoreWebView2PrintDialogKind.Browser));
            }
            else if (kind == "savePdf" && root.TryGetProperty("base64", out JsonElement base64El))
            {
                string? b64 = base64El.GetString();
                string filename = root.TryGetProperty("filename", out JsonElement nameEl) && !string.IsNullOrWhiteSpace(nameEl.GetString())
                    ? Path.GetFileName(nameEl.GetString()!)
                    : "biorreactor-resultados.pdf";
                if (!string.IsNullOrEmpty(b64))
                {
                    byte[] pdfBytes = Convert.FromBase64String(b64);
                    Dispatcher.Invoke(() => SavePdfWithDialog(filename, pdfBytes));
                }
            }
        }
        catch
        {
            // Ignore malformed messages from web layer.
        }
    }

    private void SavePdfWithDialog(string defaultFilename, byte[] pdfBytes)
    {
        var dialog = new Microsoft.Win32.SaveFileDialog
        {
            Title = "Guardar resultados en PDF",
            Filter = "Archivo PDF (*.pdf)|*.pdf",
            DefaultExt = ".pdf",
            FileName = defaultFilename,
            InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments)
        };
        if (dialog.ShowDialog(this) == true)
        {
            File.WriteAllBytes(dialog.FileName, pdfBytes);
        }
    }

    private void ApplyNativeTitleBarTheme(bool isLight)
    {
        Color bg = isLight ? Color.FromRgb(230, 245, 236) : Color.FromRgb(5, 20, 13);
        Background = new SolidColorBrush(bg);
        Browser.DefaultBackgroundColor = System.Drawing.Color.FromArgb(255, bg.R, bg.G, bg.B);

        IntPtr hwnd = new WindowInteropHelper(this).Handle;
        if (hwnd == IntPtr.Zero)
        {
            return;
        }

        int useDark = isLight ? 0 : 1;
        _ = DwmSetWindowAttribute(hwnd, DwmaUseImmersiveDarkMode, ref useDark, sizeof(int));

        // COLORREF uses 0x00BBGGRR byte ordering.
        int captionColorRef = (bg.B << 16) | (bg.G << 8) | bg.R;
        _ = DwmSetWindowAttribute(hwnd, DwmaCaptionColor, ref captionColorRef, sizeof(int));
    }

    private void OnWindowKeyDown(object sender, KeyEventArgs e)
    {
        if (e.Key == Key.F11)
        {
            ToggleFullScreen();
            e.Handled = true;
        }
        else if (e.Key == Key.P && Keyboard.Modifiers.HasFlag(ModifierKeys.Control))
        {
            Browser.CoreWebView2?.ShowPrintUI(CoreWebView2PrintDialogKind.Browser);
            e.Handled = true;
        }
    }

    private void ToggleFullScreen()
    {
        if (!_isFullScreen)
        {
            _restoreState = WindowState;
            _restoreStyle = WindowStyle;
            WindowStyle = WindowStyle.None;
            WindowState = WindowState.Maximized;
            _isFullScreen = true;
        }
        else
        {
            WindowStyle = _restoreStyle;
            WindowState = _restoreState;
            _isFullScreen = false;
        }
    }
}
