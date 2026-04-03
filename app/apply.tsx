import React, { useState, useEffect } from 'react';
import { 
  View, Text, ScrollView, TextInput, TouchableOpacity, 
  Alert, KeyboardAvoidingView, Platform, ActivityIndicator 
} from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ApplyForm() {
  const router = useRouter();
  const { city } = useLocalSearchParams();
  
  // --- 基礎信息 ---
  const [days, setDays] = useState(5);
  const [adults, setAdults] = useState(2);
  const [budget, setBudget] = useState('');
  
  // --- 海報新增需求欄位 ---
  const [travelMode, setTravelMode] = useState('高鐵'); // 出行方式
  const [companionType, setCompanionType] = useState('朋友'); // 同行人員
  const [hasSpecialCare, setHasSpecialCare] = useState(false); // 是否有老人小孩
  const [travelStyle, setTravelStyle] = useState('佛系休閒'); // 個人偏好
  const [mustVisit, setMustVisit] = useState(''); // 必打卡景點
  const [diet, setDiet] = useState(''); // 飲食偏好
  const [note, setNote] = useState(''); // 其他備註

  const [loginUser, setLoginUser] = useState('旅行者');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('user_name').then(val => {
      if (val) setLoginUser(val);
    });
  }, []);

  const handleSubmit = async () => {
    if (!budget) {
      Alert.alert("提示", "請輸入大概預算，方便我們為您規劃喔！");
      return;
    }

    setLoading(true);

    // 1. 構建詳細的訂單信息 (用於 Formspree 備份和 Tawk 發送)
    const rawSummary = `
【專屬定制需求】
目的地：${city || '未定'}
出行時間：${days}天
出行方式：${travelMode}
出行人員：${adults}人 (${companionType}${hasSpecialCare ? '，含老人/小孩' : ''})
個人偏好：${travelStyle}
必打卡景點：${mustVisit || '無特別要求'}
預算範圍：${budget}
飲食偏好：${diet || '無特別忌口'}
其他備註：${note || '無'}
    `.trim();

    // 將換行替換為空格/逗號，防止 Tawk.to 的 JS 注入崩潰
    const safeSummary = rawSummary.replace(/\n/g, " | ").replace(/'/g, "\\'");

    // 2. 靜默發送到 Formspree
    try {
      fetch('https://formspree.io/f/mnjogjwj', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          "用戶名": loginUser,
          "目的地": city || '未定',
          "詳細需求": rawSummary // 郵件裡會保留完美的換行格式
        })
      });
    } catch (e) {
      console.log("Formspree Send Error");
    }

    // 3. 直接跳轉到 Tawk.to 聊天室
    router.push({
      pathname: '/chat',
      params: { 
        prefill: safeSummary, 
        visitorName: loginUser 
      }
    });

    setTimeout(() => setLoading(false), 500);
  };

  // 輔助渲染標籤的組件，讓代碼更簡潔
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
      <Stack.Screen options={{ title: '定制您的專屬攻略', headerShown: true, headerShadowVisible: false, headerStyle: { backgroundColor: '#f9fafb' } }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          
          <StyledView className="py-4">
            <StyledText className="text-2xl font-black text-gray-900">告訴我們您的想法</StyledText>
            <StyledText className="text-gray-500 mt-1 font-bold">目的地：<StyledText className="text-red-500">{city || '全球'}</StyledText></StyledText>
          </StyledView>

          {/* 模塊 1：基礎行程 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-4">📍 基礎行程</StyledText>
            
            <StyledView className="flex-row justify-between mb-4">
              <StyledView className="w-[48%]">
                <StyledText className="text-xs font-bold text-gray-400 mb-2">出遊天數</StyledText>
                <StyledView className="flex-row justify-between items-center bg-gray-50 p-3 rounded-2xl">
                  <TouchableOpacity onPress={() => setDays(Math.max(1, days-1))}><StyledText className="text-lg font-bold text-gray-500">－</StyledText></TouchableOpacity>
                  <StyledText className="text-lg font-black">{days}</StyledText>
                  <TouchableOpacity onPress={() => setDays(days+1)}><StyledText className="text-lg font-bold text-gray-500">＋</StyledText></TouchableOpacity>
                </StyledView>
              </StyledView>
              <StyledView className="w-[48%]">
                <StyledText className="text-xs font-bold text-gray-400 mb-2">出行人數</StyledText>
                <StyledView className="flex-row justify-between items-center bg-gray-50 p-3 rounded-2xl">
                  <TouchableOpacity onPress={() => setAdults(Math.max(1, adults-1))}><StyledText className="text-lg font-bold text-gray-500">－</StyledText></TouchableOpacity>
                  <StyledText className="text-lg font-black">{adults}</StyledText>
                  <TouchableOpacity onPress={() => setAdults(adults+1)}><StyledText className="text-lg font-bold text-gray-500">＋</StyledText></TouchableOpacity>
                </StyledView>
              </StyledView>
            </StyledView>

            <StyledText className="text-xs font-bold text-gray-400 mt-2">出行方式</StyledText>
            {renderTags(['高鐵', '飛機', '自駕', '包車'], travelMode, setTravelMode)}
          </StyledView>

          {/* 模塊 2：同行人員 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-2">👥 同行人員</StyledText>
            {renderTags(['家庭', '情侶', '朋友', '單人'], companionType, setCompanionType)}
            
            <TouchableOpacity 
              onPress={() => setHasSpecialCare(!hasSpecialCare)}
              className={`mt-3 p-3 rounded-xl border flex-row justify-between items-center ${hasSpecialCare ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-100'}`}
            >
              <StyledText className={`font-bold text-sm ${hasSpecialCare ? 'text-red-500' : 'text-gray-500'}`}>👨‍👩‍👧‍👦 包含老人或小孩</StyledText>
              <StyledView className={`w-5 h-5 rounded border items-center justify-center ${hasSpecialCare ? 'bg-red-500 border-red-500' : 'border-gray-300'}`}>
                {hasSpecialCare && <StyledText className="text-white text-xs font-bold">✓</StyledText>}
              </StyledView>
            </TouchableOpacity>
          </StyledView>

          {/* 模塊 3：旅行風格與預算 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-2">✨ 旅行偏好</StyledText>
            {renderTags(['特種兵暴走', '佛系休閒', '文化打卡', '美食探店', '重拍照'], travelStyle, setTravelStyle)}

            <StyledText className="text-xs font-bold text-gray-400 mt-4 mb-2">預算範圍 (如：5000/人)</StyledText>
            <TextInput 
              placeholder="請填寫預計花費..." 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800" 
              value={budget} 
              onChangeText={setBudget} 
            />
          </StyledView>

          {/* 模塊 4：具體細節 */}
          <StyledView className="bg-white p-5 rounded-3xl mb-8 shadow-sm border border-gray-100">
            <StyledText className="text-sm font-black text-gray-800 mb-4">📝 具體細節</StyledText>
            
            <StyledText className="text-xs font-bold text-gray-400 mb-2">必打卡景點 (選填)</StyledText>
            <TextInput 
              placeholder="例如：想去廣州塔、長隆..." 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800 mb-4" 
              value={mustVisit} 
              onChangeText={setMustVisit} 
            />

            <StyledText className="text-xs font-bold text-gray-400 mb-2">飲食偏好 (選填)</StyledText>
            <TextInput 
              placeholder="例如：無辣不歡、海鮮過敏..." 
              className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-800 mb-4" 
              value={diet} 
              onChangeText={setDiet} 
            />

            <StyledText className="text-xs font-bold text-gray-400 mb-2">其他備註 (選填)</StyledText>
            <TextInput 
              placeholder="有什麼想告訴定制師的..." 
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
              <StyledText className="text-white font-black text-lg tracking-widest">開始專屬定制</StyledText>
            )}
          </TouchableOpacity>
          
        </ScrollView>
      </KeyboardAvoidingView>
    </StyledView>
  );
}