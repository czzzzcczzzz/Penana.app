import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { styled } from 'nativewind';
// 💡 注意這裡的路徑是兩個點 ../../
import { supabase } from '../../lib/supabase';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function PostDetail() {
  const params = useLocalSearchParams();
  // 確保拿到正確的帖子 ID
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    if (!id) return;
    try {
      // 抓帖子資料
      const { data: p } = await supabase
        .from('posts')
        .select('*, user_profiles(full_name, avatar_url)')
        .eq('id', id)
        .single();
      setPost(p);
      
      // 抓評論資料
      const { data: c } = await supabase
        .from('post_comments')
        .select('*, user_profiles(full_name, avatar_url)')
        .eq('post_id', id)
        .order('created_at', { ascending: true });
      setComments(c || []);
    } catch (e) {
      console.log('Error fetching detail:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchDetail(); 
  }, [id]);

  // 💬 發送評論邏輯
  const handleSend = async () => {
    if (!newComment.trim()) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return Alert.alert("請先登錄");

      const { error } = await supabase.from('post_comments').insert({ 
        post_id: id, 
        user_id: user.id, 
        content: newComment 
      });
      
      if (error) throw error;
      
      setNewComment(''); // 清空輸入框
      fetchDetail();     // 刷新評論列表
    } catch (e: any) {
      Alert.alert("評論失敗", e.message);
    }
  };

  if (loading) {
    return <StyledView className="flex-1 justify-center items-center bg-white"><ActivityIndicator color="#EF4444" /></StyledView>;
  }

  if (!post) {
    return <StyledView className="flex-1 justify-center items-center bg-white"><StyledText>找不到該帖子</StyledText></StyledView>;
  }

  const postAvatar = post.user_profiles?.avatar_url || 'https://via.placeholder.com/100';

  return (
    <StyledView className="flex-1 bg-white">
      <Stack.Screen options={{ title: '足跡詳情', headerTintColor: '#EF4444' }} />
      <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
        
        {/* 帖子內容 */}
        <StyledView className="flex-row items-center mb-4">
          <Image source={{ uri: postAvatar }} className="w-12 h-12 rounded-full mr-3 bg-gray-100" />
          <StyledText className="font-black text-lg text-gray-900">
            {post.user_profiles?.full_name || '旅行者'}
          </StyledText>
        </StyledView>
        <StyledText className="text-[16px] text-gray-700 leading-7 mb-6">{post.content}</StyledText>
        
        {/* 圖片展示 */}
        {post.images && post.images.length > 0 && (
          <StyledView className="flex-row flex-wrap mb-6">
            {post.images.map((img: string, i: number) => (
              <Image key={i} source={{ uri: img }} className="w-24 h-24 rounded-2xl mr-2 mb-2 bg-gray-50" />
            ))}
          </StyledView>
        )}

        {/* 評論區塊 */}
        <StyledView className="border-t border-gray-100 pt-6 pb-10">
          <StyledText className="font-black text-gray-900 mb-6 tracking-widest">
            評論區 ({comments.length})
          </StyledText>
          {comments.length === 0 && (
            <StyledText className="text-gray-300 font-bold text-center mt-4">還沒有人評論，快來搶沙發！</StyledText>
          )}
          {comments.map((item, i) => {
            const commentAvatar = item.user_profiles?.avatar_url || 'https://via.placeholder.com/100';
            return (
              <StyledView key={i} className="flex-row mb-6">
                <Image source={{ uri: commentAvatar }} className="w-8 h-8 rounded-full mr-3 bg-gray-100" />
                <StyledView className="flex-1 bg-gray-50 p-4 rounded-2xl">
                  <StyledText className="font-bold text-xs text-gray-400 mb-1">
                    {item.user_profiles?.full_name || '旅行者'}
                  </StyledText>
                  <StyledText className="text-gray-800 leading-5">{item.content}</StyledText>
                </StyledView>
              </StyledView>
            );
          })}
        </StyledView>
      </ScrollView>

      {/* 底部發送框 */}
      <StyledView className="p-4 border-t border-gray-100 flex-row items-center bg-white pb-8">
        <TextInput 
          value={newComment} 
          onChangeText={setNewComment} 
          placeholder="留下你的評論..." 
          className="flex-1 bg-gray-50 p-4 rounded-2xl mr-4 font-bold text-gray-800" 
        />
        <TouchableOpacity onPress={handleSend} className="bg-red-50 px-4 py-3 rounded-xl">
          <StyledText className="text-red-500 font-black">發送</StyledText>
        </TouchableOpacity>
      </StyledView>
    </StyledView>
  );
}