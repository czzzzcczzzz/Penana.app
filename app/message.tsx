import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Platform, StatusBar as RNStatusBar, Image } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { styled } from 'nativewind';
import { supabase } from '../lib/supabase';
import i18n from '../i18n';
import { s2t } from 'chinese-s2t';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function MessageScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // 💡 获取状态栏高度，完美解决重叠问题
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 44;
  const formatText = (text: string) => (i18n.locale === 'zh' ? s2t(text) : text);

  useEffect(() => {
    let channel: any = null;

    const setup = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
        await fetchMessages(user.id);

        // 💡 实时监听：监听发给自己的新消息
        channel = supabase
          .channel(`messages_realtime_${Date.now()}`)
          .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'messages',
            filter: `receiver_id=eq.${user.id}` 
          }, () => {
            fetchMessages(user.id); // 收到新消息后刷新
          })
          .subscribe();
      } else {
        setLoading(false);
      }
    };

    setup();

    return () => { 
      if (channel) supabase.removeChannel(channel); 
    };
  }, []);

  const fetchMessages = async (userId: string) => {
    try {
      // 💡 联合查询：获取消息及发送者资料
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          user_profiles!sender_id(full_name, avatar_url)
        `)
        .eq('receiver_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      if (data) setMessages(data);
    } catch (e) {
      console.error("Fetch messages error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    if (currentUserId) {
      setRefreshing(true);
      fetchMessages(currentUserId);
    }
  };

  // 💡 点击跳转逻辑
  const handlePress = (msg: any) => {
    if (msg.type === 'support') {
      // 💡 定制师消息跳转到聊天页
      router.push('/chat'); 
    } else if ((msg.type === 'like' || msg.type === 'comment') && msg.reference_id) {
      router.push(`/post/${msg.reference_id}`);
    } else if (msg.type === 'order') {
      router.push('/orders'); 
    }
  };

  const renderMessageContent = (msg: any) => {
    const type = msg.type || 'system';
    const sender = msg.user_profiles || {};
    const avatar = sender.avatar_url || 'https://via.placeholder.com/100';
    const name = sender.full_name || '旅行者';
    
    const dateObj = new Date(msg.created_at);
    const timeString = `${dateObj.getMonth() + 1}/${dateObj.getDate()} ${dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // 🌟 1. 定制师 / 客服回覆卡片 (新增)
    if (type === 'support') {
      return (
        <TouchableOpacity 
          onPress={() => handlePress(msg)}
          className="bg-red-50/40 rounded-3xl p-5 mb-4 shadow-sm border border-red-100 flex-row items-start"
        >
          <StyledView className="bg-red-500 w-12 h-12 rounded-2xl items-center justify-center mr-4 shadow-md">
            <StyledText className="text-white text-xl">👨‍💻</StyledText>
          </StyledView>
          <StyledView className="flex-1">
             <StyledView className="flex-row items-center justify-between mb-1">
               <StyledText className="font-black text-gray-900 text-base">定制师 Joey</StyledText>
               <StyledText className="text-gray-400 text-[10px] font-bold">{timeString}</StyledText>
             </StyledView>
             <StyledText className="text-gray-600 leading-5 font-medium" numberOfLines={2}>
               {msg.content || "您的旅行需求有新的回复，点击查看详情"}
             </StyledText>
             <StyledView className="mt-2 self-start bg-white px-2 py-1 rounded-lg border border-red-50">
                <StyledText className="text-red-400 text-[10px] font-black uppercase tracking-tighter">点击进入对话 ❯</StyledText>
             </StyledView>
          </StyledView>
        </TouchableOpacity>
      );
    }

    // 🌟 2. 互动类：点赞 & 评论
    if (type === 'like' || type === 'comment') {
      const isLike = type === 'like';
      return (
        <TouchableOpacity 
          onPress={() => handlePress(msg)}
          className="bg-white rounded-3xl p-5 mb-4 flex-row shadow-sm border border-gray-50"
        >
          <Image source={{ uri: avatar }} className="w-12 h-12 rounded-full mr-4 bg-gray-100" />
          <StyledView className="flex-1 justify-center">
            <StyledView className="flex-row items-center justify-between mb-1">
              <StyledView className="flex-row items-center flex-1 pr-2">
                <StyledText className="font-black text-gray-900 mr-2" numberOfLines={1}>{name}</StyledText>
                <StyledText className="text-gray-500 text-xs shrink-0">{isLike ? '点赞了你' : '评论了你'}</StyledText>
              </StyledView>
              <StyledText className="text-gray-300 text-[10px] font-bold shrink-0">{timeString}</StyledText>
            </StyledView>
            <StyledText className="text-gray-700 leading-5" numberOfLines={2}>
              {isLike ? '❤️ 觉得你的动态很赞' : `💬 "${msg.content}"`}
            </StyledText>
          </StyledView>
        </TouchableOpacity>
      );
    }

    // 🌟 3. 订单类
    if (type === 'order') {
      return (
        <TouchableOpacity 
          onPress={() => handlePress(msg)}
          className="bg-blue-50/40 rounded-3xl p-5 mb-4 shadow-sm border border-blue-50 flex-row items-start"
        >
          <StyledView className="bg-blue-500 w-10 h-10 rounded-full items-center justify-center mr-4 mt-1">
            <StyledText className="text-white text-lg">📦</StyledText>
          </StyledView>
          <StyledView className="flex-1">
             <StyledView className="flex-row items-center justify-between mb-1">
               <StyledText className="font-black text-gray-900 text-base">订单更新</StyledText>
               <StyledText className="text-gray-400 text-[10px] font-bold">{timeString}</StyledText>
             </StyledView>
             <StyledText className="text-gray-600 leading-5">{msg.content}</StyledText>
          </StyledView>
        </TouchableOpacity>
      );
    }

    // 🌟 4. 系统通知 (默认)
    return (
      <StyledView className="bg-white rounded-[35px] p-6 mb-4 shadow-sm border border-gray-100">
        <StyledView className="flex-row justify-between items-center mb-3">
          <StyledView className="bg-gray-100 px-3 py-1.5 rounded-full">
            <StyledText className="text-gray-500 text-[10px] font-black uppercase tracking-widest">系统通知</StyledText>
          </StyledView>
          <StyledText className="text-gray-300 text-[10px] font-bold">{timeString}</StyledText>
        </StyledView>
        <StyledText className="text-lg font-black text-gray-900 mb-2">{msg.title}</StyledText>
        <StyledText className="text-gray-500 text-[14px] leading-6 font-medium">{msg.content}</StyledText>
      </StyledView>
    );
  };

  return (
    <StyledView className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* 自定义顶部导航 */}
      <StyledView 
        style={{ paddingTop: statusBarHeight + 10 }} 
        className="bg-white/90 border-b border-gray-100 pb-4 px-6 flex-row items-center justify-between z-10"
      >
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 bg-gray-50 rounded-2xl items-center justify-center">
          <StyledText className="text-xl text-gray-600">←</StyledText>
        </TouchableOpacity>
        <StyledText className="text-[18px] font-black text-gray-900">
          {formatText(i18n.t('notifications') || '消息中心')}
        </StyledText>
        <StyledView className="w-10" />
      </StyledView>

      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#EF4444" />}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#EF4444" className="mt-20" />
        ) : !currentUserId ? (
          <StyledView className="items-center mt-32">
            <StyledText className="text-gray-400 font-bold text-base">请先登录后查看</StyledText>
          </StyledView>
        ) : messages.length === 0 ? (
          <StyledView className="items-center mt-32">
            <StyledText className="text-6xl mb-6">📭</StyledText>
            <StyledText className="text-gray-400 font-bold text-base">暂时没有新消息</StyledText>
          </StyledView>
        ) : (
          messages.map((msg, idx) => (
            <React.Fragment key={msg.id || idx}>
              {renderMessageContent(msg)}
            </React.Fragment>
          ))
        )}
      </ScrollView>
    </StyledView>
  );
}