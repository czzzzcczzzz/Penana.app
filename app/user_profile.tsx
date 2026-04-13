import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { styled } from 'nativewind';
import { supabase } from '../lib/supabase';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function UserProfile() {
  const params = useLocalSearchParams();
  // 💡 核心修復：確保 uid 被正確解析為字符串（防止 expo-router 傳過來陣列）
  const uid = Array.isArray(params.uid) ? params.uid[0] : params.uid;
  
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (uid) fetchUserPage();
  }, [uid]);

  const fetchUserPage = async () => {
    try {
      // 1. 抓取該用戶的 Profile 資料
      const { data: p } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', uid)
        .single();
      
      if (p) setProfile(p);

      // 2. 抓取該用戶發過的所有足跡
      const { data: postList } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });
      
      if (postList) setPosts(postList);
    } catch (error) {
      console.error('Fetch profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <StyledView className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator color="#EF4444" size="large" />
      </StyledView>
    );
  }

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ title: profile?.full_name || '旅行者', headerTintColor: '#EF4444' }} />
      
      {/* 頂部資料卡 */}
      <StyledView className="items-center p-12 bg-gray-50 border-b border-gray-100">
        <Image 
          source={{ uri: profile?.avatar_url || 'https://via.placeholder.com/100' }} 
          className="w-24 h-24 rounded-[32px] mb-4 shadow-sm bg-gray-200" 
        />
        <StyledText className="text-2xl font-black text-gray-900">
          {profile?.full_name || '旅行者'}
        </StyledText>
        <StyledText className="text-gray-400 mt-2 font-bold uppercase tracking-widest text-xs">
          Total {posts.length} footprints
        </StyledText>
      </StyledView>
      
      {/* 他的足跡列表 */}
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <StyledView className="items-center mt-20">
            <StyledText className="text-gray-300 font-bold tracking-widest">還沒有發布過足跡</StyledText>
          </StyledView>
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            onPress={() => router.push({ pathname: "/post/[id]", params: { id: item.id } })} 
            className="p-6 border-b border-gray-50 flex-row items-center"
          >
            <StyledView className="flex-1">
              <StyledText numberOfLines={2} className="text-gray-600 leading-6 text-[15px]">
                {item.content}
              </StyledText>
              <StyledText className="text-[10px] text-gray-300 mt-3 font-bold uppercase tracking-widest">
                {new Date(item.created_at).toLocaleDateString()}
              </StyledText>
            </StyledView>
            
            {/* 如果有圖，展示第一張縮圖 */}
            {item.images && item.images.length > 0 && (
              <Image source={{ uri: item.images[0] }} className="w-16 h-16 rounded-xl ml-4 bg-gray-100" />
            )}
          </TouchableOpacity>
        )}
      />
    </StyledView>
  );
}