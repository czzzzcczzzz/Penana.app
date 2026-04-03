import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar as RNStatusBar } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { styled } from 'nativewind';

const StyledView = styled(View);
const StyledText = styled(Text);

// 這裡保持你那 74 個地點的數據結構 (省略重複部分，實際代碼中請保留完整數據)
const fullItinerary = [
  { day: 'Day 1', date: '出發', items: [
    { title: '廣州南站', note: 'G898 21:22開', icon: '🚄' },
    { title: '北京西站', note: 'G898 06:53到', icon: '🚉' }
  ]},
  { day: 'Day 2', date: '哈爾濱', items: [
    { title: '北京朝陽站', note: 'G917 14:50開前往哈爾濱', icon: '🚄' },
    { title: '天宮院小吃', note: '專業包子炒肝兒(簋街店)', icon: '🥟' },
    { title: '清真·鴉兒李記', note: '奶皮子酸奶推薦', icon: '🍦' },
    { title: '胡大飯店(總店)', note: '小龍蝦、羊肉串、肥腸', icon: '🥘' },
    { title: '哈爾濱西站', note: 'G917 19:25到', icon: '🚉' },
    { title: '哈爾濱西站萬達亞朵酒店', note: '入住辦理', icon: '🏨' }
  ]},
  { day: 'Day 3', date: '滿洲里', items: [
    { title: '斯大林公園', note: '松花江畔避暑勝地', icon: '🌳' },
    { title: '人民防洪勝利紀念塔', note: '標誌性建築打卡', icon: '🗼' },
    { title: '中央大街步行街', note: '俄羅斯風情建築群', icon: '🏛️' },
    { title: '聖·索菲亞教堂', note: '建築藝術博物館', icon: '⛪' },
    { title: '遠大購物中心', note: '-1樓吃午飯', icon: '🍴' },
    { title: '秋林食品博物館', note: '必買紅腸', icon: '🥩' },
    { title: '樺南大碗麻辣燙', note: '晚飯推薦', icon: '🥣' },
    { title: '哈爾濱站', note: 'K7091 20:55開往滿洲里', icon: '🚂' },
    { title: '滿洲里站', note: '次日 08:45到', icon: '🚉' },
    { title: '滿洲里外交會館', note: '特色景觀房入住', icon: '🏨' },
    { title: '成吉思汗拴馬樁', note: '像海一樣的呼倫湖，撿瑪瑙', icon: '📍' },
    { title: '盧布里西餐廳', note: '紅菜湯、碳烤腸盤、奶酪包', icon: '🥩' },
    { title: '滿洲里套娃景區', note: '大馬戲、冰舞秀、電音節', icon: '🎡' },
    { title: '滿洲里口岸國門景區', note: '41號界碑、北疆明珠塔', icon: '🇨🇳' },
    { title: '滿洲里北湖公園', note: '看日落絕佳位', icon: '🌅' },
    { title: '愛尚火鍋', note: '涮羊肉晚餐', icon: '🍲' }
  ]},
  { day: 'Day 4', date: '黑山頭', items: [
    { title: '巴爾虎蒙古部落', note: '10:00 馬之舞表演', icon: '🐎' },
    { title: '186彩帶河', note: '網紅滑草、俯瞰河流', icon: '🌈' },
    { title: '黑山頭哈撒爾馬場', note: '草原騎馬體驗', icon: '🐎' },
    { title: '慶豐園飯店', note: '當地特色晚餐', icon: '🍴' },
    { title: '格日樂圖民宿', note: '黑山頭蒙古包體驗', icon: '⛺' }
  ]},
  { day: 'Day 5', date: '恩和', items: [
    { title: '美麗草原牧戶', note: '家訪、擠牛奶、餵小羊', icon: '🐑' },
    { title: '草原彩色小火車', note: '穿梭邊界線看日落', icon: '🚂' },
    { title: '額爾古納河烏蘭山', note: '滑索、網紅鞦韆、極限滑草', icon: '⛰️' },
    { title: '恩和後山', note: '草原日落攝影', icon: '📸' },
    { title: '恩和哈烏爾酒店', note: '俄式木刻楞入住', icon: '🏡' }
  ]},
  { day: 'Day 6', date: '室韋/臨江', items: [
    { title: '塔莉婭手工列巴坊', note: 'DIY列巴與套娃', icon: '🍞' },
    { title: '哈烏爾河景區', note: '棧道登頂俯瞰河流', icon: '💧' },
    { title: '室韋界河遊船', note: '中俄第一橋、近觀俄方', icon: '🚢' },
    { title: '奧洛契莊園', note: '世界最大農作物太極圖', icon: '☯️' },
    { title: '室韋額風莊園', note: '邊境民宿入住', icon: '🏨' }
  ]},
  { day: 'Day 7', date: '莫爾道嘎/根河', items: [
    { title: '莫爾道嘎森林公園', note: '森林小火車、樟子松站', icon: '🌲' },
    { title: '林溪水畔/花園林海', note: '原始森林攝影機位', icon: '📸' },
    { title: '敖魯古雅使鹿部落', note: '餵馴鹿、鄂溫克民族劇', icon: '🦌' },
    { title: '根林木屋賓館', note: '入住森林木屋', icon: '🏡' }
  ]},
  { day: 'Day 8', date: '額爾古納/海拉爾', items: [
    { title: '額爾古納國家濕地公園', note: '飛龍橋、大美濕地俯瞰', icon: '🌾' },
    { title: '白樺林景區', note: '林鹿之巔觀景台打卡', icon: '🌳' },
    { title: '莫爾格勒河景區', note: '天下第一曲水、自駕北岸', icon: '🌊' },
    { title: '呼倫貝爾歷史博物館', note: '免費參觀、歷史溯源', icon: '🏛️' },
    { title: '成吉思汗廣場', note: '海拉爾標誌性建築', icon: '🗿' },
    { title: '呼倫貝爾古城', note: '探秘草原邊城風情', icon: '🏮' },
    { title: '都蘭蒙餐館', note: '手扒肉、肚包肉推薦', icon: '🍖' },
    { title: '天益華辰酒店', note: '海拉爾最後一晚入住', icon: '🏨' }
  ]},
  { day: 'Day 9', date: '返程', items: [
    { title: '海拉爾機場', note: 'CZ8988 15:00起飛', icon: '✈️' },
    { title: '廣州白雲機場', note: '19:55 抵達結束旅程', icon: '🏠' }
  ]}
];

export default function CleanDetails() {
  const router = useRouter();

  // 獲取 Android 狀態欄的實際高度
  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight : 0;

  return (
    <View className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      
      {/* 核心修正：動態狀態欄佔位符 */}
      <View style={{ height: statusBarHeight, backgroundColor: 'white' }} />

      {/* 固定頂部導航欄 */}
      <StyledView className="px-6 py-4 border-b border-gray-100 flex-row items-center bg-white z-50">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="w-10 h-10 bg-gray-50 rounded-full items-center justify-center mr-4"
        >
          <StyledText className="text-gray-900 text-xl font-bold">←</StyledText>
        </TouchableOpacity>
        <StyledView className="flex-1">
          <StyledText className="text-2xl font-black text-gray-900">呼倫貝爾全紀實</StyledText>
          <StyledText className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-0.5">9 Days / 74 Places</StyledText>
        </StyledView>
      </StyledView>

      <ScrollView className="flex-1 bg-white" showsVerticalScrollIndicator={false}>
        {/* 行程詳情流 */}
        <StyledView className="px-6 pt-6 pb-40">
          {fullItinerary.map((dayPlan, dIdx) => (
            <StyledView key={dIdx} className="mb-12">
              <StyledView className="flex-row items-baseline mb-6 pb-2 border-b border-gray-50">
                <StyledText className="text-3xl font-black text-gray-900 mr-3">{dayPlan.day}</StyledText>
                <StyledText className="text-gray-400 font-bold uppercase tracking-widest text-xs">{dayPlan.date}</StyledText>
              </StyledView>

              {dayPlan.items.map((item, iIdx) => (
                <StyledView key={iIdx} className="flex-row mb-6">
                  <StyledView className="items-center mr-4 w-10">
                    <StyledView className="w-10 h-10 bg-gray-50 rounded-2xl items-center justify-center border border-gray-100 shadow-sm">
                      <StyledText className="text-xl">{item.icon}</StyledText>
                    </StyledView>
                    {iIdx !== dayPlan.items.length - 1 && <StyledView className="w-0.5 flex-1 bg-gray-200 my-2" />}
                  </StyledView>

                  <StyledView className="flex-1 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                    <StyledText className="text-lg font-black text-gray-900 mb-1">{item.title}</StyledText>
                    <StyledView className="bg-gray-50 p-3 rounded-2xl border border-gray-50 mt-1">
                       <StyledText className="text-gray-500 text-[13px] leading-5 font-medium">{item.note}</StyledText>
                    </StyledView>
                  </StyledView>
                </StyledView>
              ))}
            </StyledView>
          ))}

          <StyledView className="items-center mt-4">
             <StyledText className="text-gray-200 font-black tracking-widest uppercase text-[10px]">End of Journey</StyledText>
          </StyledView>
        </StyledView>
      </ScrollView>

{/* 底部浮動按鈕 */}
      <StyledView className="absolute bottom-10 left-6 right-6">
        <TouchableOpacity 
          onPress={() => router.push('/create')} // 👈 加上這行跳轉邏輯
          className="bg-red-500 py-6 rounded-[30px] items-center shadow-xl shadow-red-100 flex-row justify-center active:opacity-90"
        >
          <StyledText className="text-white font-black text-sm tracking-widest uppercase">聯繫 Joey 開啟定制</StyledText>
        </TouchableOpacity>
      </StyledView>
    </View>
  );
}