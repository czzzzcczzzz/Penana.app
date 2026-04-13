import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage'; // 💡 引入本地存儲
import { createClient } from '@supabase/supabase-js';

// 替換成你自己的 Supabase 資訊
const supabaseUrl = 'https://akwijjdwvktlfatekrun.supabase.co';
const supabaseAnonKey = 'sb_publishable_IIuOlpMsF9Iqv81rZQ37Ew_rf5qRwPW';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage, // 💡 關鍵1：告訴 Supabase 把登錄狀態存在手機本地
    autoRefreshToken: true, // 💡 關鍵2：自動刷新登錄狀態，用戶永遠不需要手動重登
    persistSession: true,   // 💡 關鍵3：開啟會話持久化
    detectSessionInUrl: false, // React Native 不需要這個（網頁端才需要）
  },
});