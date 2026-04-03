import React, { useRef } from 'react';
import { View, Platform, ActivityIndicator, StatusBar as RNStatusBar, TouchableOpacity, Text, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { styled } from 'nativewind';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ChatScreen() {
  const { prefill, visitorName } = useLocalSearchParams(); 
  const webViewRef = useRef<WebView>(null);
  const router = useRouter();
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  const injectedJS = `
    (function() {
      var count = 0;
      var checkExist = setInterval(function() {
        count++;
        if (window.Tawk_API && window.Tawk_API.onLoad) {
          // 同步用戶名
          Tawk_API.setAttributes({
            'name': '${visitorName || 'App訪客'}',
            'Last_Request': '${prefill || ""}'
          }, function(e){});

          Tawk_API.maximize();

          // 觸發紫色喇叭
          Tawk_API.addEvent('Travel request', { 
            'Details': '${prefill || ""}' 
          }, function(error) {
            if(!error) window.ReactNativeWebView.postMessage('sent_ok');
          });

          clearInterval(checkExist);
        }
        if (count > 20) clearInterval(checkExist);
      }, 500);
    })();
    true;
  `;

  const onMessage = (event: any) => {
    if (event.nativeEvent.data === 'sent_ok') {
      Alert.alert("需求已同步", "定制師已收到您的行程需求，請在下方對話框與我們聯繫。", [{ text: "好的" }]);
    }
  };

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <StyledView style={{ paddingTop: statusBarHeight }} className="bg-white border-b border-gray-100 flex-row items-center justify-between px-5 py-4">
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center bg-gray-50 rounded-full">
          <StyledText className="text-xl font-bold">←</StyledText>
        </TouchableOpacity>
        <StyledText className="text-lg font-black text-gray-900">專屬定制師</StyledText>
        <View className="w-10" /> 
      </StyledView>
      
      <WebView 
        ref={webViewRef}
        source={{ uri: `https://tawk.to/chat/69cfa5dcb90ed41c33a4aa5b/1jl9hvq1o?t=${Date.now()}` }} 
        onMessage={onMessage}
        onLoadEnd={() => {
          if (prefill) webViewRef.current?.injectJavaScript(injectedJS);
        }}
        injectedJavaScript={injectedJS}
        style={{ flex: 1 }}
        startInLoadingState={true}
        renderLoading={() => <ActivityIndicator color="#ef4444" size="large" style={{flex:1}} />}
        domStorageEnabled={true}
        javaScriptEnabled={true}
      />
    </StyledView>
  );
}