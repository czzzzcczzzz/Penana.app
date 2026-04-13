import * as Localization from 'expo-localization';
import { I18n } from 'i18n-js';

const translations = {
  "zh": { // 繁體中文 (zh-Hant)
    welcome: "你好，", guest: "旅行者", slogan: "專業私人定制", searchPh: "輸入目的地，開啟專屬行程",
    hotCase: "熱門定制案例", more: "更多", viewDetail: "點擊查看此方案詳情", whyUs: "為什麼選擇 Penana",
    adv1: "1對1深度定制", desc1: "拒絕千篇一律", adv2: "本地吃貨雷達", desc2: "避開網紅商業店",
    adv3: "酒店底價預訂", desc3: "幫你省下20%", adv4: "全程地圖導航", desc4: "手機App隨時看",
    tab1: "探索", tab2: "足跡", tab3: "開始定制", tab4: "定制師", tab5: "我的",
    whereTo: "想去哪裡？", cityPh: "搜尋城市、國家...", noResult: "未找到相關目的地", back: "←",
    stepTitle: "定制您的專屬攻略", idea: "告訴我們您的想法", destination: "目的地：", baseInfo: "📍 基礎行程",
    days: "出遊天數", people: "出行人數", mode: "出行方式", companion: "👥 同行人員",
    care: "👨‍👩‍👧‍👦 包含老人或小孩", pref: "✨ 旅行偏好", budget: "預算範圍 (如：5000/人)", budgetPh: "請填寫預計花費...", 
    detail: "📝 具體細節", must: "必打卡景點 (選填)", mustPh: "例如：想去廣州塔...", diet: "飲食偏好 (選填)", dietPh: "例如：無辣不歡...",
    note: "其他備註 (選填)", notePh: "有什麼想告訴定制師的...", submit: "開始專屬定制",
    budgetAlert: "請輸入大概預算，方便我們為您規劃喔！", alertTitle: "提示",
    m1: "高鐵", m2: "飛機", m3: "自駕", m4: "包車", c1: "家庭", c2: "情侶", c3: "朋友", c4: "單人",
    s1: "特種兵暴走", s2: "佛系休閒", s3: "文化打卡", s4: "美食探店", s5: "重拍照",
    itineraryTitle: "呼倫貝爾全紀實", contactJoey: "聯繫 Joey 開啟定制", chatTitle: "專屬定制師", 
    syncOk: "需求已同步", syncMsg: "定制師已收到您的行程需求，請在下方對話框與我們聯繫。", end: "行程結束",
    loginTitle: "Login", welcomeBack: "Welcome back to Penana", accountPh: "手機號 / Email", passPh: "密碼", loginBtn: "立即進入",
    noAccount: "還沒有帳號？ ", goRegister: "立即註冊", registerTitle: "Join Us", regSub: "支持手機號或郵箱註冊", regBtn: "完成註冊",
    notLoggedIn: "尚未登錄", goLogin: "去登錄 / 註冊", vip: "會員", myOrders: "我的定制訂單", sysSettings: "系統設置", logout: "退出登錄",
    prefs: "Preferences", push: "行程動態推送", lang: "多語言設置 (Language)", clearCache: "清除本地緩存",
    support: "Support", terms: "服務條款與隱私政策", rate: "給 Penana 評分", about: "關於我們",
    security: "Security", changePass: "修改密碼", deleteAcc: "註銷帳號",
    orderPending: "Pending", orderActive: "Active", orderReview: "Reviewing", planFee: "方案費用", 
    payToUnlock: "立即支付解鎖", reviewing: "財務核實中...", viewGuide: "查看完整攻略", 
    noOrders: "暫無定制訂單", noOrdersDesc: "您還沒有開啟任何旅行定制\n快去探索世界吧！", goExplore: "去逛逛",
    forgotTitle: "帳號申訴客服", forgotNotice: "請在下方告訴客服您的註冊手機號/Email，我們核實後將為您重置密碼。", connecting: "正在連接人工客服...",
    // 🔔 消息中心與足跡 (Moments)
    notifications: "消息通知中心", noNotifications: "暫無新消息", error: "發生錯誤",
    moments: "旅行足跡", shareTrip: "分享你的旅程", post: "發佈", locationPh: "你在哪裡？",
    // 👤 Profile 豪華版新增
    editProfile: "編輯個人資料", footprints: "足跡", likes: "獲讚", following: "關注",
    creationCenter: "創作中心", myFavorites: "我的收藏", drafts: "草稿箱",
    systemServices: "系統服務", helpAndSupport: "幫助與客服", cancel: "取消", save: "保存",
    nickname: "暱稱", location: "所在地", bio: "個人簡介", bioPlaceholder: "分享你的旅行態度...",
    locationPlaceholder: "例如：廣東·廣州", comingSoon: "功能正在開發中，敬請期待！🚀", hint: "提示"
  },
  "zh-Hans": { // 简体中文 (zh-Hans)
    welcome: "你好，", guest: "旅行者", slogan: "专业私人定制", searchPh: "输入目的地，开启专属行程",
    hotCase: "热门定制案例", more: "更多", viewDetail: "点击查看此方案详情", whyUs: "为什么选择 Penana",
    adv1: "1对1深度定制", desc1: "拒绝千篇一律", adv2: "本地吃货雷达", desc2: "避开网红商业店",
    adv3: "酒店底价预订", desc3: "帮你省下20%", adv4: "全程地图导航", desc4: "手机App随时看",
    tab1: "探索", tab2: "足迹", tab3: "开始定制", tab4: "定制师", tab5: "我的",
    whereTo: "想去哪里？", cityPh: "搜索城市、国家...", noResult: "未找到相关目的地", back: "←",
    stepTitle: "定制您的专属攻略", idea: "告诉我们您的想法", destination: "目的地：", baseInfo: "📍 基础行程",
    days: "出游天数", people: "出行人数", mode: "出行方式", companion: "👥 同行人员",
    care: "👨‍👩‍👧‍👦 包含老人或小孩", pref: "✨ 旅行偏好", budget: "预算范围 (如：5000/人)", budgetPh: "请填写预计花费...", 
    detail: "📝 具体细节", must: "必打卡景点 (选填)", mustPh: "例如：想去广州塔...", diet: "饮食偏好 (选填)", dietPh: "例如：无辣不欢...",
    note: "其他备注 (选填)", notePh: "有什么想告诉定制师的...", submit: "开始专属定制",
    budgetAlert: "请输入大概预算，方便我们为您规划喔！", alertTitle: "提示",
    m1: "高铁", m2: "飞机", m3: "自驾", m4: "包车", c1: "家庭", c2: "情侣", c3: "朋友", c4: "单人",
    s1: "特种兵暴走", s2: "佛系休闲", s3: "文化打卡", s4: "美食探店", s5: "重拍照",
    itineraryTitle: "呼伦贝尔全纪实", contactJoey: "联系 Joey 开启定制", chatTitle: "专属定制师", 
    syncOk: "需求已同步", syncMsg: "定制师已收到您的行程需求，请在下方对话框与我们联系。", end: "行程结束",
    loginTitle: "Login", welcomeBack: "Welcome back to Penana", accountPh: "手机号 / Email", passPh: "密码", loginBtn: "立即进入",
    noAccount: "还没有帐号？ ", goRegister: "立即注册", registerTitle: "Join Us", regSub: "支持手机号或邮箱注册", regBtn: "完成注册",
    notLoggedIn: "尚未登录", goLogin: "去登录 / 注册", vip: "会员", myOrders: "我的定制订单", sysSettings: "系统设置", logout: "退出登录",
    prefs: "Preferences", push: "行程动态推送", lang: "多语言设置 (Language)", clearCache: "清除本地缓存",
    support: "Support", terms: "服务条款与隐私政策", rate: "给 Penana 评分", about: "关于我们",
    security: "Security", changePass: "修改密码", deleteAcc: "注销帐号",
    orderPending: "Pending", orderActive: "Active", orderReview: "Reviewing", planFee: "方案费用", 
    payToUnlock: "立即支付解锁", reviewing: "财务核实中...", viewGuide: "查看完整攻略", 
    noOrders: "暂无定制订单", noOrdersDesc: "您还没有开启任何旅行定制\n快去探索世界吧！", goExplore: "去逛逛",
    forgotTitle: "帐号申诉客服", forgotNotice: "请在下方告诉客服您的注册手机号/Email，我们核实后将为您重置密码。", connecting: "正在连接人工客服...",
    // 🔔 消息中心与足迹 (Moments)
    notifications: "消息通知中心", noNotifications: "暂无新消息", error: "发生错误",
    moments: "旅行足迹", shareTrip: "分享你的旅程", post: "发布", locationPh: "你在哪里？",
    // 👤 Profile 豪华版新增
    editProfile: "编辑个人资料", footprints: "足迹", likes: "获赞", following: "关注",
    creationCenter: "创作中心", myFavorites: "我的收藏", drafts: "草稿箱",
    systemServices: "系统服务", helpAndSupport: "帮助与客服", cancel: "取消", save: "保存",
    nickname: "昵称", location: "所在地", bio: "个人简介", bioPlaceholder: "分享你的旅行态度...",
    locationPlaceholder: "例如：广东·广州", comingSoon: "功能正在开发中，敬请期待！🚀", hint: "提示"
  },
  "en": {
    welcome: "Hello, ", guest: "Traveler", slogan: "Private Customization", searchPh: "Search destination...",
    hotCase: "Featured Cases", more: "More", viewDetail: "View Case Details", whyUs: "Why Penana",
    adv1: "1-on-1 Design", desc1: "Unique itineraries", adv2: "Local Foodie", desc2: "No tourist traps",
    adv3: "Best Prices", desc3: "Save up to 20%", adv4: "Live Navigation", desc4: "Track via App",
    tab1: "Explore", tab2: "Footprints", tab3: "Custom", tab4: "Expert", tab5: "Me",
    whereTo: "Where to?", cityPh: "City, country...", noResult: "No destinations found", back: "←",
    stepTitle: "Your Travel Plan", idea: "Tell us your plan", destination: "Destination: ", baseInfo: "📍 Basic Info", 
    days: "Days", people: "People", mode: "Transport", companion: "👥 Companions", 
    care: "👨‍👩‍👧‍👦 Senior/Child care", pref: "✨ Preferences", budget: "Budget (e.g. 5000/pp)", budgetPh: "Enter your budget...", 
    detail: "📝 Details", must: "Must-visit (Optional)", mustPh: "e.g. Eiffel Tower...", diet: "Dietary (Optional)", dietPh: "e.g. No spicy...", 
    note: "Notes (Optional)", notePh: "Anything for the expert?", submit: "Start Customization",
    budgetAlert: "Please enter your budget!", alertTitle: "Tips",
    m1: "Train", m2: "Flight", m3: "Self-drive", m4: "Charter", c1: "Family", c2: "Couple", c3: "Friends", c4: "Solo",
    s1: "Fast-paced", s2: "Chill", s3: "Culture", s4: "Foodie", s5: "Photo",
    itineraryTitle: "Hulunbuir Log", contactJoey: "Contact Joey to Start", chatTitle: "Personal Expert", 
    syncOk: "Synced", syncMsg: "Expert received your request.", end: "End of Journey",
    loginTitle: "Login", welcomeBack: "Welcome back to Penana", accountPh: "Phone / Email", passPh: "Password", loginBtn: "Log In",
    noAccount: "No account? ", goRegister: "Sign Up", registerTitle: "Join Us", regSub: "Sign up with Phone or Email", regBtn: "Register",
    notLoggedIn: "Not Logged In", goLogin: "Log In / Sign Up", vip: "VIP", myOrders: "My Custom Orders", sysSettings: "Settings", logout: "Log Out",
    prefs: "Preferences", push: "Push Notifications", lang: "Language", clearCache: "Clear Cache",
    support: "Support", terms: "Terms & Privacy", rate: "Rate Penana", about: "About Us",
    security: "Security", changePass: "Change Password", deleteAcc: "Delete Account",
    orderPending: "Pending", orderActive: "Active", orderReview: "Reviewing", planFee: "Plan Fee", 
    payToUnlock: "Pay to Unlock", reviewing: "Reviewing...", viewGuide: "View Full Guide", 
    noOrders: "No Orders Yet", noOrdersDesc: "You haven't started any custom trips.\nGo explore the world!", goExplore: "Explore",
    forgotTitle: "Account Support", forgotNotice: "Please provide your registered phone/email below. We will reset your password after verification.", connecting: "Connecting to agent...",
    notifications: "Notification Center", noNotifications: "No new messages", error: "Error occurred",
    moments: "Footprints", shareTrip: "Share your trip", post: "Post", locationPh: "Where are you?",
    // 👤 Profile
    editProfile: "Edit Profile", footprints: "Posts", likes: "Likes", following: "Following",
    creationCenter: "Creation Center", myFavorites: "Favorites", drafts: "Drafts",
    systemServices: "Services", helpAndSupport: "Support", cancel: "Cancel", save: "Save",
    nickname: "Nickname", location: "Location", bio: "Bio", bioPlaceholder: "Share your travel vibe...",
    locationPlaceholder: "e.g. London, UK", comingSoon: "Coming soon! 🚀", hint: "Tips"
  },
  "ja": {
    welcome: "こんにちは、", guest: "旅行者", slogan: "プロのカスタマイズ", searchPh: "目的地を検索...",
    hotCase: "人気のケース", more: "もっと見る", viewDetail: "詳細を見る", whyUs: "Penanaが選ばれる理由",
    adv1: "独占カスタマイズ", desc1: "唯一無二のプラン", adv2: "ローカルグルメ", desc2: "穴場スポット",
    adv3: "厳選された宿泊", desc3: "贅沢な体験", adv4: "スマートルート", desc4: "効率的な移動",
    tab1: "ホーム", tab2: "足跡", tab3: "作成", tab4: "専門家", tab5: "マイページ",
    whereTo: "どこへ行きたい？", cityPh: "都市、国...", noResult: "見つかりません", back: "←",
    stepTitle: "旅行プラン", idea: "希望を教えてください", destination: "目的地：", baseInfo: "📍 基本情報", 
    days: "日数", people: "人数", mode: "移動手段", companion: "👥 同行者", 
    care: "👨‍👩‍👧‍👦 高齢者/子供あり", pref: "✨ 旅行の好み", budget: "予算", budgetPh: "予算を入力...", 
    detail: "📝 詳細", must: "必須スポット", mustPh: "例: 東京タワー...", diet: "食事の好み", dietPh: "例: 辛いものは苦手...", 
    note: "備考", notePh: "その他伝えたいこと...", submit: "カスタマイズ開始",
    budgetAlert: "予算を入力してください！", alertTitle: "ヒント",
    m1: "新幹線", m2: "飛行機", m3: "レンタカー", m4: "ハイヤー", c1: "家族", c2: "カップル", c3: "友達", c4: "一人旅",
    s1: "弾丸旅行", s2: "のんびり", s3: "文化体験", s4: "グルメ", s5: "写真重視",
    itineraryTitle: "フルンボイル記録", contactJoey: "Joeyに連絡", chatTitle: "専属プランナー", 
    syncOk: "同期完了", syncMsg: "プランナーが要望を受け取りました。", end: "旅の終わり",
    loginTitle: "ログイン", welcomeBack: "Penanaへお帰りなさい", accountPh: "電話番号 / メール", passPh: "パスワード", loginBtn: "ログイン",
    noAccount: "アカウントがない？ ", goRegister: "新規登録", registerTitle: "登録", regSub: "電話番号またはメールで登録", regBtn: "登録を完了する",
    notLoggedIn: "未ログイン", goLogin: "ログイン / 登録", vip: "会員", myOrders: "私の注文", sysSettings: "設定", logout: "ログアウト",
    prefs: "設定", push: "プッシュ通知", lang: "言語設定 (Language)", clearCache: "キャッシュをクリア",
    support: "サポート", terms: "利用規約とプライバシー", rate: "評価する", about: "Penanaについて",
    security: "セキュリティ", changePass: "パスワード変更", deleteAcc: "アカウント削除",
    orderPending: "保留中", orderActive: "有効", orderReview: "審査中", planFee: "プラン料金", 
    payToUnlock: "支払ってロック解除", reviewing: "支払い確認中...", viewGuide: "完全なガイドを見る", 
    noOrders: "注文がありません", noOrdersDesc: "まだカスタム旅行を始めていません。\n世界を探索しましょう！", goExplore: "探索する",
    notifications: "通知センター", noNotifications: "新しいメッセージはありません", error: "エラーが発生しました",
    moments: "足跡", shareTrip: "旅行を共有する", post: "投稿", locationPh: "今どこにいますか？",
    // 👤 Profile
    editProfile: "プロフィール編集", footprints: "足跡", likes: "いいね", following: "フォロー",
    creationCenter: "クリエイターセンター", myFavorites: "お気に入り", drafts: "下書き",
    systemServices: "サービス", helpAndSupport: "ヘルプとサポート", cancel: "キャンセル", save: "保存",
    nickname: "ニックネーム", location: "場所", bio: "自己紹介", bioPlaceholder: "旅行への思いを共有しましょう...",
    locationPlaceholder: "例：東京、日本", comingSoon: "準備中、お楽しみに！🚀", hint: "ヒント"
  },
  "ko": {
    welcome: "안녕하세요, ", guest: "여행자", slogan: "프라이빗 커스텀", searchPh: "목적지 검색...",
    hotCase: "인기 사례", more: "더 보기", viewDetail: "상세 보기", whyUs: "왜 Penana인가요?",
    adv1: "독점 맞춤", desc1: "천편일률적인 여행은 거부합니다", adv2: "로컬 맛집", desc2: "숨겨진 맛집 찾기",
    adv3: "엄선된 숙소", desc3: "럭셔리한 경험", adv4: "스마트 경로", desc4: "가장 효율적인 이동",
    tab1: "홈", tab2: "발자국", tab3: "작성", tab4: "채팅", tab5: "마이페이지",
    whereTo: "어디로 가고 싶나요?", cityPh: "도시, 국가...", noResult: "결과 없음", back: "←",
    stepTitle: "여행 계획", idea: "원하는 여행을 알려주세요", destination: "목적지: ", baseInfo: "📍 기본 정보", 
    days: "일수", people: "인원", mode: "이동 수단", companion: "👥 일행", 
    care: "👨‍👩~👧~👦 노인/아동 포함", pref: "✨ 여행 취향", budget: "예산", budgetPh: "예산을 입력하세요...", 
    detail: "📝 세부 사항", must: "필수 방문지", mustPh: "예: 에펠탑...", diet: "식단", dietPh: "예: 매운 음식 제외...", 
    note: "기타 참고", notePh: "전문가에게 남길 메모...", submit: "맞춤 여행 시작",
    budgetAlert: "예산을 입력해 주세요!", alertTitle: "알림",
    m1: "기차", m2: "비행기", m3: "렌터카", m4: "택시투어", c1: "가족", c2: "커플", c3: "친구", c4: "혼자",
    s1: "강행군", s2: "힐링", s3: "문화탐방", s4: "맛집탐방", s5: "사진중심",
    itineraryTitle: "후룬베이얼 기록", contactJoey: "Joey에게 연락", chatTitle: "전담 플래너", 
    syncOk: "동기화 완료", syncMsg: "플래너가 요청을 확인했습니다.", end: "여행의 끝",
    loginTitle: "로그인", welcomeBack: "Penana에 다시 오신 것을 환영합니다", accountPh: "전화번호 / 이메일", passPh: "비밀번호", loginBtn: "로그인",
    noAccount: "계정이 없으신가요? ", goRegister: "회원가입", registerTitle: "회원가입", regSub: "전화번호 또는 이메일로 가입", regBtn: "가입 완료",
    notLoggedIn: "로그인되지 않음", goLogin: "로그인 / 가입", vip: "회원", myOrders: "내 맞춤 주문", sysSettings: "설정", logout: "로그아웃",
    prefs: "환경설정", push: "푸시 알림", lang: "언어 설정 (Language)", clearCache: "캐시 지우기",
    support: "지원", terms: "이용약관 및 개인정보", rate: "평가하기", about: "Penana 소개",
    security: "보안", changePass: "비밀번호 변경", deleteAcc: "계정 삭제",
    orderPending: "대기 중", orderActive: "활성", orderReview: "검토 중", planFee: "플랜 비용", 
    payToUnlock: "결제 후 잠금 해제", reviewing: "결제 확인 중...", viewGuide: "전체 가이드 보기", 
    noOrders: "주문 내역 없음", noOrdersDesc: "아직 시작한 맞춤 여행이 없습니다.\n세상을 탐험해 보세요!", goExplore: "둘러보기",
    notifications: "알림 센터", noNotifications: "새로운 메시지가 없습니다", error: "오류가 발생했습니다",
    moments: "발자국", shareTrip: "여행 공유하기", post: "게시", locationPh: "지금 어디에 있나요?",
    // 👤 Profile
    editProfile: "프로필 편집", footprints: "발자국", likes: "좋아요", following: "팔로잉",
    creationCenter: "크리에이터 센터", myFavorites: "즐겨찾기", drafts: "임시 저장",
    systemServices: "서비스", helpAndSupport: "도움말 및 지원", cancel: "취소", save: "저장",
    nickname: "닉네임", location: "위치", bio: "소개", bioPlaceholder: "당신의 여행 취향을 공유하세요...",
    locationPlaceholder: "예: 서울, 대한민국", comingSoon: "준비 중입니다, 기대해 주세요! 🚀", hint: "팁"
  }
};

const i18n = new I18n(translations);

const locales = Localization.getLocales();
const languageTag = locales && locales.length > 0 ? locales[0].languageTag : 'en';

if (languageTag.includes('zh-Hans') || languageTag.includes('zh-CN')) {
  i18n.locale = 'zh-Hans'; 
} else if (languageTag.includes('zh')) {
  i18n.locale = 'zh'; 
} else if (languageTag.includes('ja')) {
  i18n.locale = 'ja'; 
} else if (languageTag.includes('ko')) {
  i18n.locale = 'ko'; 
} else {
  i18n.locale = 'en'; 
}

i18n.enableFallback = true;

export default i18n;