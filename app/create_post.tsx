import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, Image, ScrollView, 
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';
import * as ImagePicker from 'expo-image-picker';

// 引入 Base64 解碼庫，確保圖片能 100% 成功上傳
import { decode } from 'base64-arraybuffer';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function CreatePost() {
  const [content, setContent] = useState('');
  const [images, setImages] = useState<any[]>([]); 
  const [location, setLocation] = useState(''); 
  
  // 💡 默認 isPrivate 是 false，所以一進來就是「公開」的狀態
  const [isPrivate, setIsPrivate] = useState(false); 
  
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true, 
      quality: 0.5,
      base64: true, 
    });

    if (!result.canceled) {
      setImages(prev => [...prev, ...result.assets]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handlePublish = async () => {
    if (!content.trim() && images.length === 0) {
      return Alert.alert("提示", "寫點什麼或發張圖片吧！");
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("請先登錄");

      let uploadedUrls: string[] = [];

      if (images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          if (!img.base64) continue;

          const fileExt = img.uri.split('.').pop()?.toLowerCase() || 'jpg';
          const fileName = `post-${user.id}-${Date.now()}-${i}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('avatars') 
            .upload(fileName, decode(img.base64), {
              contentType: `image/${fileExt}`,
              upsert: true
            });

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);

          uploadedUrls.push(publicUrl);
        }
      }

      const { error: dbError } = await supabase.from('posts').insert({
        user_id: user.id,       
        content: content,
        images: uploadedUrls,   
        location: location.trim() ? location : null, 
        is_private: isPrivate, 
      });

      if (dbError) throw dbError;

      Alert.alert("成功", "發布成功！", [
        { text: "確定", onPress: () => router.back() }
      ]);
      
    } catch (error: any) {
      console.error("Publish Error:", error);
      Alert.alert("發布失敗", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen 
        options={{ 
          title: '發布足跡', 
          headerTintColor: '#EF4444',
          headerRight: () => (
            <TouchableOpacity 
              onPress={handlePublish} 
              disabled={loading || (!content.trim() && images.length === 0)}
              className={`px-4 py-2 rounded-full ${(!content.trim() && images.length === 0) ? 'bg-gray-100' : 'bg-red-500'}`}
            >
              {loading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <StyledText className={`font-black ${(!content.trim() && images.length === 0) ? 'text-gray-400' : 'text-white'}`}>
                  發布
                </StyledText>
              )}
            </TouchableOpacity>
          )
        }} 
      />

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
          
          <TextInput
            placeholder="記錄這一刻的風景與心情..."
            placeholderTextColor="#9CA3AF"
            multiline
            autoFocus
            value={content}
            onChangeText={setContent}
            className="text-lg text-gray-800 min-h-[120px] font-medium leading-7"
            textAlignVertical="top"
          />

          <StyledView className="flex-row flex-wrap mt-2">
            {images.map((img, index) => (
              <StyledView key={index} className="relative mr-3 mb-3 shadow-sm">
                <Image source={{ uri: img.uri }} className="w-24 h-24 rounded-2xl bg-gray-100" />
                <TouchableOpacity 
                  onPress={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-black/70 w-6 h-6 rounded-full items-center justify-center border-2 border-white"
                >
                  <StyledText className="text-white text-xs font-bold">✕</StyledText>
                </TouchableOpacity>
              </StyledView>
            ))}
            
            {/* 💡 使用三元運算符，徹底杜絕 Text strings 報錯 */}
            {images.length < 9 ? (
              <TouchableOpacity 
                onPress={pickImage} 
                className="w-24 h-24 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 items-center justify-center mb-3"
              >
                <StyledText className="text-gray-400 text-3xl mb-1">＋</StyledText>
              </TouchableOpacity>
            ) : null}
          </StyledView>

          <StyledView className="mt-6 border-t border-gray-100 pt-2">
            
            <StyledView className="flex-row items-center justify-between py-4 border-b border-gray-50">
              <StyledView className="flex-row items-center flex-1">
                <StyledText className="text-xl mr-3">📍</StyledText>
                <StyledText className="text-gray-800 font-bold text-base mr-2">所在位置</StyledText>
                <TextInput
                  placeholder="添加地點 (例如: 廣州塔)"
                  placeholderTextColor="#D1D5DB"
                  value={location}
                  onChangeText={setLocation}
                  className="flex-1 text-gray-600 font-medium text-base h-10"
                />
              </StyledView>
              {/* 💡 同樣使用三元運算符保護 */}
              {location.trim() !== '' ? (
                <TouchableOpacity onPress={() => setLocation('')} className="bg-gray-100 rounded-full w-5 h-5 items-center justify-center">
                  <StyledText className="text-gray-400 text-[10px] font-black">✕</StyledText>
                </TouchableOpacity>
              ) : null}
            </StyledView>

            <TouchableOpacity 
              onPress={() => setIsPrivate(!isPrivate)} 
              className="flex-row items-center justify-between py-4 border-b border-gray-50"
            >
              <StyledView className="flex-row items-center">
                <StyledText className="text-xl mr-3">{isPrivate ? '🔒' : '🌍'}</StyledText>
                <StyledText className="text-gray-800 font-bold text-base">誰可以看</StyledText>
              </StyledView>
              <StyledView className="flex-row items-center">
                <StyledText className={`font-bold mr-2 ${isPrivate ? 'text-gray-400' : 'text-red-500'}`}>
                  {isPrivate ? '僅自己可見' : '公開'}
                </StyledText>
                <StyledText className="text-gray-300 font-bold text-lg">→</StyledText>
              </StyledView>
            </TouchableOpacity>

          </StyledView>
          
          <StyledView className="h-20" />
        </ScrollView>
      </KeyboardAvoidingView>
    </StyledView>
  );
}