import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { styled } from 'nativewind';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ProfileScreen() {
  const [userName, setUserName] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [inputName, setInputName] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('user_name').then(val => {
      if (val) { setUserName(val); setIsLoggedIn(true); }
    });
  }, []);

  const handleLogin = async () => {
    if (!inputName.trim()) return Alert.alert("提示", "請輸入稱呼");
    await AsyncStorage.setItem('user_name', inputName);
    setUserName(inputName);
    setIsLoggedIn(true);
  };

  return (
    <StyledView className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        <StyledView className="bg-red-500 h-60 absolute w-full" />
        <StyledView className="px-6 pt-24">
          <StyledView className="bg-white rounded-[40px] p-8 shadow-xl items-center">
            <StyledText className="text-4xl mb-4">{isLoggedIn ? '🌍' : '👤'}</StyledText>
            {isLoggedIn ? (
              <>
                <StyledText className="text-2xl font-black">{userName}</StyledText>
                <TouchableOpacity onPress={async () => { await AsyncStorage.clear(); setIsLoggedIn(false); }} className="mt-4">
                  <StyledText className="text-red-400 font-bold">退出登錄</StyledText>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput 
                  placeholder="輸入您的稱呼" 
                  className="bg-gray-50 w-full p-4 rounded-2xl mb-4 text-center font-bold"
                  value={inputName}
                  onChangeText={setInputName}
                />
                <TouchableOpacity onPress={handleLogin} className="bg-gray-900 w-full py-4 rounded-2xl shadow-lg">
                  <StyledText className="text-white text-center font-black">立即登錄</StyledText>
                </TouchableOpacity>
              </>
            )}
          </StyledView>
        </StyledView>
      </ScrollView>
    </StyledView>
  );
}