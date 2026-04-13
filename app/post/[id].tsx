import React, { useEffect, useState, useRef } from 'react';
import { 
  View, Text, ScrollView, Image, TextInput, TouchableOpacity, 
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard, StatusBar as RNStatusBar
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { styled } from 'nativewind';
import { supabase } from '../../lib/supabase';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function PostDetail() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // 💡 儲存正在回覆的對象
  const [replyTo, setReplyTo] = useState<{ id: string, name: string } | null>(null);
  const inputRef = useRef<TextInput>(null);

  // 獲取狀態欄高度，完美解決重疊問題
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 44;

  const fetchDetail = async () => {
    if (!id) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);

      const { data: p } = await supabase
        .from('posts')
        .select('*, user_profiles(full_name, avatar_url)')
        .eq('id', id)
        .single();
      setPost(p);
      
      const { data: c } = await supabase
        .from('post_comments')
        .select('*, user_profiles(full_name, avatar_url), comment_likes(user_id)')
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

  // ❤️ 點讚/取消點讚評論邏輯
  const handleLikeComment = async (commentId: string, isLiked: boolean) => {
    if (!currentUserId) return Alert.alert("提示", "請先登錄");
    try {
      if (isLiked) {
        await supabase.from('comment_likes').delete().eq('comment_id', commentId).eq('user_id', currentUserId);
      } else {
        await supabase.from('comment_likes').insert({ comment_id: commentId, user_id: currentUserId });
      }
      fetchDetail(); // 刷新點讚數
    } catch (error) {
      console.error("Like error", error);
    }
  };

  // 💬 發送評論/回覆邏輯
  const handleSend = async () => {
    const commentText = newComment.trim();
    if (!commentText) return;

    Keyboard.dismiss();
    setIsSending(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert("提示", "請先登錄");
        setIsSending(false);
        return;
      }

      // 判斷是否為回覆：如果是，自動加上 "回覆 @xxx: "
      const finalContent = replyTo ? `回覆 @${replyTo.name}: ${commentText}` : commentText;

      const { error } = await supabase.from('post_comments').insert({ 
        post_id: id, 
        user_id: user.id, 
        content: finalContent 
      }).select(); 
      
      if (error) throw error;
      
      setNewComment('');
      setReplyTo(null); // 發送完畢清空回覆狀態
      await fetchDetail();     
    } catch (e: any) {
      console.log("完整報錯:", e);
      Alert.alert("評論失敗", e.message || "請檢查終端機的錯誤日誌");
    } finally {
      setIsSending(false);
    }
  };

  if (loading) return <StyledView className="flex-1 justify-center items-center bg-white"><ActivityIndicator color="#EF4444" size="large" /></StyledView>;
  if (!post) return <StyledView className="flex-1 justify-center items-center bg-white"><StyledText>找不到該帖子</StyledText></StyledView>;

  const postAvatar = post.user_profiles?.avatar_url || 'https://via.placeholder.com/100';

  return (
    <StyledView className="flex-1 bg-white">
      {/* 💡 終極鍵盤防擋配置：強制 Android 也使用 height 來推起畫面 */}
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        
        {/* 隱藏原生導航欄，改用自定義頭部，解決狀態欄重疊 */}
        <Stack.Screen options={{ headerShown: false }} />
        
        <StyledView style={{ paddingTop: statusBarHeight + 10 }} className="bg-white border-b border-gray-50 pb-4 px-6 flex-row items-center justify-between z-10 shadow-sm">
          <TouchableOpacity onPress={() => router.back()} className="w-10">
            <StyledText className="text-gray-400 font-bold text-lg">←</StyledText>
          </TouchableOpacity>
          <StyledText className="text-[17px] font-black text-gray-900 tracking-tighter">
            足跡詳情<StyledText className="text-red-500">.</StyledText>
          </StyledText>
          <StyledView className="w-10" />
        </StyledView>

        <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          {/* 帖子內容 */}
          <StyledView className="flex-row items-center mb-4">
            <Image source={{ uri: postAvatar }} className="w-12 h-12 rounded-full mr-3 bg-gray-100" />
            <StyledText className="font-black text-lg text-gray-900">{post.user_profiles?.full_name || '旅行者'}</StyledText>
          </StyledView>
          <StyledText className="text-[16px] text-gray-700 leading-7 mb-6">{post.content}</StyledText>
          
          {post.images && post.images.length > 0 && (
            <StyledView className="flex-row flex-wrap mb-6">
              {post.images.map((img: string, i: number) => (
                <Image key={i} source={{ uri: img }} className="w-24 h-24 rounded-2xl mr-2 mb-2 bg-gray-50" />
              ))}
            </StyledView>
          )}

          {/* 評論區塊 */}
          <StyledView className="border-t border-gray-100 pt-6 pb-10">
            <StyledText className="font-black text-gray-900 mb-6 tracking-widest">評論區 ({comments.length})</StyledText>
            {comments.length === 0 && <StyledText className="text-gray-300 font-bold text-center mt-4">還沒有人評論，快來搶沙發！</StyledText>}
            
            {comments.map((item, i) => {
              const commentAvatar = item.user_profiles?.avatar_url || 'https://via.placeholder.com/100';
              const name = item.user_profiles?.full_name || '旅行者';
              const isLiked = item.comment_likes?.some((l: any) => l.user_id === currentUserId);
              const likesCount = item.comment_likes?.length || 0;

              return (
                <StyledView key={i} className="flex-row mb-6">
                  <Image source={{ uri: commentAvatar }} className="w-8 h-8 rounded-full mr-3 bg-gray-100" />
                  <StyledView className="flex-1">
                    {/* 氣泡本體 */}
                    <StyledView className="bg-gray-50 p-4 rounded-2xl rounded-tl-sm">
                      <StyledText className="font-black text-xs text-gray-400 mb-1">{name}</StyledText>
                      <StyledText className="text-gray-800 leading-5">{item.content}</StyledText>
                    </StyledView>
                    
                    {/* 底部交互按鈕區 (時間、回覆、點讚) */}
                    <StyledView className="flex-row items-center mt-2 mx-1 justify-between">
                      <StyledView className="flex-row items-center">
                        <StyledText className="text-[10px] text-gray-300 font-bold mr-4">
                          {new Date(item.created_at).toLocaleDateString()}
                        </StyledText>
                        <TouchableOpacity onPress={() => {
                          setReplyTo({ id: item.id, name: name });
                          inputRef.current?.focus(); // 點擊回覆時自動拉起鍵盤
                        }}>
                          <StyledText className="text-[11px] text-gray-500 font-black">回覆</StyledText>
                        </TouchableOpacity>
                      </StyledView>

                      <TouchableOpacity onPress={() => handleLikeComment(item.id, isLiked)} className="flex-row items-center bg-gray-50 px-2 py-1 rounded-full">
                        <StyledText className="text-[10px]">{isLiked ? '❤️' : '🤍'}</StyledText>
                        {likesCount > 0 && <StyledText className="text-[10px] text-gray-500 ml-1 font-bold">{likesCount}</StyledText>}
                      </TouchableOpacity>
                    </StyledView>
                  </StyledView>
                </StyledView>
              );
            })}
          </StyledView>
        </ScrollView>

        {/* 底部輸入區域 */}
        <StyledView className="bg-white border-t border-gray-100 shadow-lg">
          {/* 回覆狀態提示欄 */}
          {replyTo && (
            <StyledView className="bg-gray-50 px-5 py-2 flex-row justify-between items-center border-b border-gray-100">
              <StyledText className="text-xs text-gray-500 font-bold">正在回覆 @{replyTo.name}</StyledText>
              <TouchableOpacity onPress={() => setReplyTo(null)}>
                <StyledText className="text-xs text-red-400 font-bold">取消</StyledText>
              </TouchableOpacity>
            </StyledView>
          )}
          
          {/* 輸入框 */}
          <StyledView className="p-4 flex-row items-center">
            <TextInput 
              ref={inputRef}
              value={newComment} 
              onChangeText={(text) => setNewComment(text)} 
              placeholder={replyTo ? "寫下你的回覆..." : "留下你的評論..."} 
              className="flex-1 bg-gray-50 p-4 rounded-2xl mr-4 font-bold text-gray-800" 
              editable={!isSending} 
            />
            <TouchableOpacity 
              onPress={handleSend} 
              disabled={isSending || !newComment.trim()} 
              className={`px-4 py-3 rounded-xl ${isSending || !newComment.trim() ? 'bg-gray-100' : 'bg-red-50'}`}
            >
              {isSending ? (
                 <ActivityIndicator color="#EF4444" size="small" />
              ) : (
                 <StyledText className={`font-black ${!newComment.trim() ? 'text-gray-400' : 'text-red-500'}`}>發送</StyledText>
              )}
            </TouchableOpacity>
          </StyledView>
        </StyledView>

      </KeyboardAvoidingView>
    </StyledView>
  );
}