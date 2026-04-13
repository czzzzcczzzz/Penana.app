import React, { useRef } from 'react';
import { View, Platform, ActivityIndicator, StatusBar as RNStatusBar, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { Stack, useRouter } from 'expo-router';
import { styled } from 'nativewind';
import i18n from '../i18n'; // 💡 1. 引入 i18n

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ForgotPasswordScreen() {
  const webViewRef = useRef<WebView>(null);
  const router = useRouter();
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  // 注入腳本
  const injectedJS = `
    (function() {
      var count = 0;
      var checkExist = setInterval(function() {
        count++;
        if (window.Tawk_API && typeof window.Tawk_API.setAttributes === 'function') {
          
          // 💡 這裡傳給你的客服後台，建議用統一的英文標籤，方便你歸類
          Tawk_API.setAttributes({
            'Type': 'Password Reset',
            'Source': 'Forgot Password Page'
          }, function(e){});

          Tawk_API.maximize();
          Tawk_API.addEvent('Password_Reset_Help', {}, function(error) {});

          clearInterval(checkExist);
        }
        if (count > 40) clearInterval(checkExist); 
      }, 500);
    })();
    true;
  `;

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* 頂部導航欄 */}
      <StyledView 
        style={{ paddingTop: statusBarHeight }} 
        className="bg-white border-b border-gray-100 flex-row items-center justify-between px-5 py-4 shadow-sm"
      >
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center bg-gray-50 rounded-full">
          <StyledText className="text-xl font-bold text-gray-900">←</StyledText>
        </TouchableOpacity>
        {/* 💡 2. 替換標題 */}
        <StyledText className="text-lg font-black text-gray-900 tracking-tight">{i18n.t('forgotTitle')}</StyledText>
        <View className="w-10" /> 
      </StyledView>

      {/* 提示橫幅 */}
      <StyledView className="bg-orange-50 px-5 py-3 flex-row items-center">
        <StyledText className="text-xl mr-2">🔐</StyledText>
        {/* 💡 3. 替換提示語句 */}
        <StyledText className="text-orange-600 font-bold text-xs flex-1">
          {i18n.t('forgotNotice')}
        </StyledText>
      </StyledView>
      
      {/* Tawk.to WebView */}
      <WebView 
        ref={webViewRef}
        source={{ uri: `https://tawk.to/chat/69cfa5dcb90ed41c33a4aa5b/1jl9hvq1o?t=${Date.now()}` }}
        onLoadEnd={() => {
          webViewRef.current?.injectJavaScript(injectedJS);
        }}
        injectedJavaScript={injectedJS}
        style={{ flex: 1 }}
        startInLoadingState={true}
        renderLoading={() => (
          <StyledView className="absolute inset-0 items-center justify-center bg-white z-50">
            <ActivityIndicator color="#EF4444" size="large" />
            {/* 💡 4. 替換加載中的提示 */}
            <StyledText className="text-gray-400 mt-4 font-bold text-xs tracking-widest">{i18n.t('connecting')}</StyledText>
          </StyledView>
        )}
        domStorageEnabled={true}
        javaScriptEnabled={true}
      />
    </StyledView>
  );
}