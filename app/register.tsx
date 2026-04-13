import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';
import i18n from '../i18n'; // 💡 1. 引入 i18n

const StyledView = styled(View);
const StyledText = styled(Text);

export default function RegisterScreen() {
  const router = useRouter();
  const [account, setAccount] = useState(''); // 手機號或郵箱
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // 💡 2. 使用 i18n 替換校驗提示
    if (!account || password.length < 6) {
      Alert.alert(i18n.t('alertTitle'), "Please enter a valid account and password (min 6 chars)");
      return;
    }

    setLoading(true);
    
    // 💡 核心邏輯：識別手機號並轉化
    let finalEmail = account;
    const isPhone = /^\d+$/.test(account); 
    if (isPhone) {
      if (account.length !== 11) {
        Alert.alert(i18n.t('alertTitle'), "Please enter a valid 11-digit phone number");
        setLoading(false);
        return;
      }
      finalEmail = `${account}@penana.com`;
    }

    const { error } = await supabase.auth.signUp({
      email: finalEmail,
      password: password,
    });

    if (error) {
      Alert.alert(i18n.t('alertTitle'), error.message);
    } else {
      // 💡 3. 替換註冊成功提示
      Alert.alert(i18n.t('syncOk'), "Account Created Successfully!", [
        { text: i18n.t('loginBtn'), onPress: () => router.replace('/login') }
      ]);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-8 justify-center">
      <Stack.Screen options={{ headerShown: false }} />
      <StyledView className="mb-10">
        {/* 💡 4. 替換標題與副標題 */}
        <StyledText className="text-4xl font-black text-gray-900">{i18n.t('registerTitle')}</StyledText>
        <StyledText className="text-gray-400 font-bold mt-2 tracking-widest">{i18n.t('regSub')}</StyledText>
      </StyledView>

      <StyledView className="space-y-4">
        <TextInput 
          placeholder={i18n.t('accountPh')} // 💡 5. 替換 Placeholder
          keyboardType="email-address"
          className="bg-gray-50 p-6 rounded-[30px] font-bold text-gray-800"
          value={account}
          onChangeText={setAccount}
          autoCapitalize="none"
        />
        <TextInput 
          placeholder={i18n.t('passPh')} // 💡 6. 替換 Placeholder
          secureTextEntry 
          className="bg-gray-50 p-6 rounded-[30px] font-bold text-gray-800"
          value={password}
          onChangeText={setPassword}
        />
      </StyledView>

      <TouchableOpacity onPress={handleRegister} disabled={loading} className="bg-gray-900 py-6 rounded-full mt-10 items-center">
        {loading ? <ActivityIndicator color="white" /> : <StyledText className="text-white font-black text-lg">{i18n.t('regBtn')}</StyledText>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} className="mt-8 items-center">
        <StyledText className="text-gray-400 font-bold">← {i18n.t('back')}</StyledText>
      </TouchableOpacity>
    </SafeAreaView>
  );
}