import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, Platform, StatusBar as RNStatusBar, RefreshControl } from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  const fetchOrders = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('Penana')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setOrders(data);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { fetchOrders(); }, []);
  const onRefresh = useCallback(() => { setRefreshing(true); fetchOrders(); }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Stack.Screen options={{ headerShown: false }} />
      
      <StyledView style={{ paddingTop: statusBarHeight }} className="bg-white border-b border-gray-100 flex-row items-center justify-between px-5 py-4 z-10 shadow-sm">
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center bg-gray-50 rounded-full">
          <StyledText className="text-xl font-bold text-gray-900">←</StyledText>
        </TouchableOpacity>
        <StyledText className="text-lg font-black text-gray-900">我的定制訂單</StyledText>
        <View className="w-10" /> 
      </StyledView>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {loading ? (
          <ActivityIndicator color="#EF4444" size="large" className="mt-20" />
        ) : orders.length > 0 ? (
          orders.map((item) => {
            const status = item.status?.toLowerCase();
            
            // 💡 邏輯：只有 paid 是綠色，under_review 是橙色，其他全是紅色
            let statusBadge = { text: 'Pending', color: 'text-red-500', bg: 'bg-red-50' };

            if (status === 'paid') {
              statusBadge = { text: 'Active', color: 'text-green-600', bg: 'bg-green-50' };
            } else if (status === 'under_review' || status === 'reviewing') {
              statusBadge = { text: 'Reviewing', color: 'text-orange-500', bg: 'bg-orange-50' };
            }

            return (
              <StyledView key={item.id} className="bg-white p-6 rounded-[35px] mb-4 shadow-sm border border-gray-100">
                <StyledView className="flex-row justify-between items-center mb-5">
                  <StyledView>
                    <StyledText className="text-xl font-black text-gray-900">{item.city} 定制方案</StyledText>
                    <StyledText className="text-[10px] text-gray-300 font-bold mt-1">ID: #{item.id.slice(0,8)}</StyledText>
                  </StyledView>
                  <StyledView className={`px-4 py-1.5 rounded-full ${statusBadge.bg}`}>
                    <StyledText className={`text-[10px] font-black uppercase ${statusBadge.color}`}>{statusBadge.text}</StyledText>
                  </StyledView>
                </StyledView>

                <StyledView className="flex-row justify-between items-end border-t border-gray-50 pt-5">
                  <StyledView>
                    <StyledText className="text-[10px] text-gray-400 font-black mb-1">方案費用</StyledText>
                    <StyledText className="text-2xl font-black text-red-500">¥ {item.amount}</StyledText>
                  </StyledView>

                  {status === 'paid' ? (
                    <TouchableOpacity onPress={() => Alert.alert("解鎖成功 🎉", "WeChat: czzzzcczzzz")} className="bg-gray-900 px-6 py-4 rounded-2xl shadow-lg">
                      <StyledText className="text-white font-bold text-xs">查看完整攻略</StyledText>
                    </TouchableOpacity>
                  ) : (status === 'under_review' || status === 'reviewing') ? (
                    <StyledView className="bg-orange-100 px-6 py-4 rounded-2xl">
                      <StyledText className="text-orange-600 font-bold text-xs">財務核實中...</StyledText>
                    </StyledView>
                  ) : (
                    <TouchableOpacity 
                      onPress={() => router.push({ pathname: '/pay', params: { id: item.id, amount: item.amount, city: item.city } })}
                      className="bg-red-500 px-6 py-4 rounded-2xl shadow-lg shadow-red-100"
                    >
                      <StyledText className="text-white font-bold text-xs">立即支付解鎖</StyledText>
                    </TouchableOpacity>
                  )}
                </StyledView>
              </StyledView>
            );
          })
        ) : (
          <StyledText className="text-center mt-20 text-gray-400">暫無訂單</StyledText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}