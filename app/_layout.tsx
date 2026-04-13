import { Stack } from "expo-router";
import { Platform } from "react-native";
import { useEffect } from "react";

export default function RootLayout() {
  useEffect(() => {
    // 💡 只有在不是 Expo Go 的環境下，或者只在開發本地通知時執行
    // 如果你只是想消掉錯誤，暫時不要在頂部 import * as Notifications
    async function setupNotifications() {
       if (Platform.OS === 'android' && __DEV__) {
         console.warn("提醒：SDK 53 在 Expo Go 中不支持遠程推送，請忽略此警告或使用 Dev Build");
       }
    }
    setupNotifications();
  }, []);

  return <Stack />;
}