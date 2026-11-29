import UIKit
import WebKit

private final class WeakScriptHandler: NSObject, WKScriptMessageHandler {
    private weak var delegate: WKScriptMessageHandler?

    init(_ delegate: WKScriptMessageHandler) {
        self.delegate = delegate
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(userContentController, didReceive: message)
    }
}

/// Hosts the offline v12 bioreactor app natively across iPhone and iPad screen sizes and safe areas.
final class BioreactorViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private static let darkBackground = UIColor(red: 5.0 / 255.0, green: 20.0 / 255.0, blue: 13.0 / 255.0, alpha: 1.0)
    private static let lightBackground = UIColor(red: 230.0 / 255.0, green: 245.0 / 255.0, blue: 236.0 / 255.0, alpha: 1.0)

    private var webView: WKWebView!
    private var appFileURL: URL?
    private var isLightTheme = false
    private var isPageLoaded = false

    override var preferredStatusBarStyle: UIStatusBarStyle {
        isLightTheme ? .darkContent : .lightContent
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.darkBackground

        let contentController = WKUserContentController()
        contentController.add(WeakScriptHandler(self), name: "thermabio")

        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        config.defaultWebpagePreferences.allowsContentJavaScript = true

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = Self.darkBackground
        webView.scrollView.backgroundColor = Self.darkBackground
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false
        view.addSubview(webView)

        if let htmlURL = Bundle.main.url(forResource: "biorreactor-v12", withExtension: "html", subdirectory: "Assets")
            ?? Bundle.main.url(forResource: "biorreactor-v12", withExtension: "html") {
            appFileURL = htmlURL
            webView.loadFileURL(htmlURL, allowingReadAccessTo: htmlURL.deletingLastPathComponent())
        }
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        pushSafeAreaInsets()
    }

    override func viewWillTransition(to size: CGSize, with coordinator: UIViewControllerTransitionCoordinator) {
        super.viewWillTransition(to: size, with: coordinator)
        coordinator.animate(alongsideTransition: nil) { [weak self] _ in
            self?.pushSafeAreaInsets()
        }
    }

    private func pushSafeAreaInsets() {
        guard isPageLoaded else { return }
        let insets = view.safeAreaInsets
        let js = String(
            format: "(function(){if(window.ThermaBioNative&&window.ThermaBioNative.setSafeInsets){window.ThermaBioNative.setSafeInsets(%.1f,%.1f,%.1f,%.1f);}})()",
            insets.top, insets.right, insets.bottom, insets.left
        )
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        isPageLoaded = true
        pushSafeAreaInsets()
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let targetURL = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }
        if let appFileURL, targetURL.standardizedFileURL == appFileURL.standardizedFileURL {
            decisionHandler(.allow)
        } else {
            decisionHandler(.cancel)
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let payload = message.body as? [String: Any],
              let type = payload["type"] as? String else {
            return
        }
        if type == "theme", let theme = payload["theme"] as? String {
            isLightTheme = (theme == "light")
            let bg = isLightTheme ? Self.lightBackground : Self.darkBackground
            view.backgroundColor = bg
            webView.backgroundColor = bg
            webView.scrollView.backgroundColor = bg
            setNeedsStatusBarAppearanceUpdate()
        } else if type == "print" {
            presentPrintSheet()
        } else if type == "savePdf",
                  let base64 = payload["base64"] as? String,
                  let data = Data(base64Encoded: base64) {
            let filename = (payload["filename"] as? String)?.trimmingCharacters(in: .whitespacesAndNewlines)
            presentPdfShareSheet(data: data, filename: (filename?.isEmpty == false ? filename! : "biorreactor-resultados.pdf"))
        }
    }

    private func presentPrintSheet() {
        let controller = UIPrintInteractionController.shared
        let info = UIPrintInfo(dictionary: nil)
        info.outputType = .general
        info.jobName = "Biorreactor con serpentín helicoidal"
        controller.printInfo = info
        controller.printFormatter = webView.viewPrintFormatter()
        controller.present(animated: true, completionHandler: nil)
    }

    private func presentPdfShareSheet(data: Data, filename: String) {
        let safeName = (filename as NSString).lastPathComponent
        let fileURL = FileManager.default.temporaryDirectory.appendingPathComponent(safeName)
        do {
            try data.write(to: fileURL, options: .atomic)
        } catch {
            return
        }
        let activity = UIActivityViewController(activityItems: [fileURL], applicationActivities: nil)
        if let popover = activity.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.minY + 60, width: 1, height: 1)
        }
        present(activity, animated: true, completionHandler: nil)
    }

    deinit {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "thermabio")
    }
}
