import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n'; // 💡 1. 引入 i18n

const StyledView = styled(View);
const StyledText = styled(Text);

export default function LoginScreen() {
  const router = useRouter();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // 💡 使用 i18n 替換彈窗文字
    if (!account || !password) return Alert.alert(i18n.t('alertTitle'), i18n.t('budgetAlert'));
    setLoading(true);

    let finalEmail = account;
    if (/^\d+$/.test(account)) {
      finalEmail = `${account}@penana.com`;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: finalEmail,
      password: password,
    });

    if (error) {
      // 💡 登錄失敗的提示
      Alert.alert(i18n.t('alertTitle'), "Login Failed: Check account or password");
    } else {
      const displayName = account.includes('@') ? account.split('@')[0] : account;
      await AsyncStorage.setItem('user_name', displayName);
      router.replace('/'); 
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-8 justify-center">
      <Stack.Screen options={{ headerShown: false }} />
      <StyledView className="mb-10">
        {/* 💡 2. 替換標題和副標題 */}
        <StyledText className="text-5xl font-black text-gray-900">{i18n.t('loginTitle')}<StyledText className="text-red-500">.</StyledText></StyledText>
        <StyledText className="text-gray-400 font-bold mt-2 italic tracking-tighter">{i18n.t('welcomeBack')}</StyledText>
      </StyledView>

      <StyledView className="space-y-4">
        <TextInput 
          placeholder={i18n.t('accountPh')} // 💡 3. 替換 Placeholder
          className="bg-gray-50 p-6 rounded-[30px] font-bold text-gray-800"
          value={account}
          onChangeText={setAccount}
          autoCapitalize="none"
        />
        <StyledView>
          <TextInput 
            placeholder={i18n.t('passPh')} // 💡 4. 替換 Placeholder
            secureTextEntry 
            className="bg-gray-50 p-6 rounded-[30px] font-bold text-gray-800"
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity 
            onPress={() => router.push('/forgot-password')} 
            className="self-end mt-3 pr-4"
          >
            {/* 💡 5. 替換忘記密碼 */}
            <StyledText className="text-gray-400 font-bold text-xs">{i18n.t('changePass')}?</StyledText>
          </TouchableOpacity>
        </StyledView>
      </StyledView>

      <TouchableOpacity onPress={handleLogin} disabled={loading} className="bg-red-500 py-6 rounded-full mt-10 items-center shadow-lg shadow-red-100">
        {loading ? <ActivityIndicator color="white" /> : <StyledText className="text-white font-black text-lg">{i18n.t('loginBtn')}</StyledText>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/register')} className="mt-8 items-center">
        {/* 💡 6. 替換註冊引導語 */}
        <StyledText className="text-gray-400 font-bold">{i18n.t('noAccount')} <StyledText className="text-gray-900 underline">{i18n.t('goRegister')}</StyledText></StyledText>
      </TouchableOpacity>
    </SafeAreaView>
  );
}