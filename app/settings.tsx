import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert, SafeAreaView, Platform, StatusBar as RNStatusBar, Modal } from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n'; 

const StyledView = styled(View);
const StyledText = styled(Text);

export default function SettingsScreen() {
  const router = useRouter();
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  const [pushEnabled, setPushEnabled] = useState(true);
  const [cacheSize, setCacheSize] = useState('12.4 MB'); 
  
  // 💡 獲取當前語言顯示名稱
  const getLangLabel = (loc: string) => {
    const map: any = { 'zh-Hans': '简体中文', 'zh': '繁體中文', 'en': 'English', 'ja': '日本語', 'ko': '한국어' };
    return map[loc] || 'Language';
  };
  
  const [currentLang, setCurrentLang] = useState(getLangLabel(i18n.locale));
  const [langModalVisible, setLangModalVisible] = useState(false);

  // 清除緩存
  const handleClearCache = () => {
    Alert.alert(i18n.t('clearCache'), "Confirm clear cache?", [
      { text: i18n.t('back'), style: "cancel" },
      { 
        text: "OK", 
        style: "destructive",
        onPress: () => {
          setCacheSize('0.0 MB');
          Alert.alert("Success");
        }
      }
    ]);
  };

  // 註銷帳號
  const handleDeleteAccount = () => {
    Alert.alert(
      i18n.t('deleteAcc'), 
      "Are you sure? This cannot be undone.", 
      [
        { text: i18n.t('back'), style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            await supabase.auth.signOut();
            await AsyncStorage.removeItem('user_name');
            router.replace('/');
          }
        }
      ]
    );
  };

  const changeLanguage = async (locale: string, label: string) => {
    i18n.locale = locale;
    setCurrentLang(label);
    await AsyncStorage.setItem('app_language', locale);
    setLangModalVisible(false);
    router.replace('/'); 
  };

  const SettingItem = ({ icon, title, rightElement, onPress, isDestructive = false }: any) => (
    <TouchableOpacity 
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
      className="flex-row items-center justify-between py-4 border-b border-gray-50"
    >
      <StyledView className="flex-row items-center">
        <StyledText className="text-xl mr-3">{icon}</StyledText>
        <StyledText className={`font-bold text-base ${isDestructive ? 'text-red-500' : 'text-gray-800'}`}>
          {title}
        </StyledText>
      </StyledView>
      {rightElement ? rightElement : <StyledText className="text-gray-300 font-bold text-lg">›</StyledText>}
    </TouchableOpacity>
  );

  const languageOptions = [
    { label: '简体中文', locale: 'zh-Hans' },
    { label: '繁體中文', locale: 'zh' },
    { label: 'English', locale: 'en' },
    { label: '日本語', locale: 'ja' },
    { label: '한국어', locale: 'ko' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* 頂部導航欄 */}
      <StyledView 
        style={{ paddingTop: statusBarHeight }} 
        className="bg-white border-b border-gray-100 flex-row items-center justify-between px-5 py-4 z-10"
      >
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center bg-gray-50 rounded-full">
          <StyledText className="text-xl font-bold text-gray-900">←</StyledText>
        </TouchableOpacity>
        <StyledText className="text-lg font-black text-gray-900 tracking-tight">{i18n.t('sysSettings')}</StyledText>
        <View className="w-10" /> 
      </StyledView>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <StyledText className="text-xs font-black text-gray-400 mb-2 ml-2 tracking-widest uppercase">{i18n.t('prefs')}</StyledText>
        <StyledView className="bg-white rounded-3xl px-5 mb-6 shadow-sm border border-gray-100">
          <SettingItem 
            icon="🔔" 
            title={i18n.t('push')} 
            rightElement={<Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ false: '#f3f4f6', true: '#ef4444' }} />} 
          />
          <SettingItem 
            icon="🌐" 
            title={i18n.t('lang')} 
            rightElement={<StyledText className="text-gray-400 font-bold text-xs mr-1">{currentLang} ›</StyledText>}
            onPress={() => setLangModalVisible(true)}
          />
          <SettingItem 
            icon="🧹" 
            title={i18n.t('clearCache')} 
            rightElement={<StyledText className="text-gray-400 font-bold text-xs mr-1">{cacheSize} ›</StyledText>}
            onPress={handleClearCache}
          />
        </StyledView>

        <StyledText className="text-xs font-black text-gray-400 mb-2 ml-2 tracking-widest uppercase">{i18n.t('support')}</StyledText>
        <StyledView className="bg-white rounded-3xl px-5 mb-6 shadow-sm border border-gray-100">
          <SettingItem icon="📄" title={i18n.t('terms')} onPress={() => Alert.alert(i18n.t('terms'), "Privacy Policy Content...")} />
          <SettingItem icon="✨" title={i18n.t('rate')} onPress={() => Alert.alert(i18n.t('rate'), "Thanks for 5 stars!")} />
          <SettingItem icon="ℹ️" title={i18n.t('about')} rightElement={<StyledText className="text-gray-400 font-bold text-xs mr-1">v1.0.0</StyledText>} onPress={() => Alert.alert(i18n.t('about'), "Penana Custom Travel")} />
        </StyledView>

        <StyledText className="text-xs font-black text-gray-400 mb-2 ml-2 tracking-widest uppercase">{i18n.t('security')}</StyledText>
        <StyledView className="bg-white rounded-3xl px-5 mb-10 shadow-sm border border-gray-100">
          <SettingItem icon="🔐" title={i18n.t('changePass')} onPress={() => router.push('/forgot-password')} />
          <SettingItem icon="⚠️" title={i18n.t('deleteAcc')} isDestructive={true} onPress={handleDeleteAccount} />
        </StyledView>
      </ScrollView>

      {/* 語言選擇彈窗 */}
      <Modal visible={langModalVisible} transparent={true} animationType="slide">
        <StyledView className="flex-1 justify-end bg-black/40">
          <TouchableOpacity className="flex-1" onPress={() => setLangModalVisible(false)} />
          <StyledView className="bg-white rounded-t-[40px] px-6 pt-8 pb-10 shadow-2xl">
            <StyledText className="text-2xl font-black text-gray-900 mb-6 text-center">{i18n.t('lang')}</StyledText>
            
            {languageOptions.map((item, index) => (
              <TouchableOpacity 
                key={index}
                onPress={() => changeLanguage(item.locale, item.label)}
                className="bg-gray-50 py-4 rounded-2xl mb-3 items-center"
              >
                <StyledText className={`text-lg font-bold ${currentLang === item.label ? 'text-red-500' : 'text-gray-800'}`}>
                  {item.label}
                </StyledText>
              </TouchableOpacity>
            ))}

            <TouchableOpacity onPress={() => setLangModalVisible(false)} className="mt-4 py-4 rounded-2xl items-center">
              <StyledText className="text-gray-400 font-bold text-lg">Cancel</StyledText>
            </TouchableOpacity>
          </StyledView>
        </StyledView>
      </Modal>
    </SafeAreaView>
  );
}