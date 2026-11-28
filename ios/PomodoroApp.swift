import SwiftUI
import WebKit

@main
struct PomodoroApp: App {
    var body: some Scene {
        WindowGroup {
            TimerView()
                .preferredColorScheme(.dark)
        }
    }
}

private struct TimerView: UIViewRepresentable {
    func makeCoordinator() -> LocalPages { LocalPages() }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        let coordinator = context.coordinator
        let controller = configuration.userContentController
        controller.add(coordinator, name: LocalPages.channel)
        coordinator.installStorage(in: controller)
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 25/255, green: 24/255, blue: 25/255, alpha: 1)
        view.navigationDelegate = coordinator
        if let home = coordinator.page(named: "Pomodoro") {
            view.loadFileURL(home, allowingReadAccessTo: home.deletingLastPathComponent())
        }
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: LocalPages) {
        view.configuration.userContentController.removeScriptMessageHandler(forName: LocalPages.channel)
    }
}

@MainActor
private final class LocalPages: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
    static let channel = "pomodoroStorage"
    private let stateKey = "localTimerSettings"
    private let keys: Set<String> = ["pomodoro-zh-v1", "pomodoro-language"]

    func page(named name: String) -> URL? {
        Bundle.main.url(forResource: name, withExtension: "html", subdirectory: "Assets")
    }

    func installStorage(in controller: WKUserContentController) {
        // Keep timer state in UserDefaults so both bundled HTML pages share it.
        let state = UserDefaults.standard.dictionary(forKey: stateKey) ?? [:]
        guard let data = try? JSONSerialization.data(withJSONObject: state) else { return }
        let json = String(decoding: data, as: UTF8.self)
        let script = """
        (() => {
            const values = \(json);
            window.pomodoroStorage = {
                getItem: key => values[key] ?? null,
                setItem: (key, value) => {
                    values[key] = value;
                    window.webkit.messageHandlers.pomodoroStorage.postMessage({ key, value });
                }
            };
        })();
        """
        controller.removeAllUserScripts()
        controller.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              isLocalPage(message.frameInfo.request.url),
              let payload = message.body as? [String: String],
              let key = payload["key"], keys.contains(key),
              let value = payload["value"], value.utf8.count <= 4096
        else { return }
        var state = UserDefaults.standard.dictionary(forKey: stateKey) ?? [:]
        state[key] = value
        UserDefaults.standard.set(state, forKey: stateKey)
        installStorage(in: controller)
    }

    private func isLocalPage(_ url: URL?) -> Bool {
        guard let url, url.isFileURL else { return false }
        return ["Pomodoro", "Guide"].contains { page(named: $0)?.standardizedFileURL == url.standardizedFileURL }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        if isLocalPage(action.request.url) {
            return .allow
        }
        if action.navigationType == .linkActivated, let url = action.request.url, url.scheme == "https" {
            await UIApplication.shared.open(url)
        }
        return .cancel
    }
}
