import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { styled } from 'nativewind';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage'; // 導入存儲

const StyledView = styled(View);
const StyledText = styled(Text);

export default function MarketingHome() {
  const router = useRouter();
  const [userName, setUserName] = useState('旅行者');

  // 每次回到首頁時，刷新用戶名（實現登錄同步）
  useEffect(() => {
    const fetchUser = async () => {
      const name = await AsyncStorage.getItem('user_name');
      if (name) setUserName(name);
    };
    fetchUser();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <StyledView className="px-6 pb-40">
          
          {/* 1. 品牌頭部 - 加入動態歡迎語 */}
          <StyledView className="pt-10 mb-8">
            <StyledText className="text-4xl font-black text-gray-900 tracking-tighter">
              Penana<StyledText className="text-red-500">.</StyledText>
            </StyledText>
            <StyledText className="text-sm text-gray-400 font-bold tracking-widest mt-1 uppercase">
              你好，{userName} · 專業私人定制
            </StyledText>
          </StyledView>

          {/* 2. 搜尋框按鈕 */}
          <TouchableOpacity 
            onPress={() => router.push('/create')}
            activeOpacity={0.8}
            className="bg-white px-5 py-4 rounded-3xl shadow-sm border border-gray-100 mb-10 flex-row items-center"
          >
            <StyledText className="mr-3 text-lg">🔍</StyledText>
            <StyledText className="text-gray-400 text-base">輸入目的地，開啟專屬行程</StyledText>
          </TouchableOpacity>

{/* 3. 明星案例 (點擊進入詳情頁 /details) */}
          <StyledView className="flex-row justify-between items-end mb-5">
            <StyledText className="text-xl font-black text-gray-900">熱門定制案例</StyledText>
            <TouchableOpacity><StyledText className="text-gray-400 font-bold text-sm">更多案例</StyledText></TouchableOpacity>
          </StyledView>

          <TouchableOpacity 
            // 💡 這裡改成跳轉到 /details，把目的地和標題當作參數傳過去
            onPress={() => router.push({ 
              pathname: '/details', 
              params: { 
                city: '呼倫貝爾',
                title: '呼倫貝爾 + 哈爾濱深度遊',
                desc: '精選 74 個地點 · 全程落地自駕方案'
              } 
            })} 
            activeOpacity={0.9}
            className="bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-gray-200 border border-gray-50 mb-10"
          >
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200' }} 
              className="w-full h-56"
            />
            <StyledView className="p-7">
              <StyledView className="bg-teal-50 self-start px-3 py-1 rounded-full mb-3">
                <StyledText className="text-teal-600 text-[10px] font-black uppercase tracking-widest">TOP RATED CASE</StyledText>
              </StyledView>
              <StyledText className="text-2xl font-black text-gray-900 mb-2">呼倫貝爾 + 哈爾濱深度遊</StyledText>
              <StyledText className="text-sm text-gray-500 mb-6 leading-5">
                精選 74 個地點 · 全程落地自駕方案{"\n"}
                帶你深入馴鹿部落，體驗極致俄式風情
              </StyledText>
              
              <StyledView className="bg-red-500 py-4 rounded-2xl items-center shadow-lg shadow-red-100">
                <StyledText className="text-white font-bold text-sm">點擊查看此方案詳情</StyledText>
              </StyledView>
            </StyledView>
          </TouchableOpacity>

          {/* 4. 服務優勢展示 */}
          <StyledText className="text-xl font-black text-gray-900 mb-6">為什麼選擇 Penana</StyledText>
          <StyledView className="flex-row flex-wrap justify-between">
            {[ 
              {n:'1對1深度定制',i:'🗺️',d:'拒絕千篇一律'}, 
              {n:'本地吃貨雷達',i:'🍲',d:'避開網紅商業店'}, 
              {n:'酒店底價預訂',i:'🏨',d:'幫你省下20%'}, 
              {n:'全程地圖導航',i:'📍',d:'手機App隨時看'} 
            ].map((item, idx) => (
              <StyledView key={idx} className="w-[48%] bg-white p-5 rounded-3xl mb-4 border border-gray-100 shadow-sm">
                <StyledText className="text-3xl mb-3">{item.i}</StyledText>
                <StyledText className="text-sm font-black text-gray-800 mb-1">{item.n}</StyledText>
                <StyledText className="text-[10px] text-gray-400 font-bold">{item.d}</StyledText>
              </StyledView>
            ))}
          </StyledView>

        </StyledView>
      </ScrollView>

      {/* 5. 完整的底部導航欄 (邏輯對齊) */}
      <StyledView 
        style={{ paddingBottom: Platform.OS === 'ios' ? 35 : 20 }}
        className="absolute bottom-0 w-full bg-white/95 border-t border-gray-100 flex-row justify-around pt-3 shadow-2xl"
      >
        <TouchableOpacity className="items-center" onPress={() => router.replace('/')}>
          <StyledText className="text-2xl mb-1">🏠</StyledText>
          <StyledText className="text-[10px] font-black text-red-500">探索</StyledText>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center">
          <StyledText className="text-2xl mb-1 text-gray-300">📁</StyledText>
          <StyledText className="text-[10px] font-bold text-gray-400">作品</StyledText>
        </TouchableOpacity>
        
        {/* 中間大按鈕：開啟定制 */}
        <TouchableOpacity 
          onPress={() => router.push('/create')}
          className="items-center"
        >
          <StyledView className="w-14 h-14 bg-red-500 rounded-full items-center justify-center -mt-10 shadow-lg shadow-red-200 border-[6px] border-gray-50">
            <StyledText className="text-white text-xl font-bold">＋</StyledText>
          </StyledView>
          <StyledText className="text-[10px] font-bold text-gray-400 mt-1">開始定制</StyledText>
        </TouchableOpacity>

        {/* 定制師按鈕：對接 chat.tsx */}
        <TouchableOpacity 
          className="items-center"
          onPress={() => router.push('/chat')}
        >
          <StyledText className="text-2xl mb-1 text-gray-800">💬</StyledText>
          <StyledText className="text-[10px] font-black text-gray-800 uppercase">定制師</StyledText>
        </TouchableOpacity>

        {/* 我的按鈕：對接 profile.tsx */}
        <TouchableOpacity 
          className="items-center"
          onPress={() => router.push('/profile')}
        >
          <StyledText className="text-2xl mb-1 text-gray-300">👤</StyledText>
          <StyledText className="text-[10px] font-bold text-gray-400">我的</StyledText>
        </TouchableOpacity>
      </StyledView>

    </SafeAreaView>
  );
}