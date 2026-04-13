import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, SafeAreaView, Platform, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { styled } from 'nativewind';
import { useRouter, Stack, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n'; 
import { supabase } from '../lib/supabase'; 

const StyledView = styled(View);
const StyledText = styled(Text);

export default function MarketingHome() {
  const router = useRouter();
  const [userName, setUserName] = useState(i18n.t('guest'));
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  // 1. 加載用戶數據與語言設定
  useFocusEffect(
    React.useCallback(() => {
      const loadUserData = async () => {
        try {
          const savedLang = await AsyncStorage.getItem('app_language');
          if (savedLang) i18n.locale = savedLang;

          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const name = await AsyncStorage.getItem('user_name');
            const avatar = await AsyncStorage.getItem('user_avatar');
            setUserName(name || user.email?.split('@')[0] || i18n.t('guest'));
            setUserAvatar(avatar);
          } else {
            setUserName(i18n.t('guest'));
            setUserAvatar(null);
          }
        } catch (e) {
          console.log('Load user data error:', e);
        }
      };
      loadUserData();
    }, [])
  );

  // 2. 監聽遠程消息紅點 (💡 核心修復邏輯)
  useEffect(() => {
    // 關鍵點 A: 使用隨機後綴，確保每次熱更新產生的頻道名稱都是唯一的，徹底避開「無法添加回調」錯誤
    const uniqueChannelName = `notif-${Math.random().toString(36).substring(7)}`;
    
    const channel = supabase
      .channel(uniqueChannelName)
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages' 
        },
        (payload) => {
          console.log('📬 收到新消息:', payload);
          setHasNewMessage(true);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`✅ 實時訂閱成功: ${uniqueChannelName}`);
        }
      });

    // 關鍵點 B: 卸載時執行清理，這是保證內存不洩漏的最後一道防線
    return () => {
      if (channel) {
        console.log(`🧹 正在移除舊頻道: ${uniqueChannelName}`);
        supabase.removeChannel(channel);
      }
    };
  }, []);

  // 3. 處理消息中心點擊
  const handleNotificationPress = () => {
    setHasNewMessage(false);
    router.push('/message');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <StyledView className="px-6 pb-40">
          
          {/* 1. 品牌頭部 */}
          <StyledView className="pt-10 mb-8 flex-row justify-between items-start">
            <StyledView className="flex-1">
              <StyledText className="text-4xl font-black text-gray-900 tracking-tighter">
                Penana<StyledText className="text-red-500">.</StyledText>
              </StyledText>
              <StyledText className="text-sm text-gray-400 font-bold tracking-widest mt-1 uppercase">
                {i18n.t('welcome')} {userName}
              </StyledText>
            </StyledView>

            <TouchableOpacity 
              onPress={handleNotificationPress}
              activeOpacity={0.7}
              className="bg-white w-12 h-12 rounded-2xl items-center justify-center shadow-sm border border-gray-100 relative"
            >
              <StyledText className="text-2xl">🔔</StyledText>
              {hasNewMessage && (
                <StyledView className="absolute top-3 right-3 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white" />
              )}
            </TouchableOpacity>
          </StyledView>

          {/* 2. 搜尋框 */}
          <TouchableOpacity 
            onPress={() => router.push('/create')}
            activeOpacity={0.8}
            className="bg-white px-5 py-4 rounded-3xl shadow-sm border border-gray-100 mb-8 flex-row items-center"
          >
            <StyledText className="mr-3 text-lg">🔍</StyledText>
            <StyledText className="text-gray-400 text-base">{i18n.t('searchPh')}</StyledText>
          </TouchableOpacity>

          {/* 3. 足跡 (Footprints) 橫向快捷入口 */}
          <StyledView className="mb-10">
            <StyledView className="flex-row justify-between items-end mb-4">
              <StyledText className="text-xl font-black text-gray-900">
                {i18n.t('tab2')}
              </StyledText>
              <TouchableOpacity onPress={() => router.push('/moments')}>
                <StyledText className="text-red-500 font-bold text-sm">{i18n.t('more')}</StyledText>
              </TouchableOpacity>
            </StyledView>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-2">
              {[
                'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
                'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
                'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05',
                'https://images.unsplash.com/photo-1441974231531-c6227db76b6e'
              ].map((img, i) => (
                <TouchableOpacity 
                  key={i} 
                  onPress={() => router.push('/moments')}
                  className="mx-2 w-20 h-20 rounded-[24px] overflow-hidden border-2 border-white shadow-sm"
                >
                  <Image source={{ uri: img }} className="w-full h-full" />
                </TouchableOpacity>
              ))}
              <TouchableOpacity 
                onPress={() => router.push('/moments')}
                className="mx-2 w-20 h-20 rounded-[24px] bg-gray-200 items-center justify-center border-2 border-dashed border-gray-300"
              >
                <StyledText className="text-2xl text-gray-400">+</StyledText>
              </TouchableOpacity>
            </ScrollView>
          </StyledView>

          {/* 4. 明星案例 */}
          <StyledView className="flex-row justify-between items-end mb-5">
            <StyledText className="text-xl font-black text-gray-900">{i18n.t('hotCase')}</StyledText>
          </StyledView>

          <TouchableOpacity 
            onPress={() => router.push({ pathname: '/details', params: { city: 'Hulunbuir' } })} 
            activeOpacity={0.9}
            className="bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-gray-200 border border-gray-50 mb-10"
          >
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b' }} 
              className="w-full h-56"
            />
            <StyledView className="p-7">
              <StyledView className="bg-teal-50 self-start px-3 py-1 rounded-full mb-3">
                <StyledText className="text-teal-600 text-[10px] font-black uppercase tracking-widest">TOP RATED CASE</StyledText>
              </StyledView>
              <StyledText className="text-2xl font-black text-gray-900 mb-2">{i18n.t('itineraryTitle')}</StyledText>
              <StyledText className="text-sm text-gray-500 mb-6 leading-5">{i18n.t('adv1')} · {i18n.t('adv2')}</StyledText>
              <StyledView className="bg-red-500 py-4 rounded-2xl items-center shadow-lg shadow-red-100">
                <StyledText className="text-white font-bold text-sm">{i18n.t('viewDetail')}</StyledText>
              </StyledView>
            </StyledView>
          </TouchableOpacity>

          {/* 5. 服務優勢 */}
          <StyledText className="text-xl font-black text-gray-900 mb-6">{i18n.t('whyUs')}</StyledText>
          <StyledView className="flex-row flex-wrap justify-between">
            {[ 
              {n: i18n.t('adv1'), i:'🗺️', d: i18n.t('desc1')}, 
              {n: i18n.t('adv2'), i:'🍲', d: i18n.t('desc2')}, 
              {n: i18n.t('adv3'), i:'🏨', d: i18n.t('desc3')}, 
              {n: i18n.t('adv4'), i:'📍', d: i18n.t('desc4')} 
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

      {/* 6. 底部導航欄 */}
      <StyledView 
        style={{ paddingBottom: Platform.OS === 'ios' ? 35 : 20 }}
        className="absolute bottom-0 w-full bg-white/95 border-t border-gray-100 flex-row justify-around pt-3 shadow-2xl"
      >
        <TouchableOpacity className="items-center" onPress={() => router.replace('/')}>
          <StyledText className="text-2xl mb-1">🏠</StyledText>
          <StyledText className="text-[10px] font-black text-red-500">{i18n.t('tab1')}</StyledText>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center" onPress={() => router.push('/moments')}>
          <StyledText className="text-2xl mb-1 text-gray-300">🐾</StyledText>
          <StyledText className="text-[10px] font-bold text-gray-400">{i18n.t('tab2')}</StyledText>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => router.push('/create')} className="items-center">
          <StyledView className="w-14 h-14 bg-red-500 rounded-full items-center justify-center -mt-10 shadow-lg shadow-red-200 border-[6px] border-gray-50">
            <StyledText className="text-white text-xl font-bold">＋</StyledText>
          </StyledView>
          <StyledText className="text-[10px] font-bold text-gray-400 mt-1">{i18n.t('tab3')}</StyledText>
        </TouchableOpacity>

        <TouchableOpacity className="items-center" onPress={() => router.push('/chat')}>
          <StyledText className="text-2xl mb-1 text-gray-800">💬</StyledText>
          <StyledText className="text-[10px] font-black text-gray-800 uppercase">{i18n.t('tab4')}</StyledText>
        </TouchableOpacity>

        <TouchableOpacity className="items-center" onPress={async () => {
          const { data: { user } } = await supabase.auth.getUser();
          user ? router.push('/profile') : router.push('/login');
        }}>
          {userAvatar ? (
            <Image source={{ uri: userAvatar }} className="w-7 h-7 rounded-full mb-1" />
          ) : (
            <StyledText className="text-2xl mb-1 text-gray-300">👤</StyledText>
          )}
          <StyledText className="text-[10px] font-bold text-gray-400">{i18n.t('tab5')}</StyledText>
        </TouchableOpacity>
      </StyledView>

    </SafeAreaView>
  );
}