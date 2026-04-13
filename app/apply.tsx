import React, { useState, useEffect } from 'react';
import { 
  View, Text, ScrollView, TextInput, TouchableOpacity, 
  Alert, KeyboardAvoidingView, Platform, ActivityIndicator 
} from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n'; // 💡 確保引入了你的 i18n 配置文件

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ApplyForm() {
  const router = useRouter();
  const { city } = useLocalSearchParams();
  
  // --- 狀態定義 (初始值使用翻譯，確保一致性) ---
  const [days, setDays] = useState(5);
  const [adults, setAdults] = useState(2);
  const [budget, setBudget] = useState('');
  
  const [travelMode, setTravelMode] = useState(i18n.t('m1')); // 高鐵/Train
  const [companionType, setCompanionType] = useState(i18n.t('c3')); // 朋友/Friends
  const [hasSpecialCare, setHasSpecialCare] = useState(false); 
  const [travelStyle, setTravelStyle] = useState(i18n.t('s2')); // 佛系/Chill
  const [mustVisit, setMustVisit] = useState(''); 
  const [diet, setDiet] = useState(''); 
  const [note, setNote] = useState(''); 

  const [loginUser, setLoginUser] = useState(i18n.t('guest'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('user_name').then(val => {
      if (val) setLoginUser(val);
    });
  }, []);

  const handleSubmit = async () => {
    if (!budget) {
      // 💡 彈窗也使用翻譯
      Alert.alert(i18n.t('alertTitle'), i18n.t('budgetAlert'));
      return;
    }

    setLoading(true);

    // 💡 發送給定制師的 Summary 建議保持英文 Key，方便後台處理
    const rawSummary = `
[Request Details]
Dest: ${city || 'Global'}
Days: ${days}
Mode: ${travelMode}
People: ${adults} (${companionType}${hasSpecialCare ? ' +Care' : ''})
Style: ${travelStyle}
Budget: ${budget}
Note: ${note || 'None'}
    `.trim();

    const safeSummary = rawSummary.replace(/\n/g, " | ").replace(/'/g, "\\'");

    // Formspree 發送
    try {
      fetch('https://formspree.io/f/mnjogjwj', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          "User": loginUser,
          "City": city || 'Global',
          "Summary": rawSummary
        })
      });
    } catch (e) {}

    router.push({
      pathname: '/chat',
      params: { prefill: safeSummary, visitorName: loginUser }
    });

    setTimeout(() => setLoading(false), 500);
  };

  const renderTags = (options: string[], selected: string, onSelect: (val: string) => void) => (
    <StyledView className="flex-row flex-wrap mt-2">
      {options.map(opt => (
        <TouchableOpacity
          key={opt}
          onPress={() => onSelect(opt)}
          className={`px-4 py-2 rounded-full mr-2 mb-2 border ${selected === opt ? 'bg-red-500 border-red-500' : 'bg-white border-gray-200'}`}
        >
          <StyledText className={`font-bold text-xs ${selected === opt ? 'text-white' : 'text-gray-500'}`}>{opt}</StyledText>
        </TouchableOpacity>
      ))}
    </StyledView>
  );

  return (
    <StyledView className="flex-1 bg-gray-50">
      {/* 💡 頂部標題使用翻譯 */}
      <Stack.Screen options={{ title: i18n.t('stepTitle'), headerShown: true, headerShadowVisible: false, headerStyle: { backgroundColor: '#f9fafb' } }} />
      
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          
          <StyledView className="py-4">
            <StyledText className="text-2xl font-black text-gray-900">{i18n.t('idea')}</StyledText>
            <StyledText className="text-gray-500 mt-1 font-bold">{i18n.t('destination')}<StyledText className="text-red-500">{city || 'Global'}</StyledText></StyledText>
          </StyledView>

          {/* 模塊 1：基礎行程 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-4">{i18n.t('baseInfo')}</StyledText>
            
            <StyledView className="flex-row justify-between mb-4">
              <StyledView className="w-[48%]">
                <StyledText className="text-xs font-bold text-gray-400 mb-2">{i18n.t('days')}</StyledText>
                <StyledView className="flex-row justify-between items-center bg-gray-50 p-3 rounded-2xl">
                  <TouchableOpacity onPress={() => setDays(Math.max(1, days-1))}><StyledText className="text-lg font-bold text-gray-500">－</StyledText></TouchableOpacity>
                  <StyledText className="text-lg font-black">{days}</StyledText>
                  <TouchableOpacity onPress={() => setDays(days+1)}><StyledText className="text-lg font-bold text-gray-500">＋</StyledText></TouchableOpacity>
                </StyledView>
              </StyledView>
              <StyledView className="w-[48%]">
                <StyledText className="text-xs font-bold text-gray-400 mb-2">{i18n.t('people')}</StyledText>
                <StyledView className="flex-row justify-between items-center bg-gray-50 p-3 rounded-2xl">
                  <TouchableOpacity onPress={() => setAdults(Math.max(1, adults-1))}><StyledText className="text-lg font-bold text-gray-500">－</StyledText></TouchableOpacity>
                  <StyledText className="text-lg font-black">{adults}</StyledText>
                  <TouchableOpacity onPress={() => setAdults(adults+1)}><StyledText className="text-lg font-bold text-gray-500">＋</StyledText></TouchableOpacity>
                </StyledView>
              </StyledView>
            </StyledView>

            <StyledText className="text-xs font-bold text-gray-400 mt-2">{i18n.t('mode')}</StyledText>
            {/* 💡 標籤選項改為從 i18n 讀取 */}
            {renderTags([i18n.t('m1'), i18n.t('m2'), i18n.t('m3'), i18n.t('m4')], travelMode, setTravelMode)}
          </StyledView>

          {/* 模塊 2：同行人員 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-2">{i18n.t('companion')}</StyledText>
            {renderTags([i18n.t('c1'), i18n.t('c2'), i18n.t('c3'), i18n.t('c4')], companionType, setCompanionType)}
            
            <TouchableOpacity 
              onPress={() => setHasSpecialCare(!hasSpecialCare)}
              className={`mt-3 p-3 rounded-xl border flex-row justify-between items-center ${hasSpecialCare ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-100'}`}
            >
              <StyledText className={`font-bold text-sm ${hasSpecialCare ? 'text-red-500' : 'text-gray-500'}`}>{i18n.t('care')}</StyledText>
              <StyledView className={`w-5 h-5 rounded border items-center justify-center ${hasSpecialCare ? 'bg-red-500 border-red-500' : 'border-gray-300'}`}>
                {hasSpecialCare && <StyledText className="text-white text-xs font-bold">✓</StyledText>}
              </StyledView>
            </TouchableOpacity>
          </StyledView>

          {/* 模塊 3：旅行風格與預算 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-2">{i18n.t('pref')}</StyledText>
            {renderTags([i18n.t('s1'), i18n.t('s2'), i18n.t('s3'), i18n.t('s4'), i18n.t('s5')], travelStyle, setTravelStyle)}

            <StyledText className="text-xs font-bold text-gray-400 mt-4 mb-2">{i18n.t('budget')}</StyledText>
            <TextInput 
              placeholder={i18n.t('budgetPh')} 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800" 
              value={budget} 
              onChangeText={setBudget} 
            />
          </StyledView>

          {/* 模塊 4：具體細節 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-8 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-4">{i18n.t('detail')}</StyledText>
            
            <StyledText className="text-xs font-bold text-gray-400 mb-2">{i18n.t('must')}</StyledText>
            <TextInput 
              placeholder={i18n.t('mustPh')} 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800 mb-4" 
              value={mustVisit} 
              onChangeText={setMustVisit} 
            />

            <StyledText className="text-xs font-bold text-gray-400 mb-2">{i18n.t('diet')}</StyledText>
            <TextInput 
              placeholder={i18n.t('dietPh')} 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800 mb-4" 
              value={diet} 
              onChangeText={setDiet} 
            />

            <StyledText className="text-xs font-bold text-gray-400 mb-2">{i18n.t('note')}</StyledText>
            <TextInput 
              placeholder={i18n.t('notePh')} 
              multiline 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800 h-20" 
              textAlignVertical="top"
              value={note} 
              onChangeText={setNote} 
            />
          </StyledView>

          {/* 提交按鈕 */}
          <TouchableOpacity 
            onPress={handleSubmit} 
            disabled={loading}
            className={`py-5 rounded-full items-center shadow-lg mb-12 ${loading ? 'bg-gray-300' : 'bg-red-500 shadow-red-200'}`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <StyledText className="text-white font-black text-lg tracking-widest">{i18n.t('submit')}</StyledText>
            )}
          </TouchableOpacity>
          
        </ScrollView>
      </KeyboardAvoidingView>
    </StyledView>
  );
}