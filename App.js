import { StatusBar } from 'expo-status-bar';
import { Text, View, ScrollView, Image, TouchableOpacity, TextInput, SafeAreaView } from 'react-native';

export default function App() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      <ScrollView className="flex-1 px-6 pt-8" showsVerticalScrollIndicator={false}>
        
        {/* 1. 頂部導航與使用者頭像 */}
        <View className="flex-row justify-between items-center mb-8 mt-4">
          <View>
            <Text className="text-4xl font-black text-gray-900 tracking-tighter">
              penana<Text className="text-teal-500">.</Text>
            </Text>
            <Text className="text-sm text-gray-500 font-medium mt-1">你的專屬私人旅行管家</Text>
          </View>
          <TouchableOpacity className="w-12 h-12 bg-gray-900 rounded-full items-center justify-center shadow-md active:opacity-70">
            <Text className="text-white font-bold text-lg">J</Text>
          </TouchableOpacity>
        </View>

        {/* 2. 搜尋列 */}
        <View className="flex-row items-center bg-white px-4 py-4 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <Text className="text-gray-400 mr-3 text-lg">🔍</Text>
          <TextInput 
            placeholder="想去哪裡？例如：呼倫貝爾、哈爾濱" 
            placeholderTextColor="#9ca3af"
            className="flex-1 text-base text-gray-800"
          />
        </View>

        {/* 3. 服務分類 */}
        <Text className="text-lg font-black text-gray-900 mb-4">探索服務</Text>
        <View className="flex-row justify-between mb-10">
          {['行程定制', '美食挖掘', '代訂住宿', '交通規劃'].map((item, index) => (
            <TouchableOpacity key={index} className="items-center active:opacity-70">
              <View className="w-16 h-16 bg-white rounded-2xl items-center justify-center shadow-sm mb-2 border border-gray-50">
                <Text className="text-2xl">
                  {index === 0 ? '🗺️' : index === 1 ? '🍜' : index === 2 ? '🏨' : '✈️'}
                </Text>
              </View>
              <Text className="text-xs text-gray-600 font-bold">{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 4. 行程卡片區塊 */}
        <View className="flex-row justify-between items-end mb-4">
          <Text className="text-lg font-black text-gray-900">我的行程清單</Text>
          <TouchableOpacity><Text className="text-teal-500 font-bold text-sm">查看全部</Text></TouchableOpacity>
        </View>

        {/* 呼倫貝爾專屬行程卡片 */}
        <TouchableOpacity className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 mb-6 active:opacity-90">
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800' }} 
            className="w-full h-48"
          />
          <View className="p-5">
            <View className="flex-row justify-between items-center mb-3">
              <View className="bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
                <Text className="text-teal-600 text-xs font-black">9天8夜</Text>
              </View>
              <Text className="text-gray-400 text-xs font-bold">即將出發</Text>
            </View>
            <Text className="text-xl font-black text-gray-900 mb-1">呼倫貝爾 + 哈爾濱跨省深度遊</Text>
            <Text className="text-sm text-gray-500 mb-5 leading-relaxed">包含 74 個地點 · 交通與酒店已確認</Text>
            
            <View className="bg-gray-900 py-3 rounded-xl items-center">
              <Text className="text-white font-bold text-base">打開行程地圖</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View className="h-12"></View>

      </ScrollView>
    </SafeAreaView>
  );
}