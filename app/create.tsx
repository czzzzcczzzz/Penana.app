import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform, FlatList, StatusBar as RNStatusBar, KeyboardAvoidingView } from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { getFlatDestinations } from './dataManager'; // 確保數據文件存在

const StyledView = styled(View);
const StyledText = styled(Text);

export default function CreatePlan() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  const allDestinations = useMemo(() => getFlatDestinations(), []);

  const filteredList = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return allDestinations.filter(item => 
      item.name.includes(searchQuery) || item.enName.toLowerCase().includes(query)
    ).slice(0, 20);
  }, [searchQuery]);

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ height: statusBarHeight }} />
      
      <KeyboardAvoidingView behavior="padding" className="flex-1 px-6">
        <TouchableOpacity onPress={() => router.back()} className="mt-4 mb-4">
          <StyledText className="text-2xl font-bold">←</StyledText>
        </TouchableOpacity>
        
        <StyledText className="text-3xl font-black text-gray-900">想去哪裡？</StyledText>
        
        <StyledView className="bg-gray-100 flex-row items-center px-5 py-4 rounded-[25px] my-6 border border-gray-50">
          <StyledText className="mr-3">🔍</StyledText>
          <TextInput 
            placeholder="搜尋城市、國家..." 
            className="flex-1 text-base font-bold text-gray-800"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </StyledView>

        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              className="py-5 border-b border-gray-50 flex-row justify-between items-center"
              onPress={() => router.push({ pathname: '/apply', params: { city: item.name } })}
            >
              <StyledView>
                <StyledText className="text-lg font-bold text-gray-800">{item.name}</StyledText>
                <StyledText className="text-gray-400 text-xs">{item.region}</StyledText>
              </StyledView>
              <StyledText className="text-gray-300">→</StyledText>
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => searchQuery.length > 0 && (
            <StyledText className="text-center text-gray-400 mt-10">未找到相關目的地</StyledText>
          )}
        />
      </KeyboardAvoidingView>
    </StyledView>
  );
}