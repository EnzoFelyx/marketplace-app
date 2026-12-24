const path = require("path")
const { getDefaultConfig } = require("expo/metro-config")
const { withNativeWind } = require("nativewind/metro")

const config = getDefaultConfig(__dirname)

const webFile = (file) => path.join(__dirname, "src/web", file)

const WEB_MODULES = {
    "@react-native-async-storage/async-storage": webFile("asyncStorage.ts"),
    "@gorhom/bottom-sheet": webFile("bottomSheet.tsx"),
    "@expo/vector-icons": webFile("vectorIcons.ts"),
}
const EXPO_STACK_VIEW = path.join("native-stack", "views", "NativeStackView.js")

// Só na web (demonstração do portfólio): o que é nativo troca de arquivo aqui, e as telas continuam as mesmas.
config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (platform !== "web") return context.resolveRequest(context, moduleName, platform)

    if (WEB_MODULES[moduleName]) {
        return { type: "sourceFile", filePath: WEB_MODULES[moduleName] }
    }

    const resolved = context.resolveRequest(context, moduleName, platform)
    // A pilha do Expo Router não tem animação no navegador.
    if (resolved.type === "sourceFile" && resolved.filePath.endsWith(EXPO_STACK_VIEW)) {
        return { type: "sourceFile", filePath: webFile("navigation/NativeStackView.tsx") }
    }
    return resolved
}

module.exports = withNativeWind(config, { input: "./src/styles/global.css" })
