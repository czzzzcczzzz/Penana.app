import React, { useRef, useEffect, useState } from 'react';
import { View, Platform, ActivityIndicator, StatusBar as RNStatusBar, TouchableOpacity, Text, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { styled } from 'nativewind';
import { supabase } from '../lib/supabase'; // 💡 引入 supabase 獲取 userId
import i18n from '../i18n'; 

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ChatScreen() {
  const { prefill, visitorName } = useLocalSearchParams(); 
  const webViewRef = useRef<WebView>(null);
  const router = useRouter();
  const [userId, setUserId] = useState<string>('');
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  // 💡 新增：獲取當前用戶 ID
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    getUser();
  }, []);

  // 💡 在注入腳本中同步用戶資料與觸發事件
  const injectedJS = `
    (function() {
      var count = 0;
      var checkExist = setInterval(function() {
        count++;
        if (window.Tawk_API) {
          // 1. 同步用戶名與自定義屬性
          Tawk_API.setAttributes({
            'name': '${visitorName || i18n.t('guest')}',
            'userId': '${userId}' 
          }, function(e){});

          // 2. 只有當有預填需求時才自動展開與發送事件
          if ('${prefill || ""}' !== "") {
            Tawk_API.maximize();
            Tawk_API.addEvent('Travel request', { 
              'Details': '${prefill || ""}' 
            }, function(error) {
              if(!error) window.ReactNativeWebView.postMessage('sent_ok');
            });
          }

          clearInterval(checkExist);
        }
        if (count > 30) clearInterval(checkExist);
      }, 500);
    })();
    true;
  `;

  const onMessage = (event: any) => {
    if (event.nativeEvent.data === 'sent_ok') {
      Alert.alert(
        i18n.t('syncOk'), 
        i18n.t('syncMsg'), 
        [{ text: "OK" }]
      );
    }
  };

  // 💡 關鍵：在 URL 中加入 s1 參數 (Tawk.to 官方支持的外部 ID 接口)
  // 這樣 Webhook 才能識別這條對話屬於哪個 App 用戶
  const tawkUrl = `https://tawk.to/chat/69cfa5dcb90ed41c33a4aa5b/1jl9hvq1o?s1=${userId}&t=${Date.now()}`;

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* 自定義頂部導航欄 */}
      <StyledView 
        style={{ paddingTop: statusBarHeight }} 
        className="bg-white border-b border-gray-50 flex-row items-center justify-between px-5 py-4"
      >
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="w-10 h-10 items-center justify-center bg-gray-50 rounded-full"
        >
          <StyledText className="text-xl font-bold text-gray-400">←</StyledText>
        </TouchableOpacity>
        
        <StyledText className="text-lg font-black text-gray-900">
          {i18n.t('chatTitle')}
        </StyledText>
        
        <StyledView className="w-10" /> 
      </StyledView>
      
      {userId ? (
        <WebView 
          ref={webViewRef}
          source={{ uri: tawkUrl }} 
          onMessage={onMessage}
          onLoadEnd={() => {
            // 加載完成後注入 JS
            webViewRef.current?.injectJavaScript(injectedJS);
          }}
          style={{ flex: 1 }}
          startInLoadingState={true}
          renderLoading={() => (
            <ActivityIndicator color="#ef4444" size="large" style={{ flex: 1, backgroundColor: 'white' }} />
          )}
          domStorageEnabled={true}
          javaScriptEnabled={true}
          // 💡 允許圖片與文件上傳
          allowFileAccess={true}
          scalesPageToFit={true}
        />
      ) : (
        <StyledView className="flex-1 justify-center items-center">
          <ActivityIndicator color="#ef4444" />
        </StyledView>
      )}
    </StyledView>
  );
}