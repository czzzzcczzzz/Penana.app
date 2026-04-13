import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator, Image, Dimensions } from 'react-native';
import { styled } from 'nativewind';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';

const StyledView = styled(View);
const StyledText = styled(Text);
const { width } = Dimensions.get('window');

export default function PayScreen() {
  const router = useRouter();
  // 💡 接收從 OrdersScreen 傳過來的參數
  const { id, amount, city } = useLocalSearchParams(); 
  const [loading, setLoading] = useState(false);

  const handleConfirmPayment = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // 💡 核心邏輯：將數據庫中的訂單狀態更新為 under_review (核實中)
      const { error } = await supabase
        .from('Penana')
        .update({ status: 'under_review' })
        .eq('id', id);

      if (error) throw error;

      // 💡 提示用戶並跳轉回訂單列表，狀態會因為 useFocusEffect 自動刷新
      Alert.alert(
        "提交成功", 
        "定制師 Joey 正在為您核實支付情況，請耐心等待。", 
        [{ text: "OK", onPress: () => router.replace('/orders') }]
      );
    } catch (e: any) {
      console.error("Update Error:", e.message);
      Alert.alert("提交失敗", "網絡似乎有點問題，請重試");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Stack.Screen options={{ 
        title: '支付確認', 
        headerShown: true,
        headerBackTitle: '返回'
      }} />
      
      <StyledView className="flex-1 px-6 pt-10 items-center">
        {/* 標題區域 */}
        <StyledText className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-2">
          Payment for
        </StyledText>
        <StyledText className="text-3xl font-black text-gray-900 mb-8 text-center">
          {city} 專屬定制方案
        </StyledText>

        {/* 支付卡片容器 */}
        <StyledView className="bg-white w-full rounded-[40px] p-8 items-center shadow-xl shadow-gray-200 mb-10">
          <StyledText className="text-gray-400 font-bold mb-2">需支付金額</StyledText>
          <StyledView className="flex-row items-end mb-8">
            <StyledText className="text-3xl font-black text-red-500 mb-1 mr-1">¥</StyledText>
            <StyledText className="text-6xl font-black text-red-500">{amount}</StyledText>
          </StyledView>

          {/* 💡 收款碼圖片區域 */}
          <StyledView 
            className="bg-gray-50 rounded-3xl items-center justify-center mb-6 overflow-hidden border border-gray-100"
            style={{ width: width * 0.6, height: width * 0.6 }} // 動態適配屏幕寬度的 60%
          >
            <Image 
              source={require('../assets/images/pay.jpg')} 
              className="w-full h-full"
              resizeMode="contain"
            />
          </StyledView>
          
          <StyledText className="text-gray-500 text-[11px] text-center leading-5 font-bold px-4">
            請使用微信掃描上方二維碼進行支付{"\n"}支付完成後請點擊下方按鈕驗證
          </StyledText>
        </StyledView>

        {/* 確認支付按鈕 */}
        <TouchableOpacity 
          onPress={handleConfirmPayment}
          disabled={loading}
          activeOpacity={0.8}
          className={`w-full py-6 rounded-full shadow-lg items-center ${
            loading ? 'bg-gray-300' : 'bg-[#07C160]' // 使用微信綠色
          }`}
          style={!loading && { shadowColor: '#07C160', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20 }}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <StyledText className="text-white font-black text-lg tracking-widest">
              我已完成支付
            </StyledText>
          )}
        </TouchableOpacity>

        {/* 返回按鈕 */}
        <TouchableOpacity onPress={() => router.back()} className="mt-8 mb-10">
          <StyledText className="text-gray-400 font-bold">← 返回修改</StyledText>
        </TouchableOpacity>

      </StyledView>
    </SafeAreaView>
  );
}