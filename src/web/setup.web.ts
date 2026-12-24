import "./web.css"

import { colors } from "@/styles/colors"
import Checkbox from "expo-checkbox"
import { cssInterop } from "nativewind"
import Animated from "react-native-reanimated"
import { keepEscapeInApp } from "./keepEscapeInApp"

// Na web, o NativeWind só entende className nos componentes do React Native: os outros precisam ser
// registrados aqui, senão perdem o estilo.
cssInterop(Animated.View, { className: "style" })
cssInterop(Checkbox, { className: "style" })

document.body.style.backgroundColor = colors.background

keepEscapeInApp()
