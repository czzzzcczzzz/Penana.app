import React, { useEffect, useState } from 'react';
import { 
  View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, 
  RefreshControl, Platform, StatusBar as RNStatusBar, Alert, Modal, Dimensions 
} from 'react-native';
import { styled } from 'nativewind';
import { supabase } from '../lib/supabase';
import { useRouter, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const StyledView = styled(View);
const StyledText = styled(Text);
const { width, height } = Dimensions.get('window');

export default function Moments() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  
  // 圖片放大查看狀態
  const [selectedImg, setSelectedImg] = useState<string | null>(null);

  const router = useRouter();
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 44;

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);

      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          user_profiles (
            full_name,
            avatar_url
          ),
          post_likes ( user_id ),
          post_comments ( id )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🗑️ 刪除帖子功能
  const handleDelete = async (postId: string) => {
    Alert.alert("刪除確認", "確定要刪除這條足跡嗎？", [
      { text: "取消" },
      { 
        text: "刪除", 
        style: "destructive", 
        onPress: async () => {
          const { error } = await supabase.from('posts').delete().eq('id', postId);
          if (error) {
            Alert.alert("錯誤", "刪除失敗");
          } else {
            setPosts(prev => prev.filter(p => p.id !== postId));
          }
        }
      }
    ]);
  };

  // ❤️ 點讚功能
  const handleLike = async (postId: string, isLiked: boolean) => {
    if (!currentUserId) return Alert.alert("請先登錄");
    try {
      if (isLiked) {
        await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', currentUserId);
      } else {
        await supabase.from('post_likes').insert({ post_id: postId, user_id: currentUserId });
      }
      fetchData(); 
    } catch (e) {
      console.log(e);
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    // 💡 頭像邏輯修復：確保 user_profiles 存在，否則給予默認圖
    const avatar = item.user_profiles?.avatar_url || 'https://via.placeholder.com/100';
    const isMine = item.user_id === currentUserId;
    const isLiked = item.post_likes?.some((l: any) => l.user_id === currentUserId);

    return (
      <StyledView className="p-5 border-b border-gray-50 bg-white">
        <StyledView className="flex-row">
          {/* 💡 1. 點頭像跳轉個人主頁 (修正路由路徑) */}
          <TouchableOpacity onPress={() => router.push(`/user_profile?uid=${item.user_id}`)}>
            <Image source={{ uri: avatar }} className="w-12 h-12 rounded-2xl mr-4 bg-gray-100" />
          </TouchableOpacity>
          
          <StyledView className="flex-1">
            <StyledView className="flex-row justify-between items-start">
              <StyledText className="font-black text-gray-900 text-base">
                {item.user_profiles?.full_name || '旅行者'}
              </StyledText>
              
              {/* 💡 2. 自己發的可以刪除 */}
              {isMine && (
                <TouchableOpacity onPress={() => handleDelete(item.id)} className="bg-gray-50 px-2 py-1 rounded-lg">
                  <StyledText className="text-red-400 text-[10px] font-bold">刪除</StyledText>
                </TouchableOpacity>
              )}
            </StyledView>

            <StyledText className="text-gray-600 text-[15px] my-2 leading-6 font-medium">
              {item.content}
            </StyledText>

            {/* 💡 3. 圖片展示與點擊放大 */}
            {item.images && item.images.length > 0 && (
              <StyledView className="flex-row flex-wrap">
                {item.images.map((img: string, i: number) => (
                  <TouchableOpacity key={i} onPress={() => setSelectedImg(img)}>
                    <Image source={{ uri: img }} className="w-[90px] h-[90px] rounded-2xl mr-2 mb-2 bg-gray-50" />
                  </TouchableOpacity>
                ))}
              </StyledView>
            )}

            <StyledView className="flex-row items-center mt-3 justify-between">
              <StyledView className="flex-row items-center">
                <StyledText className="text-gray-300 text-[10px] font-bold uppercase mr-4">
                  {new Date(item.created_at).toLocaleDateString()}
                </StyledText>
                {item.location && <StyledText className="text-red-400 text-[10px] font-black">📍 {item.location}</StyledText>}
              </StyledView>
              
              <StyledView className="flex-row items-center">
                {/* 💡 4. 點讚按鈕 */}
                <TouchableOpacity onPress={() => handleLike(item.id, isLiked)} className="flex-row items-center mr-6">
                  <StyledText className="text-lg">{isLiked ? '❤️' : '🤍'}</StyledText>
                  <StyledText className="text-xs text-gray-400 ml-1">{item.post_likes?.length || 0}</StyledText>
                </TouchableOpacity>

{/* 💡 5. 點評論跳轉詳情頁 */}
<TouchableOpacity 
  onPress={() => router.push(`/post/${item.id}`)} 
  className="flex-row items-center"
>
                  <StyledText className="text-lg">💬</StyledText>
                  <StyledText className="text-xs text-gray-400 ml-1">{item.post_comments?.length || 0}</StyledText>
                </TouchableOpacity>
              </StyledView>
            </StyledView>
          </StyledView>
        </StyledView>
      </StyledView>
    );
  };

  return (
    <StyledView className="flex-1 bg-white">
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* 🛠️ Header：適配訂單頁風格 */}
      <StyledView 
        style={{ paddingTop: statusBarHeight + 10 }} 
        className="bg-white border-b border-gray-50 pb-4 px-6 flex-row items-center justify-between"
      >
        <TouchableOpacity onPress={() => router.back()} className="w-10">
          <StyledText className="text-gray-400 font-bold text-lg">←</StyledText>
        </TouchableOpacity>
        <StyledText className="text-[17px] font-black text-gray-900 tracking-tighter">
          足跡<StyledText className="text-red-500">.</StyledText>
        </StyledText>
        <StyledView className="w-10" />
      </StyledView>

      <FlatList
        data={posts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchData();}} tintColor="#EF4444" />
        }
      />

      {/* 💡 圖片放大查看 Modal */}
      <Modal visible={!!selectedImg} transparent={true} animationType="fade">
        <TouchableOpacity 
          activeOpacity={1} 
          onPress={() => setSelectedImg(null)}
          className="flex-1 bg-black/95 justify-center items-center"
        >
          {selectedImg && (
            <Image 
              source={{ uri: selectedImg }} 
              style={{ width: width, height: height * 0.8 }}
              resizeMode="contain"
            />
          )}
          <StyledView className="absolute bottom-10 bg-white/10 px-6 py-2 rounded-full">
            <StyledText className="text-white font-bold">點擊關閉</StyledText>
          </StyledView>
        </TouchableOpacity>
      </Modal>

      {/* 懸浮按鈕 */}
      <TouchableOpacity 
        onPress={() => router.push('/create_post')}
        className="absolute bottom-10 right-8 bg-red-500 w-14 h-14 rounded-3xl items-center justify-center shadow-2xl border-4 border-white"
      >
        <StyledText className="text-white text-2xl font-bold">＋</StyledText>
      </TouchableOpacity>
    </StyledView>
  );
}