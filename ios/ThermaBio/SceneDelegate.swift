import UIKit

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(
        _ scene: UIScene,
        willConnectTo session: UISceneSession,
        options connectionOptions: UIScene.ConnectionOptions
    ) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.backgroundColor = UIColor(red: 5.0 / 255.0, green: 20.0 / 255.0, blue: 13.0 / 255.0, alpha: 1.0)
        window.rootViewController = BioreactorViewController()
        self.window = window
        window.makeKeyAndVisible()
    }
}
