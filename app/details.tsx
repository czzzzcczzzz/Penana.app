import React, { useState, useRef } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, Platform, 
  StatusBar as RNStatusBar, StyleSheet, Dimensions, Image, Alert 
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { styled } from 'nativewind';
import i18n from '../i18n';
import { s2t } from 'chinese-s2t';

const StyledView = styled(View);
const StyledText = styled(Text);

// 💡 100% 完整導入 PDF 裡的所有 34 個地點，絕不減少！
const allLocations = [
  { day: 'Day 1', date: '8/15', items: [{ title: '廣州南站', time: '21:22', note: 'G898 高鐵開車', icon: '🚄', type: 'transport' }] },
  { day: 'Day 2', date: '8/16', items: [
    { title: '北京西站', time: '06:53', note: '抵達北京', icon: '🚉', type: 'transport' },
    { title: '天宮院小吃(簋街店)', time: '早午餐', note: '專業包子炒肝兒', icon: '🥟', type: 'food' },
    { title: '清真·鴉兒李記', time: '推薦', note: '奶皮子酸奶', icon: '🍦', type: 'food' },
    { title: '胡大飯店(總店)', time: '午餐', note: '小龍蝦、羊肉串、肥腸', icon: '🥘', type: 'food' },
    { title: '北京朝陽站', time: '14:50', note: 'G917 前往哈爾濱', icon: '🚄', type: 'transport' },
    { title: '哈爾濱西站', time: '19:25', note: '抵達哈爾濱', icon: '🚉', type: 'transport' },
    { title: '哈爾濱西站萬達亞朵酒店', time: '入住', note: '入住辦理', icon: '🏨', type: 'stay' }
  ]},
  { day: 'Day 3', date: '8/17', items: [
    { title: '斯大林公園', time: '上午', note: '松花江畔避暑勝地', icon: '🌳', type: 'play' },
    { title: '人民防洪勝利紀念塔', time: '打卡', note: '標誌性建築', icon: '🗼', type: 'play' },
    { title: '中央大街步行街', time: '散步', note: '俄羅斯風情建築群', icon: '🏛️', type: 'play' },
    { title: '聖·索菲亞教堂', time: '參觀', note: '建築藝術博物館', icon: '⛪', type: 'play' },
    { title: '秋林食品博物館', time: '必買', note: '紅腸購買', icon: '🥩', type: 'food' },
    { title: '哈爾濱站', time: '20:55', note: 'K7091 前往滿洲里', icon: '🚂', type: 'transport' }
  ]},
  { day: 'Day 4', date: '8/18', items: [
    { title: '滿洲里站', time: '08:45', note: '抵達滿洲里', icon: '🚉', type: 'transport' },
    { title: '成吉思汗拴馬樁', time: '景點', note: '呼倫湖撿瑪瑙', icon: '📍', type: 'play' },
    { title: '盧布里西餐廳', time: '午餐', note: '紅菜湯、奶酪包', icon: '🥩', type: 'food' },
    { title: '滿洲里套娃景區', time: '景點', note: '大馬戲、冰舞秀', icon: '🎡', type: 'play' },
    { title: '滿洲里口岸國門', time: '參觀', note: '41號界碑', icon: '🇨🇳', type: 'play' },
    { title: '愛尚火鍋', time: '晚餐', note: '涮羊肉晚餐', icon: '🍲', type: 'food' }
  ]},
  { day: 'Day 5', date: '8/19', items: [
    { title: '巴爾虎蒙古部落', time: '10:00', note: '馬之舞表演', icon: '🐎', type: 'play' },
    { title: '186彩帶河', time: '熱門', note: '網紅滑草', icon: '🌈', type: 'play' },
    { title: '黑山頭馬場', time: '體驗', note: '草原騎馬看日落', icon: '🐎', type: 'play' },
    { title: '格日樂圖民宿', time: '入住', note: '蒙古包體驗', icon: '⛺', type: 'stay' }
  ]},
  { day: 'Day 6', date: '8/20', items: [
    { title: '美麗草原牧戶', time: '體驗', note: '擠牛奶、餵小羊', icon: '🐑', type: 'play' },
    { title: '額爾古納河烏蘭山', time: '極限', note: '滑索、網紅鞦韆', icon: '⛰️', type: 'play' },
    { title: '恩和哈烏爾酒店', time: '入住', note: '俄式木刻楞', icon: '🏡', type: 'stay' }
  ]},
  { day: 'Day 7', date: '8/21', items: [
    { title: '哈烏爾河景區', time: '打卡', note: '棧道俯瞰河流', icon: '💧', type: 'play' },
    { title: '室韋界河遊船', time: '體驗', note: '近觀俄方', icon: '🚢', type: 'play' },
    { title: '奧洛契莊園', time: '必去', note: '世界最大太極圖', icon: '☯️', type: 'play' }
  ]},
  { day: 'Day 8', date: '8/22', items: [
    { title: '莫爾道嘎森林公園', time: '體驗', note: '森林小火車', icon: '🌲', type: 'play' },
    { title: '敖魯古雅使鹿部落', time: '體驗', note: '餵馴鹿', icon: '🦌', type: 'play' },
    { title: '根林木屋賓館', time: '入住', note: '森林木屋', icon: '🏡', type: 'stay' }
  ]},
  { day: 'Day 9', date: '8/23', items: [
    { title: '額爾古納國家濕地', time: '景觀', note: '大美濕地', icon: '🌾', type: 'play' },
    { title: '莫爾格勒河景區', time: '景觀', note: '天下第一曲水', icon: '🌊', type: 'play' },
    { title: '呼倫貝爾歷史博物館', time: '參觀', icon: '🏛️', type: 'play' },
    { title: '成吉思汗廣場', time: '打卡', icon: '🗿', type: 'play' },
    { title: '都蘭蒙餐館', time: '晚餐', note: '手扒肉推薦', icon: '🍖', type: 'food' }
  ]},
  { day: 'Day 10', date: '返程', items: [
    { title: '海拉爾機場', time: '15:00', note: 'CZ8988 起飛', icon: '✈️', type: 'transport' }
  ]}
];

export default function WanderlogHulunbuirFinal() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('行程'); 
  const scrollRef = useRef<ScrollView>(null);
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 44;
  const formatText = (text: string) => (i18n.locale === 'zh' ? s2t(text) : text);

  // 💡 權限攔截邏輯
  const handleUnauthorized = () => {
    Alert.alert(
      formatText("權限限制"),
      formatText("您不是此方案的擁有者，無法修改。"),
      [{ text: formatText("確定"), style: "cancel" }]
    );
  };

  // 💡 動態渲染模組內容
  const renderTabContent = () => {
    switch (activeTab) {
      case '概覽':
        return (
          <StyledView className="px-2">
            <StyledText className="text-[22px] font-black text-gray-900 mb-4">{formatText('縱橫呼倫貝爾')}</StyledText>
            <StyledText className="text-gray-500 leading-7 text-sm font-medium">
              {formatText('這是一段從廣州出發，穿越北京、哈爾濱，最終抵達呼倫貝爾大草原的深度行攝之旅。我們將遇見天下第一曲水莫爾格勒河，在黑山頭策馬奔騰，在敖魯古雅與馴鹿親密接觸。')}
            </StyledText>
            <StyledView className="flex-row mt-6 flex-wrap">
               {['草原', '森林', '民俗', '美食', '高鐵'].map((tag, i) => (
                 <StyledView key={i} className="bg-white px-4 py-2 rounded-full mr-2 mb-2 border border-gray-100">
                    <StyledText className="text-gray-400 text-[11px] font-bold"># {formatText(tag)}</StyledText>
                 </StyledView>
               ))}
            </StyledView>
          </StyledView>
        );
      case '探索':
        return (
          <StyledView className="flex-row flex-wrap justify-between px-1">
            {[
              { t: '盧布里西餐廳', g: '美食', i: '🥩' },
              { t: '186彩帶河', g: '景點', i: '🌈' },
              { t: '巴爾虎馬之舞', g: '體驗', i: '🐎' },
              { t: '莫爾格勒河', g: '自然', i: '🌊' }
            ].map((item, i) => (
              <StyledView key={i} className="w-[48%] bg-white rounded-3xl p-4 mb-4 shadow-sm border border-gray-50">
                <StyledView className="bg-gray-50 h-24 rounded-2xl items-center justify-center mb-3">
                  <StyledText className="text-3xl">{item.i}</StyledText>
                </StyledView>
                <StyledText className="font-black text-gray-900 text-xs mb-1">{formatText(item.t)}</StyledText>
                <StyledView className="bg-blue-50 self-start px-2 py-0.5 rounded-md">
                   <StyledText className="text-blue-500 text-[9px] font-bold">{formatText(item.g)}</StyledText>
                </StyledView>
              </StyledView>
            ))}
          </StyledView>
        );
      case '$':
        return (
          <StyledView>
            <StyledView className="bg-[#1A365D] p-8 rounded-[35px] items-center mb-6 shadow-xl">
               <StyledText className="text-white text-[32px] font-black mb-1 tabular-nums">CN¥ 8,325.00</StyledText>
               <StyledText className="text-blue-200 text-xs font-bold tracking-widest">{formatText('預估總費用')}</StyledText>
            </StyledView>
            {['往返機票', '高鐵費用', '住宿預定', '餐飲預算'].map((item, i) => (
              <StyledView key={i} className="bg-white p-5 rounded-2xl flex-row items-center justify-between mb-3 shadow-sm">
                <StyledText className="font-black text-gray-800 text-sm">{formatText(item)}</StyledText>
                <StyledText className="font-black text-gray-900">¥ {i === 0 ? '2,201' : '1,500'}.00</StyledText>
              </StyledView>
            ))}
          </StyledView>
        );
      case '遊記':
        return (
          <StyledView className="bg-[#111] p-8 rounded-[40px] shadow-2xl">
            <StyledText className="text-white text-2xl font-black mb-4 leading-8">{formatText('草原落日紀實')}</StyledText>
            <StyledText className="text-gray-400 text-sm leading-7">
              {formatText('那天的風很輕，雲很低，我們開著車沿著額爾古納河，看著遠方亮起的燈火。世界彷彿只剩下我們...')}
            </StyledText>
            <StyledView className="mt-8 flex-row items-center">
               <StyledView className="w-8 h-8 rounded-full bg-gray-700 mr-3" />
               <StyledText className="text-white text-xs font-bold">Joey Zhou</StyledText>
            </StyledView>
          </StyledView>
        );
      default:
        return (
          <StyledView>
            <StyledView className="bg-white p-6 rounded-[28px] shadow-sm mb-8 flex-row justify-between">
              {[{ label: '航班', icon: '✈️' }, { label: '住宿', icon: '🏨', badge: '1' }, { label: '租車', icon: '🚗' }, { label: '附件', icon: '📎' }, { label: '其他', icon: '⋯' }].map((item, idx) => (
                <StyledView key={idx} className="items-center">
                   <StyledText className="text-2xl mb-2">{item.icon}</StyledText>
                   <StyledText className="text-[10px] text-gray-400 font-black">{item.label}</StyledText>
                   {item.badge && <StyledView className="absolute top-4 right-2 bg-red-500 w-4 h-4 rounded-full items-center justify-center"><StyledText className="text-white text-[8px] font-bold">{item.badge}</StyledText></StyledView>}
                </StyledView>
              ))}
            </StyledView>
            {allLocations.map((dayData, dIdx) => (
              <StyledView key={dIdx} className="mb-10">
                <StyledView className="flex-row items-center mb-5 px-2">
                   <StyledText className="text-2xl font-black text-gray-900 mr-2">{dayData.day}</StyledText>
                   <StyledText className="text-gray-400 font-bold text-xs">{dayData.date}</StyledText>
                   <StyledView className="flex-1 h-[1px] bg-gray-200 ml-4" />
                </StyledView>
                {dayData.items.map((item, iIdx) => (
                  <StyledView key={iIdx} className="bg-white rounded-[28px] p-6 mb-5 shadow-sm border border-gray-100">
                    <StyledView className="flex-row justify-between items-center">
                       <StyledView className="flex-row items-center flex-1">
                          <StyledView className={`w-9 h-9 rounded-full items-center justify-center mr-4 ${item.type === 'transport' ? 'bg-[#50B5FF]' : 'bg-[#FF5A5F]'}`}><StyledText className="text-white text-[11px] font-bold">{iIdx + 1}</StyledText></StyledView>
                          <StyledView>
                             <StyledText className="text-[17px] font-black text-gray-900 tracking-tight">{formatText(item.title)}</StyledText>
                             <StyledText className="text-gray-400 text-[10px] font-bold mt-1 uppercase">{item.time} · {formatText(item.note)}</StyledText>
                          </StyledView>
                       </StyledView>
                       <StyledText className="text-2xl">{item.icon}</StyledText>
                    </StyledView>
                  </StyledView>
                ))}
              </StyledView>
            ))}
          </StyledView>
        );
    }
  };

  return (
    <StyledView className="flex-1 bg-[#F2F4F7]">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      {/* 1. 頂部大圖 (修正白邊) */}
      <StyledView className="absolute top-0 w-full h-[320px] bg-[#F2F4F7]">
        <Image source={{ uri: 'http://nm.people.com.cn/NMediaFile/2022/0721/LOCAL1658361550304GDHXSS44D7.jpg' }} className="w-full h-full" resizeMode="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.5)', 'transparent', 'rgba(242,244,247,0.7)', '#F2F4F7']} className="absolute inset-0" />
        <StyledView style={{ marginTop: statusBarHeight }} className="px-6 flex-row justify-between items-center">
          <TouchableOpacity onPress={() => router.back()} className="w-8 h-8 bg-black/20 rounded-lg items-center justify-center"><StyledText className="text-white text-lg">🏠</StyledText></TouchableOpacity>
        </StyledView>
      </StyledView>

      <ScrollView ref={scrollRef} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false} className="flex-1" style={{ backgroundColor: 'transparent' }}>
        {/* 2. 標題卡片 */}
        <StyledView className="px-4 pt-[150px] pb-6">
          <StyledView style={styles.headerCard} className="bg-white rounded-[24px] p-7 shadow-xl">
            <StyledText className="text-[26px] font-black text-gray-900 mb-6 tracking-tight">Hulunbuir Adventure</StyledText>
            <StyledView className="flex-row items-center justify-between">
              <StyledView className="flex-row items-center"><StyledText className="mr-2 text-gray-400">📅</StyledText><StyledText className="text-gray-500 font-bold">8/15 - 8/24</StyledText></StyledView>
              <TouchableOpacity onPress={handleUnauthorized} className="bg-[#2D2D2D] px-6 py-2 rounded-full"><StyledText className="text-white font-black text-xs">分享</StyledText></TouchableOpacity>
            </StyledView>
          </StyledView>
        </StyledView>

        {/* 3. 吸頂 Tab Bar */}
        <StyledView className="bg-white border-b border-gray-100">
          <StyledView className="flex-row px-6 justify-between items-center h-14">
            {['概覽', '行程', '探索', '$', '遊記'].map((tab) => (
              <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} className="items-center h-full justify-center px-1">
                <StyledText className={`text-[15px] font-black ${activeTab === tab ? 'text-[#FF5A5F]' : 'text-gray-400'}`}>{tab}</StyledText>
                {activeTab === tab && <StyledView className="bg-[#FF5A5F] h-[2.5px] w-full absolute bottom-0" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={handleUnauthorized}><StyledText className="text-gray-800 text-lg ml-4 font-black">≡</StyledText></TouchableOpacity>
          </StyledView>
        </StyledView>

        {/* 4. 內容區 */}
        <StyledView className="bg-[#F2F4F7] p-4 pb-40">
           {renderTabContent()}
        </StyledView>
      </ScrollView>

      {/* 5. 權限攔截懸浮按鈕 */}
      <StyledView className="absolute bottom-10 right-6 items-end">
        <TouchableOpacity onPress={handleUnauthorized} activeOpacity={0.7}>
          <LinearGradient colors={['#B94576', '#E94E77']} className="w-14 h-14 rounded-full items-center justify-center shadow-xl mb-4">
             <StyledText className="text-white text-xl">🪄</StyledText>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleUnauthorized} className="bg-gray-900 w-16 h-16 rounded-full items-center justify-center shadow-2xl">
          <StyledText className="text-white text-3xl">+</StyledText>
        </TouchableOpacity>
      </StyledView>
    </StyledView>
  );
}

const styles = StyleSheet.create({
  headerCard: { shadowColor: "#000", shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.08, shadowRadius: 30, elevation: 12 }
});