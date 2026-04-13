import React, { useMemo, useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, Platform, 
  FlatList, StatusBar as RNStatusBar, KeyboardAvoidingView, 
  Keyboard 
} from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { getFlatDestinations } from './dataManager'; 
import i18n from '../i18n'; 
import { s2t } from 'chinese-s2t'; // 💡 引入繁簡轉換工具

const StyledView = styled(View);
const StyledText = styled(Text);

export default function CreatePlan() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  // 1. 獲取扁平化數據
  const allDestinations = useMemo(() => getFlatDestinations(), []);

  // 2. 核心搜尋與多語言顯示邏輯
  const filteredList = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    return allDestinations
      .filter(item => {
        // 💡 搜尋邏輯：支持簡體和英文同時搜尋
        return (
          (item.zhHans && item.zhHans.toLowerCase().includes(query)) ||
          (item.enName && item.enName.toLowerCase().includes(query))
        );
      })
      .map(item => {
        // 💡 智慧顯示邏輯：根據當前語言環境決定
        let displayName = item.enName; // 預設顯示英文

        if (i18n.locale === 'zh-Hans') {
          // 簡體環境：直接顯示數據庫簡體
          displayName = item.zhHans;
        } else if (i18n.locale === 'zh') {
          // 繁體環境：將數據庫簡體轉為繁體
          displayName = s2t(item.zhHans);
        } else {
          // 英文、日文、韓文環境：顯示英文
          displayName = item.enName;
        }

        return { ...item, displayName };
      })
      .slice(0, 20); // 性能優化
  }, [searchQuery, i18n.locale]);

  const handleSelectCity = (cityName: string) => {
    Keyboard.dismiss();
    setTimeout(() => {
      router.push({
        pathname: "/apply",
        params: { city: cityName }
      });
    }, 100);
  };

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ height: statusBarHeight }} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        className="flex-1 px-6"
      >
        {/* 返回按鈕 */}
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="mt-4 mb-4 w-10 h-10 items-center justify-center -ml-2"
        >
          <StyledText className="text-2xl font-bold text-gray-900">←</StyledText>
        </TouchableOpacity>
        
        {/* 標題 */}
        <StyledText className="text-3xl font-black text-gray-900">
          {i18n.t('whereTo')}
        </StyledText>
        
        {/* 搜尋框 */}
        <StyledView className="bg-gray-100 flex-row items-center px-5 py-4 rounded-[25px] my-6 border border-gray-50">
          <StyledText className="mr-3 text-lg">🔍</StyledText>
          <TextInput 
            placeholder={i18n.t('cityPh')} 
            className="flex-1 text-base font-bold text-gray-800"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
            autoFocus
            clearButtonMode="while-editing"
            returnKeyType="search"
          />
        </StyledView>

        {/* 城市列表 */}
        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity 
              className="py-5 border-b border-gray-50 flex-row justify-between items-center active:opacity-60"
              onPress={() => handleSelectCity(item.displayName)}
            >
              <StyledView className="flex-1">
                <StyledText className="text-lg font-bold text-gray-800">
                  {item.displayName}
                </StyledText>
                <StyledText className="text-gray-400 text-[10px] font-black uppercase mt-1 tracking-widest">
                  {i18n.locale.startsWith('zh') ? s2t(item.region) : item.region}
                </StyledText>
              </StyledView>
              <StyledText className="text-gray-300 text-xl">→</StyledText>
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => searchQuery.length > 0 && (
            <StyledText className="text-center text-gray-400 mt-10 font-bold">
              {i18n.t('noResult')}
            </StyledText>
          )}
        />
      </KeyboardAvoidingView>
    </StyledView>
  );
}