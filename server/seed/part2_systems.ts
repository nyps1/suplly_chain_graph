import type { SeedBundle } from './types.ts';

/**
 * Part 2: Robotics & Automation (Machine Tools)
 * + AI Servers, Thermal/Power/Mechanics & OEM/ODM
 * + Networking & Optical Communications
 * + Optoelectronics, Panels & Optical Lenses
 */
export const part2Systems: SeedBundle = {
  industries: [
    // 5. Robotics & Machine Tools
    { id: 'ind_robotics', name: '機器人與自動化 (工具機)', parent: null, color: '#6D4C6E', desc: '物理 AI 機器人非紅供應鏈：精密傳動、減速機、伺服驅動、工業電腦、氣動元件與整機本體', order: 5 },
    { id: 'ind_transmission', name: '精密傳動、氣動與減速機', parent: 'ind_robotics', color: '#6D4C6E', desc: '滾珠螺桿、微型／標準線性滑軌、諧波減速機、行星減速機與氣動元件', order: 1 },
    { id: 'ind_servo_robot', name: '伺服驅動、工控、視覺與整機', parent: 'ind_robotics', color: '#825E83', desc: '精密線性／無框馬達、邊緣工控電腦、AI 3D 視覺與協作／人形機器人', order: 2 },

    // 6. AI Server, Thermal/Power/Connectors & OEM/ODM
    { id: 'ind_ai_server', name: 'AI 伺服器與 OEM/ODM', parent: null, color: '#8B5A2B', desc: '資料中心 AI 訓練／推論整機櫃、液冷散熱、電源 BBU、高速連接器滑軌與 OEM/ODM 系統組裝', order: 6 },
    { id: 'ind_thermal_power', name: '液冷散熱、電源 BBU 與連接機構', parent: 'ind_ai_server', color: '#8B5A2B', desc: '水冷板、均熱片、Power Shelf、BBU 備援電池、伺服器滑軌與高速線束連接器', order: 1 },
    { id: 'ind_odm', name: 'OEM / ODM 系統組裝與品牌', parent: 'ind_ai_server', color: '#A16B38', desc: 'L6 GPU 基板、L10/L11 液冷整機櫃組裝、AI PC 品牌與人形機器人代工', order: 2 },

    // 7. Networking & Optical Communications (Split to separate AI DC Switches from Enterprise AP / Telecom CPE)
    { id: 'ind_networking', name: '網通與光通訊', parent: null, color: '#4C5B7A', desc: '資料中心 800G/1.6T 高速交換器與光通訊（與 CPE 區隔），以及 PQC 第二／三道門企業 Wi-Fi 7/8 AP、交換器與電信寬頻 CPE', order: 7 },
    { id: 'ind_dc_optical', name: '資料中心交換器與光通訊', parent: 'ind_networking', color: '#3B4A6B', desc: 'AI 資料中心 800G/1.6T 白牌交換器（非傳統 CPE）、矽光 CW 雷射磊晶、PON 光收發次模組 (BOSA) 與光被動元件', order: 1 },
    { id: 'ind_cpe_wifi', name: '企業 Wi-Fi AP、交換器與電信 CPE', parent: 'ind_networking', color: '#5B6E94', desc: 'PQC 第二道門（企業 Wi-Fi 7/8 AP、2.5G/10G MACsec 交換器）與第三道門（電信 10G/50G-PON、5G FWA、Cable Modem 小烏龜）', order: 2 },

    // 9. Optoelectronics, Lenses & Display Panels (Order 8 reserved for Cybersecurity, Software & SI)
    { id: 'ind_opto', name: '光電、面板與光學鏡頭', parent: null, color: '#3B6E8C', desc: '高階手機／車載光學鏡頭、LCD/OLED 車用與筆電面板、電子紙、背光模組與 LED', order: 9 },
    { id: 'ind_lens', name: '光學鏡頭與影像模組', parent: 'ind_opto', color: '#33607A', desc: '高階手機潛望式鏡頭、車載 ADAS 鏡頭與機器人視覺光學鏡片', order: 1 },
    { id: 'ind_panel', name: '顯示面板、電子紙與光電元件', parent: 'ind_opto', color: '#487E9E', desc: 'TFT-LCD / MicroLED 車用智慧座艙面板、電子紙顯示器、背光模組與 MiniLED', order: 2 },
  ],

  categories: [
    // Robotics
    { id: 'cat_linear_motion', name: '精密線性傳動 (線軌／螺桿／氣動)', stage: 'component', desc: '工具機、自動化產線與人形機器人關節／靈巧手用滾珠螺桿、線性滑軌與氣動元件' },
    { id: 'cat_reducer', name: '機器人精密減速機', stage: 'component', desc: '諧波減速機、行星減速機與一體化關節模組' },
    { id: 'cat_servo_drive', name: '機器人伺服馬達與工控驅動', stage: 'module', desc: '高扭矩無框馬達、微米線性馬達、關節驅動器與邊緣 AI 工業電腦' },
    { id: 'cat_robot_vision', name: 'AI 3D 機器視覺與控制軟體', stage: 'module', desc: '整合物理 AI 模型之 3D 視覺辨識與手臂運動控制' },
    { id: 'cat_robot_system', name: '協作與人形機器人整機', stage: 'end_product', desc: '工業協作手臂與次世代 AI 人形機器人本體／整機代工' },

    // AI Server Thermal / Power / Mechanics / ODM
    { id: 'cat_cooling', name: 'AI 伺服器散熱與均熱片模組', stage: 'module', desc: '3D VC 氣冷、液冷 Cold Plate / Manifold 與高階晶片均熱片 (Heat Spreader)' },
    { id: 'cat_power', name: 'AI 伺服器電源系統與 BBU', stage: 'module', desc: '高功率 PSU、33kW+ 機櫃 Power Shelf 與 BBU 備援電池模組' },
    { id: 'cat_mech_conn', name: '高速連接器、線束與伺服器導軌', stage: 'component', desc: 'AI 機櫃滑軌、CPU/GPU Socket、高速銅纜 (AEC/DAC) 與電動車線束' },
    { id: 'cat_gpu_board', name: 'AI GPU 運算基板 (L6)', stage: 'module', desc: 'HGX Baseboard 與 Blackwell Compute Board (Bianca)' },
    { id: 'cat_ai_rack', name: 'AI 伺服器整機與 AI PC (OEM/ODM)', stage: 'end_product', desc: 'HGX 8U、GB200/GB300 NVL72 液冷整機櫃、CSP ASIC 伺服器與 AI 筆電系統' },
    { id: 'cat_us_pc_brand', name: '全球 PC、終端裝置與週邊品牌 (美股)', stage: 'end_product', desc: '美股上市 PC、AI 筆電、顯示器、遊戲主機與視訊音訊週邊品牌大廠' },

    // Networking & Optical
    { id: 'cat_optical', name: '高速光通訊元件／矽光雷射', stage: 'module', desc: '800G / 1.6T 光纖連接器、光收發模組與矽光 CW 雷射磊晶' },
    { id: 'cat_eth_switch', name: '資料中心高速交換器與網通設備', stage: 'end_product', desc: '400G / 800G / 1.6T 雲端交換器、低軌衛星地面接收與 5G/Wi-Fi 7 網通設備' },
    { id: 'cat_us_net_brand', name: '全球企業與消費網通品牌 (美股)', stage: 'end_product', desc: '美股上市企業園區交換器、Wi-Fi 7 基地台與多速率家用／商用路由器品牌' },

    // Optoelectronics
    { id: 'cat_lens', name: '高階光學鏡頭 (手機／車載／機器人)', stage: 'component', desc: '旗艦智慧機潛望鏡頭、車載 ADAS 玻璃鏡片與機器視覺光學鏡頭' },
    { id: 'cat_panel', name: '顯示面板與電子紙 (LCD/ePaper)', stage: 'module', desc: '筆電／監視器／車用智慧座艙面板、電子紙標籤與背光／LED 光源' },
  ],

  companies: [
    // --- Robotics & Automation (Machine Tools) ---
    { id: 'co_hiwin', name: '上銀', ticker: '2049.TW', primary: 'ind_transmission', secondary: ['ind_robotics', 'ind_semi'], fin: '全球前二線性滑軌與滾珠螺桿廠，切入人形機器人關節與 CoWoS 設備（精選標的）', notes: '滾珠螺桿、線性滑軌與自研諧波減速機供應協作／人形機器人關鍵關節，跨界切入半導體先進封裝設備。' },
    { id: 'co_cpc', name: '直得', ticker: '1597.TW', primary: 'ind_transmission', secondary: ['ind_robotics', 'ind_semi'], fin: '全球前三大微型線性滑軌廠，切入人形機器人靈巧手與半導體檢測', notes: '微型線性滑軌與上銀在精密線性傳動品類具備同規格替代／備援關係。' },
    { id: 'co_apex', name: '台灣精銳', ticker: '4583.TW', primary: 'ind_transmission', secondary: ['ind_robotics'], fin: '超精密行星減速機龍頭，毛利率長期維持 50% 以上', notes: '高剛性超精密伺服行星減速機，切入協作與人形機器人下肢高扭矩關節。' },
    { id: 'co_mirle', name: '盟立', ticker: '2464.TW', primary: 'ind_transmission', secondary: ['ind_robotics', 'ind_semi'], fin: '半導體 OHT 物流設備＋子公司盟英諧波減速機通過北美客戶認證', notes: '盟英諧波減速機與上銀在人形關節減速機環節互為非紅供應鏈替代廠。' },
    { id: 'co_airtac', name: '亞德客-KY', ticker: '1590.TW', primary: 'ind_transmission', secondary: ['ind_robotics', 'ind_auto'], fin: '大中華區氣動元件龍頭並跨足線性滑軌，受惠工廠自動化復甦', notes: '氣動元件與線性滑軌雙產品線，與上銀在工業自動化傳動領域並列指標廠。' },
    { id: 'co_hiwin_mikro', name: '大銀微系統', ticker: '4576.TW', primary: 'ind_servo_robot', secondary: ['ind_robotics', 'ind_semi'], fin: '上銀集團機電整合核心，微米／奈米定位系統與人形關節無框驅動', notes: '供應線性馬達與 48V 無框關節驅動，跨界切入台積電 CoWoS/FOPLP 設備，可與台達電伺服互作替代比對。' },
    { id: 'co_solomon', name: '所羅門', ticker: '2359.TW', primary: 'ind_servo_robot', secondary: ['ind_robotics', 'ind_ai_server'], fin: 'AI 3D 機器視覺領導廠商，深度整合 NVIDIA Isaac 與 Jetson Thor', notes: 'AccuPick 3D 視覺賦能工業手臂與人形機器人即時動態抓取。' },
    { id: 'co_tmrobot', name: '達明', ticker: '4585.TW', primary: 'ind_servo_robot', secondary: ['ind_robotics', 'ind_ai_server'], fin: '廣達集團旗下全球前二協作機器人品牌，推進 AI 視覺雙臂／人形機器人', notes: '整合 NVIDIA Jetson、上銀／盟立減速機、台灣精銳、大銀微系統與所羅門 AI 視覺。' },
    { id: 'co_advantech', name: '研華', ticker: '2395.TW', primary: 'ind_servo_robot', secondary: ['ind_robotics', 'ind_ai_server'], fin: '全球工業電腦 (IPC) 市佔第一，推進 Edge AI 機器人控制器與智慧工廠', notes: '採用 NVIDIA Jetson Orin/Thor 打造工業邊緣 AI 運算平台，供應智慧製造與自動化產線。' },

    // --- AI Server Thermal, Power, Connectors & Mechanics ---
    { id: 'co_avc', name: '奇鋐', ticker: '3017.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server'], fin: 'AI 伺服器液冷散熱 (水冷板/分歧管/快接頭) 全球主力，均額逾 170 億', notes: '從 H100 3D VC 氣冷全面升級至 GB200/GB300 液冷系統，供應鴻海、技嘉、英業達。' },
    { id: 'co_auras', name: '雙鴻', ticker: '3324.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server'], fin: 'AI 伺服器水冷板與分歧管核心二供，液冷占比突破 25%（精選標的）', notes: '與奇鋐在 GB200 液冷板環節互為同規格替代廠，切入鴻海、技嘉、緯穎。' },
    { id: 'co_jentech', name: '健策', ticker: '3653.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server', 'ind_semi'], fin: '全球 AI GPU / CPU 高階均熱片 (Heat Spreader) 與水冷散熱片龍頭', notes: '高瓦數 AI 晶片封裝均熱片關鍵供應商，毛利率與技術壁壘極高。' },
    { id: 'co_delta', name: '台達電', ticker: '2308.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server', 'ind_networking', 'ind_robotics', 'ind_power_grid'], fin: 'AI 機櫃電源 Power Shelf 市佔領先＋液冷 CDU＋機器人伺服多引擎（精選標的）', notes: 'GB200 33kW Power Shelf 主力一供；機器人 48V 伺服驅動為大銀微系統同規格替代廠。' },
    { id: 'co_liteon', name: '光寶科', ticker: '2301.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server', 'ind_power_grid'], fin: 'AI 伺服器高功率 Power Shelf 與 BBU 備援電源二供主力', notes: '與台達電在 GB200 33kW Power Shelf 與 BBU 環節互為核心同規格替代廠。' },
    { id: 'co_simplo', name: '順達', ticker: '3211.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server'], fin: '筆電電池模組大廠成功切入 AI 伺服器 BBU 備援電池模組', notes: 'AI 資料中心高壓直流備援電池 (BBU) 關鍵台廠，供應台達電／光寶科與 CSP 機櫃。' },
    { id: 'co_kingslide', name: '川湖', ticker: '2059.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server'], fin: '全球 AI 伺服器高承重導軌 (Slide Rail) 龍頭，毛利率逾 65%', notes: 'GB200/GB300 高重量液冷機櫃滑軌獨佔級供應商，掌握龐大專利護城河。' },
    { id: 'co_lotes', name: '嘉澤', ticker: '3533.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server'], fin: '全球前三大伺服器 CPU Socket 與高速連接器廠，切入液冷快接頭（精選標的）', notes: '受惠伺服器平台升級與 PCIe Gen5/6 插槽單價倍增。' },
    { id: 'co_bizlink', name: '貿聯-KY', ticker: '3665.TW', primary: 'ind_thermal_power', secondary: ['ind_ai_server', 'ind_auto'], fin: 'AI 伺服器 AEC 高速銅纜／電源線束＋電動車線束雙引擎（精選標的）', notes: 'GB200/GB300 高速互連銅纜與高電流電源線束核心主力，同時供應電動車高壓線束。' },

    // --- AI Server OEM / ODM & Brands ---
    { id: 'co_wistron', name: '緯創', ticker: '3231.TW', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: 'NVIDIA AI GPU 基板 (UBB / Bianca Compute Board) L6 核心主力，均額逾 100 億', notes: '上游整合 NVIDIA GPU、信驊 BMC 與金像電／健鼎 PCB，下游供貨給鴻海、緯穎、技嘉、英業達。' },
    { id: 'co_foxconn', name: '鴻海', ticker: '2317.TW', primary: 'ind_odm', secondary: ['ind_ai_server', 'ind_robotics', 'ind_auto'], fin: 'AI 伺服器 NVL72 整機櫃全球市佔逾 40%，同步布局 AI 人形機器人與 EV，均額逾 260 億', notes: 'HGX H100 → GB200 NVL72 → GB300 整機櫃霸主；同時結合上銀、直得、大銀微系統打造人形機器人。' },
    { id: 'co_quanta', name: '廣達', ticker: '2382.TW', primary: 'ind_odm', secondary: ['ind_ai_server', 'ind_robotics'], fin: '北美四大 CSP 核心 ODM，AI 伺服器營收佔比逾 55%；旗下持有達明機器人', notes: '北美雲端巨頭 GB200/GB300 整機櫃主力，與鴻海共享高階零組件上游。' },
    { id: 'co_gigabyte', name: '技嘉', ticker: '2376.TW', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: '旗下技鋼科技 (Giga Computing) 為企業與新雲端 GIGAPOD 液冷叢集主力（精選標的）', notes: 'G593 H100 → GIGAPOD GB200 液冷整機櫃快速放量，串接緯創基板與雙鴻／奇鋐散熱。' },
    { id: 'co_wiwynn', name: '緯穎', ticker: '6669.TW', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: '純雲端 CSP AI 伺服器 ODM Direct 龍頭，兼跨 ASIC 與 NVIDIA 機櫃（精選標的）', notes: '承接世芯-KY 北美 CSP 3nm ASIC 伺服器與緯創母公司供應之 GB200 整機櫃。' },
    { id: 'co_inventec', name: '英業達', ticker: '2356.TW', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: '北美雲端大廠伺服器老牌 ODM，L6 主板與 L10/L11 液冷機櫃出貨放大（精選標的）', notes: 'AI 伺服器與企業筆電雙核心 ODM。' },
    { id: 'co_asus', name: '華碩', ticker: '2357.TW', primary: 'ind_odm', secondary: ['ind_ai_server', 'ind_opto'], fin: '全球主機板／電競筆電龍頭，積極切入 AI 伺服器整機櫃與 AI PC（精選標的）', notes: 'AI 伺服器業務翻倍成長，並整合面板與高速板卡打造企業與消費雙線 AI 產品。' },
    { id: 'co_pegatron', name: '和碩', ticker: '4938.TW', primary: 'ind_odm', secondary: ['ind_ai_server', 'ind_auto'], fin: '消費性電子組裝大廠積極轉型 GB200/GB300 液冷 AI 伺服器與車用運算', notes: '切入北美企業與 CSP AI 液冷機櫃認證出貨。' },
    { id: 'co_compal', name: '仁寶', ticker: '2324.TW', primary: 'ind_odm', secondary: ['ind_ai_server', 'ind_auto'], fin: '全球前二筆電代工廠，拓展 AI PC、車用電子與企業級 AI 伺服器', notes: '與和碩、英業達並列台廠系統組裝轉型 AI 伺服器重要二線彈性產能。' },
    // US Stock PC / Device / Peripheral Brands (Pure English names)
    { id: 'co_dell', name: 'Dell', ticker: 'DELL', market: 'US', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: '美股全球商用 PC、UltraSharp 顯示器與企業 AI 伺服器龍頭', notes: '廣泛採用瑞昱 HD Audio Codec (ALC32xx/ALC36xx)、2.5G/5G 乙太網、USB4/PD 擴充埠與顯示器控制晶片，並由台廠廣達／緯創／仁寶／鴻海代工。' },
    { id: 'co_hpq', name: 'HP', ticker: 'HPQ', market: 'US', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: '美股全球前二商用與消費 PC／AI 筆電品牌大廠', notes: 'EliteBook／ProBook／ZBook 與 Pavilion 系列大量導入瑞昱音訊編解碼器、Wi-Fi 7 無線網卡、乙太網與 USB4/讀卡機晶片。' },
    { id: 'co_aapl', name: 'Apple', ticker: 'AAPL', market: 'US', primary: 'ind_odm', secondary: ['ind_opto', 'ind_semi'], fin: '美股全球消費電子與 Mac／iPhone 生態龍頭', notes: 'Mac 與 Studio Display 週邊配件／Type-C 擴充生態廣泛相容並導入瑞昱 USB4／Type-C PD 與 USB 2.5G/5G 乙太網互聯晶片；整機由鴻海／和碩／廣達組裝。' },
    { id: 'co_msft', name: 'Microsoft', ticker: 'MSFT', market: 'US', primary: 'ind_odm', secondary: ['ind_ai_server', 'ind_fin_consumer', 'ind_cybersecurity'], fin: '美股雲端 Azure、Surface AI PC 與企業資安平台巨頭', notes: 'Surface 筆電採用瑞昱音訊／AI 攝影機與 USB4 擴充控制晶片，Xbox Series X 採用瑞昱 Gigabit 乙太網晶片 (RTL8111HM)，AI 伺服器由廣達／緯穎供應。' },
    { id: 'co_logi', name: 'Logitech', ticker: 'LOGI', market: 'US', primary: 'ind_odm', secondary: ['ind_ai_server'], fin: '美股全球視訊會議攝影機、電競耳麥與 PC 週邊領導品牌', notes: '導入瑞昱高階 USB 攝影機影像 ISP、USB／藍牙 LE 音訊與 USB Hub 智慧互聯晶片。' },

    // --- Networking & Optical: Sub 1 (AI DC Switches & Optical — explicitly separated from CPE!) ---
    { id: 'co_accton', name: '智邦', ticker: '2345.TW', primary: 'ind_dc_optical', secondary: ['ind_ai_server'], fin: '800G/1.6T AI 資料中心白牌交換器與 AI 加速卡龍頭（排除混談：非傳統電信／企業 CPE），均額逾 100 億（精選標的）', notes: '核心定位為雲端 AI 資料中心 800G/1.6T 白牌交換器，不歸類於傳統電信／企業 CPE；整合 Broadcom Tomahawk 5/6、金像電 800G 板、光聖光連接與晶技振盪器。' },
    { id: 'co_ezconn', name: '光聖', ticker: '6442.TW', primary: 'ind_dc_optical', secondary: ['ind_ai_server'], fin: '美系資料中心高芯數光被動元件龍頭，毛利率逾 50%（精選標的）', notes: '800G 升級至 1.6T 帶動高密度光纖跳接線與光被動模組倍增。' },
    { id: 'co_landmark', name: '聯亞', ticker: '3081.TW', primary: 'ind_dc_optical', secondary: ['ind_ai_server'], health: 'warning', reason: '範例情境：高功率 CW 雷射磊晶良率爬坡與產能瓶頸，部分客戶評估分流備援', fin: '矽光 CW Laser 與高速光纖 PON 雷射磊晶片核心廠，觀察高功率良率與產能利用率', notes: 'PQC 關聯度 ★★☆☆☆（光纖提速帶動雷射磊晶用量）；預設為風險預警 (Warning) 並含一條斷鏈範例線，示範真實風險與 What-if 模擬疊加。' },

    // --- Networking & Optical: Sub 2 (Enterprise Wi-Fi AP / Switches & Telecom CPE) ---
    { id: 'co_wnc', name: '啟碁', ticker: '6285.TW', primary: 'ind_cpe_wifi', secondary: ['ind_auto', 'ind_fin_consumer', 'ind_cybersecurity'], fin: '緯創集團網通大廠；跨足 PQC ② 企業 Wi-Fi 7/8 AP 與交換器 (★★★☆☆)＋③ 電信 5G FWA／低軌衛星 CPE (★★☆☆☆)', notes: '雙軌產品線：② 企業 AP／交換器隨 Wi-Fi 5/6 到期換機導入 GCMP-256 (AES-256)，PQC 為催化劑；③ 電信寬頻 CPE 主引擎為歐美電信商提速標案與低軌衛星。' },
    { id: 'co_sercomm', name: '中磊', ticker: '5388.TW', primary: 'ind_cpe_wifi', secondary: ['ind_fin_consumer', 'ind_cybersecurity'], fin: '電信寬頻與企業網通大廠；跨足 PQC ② 企業 Wi-Fi 7 AP／交換器 (★★★☆☆)＋③ 10G XGS-PON／50G-PON／5G FWA CPE (★★☆☆☆)', notes: '2026–2027 真營收主力為歐美電信商 10G XGS-PON、5G FWA 與企業 Wi-Fi 7 換機；2027–2030 長線題材銜接 Wi-Fi 8、50G-PON 與 CNSA 2.0。' },
    // US Stock Networking Brands (Pure English names)
    { id: 'co_csco', name: 'Cisco', ticker: 'CSCO', market: 'US', primary: 'ind_cpe_wifi', secondary: ['ind_cybersecurity', 'ind_ai_server'], fin: '美股全球企業網通、園區交換器、Wi-Fi 7 與 Secure Firewall 霸主', notes: '企業園區多速率交換器、Wi-Fi 7 基地台與防火牆串接瑞昱／Qualcomm／Marvell 晶片，並委由智邦、啟碁、中磊、神準、立端等台廠製造。' },
    { id: 'co_hpe', name: 'HPE', ticker: 'HPE', market: 'US', primary: 'ind_cpe_wifi', secondary: ['ind_ai_server', 'ind_cybersecurity'], fin: '美股企業伺服器與 Aruba／Juniper 企業無線 Wi-Fi 7／園區交換器大廠', notes: '旗下 Aruba 企業 Wi-Fi 7 AP 與園區交換器採用瑞昱／Qualcomm 晶片，並與台廠啟碁、明泰、智邦深度合作。' },
    { id: 'co_ui', name: 'Ubiquiti', ticker: 'UI', market: 'US', primary: 'ind_cpe_wifi', secondary: ['ind_networking'], fin: '美股高毛利 UniFi 企業與商用 Wi-Fi 7 AP／PoE 網管交換器品牌', notes: 'UniFi 與 NanoSwitch 產品線廣泛採用瑞昱 RTL83xx／RTL93xx 網管交換晶片與 2.5G/10G Multi-G PHY。' },
    { id: 'co_ntgr', name: 'NETGEAR', ticker: 'NTGR', market: 'US', primary: 'ind_cpe_wifi', secondary: ['ind_networking'], fin: '美股 Nighthawk／Orbi 商用與家用 Wi-Fi 7 路由器及多速率交換器品牌', notes: 'Wi-Fi 7 路由器與 Multi-G 交換器導入瑞昱／Qualcomm／聯發科晶片，並由中磊／啟碁／智易等台廠協力製造。' },

    // --- Optoelectronics, Lenses & Panels ---
    { id: 'co_largan', name: '大立光', ticker: '3008.TW', primary: 'ind_lens', secondary: ['ind_opto', 'ind_robotics'], fin: '全球旗艦手機塑膠光學鏡頭與潛望式鏡頭技術龍頭，毛利率逾 50%', notes: '掌握高階手機鏡頭主導權，並布局機器人視覺鏡頭。' },
    { id: 'co_gseo', name: '玉晶光', ticker: '3406.TW', primary: 'ind_lens', secondary: ['ind_opto'], fin: '美系大廠手機光學鏡頭與 VR/MR Pancake 透鏡二供主力（精選標的）', notes: '與大立光在高階光學鏡頭環節互為同規格替代夥伴。' },
    { id: 'co_asiaopt', name: '亞光', ticker: '3019.TW', primary: 'ind_lens', secondary: ['ind_opto', 'ind_auto', 'ind_robotics'], fin: '美系電動車 ADAS 車載玻璃鏡頭與人形機器人視覺鏡頭核心供應商', notes: '深耕模造玻璃鏡片技術，切入電動車自駕鏡頭與人形機器人視覺系統。' },
    { id: 'co_auo', name: '友達', ticker: '2409.TW', primary: 'ind_panel', secondary: ['ind_auto', 'ind_ai_server'], fin: '台灣面板雙虎，併購 BHTC 強攻智慧車用座艙顯示與 MicroLED（精選標的）', notes: '採購聯詠驅動 IC 與瑞儀背光，供應筆電 AI PC 與車用智慧座艙系統。' },
    { id: 'co_innolux', name: '群創', ticker: '3481.TW', primary: 'ind_panel', secondary: ['ind_auto', 'ind_semi'], fin: '面板雙虎＋跨足 FOPLP 扇出型面板級先進封裝轉型，均額逾 170 億（精選標的）', notes: '與友達在車用／IT 顯示面板互為同規格替代廠，並以舊世代面板線跨足半導體 FOPLP。' },
    { id: 'co_eink', name: '元太', ticker: '8069.TW', primary: 'ind_panel', secondary: ['ind_fin_consumer'], fin: '全球電子紙 (E-Paper) 薄膜市佔逾 90% 獨佔龍頭（精選標的）', notes: '彩色電子閱讀器與大型零售電子貨架標籤 (ESL) 全球獨家技術霸主。' },
    { id: 'co_radiant', name: '瑞儀', ticker: '6176.TW', primary: 'ind_panel', secondary: ['ind_ai_server'], fin: '全球高階筆電與平板背光模組龍頭，高殖利率穩健獲利', notes: '整合富采 MiniLED 晶片，供應筆電面板廠與品牌高階顯示器背光模組。' },
    { id: 'co_ennostar', name: '富采', ticker: '3714.TW', primary: 'ind_panel', secondary: ['ind_auto'], fin: '友達集團 LED 與 MiniLED/MicroLED 磊晶與封裝龍頭', notes: '切入車用智慧頭燈、背光 MiniLED 與次世代 MicroLED 顯示晶片。' },
  ],

  lines: [
    // Robotics
    { id: 'pl_hiwin_linear', company: 'co_hiwin', cat: 'cat_linear_motion', name: '精密滾珠螺桿與線性滑軌', rev: '本業佔比 >75%' },
    { id: 'pl_hiwin_reducer', company: 'co_hiwin', cat: 'cat_reducer', name: '諧波減速機與關節模組', rev: '機器人高成長' },
    { id: 'pl_cpc_linear', company: 'co_cpc', cat: 'cat_linear_motion', name: '微型與超微型線性滑軌', rev: '微型線軌前三' },
    { id: 'pl_apex_reducer', company: 'co_apex', cat: 'cat_reducer', name: '超精密行星減速機', rev: '毛利率 >50%' },
    { id: 'pl_mirle_reducer', company: 'co_mirle', cat: 'cat_reducer', name: '盟英諧波減速機／關節模組', rev: '物理AI轉機主力' },
    { id: 'pl_airtac_pneu', company: 'co_airtac', cat: 'cat_linear_motion', name: '氣動元件與工業線性滑軌', rev: '自動化龍頭' },
    { id: 'pl_mikro_servo', company: 'co_hiwin_mikro', cat: 'cat_servo_drive', name: '精密線性／無框伺服馬達驅動', rev: '機電一體核心' },
    { id: 'pl_solomon_vision', company: 'co_solomon', cat: 'cat_robot_vision', name: 'AI 3D 機器視覺平台', rev: '物理AI軟體' },
    { id: 'pl_tmrobot_sys', company: 'co_tmrobot', cat: 'cat_robot_system', name: 'AI 協作與人形機器人本體', rev: '整機系統主力' },
    { id: 'pl_advantech_ipc', company: 'co_advantech', cat: 'cat_servo_drive', name: 'Edge AI 工業電腦與機器人控制器', rev: '全球IPC第一' },

    // Thermal / Power / Mechanics
    { id: 'pl_avc_cool', company: 'co_avc', cat: 'cat_cooling', name: 'AI 伺服器氣冷／液冷散熱系統', rev: '液冷高速放量' },
    { id: 'pl_auras_cool', company: 'co_auras', cat: 'cat_cooling', name: '伺服器水冷板與分歧管模組', rev: '液冷佔比 >25%' },
    { id: 'pl_jentech_hs', company: 'co_jentech', cat: 'cat_cooling', name: '高階 AI 晶片均熱片 (Heat Spreader)', rev: '全球龍頭' },
    { id: 'pl_delta_pwr', company: 'co_delta', cat: 'cat_power', name: 'AI 機櫃 Power Shelf 與液冷 CDU', rev: '核心高毛利線' },
    { id: 'pl_delta_servo', company: 'co_delta', cat: 'cat_servo_drive', name: '機器人 48V 關節伺服驅動模組', rev: '自動化核心線' },
    { id: 'pl_liteon_pwr', company: 'co_liteon', cat: 'cat_power', name: 'AI 機櫃 Power Shelf 與 BBU 電源', rev: '雲端電源二供' },
    { id: 'pl_simplo_bbu', company: 'co_simplo', cat: 'cat_power', name: 'AI 資料中心 BBU 備援電池模組', rev: '高毛利新動能' },
    { id: 'pl_kingslide_rail', company: 'co_kingslide', cat: 'cat_mech_conn', name: 'AI 液冷機櫃高承重伺服器滑軌', rev: '毛利率 >65%' },
    { id: 'pl_lotes_sock', company: 'co_lotes', cat: 'cat_mech_conn', name: '伺服器 CPU Socket 與高速連接器', rev: '伺服器佔比 >35%' },
    { id: 'pl_bizlink_cable', company: 'co_bizlink', cat: 'cat_mech_conn', name: 'AI 高速銅纜 (AEC) 與 EV 線束', rev: 'HPC + EV 雙線' },

    // OEM / ODM
    { id: 'pl_wistron_board', company: 'co_wistron', cat: 'cat_gpu_board', name: 'AI GPU 運算基板 (L6)', rev: '核心高毛利線' },
    { id: 'pl_wistron_sys', company: 'co_wistron', cat: 'cat_ai_rack', name: '企業級 AI 伺服器系統 (L10/L11)', rev: '系統組裝線' },
    { id: 'pl_foxconn_rack', company: 'co_foxconn', cat: 'cat_ai_rack', name: 'AI 伺服器整機櫃系統', rev: '雲端網路主力' },
    { id: 'pl_foxconn_robot', company: 'co_foxconn', cat: 'cat_robot_system', name: '智慧製造與 AI 人形機器人代工', rev: '物理AI成長引擎' },
    { id: 'pl_quanta_rack', company: 'co_quanta', cat: 'cat_ai_rack', name: 'CSP AI 伺服器液冷機櫃', rev: '佔營收 >55%' },
    { id: 'pl_gigabyte_rack', company: 'co_gigabyte', cat: 'cat_ai_rack', name: 'GIGAPOD AI 伺服器與液冷叢集', rev: '佔營收 >75%' },
    { id: 'pl_wiwynn_rack', company: 'co_wiwynn', cat: 'cat_ai_rack', name: 'CSP AI 伺服器整機櫃 (NVIDIA/ASIC)', rev: '純雲端 100%' },
    { id: 'pl_inventec_rack', company: 'co_inventec', cat: 'cat_ai_rack', name: '雲端 AI 伺服器系統 (L10/L11)', rev: '伺服器核心' },
    { id: 'pl_asus_ai', company: 'co_asus', cat: 'cat_ai_rack', name: 'AI 伺服器整機與高階 AI PC', rev: '品牌＋伺服器' },
    { id: 'pl_pegatron_ai', company: 'co_pegatron', cat: 'cat_ai_rack', name: 'GB200/GB300 企業液冷 AI 伺服器', rev: 'AI 轉型主力' },
    { id: 'pl_compal_ai', company: 'co_compal', cat: 'cat_ai_rack', name: 'AI 筆電與企業級伺服器 ODM', rev: '雙軌轉型' },
    { id: 'pl_dell_pc', company: 'co_dell', cat: 'cat_us_pc_brand', name: '商用 AI PC、UltraSharp 顯示器與擴充埠', rev: '美股 PC／顯示龍頭' },
    { id: 'pl_hpq_pc', company: 'co_hpq', cat: 'cat_us_pc_brand', name: 'EliteBook / OMEN AI 筆電與工作站', rev: '美股全球前二 PC' },
    { id: 'pl_aapl_mac', company: 'co_aapl', cat: 'cat_us_pc_brand', name: 'Mac / Studio Display 與 Type-C 互聯配件', rev: '美股全球消費龍頭' },
    { id: 'pl_msft_dev', company: 'co_msft', cat: 'cat_us_pc_brand', name: 'Surface AI PC、Xbox 與 Azure 硬體終端', rev: '美股雲端＋終端巨頭' },
    { id: 'pl_logi_periph', company: 'co_logi', cat: 'cat_us_pc_brand', name: 'AI 視訊攝影機、耳麥音訊與 USB 週邊', rev: '美股週邊龍頭' },

    // Networking & Optical
    { id: 'pl_accton_sw', company: 'co_accton', cat: 'cat_eth_switch', name: '資料中心高速交換器', rev: '800G/1.6T 主力' },
    { id: 'pl_ezconn_opt', company: 'co_ezconn', cat: 'cat_optical', name: '高密度光被動／光纖連接模組', rev: '高毛利主力' },
    { id: 'pl_landmark_opt', company: 'co_landmark', cat: 'cat_optical', name: '矽光 CW 雷射磊晶片', rev: 'AI 矽光上游' },
    { id: 'pl_wnc_net', company: 'co_wnc', cat: 'cat_eth_switch', name: '低軌衛星、Wi-Fi 7 與 5G FWA 設備', rev: '多元網通主力' },
    { id: 'pl_sercomm_net', company: 'co_sercomm', cat: 'cat_eth_switch', name: '電信 10G PON 與 Wi-Fi 7 閘道器', rev: '電信直供主力' },
    { id: 'pl_csco_sw', company: 'co_csco', cat: 'cat_us_net_brand', name: 'Catalyst 企業交換器與 Wi-Fi 7 基地台', rev: '美股企業網通龍頭' },
    { id: 'pl_hpe_aruba', company: 'co_hpe', cat: 'cat_us_net_brand', name: 'Aruba 園區交換器與企業無線網路', rev: '美股園區網通主力' },
    { id: 'pl_ui_unifi', company: 'co_ui', cat: 'cat_us_net_brand', name: 'UniFi Multi-G PoE 交換器與 Wi-Fi 7', rev: '美股高毛利網通' },
    { id: 'pl_ntgr_net', company: 'co_ntgr', cat: 'cat_us_net_brand', name: 'Nighthawk Wi-Fi 7 路由器與 10G 交換器', rev: '美股多速率網通' },

    // Optoelectronics
    { id: 'pl_largan_lens', company: 'co_largan', cat: 'cat_lens', name: '高階手機潛望光學鏡頭', rev: '本業核心' },
    { id: 'pl_gseo_lens', company: 'co_gseo', cat: 'cat_lens', name: '手機鏡頭與 VR/MR 光學透鏡', rev: '美系主力二供' },
    { id: 'pl_asiaopt_lens', company: 'co_asiaopt', cat: 'cat_lens', name: '車載 ADAS 與機器人視覺鏡頭', rev: '車載＋機器人' },
    { id: 'pl_auo_panel', company: 'co_auo', cat: 'cat_panel', name: '車用智慧座艙與高階 IT 面板', rev: '雙軸轉型主力' },
    { id: 'pl_innolux_panel', company: 'co_innolux', cat: 'cat_panel', name: 'IT／車用面板與 FOPLP 封裝', rev: '面板＋轉型' },
    { id: 'pl_eink_epaper', company: 'co_eink', cat: 'cat_panel', name: '彩色電子紙薄膜與電子貨架標籤', rev: '全球市佔>90%' },
    { id: 'pl_radiant_blu', company: 'co_radiant', cat: 'cat_panel', name: '高階筆電／車載背光模組', rev: '背光龍頭' },
    { id: 'pl_ennostar_led', company: 'co_ennostar', cat: 'cat_panel', name: 'MiniLED / MicroLED 與車用 LED', rev: '高階光電轉型' },
  ],

  gens: [
    // Robotics
    { id: 'pg_hiwin_ballscrew_g1', line: 'pl_hiwin_linear', name: '工業級滾珠螺桿／線軌 (G1)', order: 1, spec: 'Linear-C3', tags: ['CNC', 'Cobot'], release: '2023 Q1' },
    { id: 'pg_hiwin_linear_humanoid', line: 'pl_hiwin_linear', name: '人形關節微型螺桿／線軌 (G2)', order: 2, prev: 'pg_hiwin_ballscrew_g1', spec: 'Linear-Micro-Humanoid', tags: ['Humanoid'], lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_hiwin_harmonic_g1', line: 'pl_hiwin_reducer', name: 'HIWIN 諧波減速機 (G1)', order: 1, spec: 'Harmonic-Cobot', release: '2024 Q1' },
    { id: 'pg_hiwin_harmonic_g2', line: 'pl_hiwin_reducer', name: '人形關節輕量諧波模組 (G2)', order: 2, prev: 'pg_hiwin_harmonic_g1', spec: 'Harmonic-Humanoid', tags: ['Non-Red', 'Humanoid'], lifecycle: 'ramp', release: '2026 Q2' },
    { id: 'pg_cpc_micro_g1', line: 'pl_cpc_linear', name: '標準微型線性滑軌 (G1)', order: 1, spec: 'Linear-C3', release: '2023 Q2' },
    { id: 'pg_cpc_micro_humanoid', line: 'pl_cpc_linear', name: '超微型線軌 (靈巧手/關節 G2)', order: 2, prev: 'pg_cpc_micro_g1', spec: 'Linear-Micro-Humanoid', tags: ['Dexterous-Hand'], lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_apex_planetary_g1', line: 'pl_apex_reducer', name: '超精密行星減速機 (G1)', order: 1, spec: 'Planetary-Precision', release: '2023 Q1' },
    { id: 'pg_apex_planetary_g2', line: 'pl_apex_reducer', name: '人形關節超薄行星減速機 (G2)', order: 2, prev: 'pg_apex_planetary_g1', spec: 'Planetary-Humanoid', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_mirle_harmonic', line: 'pl_mirle_reducer', name: '盟英諧波減速機 (人形級)', spec: 'Harmonic-Humanoid', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_airtac_linear', line: 'pl_airtac_pneu', name: '自動化氣動缸與線性滑軌', spec: 'Linear-C3', release: '量產' },
    { id: 'pg_mikro_linear_g1', line: 'pl_mikro_servo', name: '微米線性馬達與驅動器 (G1)', order: 1, spec: 'Servo-Industrial', release: '2024 Q1' },
    { id: 'pg_mikro_frameless_g2', line: 'pl_mikro_servo', name: '人形關節無框馬達／驅動 (G2)', order: 2, prev: 'pg_mikro_linear_g1', spec: 'Servo-Humanoid-48V', lifecycle: 'ramp', release: '2026 Q2' },
    { id: 'pg_solomon_accupick_g1', line: 'pl_solomon_vision', name: 'AccuPick 3D 視覺 (Orin)', order: 1, spec: 'Vision-3D-Orin', release: '2024 Q1' },
    { id: 'pg_solomon_thor_g2', line: 'pl_solomon_vision', name: '物理 AI 視覺控制系統 (Thor)', order: 2, prev: 'pg_solomon_accupick_g1', spec: 'Vision-PhysicalAI-Thor', lifecycle: 'ramp', release: '2026 Q2' },
    { id: 'pg_tmrobot_cobot_g1', line: 'pl_tmrobot_sys', name: 'TM AI Cobot 協作手臂 (G1)', order: 1, spec: 'Robot-Cobot', release: '2024 Q1' },
    { id: 'pg_tmrobot_humanoid_g2', line: 'pl_tmrobot_sys', name: 'TM AI 雙臂／人形機器人 (G2)', order: 2, prev: 'pg_tmrobot_cobot_g1', spec: 'Robot-Humanoid-Thor', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_advantech_edge', line: 'pl_advantech_ipc', name: 'Jetson Thor 邊緣 AI 機器人控制器', spec: 'IPC-EdgeAI-Thor', lifecycle: 'ramp', release: '2026 Q1' },

    // Thermal / Power / Mechanics
    { id: 'pg_avc_3dvc', line: 'pl_avc_cool', name: '3D VC 氣冷模組', order: 1, spec: 'Air-700W', release: '2023 Q2' },
    { id: 'pg_avc_coldplate', line: 'pl_avc_cool', name: 'GB200 水冷板/分歧管', order: 2, prev: 'pg_avc_3dvc', spec: 'Liquid-1200W', release: '2024 Q4' },
    { id: 'pg_auras_coldplate', line: 'pl_auras_cool', name: 'GB200 水冷板模組', spec: 'Liquid-1200W', release: '2025 Q1' },
    { id: 'pg_jentech_hs', line: 'pl_jentech_hs', name: 'Blackwell 高瓦數均熱片 (MCL)', spec: 'HeatSpreader-AI', release: '2025 Q1' },
    { id: 'pg_delta_3kw', line: 'pl_delta_pwr', name: 'H100 3kW PSU', order: 1, spec: 'PSU-3kW', release: '2023 Q1' },
    { id: 'pg_delta_33kw', line: 'pl_delta_pwr', name: 'GB200 33kW Power Shelf', order: 2, prev: 'pg_delta_3kw', spec: 'PowerShelf-33kW', release: '2024 Q4' },
    { id: 'pg_delta_robot_servo', line: 'pl_delta_servo', name: 'Delta 48V 關節伺服驅動模組', spec: 'Servo-Humanoid-48V', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_liteon_33kw', line: 'pl_liteon_pwr', name: '33kW Power Shelf 與 BBU 電源櫃', spec: 'PowerShelf-33kW', release: '2025 Q2' },
    { id: 'pg_simplo_bbu', line: 'pl_simplo_bbu', name: 'AI 機櫃高壓 BBU 備援電池', spec: 'BBU-5kW-AI', release: '2025 Q2' },
    { id: 'pg_kingslide_nvl', line: 'pl_kingslide_rail', name: 'GB200/GB300 高承重液冷導軌', spec: 'Rail-AI-Heavy', release: '2024 Q4' },
    { id: 'pg_lotes_sock', line: 'pl_lotes_sock', name: 'AI 伺服器 CPU Socket / PCIe Gen5', spec: 'Socket-AI-Gen5', release: '2025 Q1' },
    { id: 'pg_bizlink_aec', line: 'pl_bizlink_cable', name: '800G AEC 高速銅纜與高壓線束', spec: 'Cable-AEC-800G', release: '2025 Q1' },

    // OEM / ODM
    { id: 'pg_wistron_h100_bb', line: 'pl_wistron_board', name: 'HGX H100 GPU Baseboard', order: 1, spec: 'GPU-Board-H100', release: '2023 Q2' },
    { id: 'pg_wistron_b200_cb', line: 'pl_wistron_board', name: 'B200 Compute Board (Bianca)', order: 2, prev: 'pg_wistron_h100_bb', spec: 'GPU-Board-B200', release: '2024 Q4' },
    { id: 'pg_wistron_r100_cb', line: 'pl_wistron_board', name: 'Rubin Compute Board (L6)', order: 3, prev: 'pg_wistron_b200_cb', spec: 'GPU-Board-Rubin', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_wistron_gb200_l10', line: 'pl_wistron_sys', name: 'GB200 企業級 L10 運算機箱', spec: 'AI-Rack-NVL72', release: '2025 Q2' },
    { id: 'pg_foxconn_h100', line: 'pl_foxconn_rack', name: 'HGX H100 8U 系統', order: 1, spec: 'AI-Server-H100', release: '2023 Q3' },
    { id: 'pg_foxconn_gb200', line: 'pl_foxconn_rack', name: 'GB200 NVL72 整機櫃', order: 2, prev: 'pg_foxconn_h100', spec: 'AI-Rack-NVL72', release: '2025 Q1' },
    { id: 'pg_foxconn_gb300', line: 'pl_foxconn_rack', name: 'Rubin / GB300 機櫃', order: 3, prev: 'pg_foxconn_gb200', spec: 'AI-Rack-NextGen', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_foxconn_foxbot_g1', line: 'pl_foxconn_robot', name: 'FoxBot 工業機械手臂 (G1)', order: 1, spec: 'Robot-Cobot', release: '2023 Q1' },
    { id: 'pg_foxconn_humanoid_g2', line: 'pl_foxconn_robot', name: 'AI 人形機器人整機代工 (G2)', order: 2, prev: 'pg_foxconn_foxbot_g1', spec: 'Robot-Humanoid-Thor', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_quanta_h100', line: 'pl_quanta_rack', name: 'HGX H100 雲端伺服器', order: 1, spec: 'AI-Server-H100', release: '2023 Q3' },
    { id: 'pg_quanta_gb200', line: 'pl_quanta_rack', name: 'GB200 NVL36/72 機櫃', order: 2, prev: 'pg_quanta_h100', spec: 'AI-Rack-NVL72', release: '2025 Q1' },
    { id: 'pg_gigabyte_h100', line: 'pl_gigabyte_rack', name: 'G593 HGX H100 氣冷系統', order: 1, spec: 'AI-Server-H100', release: '2023 Q3' },
    { id: 'pg_gigabyte_gb200', line: 'pl_gigabyte_rack', name: 'GIGAPOD GB200 液冷叢集', order: 2, prev: 'pg_gigabyte_h100', spec: 'AI-Rack-NVL72', release: '2025 Q2' },
    { id: 'pg_wiwynn_gb200', line: 'pl_wiwynn_rack', name: 'GB200 NVL72 / CSP ASIC 整機櫃', spec: 'AI-Rack-NVL72', release: '2025 Q2' },
    { id: 'pg_inventec_gb200', line: 'pl_inventec_rack', name: 'GB200 L10/L11 液冷機櫃', spec: 'AI-Rack-NVL72', release: '2025 Q2' },
    { id: 'pg_asus_gb200', line: 'pl_asus_ai', name: 'ESC AI POD GB200 與 AI PC', spec: 'AI-Rack-NVL72', release: '2025 Q2' },
    { id: 'pg_pegatron_gb200', line: 'pl_pegatron_ai', name: 'RA4802 GB200 液冷 AI 機櫃', spec: 'AI-Rack-NVL72', lifecycle: 'ramp', release: '2025 Q3' },
    { id: 'pg_compal_ai', line: 'pl_compal_ai', name: '企業級 AI 伺服器與 AI 筆電', spec: 'AI-Server-Ent', release: '2025 Q2' },
    { id: 'pg_dell_aipc', line: 'pl_dell_pc', name: 'Dell AI PC / Latitude 與 UltraSharp 顯示器', spec: 'US-PC-Enterprise', release: '2025 Q2' },
    { id: 'pg_hpq_aipc', line: 'pl_hpq_pc', name: 'HP EliteBook / OMEN AI 筆電與商用機', spec: 'US-PC-Enterprise', release: '2025 Q2' },
    { id: 'pg_aapl_mac_acc', line: 'pl_aapl_mac', name: 'Mac / Studio Display 與 Type-C 互聯配件', spec: 'US-Mac-Ecosystem', release: '2025 Q2' },
    { id: 'pg_msft_surface_xbox', line: 'pl_msft_dev', name: 'Surface AI PC / Xbox Series X 與擴充底座', spec: 'US-PC-Console', release: '2025 Q2' },
    { id: 'pg_logi_cam_audio', line: 'pl_logi_periph', name: 'Brio AI 視訊攝影機與高階耳麥週邊', spec: 'US-PC-Peripherals', release: '2025 Q1' },

    // Networking & Optical
    { id: 'pg_accton_800g', line: 'pl_accton_sw', name: '800G AI 交換器', order: 1, spec: 'Switch-800G', release: '2024 Q4' },
    { id: 'pg_accton_16t', line: 'pl_accton_sw', name: '1.6T 次世代交換器', order: 2, prev: 'pg_accton_800g', spec: 'Switch-1.6T', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_ezconn_800g', line: 'pl_ezconn_opt', name: '800G 高密度光被動模組', order: 1, spec: 'Optical-800G', release: '2024 Q3' },
    { id: 'pg_ezconn_16t', line: 'pl_ezconn_opt', name: '1.6T 光連接模組', order: 2, prev: 'pg_ezconn_800g', spec: 'Optical-1.6T', lifecycle: 'ramp', release: '2026 Q2' },
    { id: 'pg_landmark_cw800', line: 'pl_landmark_opt', name: '800G 矽光 CW 磊晶片', spec: 'Optical-800G', release: '2024 Q4' },
    { id: 'pg_wnc_leo', line: 'pl_wnc_net', name: '低軌衛星路由器與 Wi-Fi 7 閘道器', spec: 'Net-CPE-WiFi7', release: '2025 Q1' },
    { id: 'pg_sercomm_wifi7', line: 'pl_sercomm_net', name: '10G PON 與 Wi-Fi 7 電信閘道器', spec: 'Net-CPE-WiFi7', release: '2025 Q1' },
    { id: 'pg_csco_campus', line: 'pl_csco_sw', name: 'Catalyst Multi-G 園區交換器與 Wi-Fi 7', spec: 'US-Net-Enterprise', release: '2025 Q2' },
    { id: 'pg_hpe_aruba', line: 'pl_hpe_aruba', name: 'Aruba Instant On 交換器與企業 Wi-Fi 7', spec: 'US-Net-Enterprise', release: '2025 Q2' },
    { id: 'pg_ui_unifi', line: 'pl_ui_unifi', name: 'UniFi Pro Max 網管交換器與 Wi-Fi 7 AP', spec: 'US-Net-Enterprise', release: '2025 Q1' },
    { id: 'pg_ntgr_nighthawk', line: 'pl_ntgr_net', name: 'Nighthawk Wi-Fi 7 路由器與 10G 交換器', spec: 'US-Net-Consumer', release: '2025 Q1' },

    // Optoelectronics
    { id: 'pg_largan_peri', line: 'pl_largan_lens', name: '旗艦手機潛望長焦鏡頭', spec: 'Lens-Flagship', release: '2025 Q3' },
    { id: 'pg_gseo_lens', line: 'pl_gseo_lens', name: '高階手機主鏡頭與 VR 透鏡', spec: 'Lens-Flagship', release: '2025 Q3' },
    { id: 'pg_asiaopt_adas', line: 'pl_asiaopt_lens', name: '車載 ADAS 玻璃鏡頭與機器人視覺鏡片', spec: 'Lens-Auto-Robot', release: '2025 Q2' },
    { id: 'pg_auo_cockpit', line: 'pl_auo_panel', name: '車用智慧座艙與 AI PC 高階面板', spec: 'Panel-Auto-IT', release: '2025 Q1' },
    { id: 'pg_innolux_panel', line: 'pl_innolux_panel', name: 'IT／車用面板 (跨足 FOPLP)', spec: 'Panel-Auto-IT', release: '2025 Q1' },
    { id: 'pg_eink_color', line: 'pl_eink_epaper', name: 'Spectra 6 彩色電子紙／ESL 標籤', spec: 'EPaper-Color', release: '2025 Q1' },
    { id: 'pg_radiant_blu', line: 'pl_radiant_blu', name: '高階 MiniLED 筆電與車載背光模組', spec: 'BLU-IT-Auto', release: '2025 Q1' },
    { id: 'pg_ennostar_mini', line: 'pl_ennostar_led', name: '車用與背光 MiniLED 晶粒', spec: 'LED-Mini-Auto', release: '2025 Q1' },
  ],

  edges: [
    // --- Raw Materials / Semi -> Robotics ---
    { id: 'e_gm_hiwin', from: 'pg_gm_aero', to: 'pg_hiwin_ballscrew_g1', role: 'primary', share: 45, diff: 'medium', qual: 4, source: '特鋼材料鏈' },
    { id: 'e_orin_solomon', from: 'pg_nvda_orin', to: 'pg_solomon_accupick_g1', role: 'sole', share: 100, diff: 'high', qual: 9, source: 'NVIDIA 夥伴' },
    { id: 'e_thor_solomon', from: 'pg_nvda_thor', to: 'pg_solomon_thor_g2', role: 'sole', share: 100, diff: 'critical', qual: 12, source: 'Isaac 生態' },
    { id: 'e_thor_advantech', from: 'pg_nvda_thor', to: 'pg_advantech_edge', role: 'sole', share: 100, diff: 'high', qual: 9, source: 'Edge AI 合作' },
    { id: 'e_hiwin_h1_tm1', from: 'pg_hiwin_harmonic_g1', to: 'pg_tmrobot_cobot_g1', role: 'primary', share: 70, diff: 'high', qual: 6, source: '台廠機器人鏈' },
    { id: 'e_apex1_tm1', from: 'pg_apex_planetary_g1', to: 'pg_tmrobot_cobot_g1', role: 'primary', share: 65, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_mikro1_tm1', from: 'pg_mikro_linear_g1', to: 'pg_tmrobot_cobot_g1', role: 'primary', share: 60, diff: 'high', qual: 6, source: '集團機電整合' },
    { id: 'e_sol1_tm1', from: 'pg_solomon_accupick_g1', to: 'pg_tmrobot_cobot_g1', role: 'primary', share: 50, diff: 'medium', qual: 3, source: '生態系整合' },
    { id: 'e_thor_tm2', from: 'pg_nvda_thor', to: 'pg_tmrobot_humanoid_g2', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '公開發表' },
    { id: 'e_hiwin_h2_tm2', from: 'pg_hiwin_harmonic_g2', to: 'pg_tmrobot_humanoid_g2', role: 'primary', share: 65, diff: 'high', qual: 6, source: '非紅供應鏈' },
    { id: 'e_mirle_tm2', from: 'pg_mirle_harmonic', to: 'pg_tmrobot_humanoid_g2', status: 'qualification', role: 'secondary', share: 35, diff: 'medium', qual: 6, reason: '非紅供應鏈二供導入驗證中', source: '法說會' },
    { id: 'e_apex2_tm2', from: 'pg_apex_planetary_g2', to: 'pg_tmrobot_humanoid_g2', role: 'primary', share: 70, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_mikro2_tm2', from: 'pg_mikro_frameless_g2', to: 'pg_tmrobot_humanoid_g2', role: 'primary', share: 70, diff: 'high', qual: 6, source: '集團整合' },
    { id: 'e_sol2_tm2', from: 'pg_solomon_thor_g2', to: 'pg_tmrobot_humanoid_g2', status: 'qualification', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '生態系合作' },

    // --- Optoelectronics chain (Semi -> Opto -> AI Server / Robotics) ---
    { id: 'e_novatek_auo', from: 'pg_novatek_oled', to: 'pg_auo_cockpit', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '面板驅動IC鏈' },
    { id: 'e_novatek_innolux', from: 'pg_novatek_oled', to: 'pg_innolux_panel', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '面板驅動IC鏈' },
    { id: 'e_xintec_largan', from: 'pg_xintec_cis', to: 'pg_largan_peri', role: 'secondary', share: 35, diff: 'medium', qual: 4, source: '光學感測鏈' },
    { id: 'e_ennostar_radiant', from: 'pg_ennostar_mini', to: 'pg_radiant_blu', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'MiniLED 背光鏈' },
    { id: 'e_radiant_auo', from: 'pg_radiant_blu', to: 'pg_auo_cockpit', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '高階背光模組' },
    { id: 'e_auo_asus', from: 'pg_auo_cockpit', to: 'pg_asus_gb200', role: 'primary', share: 55, diff: 'low', qual: 3, source: 'AI PC 顯示面板' },
    { id: 'e_innolux_compal', from: 'pg_innolux_panel', to: 'pg_compal_ai', role: 'primary', share: 50, diff: 'low', qual: 3, source: '筆電面板供應' },
    { id: 'e_asiaopt_foxhum', from: 'pg_asiaopt_adas', to: 'pg_foxconn_humanoid_g2', status: 'qualification', role: 'primary', share: 60, diff: 'high', qual: 6, source: '人形機器人視覺鏡頭' },

    // --- AI Server Thermal / Power / Mechanics upstream ---
    { id: 'e_panjit_delta', from: 'pg_panjit_sic', to: 'pg_delta_33kw', role: 'secondary', share: 30, diff: 'medium', qual: 6, source: '電源功率元件' },
    { id: 'e_simplo_delta', from: 'pg_simplo_bbu', to: 'pg_delta_33kw', role: 'primary', share: 55, diff: 'medium', qual: 6, source: 'AI 機櫃 BBU 配套' },
    { id: 'e_simplo_liteon', from: 'pg_simplo_bbu', to: 'pg_liteon_33kw', role: 'primary', share: 50, diff: 'medium', qual: 6, source: 'AI 機櫃 BBU 配套' },

    // --- GPU + PCB + BMC + Passive + Memory + Connectors -> Wistron L6 Compute Board ---
    { id: 'e_h100_wis_bb', from: 'pg_nvda_h100', to: 'pg_wistron_h100_bb', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '供應鏈共識' },
    { id: 'e_gceh100_wis_bb', from: 'pg_gce_h100_pcb', to: 'pg_wistron_h100_bb', role: 'primary', share: 65, diff: 'medium', qual: 4, source: '產業訪查' },
    { id: 'e_b200_wis_cb', from: 'pg_nvda_b200', to: 'pg_wistron_b200_cb', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '法說會' },
    { id: 'e_aspeed_wis_cb', from: 'pg_aspeed_2700', to: 'pg_wistron_b200_cb', role: 'sole', share: 80, diff: 'critical', qual: 9, source: 'AI 伺服器 BMC 獨供' },
    { id: 'e_gcegb200_wis_cb', from: 'pg_gce_gb200_pcb', to: 'pg_wistron_b200_cb', role: 'primary', share: 65, diff: 'high', qual: 6, source: '供應鏈訪查' },
    { id: 'e_tripod_wis_cb', from: 'pg_tripod_gb200_pcb', to: 'pg_wistron_b200_cb', role: 'secondary', share: 35, diff: 'medium', qual: 4, source: '產業訪查' },
    { id: 'e_yageo_wis_cb', from: 'pg_yageo_ai', to: 'pg_wistron_b200_cb', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'AI 被動元件' },
    { id: 'e_txc_wis_cb', from: 'pg_txc_osc', to: 'pg_wistron_b200_cb', role: 'primary', share: 50, diff: 'medium', qual: 4, source: '高速時脈元件' },
    { id: 'e_lotes_wis_cb', from: 'pg_lotes_sock', to: 'pg_wistron_b200_cb', role: 'primary', share: 60, diff: 'high', qual: 6, source: '伺服器插槽' },
    { id: 'e_jentech_wis_cb', from: 'pg_jentech_hs', to: 'pg_wistron_b200_cb', role: 'primary', share: 65, diff: 'high', qual: 6, source: '晶片均熱片' },
    { id: 'e_adata_wis_cb', from: 'pg_adata_ddr5', to: 'pg_wistron_b200_cb', role: 'secondary', share: 35, diff: 'low', qual: 3, source: '伺服器記憶體模組' },
    { id: 'e_r100_wis_cb', from: 'pg_nvda_r100', to: 'pg_wistron_r100_cb', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '產業預期' },

    // --- H100 Gen 1 OEM/ODM ---
    { id: 'e_wisbb_foxh100', from: 'pg_wistron_h100_bb', to: 'pg_foxconn_h100', role: 'primary', share: 70, diff: 'high', qual: 6, source: '供應鏈共識' },
    { id: 'e_avc3dvc_foxh100', from: 'pg_avc_3dvc', to: 'pg_foxconn_h100', role: 'primary', share: 70, diff: 'medium', qual: 4, source: '法說會' },
    { id: 'e_delta3kw_foxh100', from: 'pg_delta_3kw', to: 'pg_foxconn_h100', role: 'primary', share: 65, diff: 'high', qual: 6, source: '法說會' },
    { id: 'e_wisbb_quantah100', from: 'pg_wistron_h100_bb', to: 'pg_quanta_h100', role: 'primary', share: 75, diff: 'high', qual: 6, source: '供應鏈共識' },
    { id: 'e_delta3kw_quantah100', from: 'pg_delta_3kw', to: 'pg_quanta_h100', role: 'primary', share: 70, diff: 'high', qual: 6, source: '法說會' },
    { id: 'e_wisbb_gigah100', from: 'pg_wistron_h100_bb', to: 'pg_gigabyte_h100', role: 'primary', share: 80, diff: 'high', qual: 6, source: '供應鏈共識' },
    { id: 'e_avc3dvc_gigah100', from: 'pg_avc_3dvc', to: 'pg_gigabyte_h100', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '產業訪查' },

    // --- GB200 Gen 2 OEM/ODM Matrix ---
    { id: 'e_wiscb_foxgb200', from: 'pg_wistron_b200_cb', to: 'pg_foxconn_gb200', role: 'primary', share: 55, diff: 'high', qual: 6, source: '供應鏈訪查' },
    { id: 'e_b200_foxgb200', from: 'pg_nvda_b200', to: 'pg_foxconn_gb200', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '公開資訊' },
    { id: 'e_zdt_foxgb200', from: 'pg_zdt_ai_hdi', to: 'pg_foxconn_gb200', role: 'primary', share: 50, diff: 'medium', qual: 4, source: '鴻海集團協同' },
    { id: 'e_avccp_foxgb200', from: 'pg_avc_coldplate', to: 'pg_foxconn_gb200', role: 'primary', share: 65, diff: 'high', qual: 6, source: '法說會' },
    { id: 'e_aurascp_foxgb200', from: 'pg_auras_coldplate', to: 'pg_foxconn_gb200', role: 'secondary', share: 35, diff: 'medium', qual: 4, source: '法說會' },
    { id: 'e_delta33_foxgb200', from: 'pg_delta_33kw', to: 'pg_foxconn_gb200', role: 'primary', share: 70, diff: 'high', qual: 9, source: '法說會' },
    { id: 'e_liteon33_foxgb200', from: 'pg_liteon_33kw', to: 'pg_foxconn_gb200', role: 'secondary', share: 30, diff: 'medium', qual: 6, source: '電源二供' },
    { id: 'e_kingslide_foxgb200', from: 'pg_kingslide_nvl', to: 'pg_foxconn_gb200', role: 'sole', share: 80, diff: 'critical', qual: 9, source: 'AI 機櫃導軌' },
    { id: 'e_bizlink_foxgb200', from: 'pg_bizlink_aec', to: 'pg_foxconn_gb200', role: 'primary', share: 60, diff: 'high', qual: 6, source: 'AEC 高速線束' },

    { id: 'e_b200_quantagb200', from: 'pg_nvda_b200', to: 'pg_quanta_gb200', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '公開資訊' },
    { id: 'e_gcegb200_quantagb200', from: 'pg_gce_gb200_pcb', to: 'pg_quanta_gb200', role: 'primary', share: 50, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_delta33_quantagb200', from: 'pg_delta_33kw', to: 'pg_quanta_gb200', role: 'primary', share: 65, diff: 'high', qual: 9, source: '法說會' },
    { id: 'e_kingslide_quantagb200', from: 'pg_kingslide_nvl', to: 'pg_quanta_gb200', role: 'primary', share: 75, diff: 'high', qual: 6, source: 'AI 機櫃導軌' },
    { id: 'e_bizlink_quantagb200', from: 'pg_bizlink_aec', to: 'pg_quanta_gb200', role: 'primary', share: 55, diff: 'high', qual: 6, source: '高速線束' },

    { id: 'e_wiscb_gigagb200', from: 'pg_wistron_b200_cb', to: 'pg_gigabyte_gb200', role: 'primary', share: 75, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_aurascp_gigagb200', from: 'pg_auras_coldplate', to: 'pg_gigabyte_gb200', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '產業訪查' },
    { id: 'e_avccp_gigagb200', from: 'pg_avc_coldplate', to: 'pg_gigabyte_gb200', role: 'secondary', share: 40, diff: 'medium', qual: 4, source: '產業訪查' },
    { id: 'e_delta33_gigagb200', from: 'pg_delta_33kw', to: 'pg_gigabyte_gb200', role: 'primary', share: 70, diff: 'high', qual: 9, source: '法說會' },

    { id: 'e_wiscb_wiwynngb200', from: 'pg_wistron_b200_cb', to: 'pg_wiwynn_gb200', role: 'sole', share: 100, diff: 'critical', qual: 9, source: '集團垂直分工' },
    { id: 'e_alchip_wiwynn', from: 'pg_alchip_t3', to: 'pg_wiwynn_gb200', role: 'primary', share: 75, diff: 'critical', qual: 12, source: '北美 CSP ASIC 整機' },
    { id: 'e_aurascp_wiwynngb200', from: 'pg_auras_coldplate', to: 'pg_wiwynn_gb200', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '供應鏈訪查' },
    { id: 'e_delta33_wiwynngb200', from: 'pg_delta_33kw', to: 'pg_wiwynn_gb200', role: 'primary', share: 65, diff: 'high', qual: 9, source: '法說會' },

    { id: 'e_wiscb_invgb200', from: 'pg_wistron_b200_cb', to: 'pg_inventec_gb200', role: 'primary', share: 60, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_avccp_invgb200', from: 'pg_avc_coldplate', to: 'pg_inventec_gb200', role: 'primary', share: 60, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_wiscb_wisl10', from: 'pg_wistron_b200_cb', to: 'pg_wistron_gb200_l10', role: 'sole', share: 100, diff: 'low', qual: 2, source: '自製整合' },
    { id: 'e_wiscb_asus', from: 'pg_wistron_b200_cb', to: 'pg_asus_gb200', role: 'primary', share: 65, diff: 'high', qual: 6, source: 'AI 伺服器合作' },
    { id: 'e_wpg_pegatron', from: 'pg_wpg_kit', to: 'pg_pegatron_gb200', role: 'primary', share: 55, diff: 'low', qual: 2, source: 'IC 通路分銷' },
    { id: 'e_wt_compal', from: 'pg_wt_kit', to: 'pg_compal_ai', role: 'primary', share: 50, diff: 'low', qual: 2, source: 'IC 通路分銷' },

    // Rubin pipeline
    { id: 'e_wisr100_foxgb300', from: 'pg_wistron_r100_cb', to: 'pg_foxconn_gb300', status: 'qualification', role: 'primary', share: 60, diff: 'high', qual: 6, conf: 'rumor', source: '市場預期' },
    { id: 'e_r100_foxgb300', from: 'pg_nvda_r100', to: 'pg_foxconn_gb300', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 12, conf: 'rumor', source: '市場預期' },

    // --- Robotics -> Foxconn Humanoid EMS ---
    { id: 'e_thor_foxhum', from: 'pg_nvda_thor', to: 'pg_foxconn_humanoid_g2', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '鴻海科技日' },
    { id: 'e_hiwin_lin_foxhum', from: 'pg_hiwin_linear_humanoid', to: 'pg_foxconn_humanoid_g2', role: 'primary', share: 70, diff: 'high', qual: 6, source: '產業訪查' },
    { id: 'e_cpc_foxhum', from: 'pg_cpc_micro_humanoid', to: 'pg_foxconn_humanoid_g2', role: 'secondary', share: 30, diff: 'medium', qual: 4, source: '產業訪查' },
    { id: 'e_hiwin_h2_foxhum', from: 'pg_hiwin_harmonic_g2', to: 'pg_foxconn_humanoid_g2', role: 'primary', share: 60, diff: 'high', qual: 6, source: '非紅供應鏈' },
    { id: 'e_mikro2_foxhum', from: 'pg_mikro_frameless_g2', to: 'pg_foxconn_humanoid_g2', role: 'primary', share: 55, diff: 'high', qual: 6, source: '機電整合' },
    { id: 'e_deltasrv_foxhum', from: 'pg_delta_robot_servo', to: 'pg_foxconn_humanoid_g2', role: 'secondary', share: 45, diff: 'medium', qual: 4, source: '供應鏈訪查' },

    // --- Networking & Optical Communications ---
    { id: 'e_vpec_ezconn', from: 'pg_vpec_gaas', to: 'pg_ezconn_800g', role: 'primary', share: 50, diff: 'high', qual: 6, source: '光通訊磊晶鏈' },
    { id: 'e_th5_accton800g', from: 'pg_avgo_th5', to: 'pg_accton_800g', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '產品規格' },
    { id: 'e_gce800g_accton800g', from: 'pg_gce_800g_pcb', to: 'pg_accton_800g', role: 'primary', share: 65, diff: 'medium', qual: 4, source: '供應鏈研究' },
    { id: 'e_ezconn800g_accton800g', from: 'pg_ezconn_800g', to: 'pg_accton_800g', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '供應鏈研究' },
    {
      id: 'e_landmark_accton800g',
      from: 'pg_landmark_cw800',
      to: 'pg_accton_800g',
      status: 'disrupted',
      role: 'secondary',
      share: 25,
      diff: 'high',
      qual: 6,
      effFrom: '2024-Q4',
      effTo: '2026-11',
      reason: '範例斷鏈情境：高功率 CW 磊晶良率波動導致交付延遲，已啟動備援分流評估',
      conf: 'likely',
      source: '範例風險案例',
      notes: '示範真實資料庫中的斷鏈邊標記效果',
    },
    { id: 'e_th6_accton16t', from: 'pg_avgo_th6', to: 'pg_accton_16t', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 12, conf: 'likely', source: '產業藍圖' },
    { id: 'e_ezconn16t_accton16t', from: 'pg_ezconn_16t', to: 'pg_accton_16t', status: 'qualification', role: 'primary', share: 70, diff: 'high', qual: 6, conf: 'likely', source: '產業藍圖' },
    { id: 'e_realtek_wnc', from: 'pg_realtek_wifi7', to: 'pg_wnc_leo', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '網通晶片鏈' },
    { id: 'e_realtek_wnc_wifi8', from: 'pg_realtek_wifi8_iot', to: 'pg_wnc_leo', status: 'qualification', role: 'primary', share: 55, diff: 'medium', qual: 6, conf: 'likely', source: 'Wi-Fi 8 路由器藍圖' },
    { id: 'e_realtek_sercomm', from: 'pg_realtek_wifi7', to: 'pg_sercomm_wifi7', role: 'primary', share: 65, diff: 'medium', qual: 4, source: '網通晶片鏈' },
    { id: 'e_realtek_accton_10g', from: 'pg_realtek_eth_10g_opt', to: 'pg_accton_800g', role: 'secondary', share: 30, diff: 'medium', qual: 6, source: '10G 管理埠與 100G 光電 PHY' },
    { id: 'e_winsemi_wnc', from: 'pg_winsemi_pa', to: 'pg_wnc_leo', role: 'primary', share: 60, diff: 'high', qual: 6, source: 'Wi-Fi 7 PA 鏈' },
    { id: 'e_compeq_wnc', from: 'pg_compeq_leo', to: 'pg_wnc_leo', role: 'primary', share: 70, diff: 'high', qual: 6, source: '低軌衛星板鏈' },
    { id: 'e_unitech_wnc', from: 'pg_unitech_leo', to: 'pg_wnc_leo', role: 'secondary', share: 30, diff: 'medium', qual: 4, source: '低軌衛星二供' },
    { id: 'e_yageo_accton', from: 'pg_yageo_ai', to: 'pg_accton_800g', role: 'primary', share: 50, diff: 'medium', qual: 3, source: '高頻被動元件' },

    // --- Realtek -> Taiwan Robotics, Opto & PC/Server ODMs ---
    { id: 'e_realtek_advantech', from: 'pg_realtek_auto_asild', to: 'pg_advantech_edge', role: 'primary', share: 50, diff: 'medium', qual: 6, source: '工業乙太網與 EtherCAT 控制器' },
    { id: 'e_realtek_tmrobot', from: 'pg_realtek_auto_asild', to: 'pg_tmrobot_humanoid_g2', status: 'qualification', role: 'secondary', share: 40, diff: 'medium', qual: 6, conf: 'likely', source: '機器人 EtherCAT / TSN 通訊' },
    { id: 'e_realtek_auo', from: 'pg_realtek_tv_disp', to: 'pg_auo_cockpit', role: 'primary', share: 45, diff: 'medium', qual: 4, source: '4K/5K 智慧顯示與車載控制 SoC' },
    { id: 'e_realtek_innolux', from: 'pg_realtek_tv_disp', to: 'pg_innolux_panel', role: 'primary', share: 45, diff: 'medium', qual: 4, source: '顯示器與智慧電視控制晶片' },
    { id: 'e_realtek_asus_pc', from: 'pg_realtek_pc_periph', to: 'pg_asus_gb200', role: 'primary', share: 75, diff: 'medium', qual: 4, source: 'AI PC／主機板音訊 Codec 與攝影機 ISP' },
    { id: 'e_realtek_asus_eth', from: 'pg_realtek_eth_25g', to: 'pg_asus_gb200', role: 'primary', share: 70, diff: 'medium', qual: 4, source: '主機板 2.5G/5G 乙太網晶片' },
    { id: 'e_realtek_giga_eth', from: 'pg_realtek_eth_25g', to: 'pg_gigabyte_gb200', role: 'primary', share: 70, diff: 'medium', qual: 4, source: '技嘉主機板 2.5GbE LAN 與音訊' },
    { id: 'e_realtek_quanta_pc', from: 'pg_realtek_pc_periph', to: 'pg_quanta_gb200', role: 'primary', share: 65, diff: 'medium', qual: 4, source: '筆電音訊 Codec／攝影機 ISP／EC' },
    { id: 'e_realtek_compal_pc', from: 'pg_realtek_pc_periph', to: 'pg_compal_ai', role: 'primary', share: 65, diff: 'medium', qual: 4, source: 'AI 筆電音訊與攝影機晶片' },
    { id: 'e_realtek_compal_usb', from: 'pg_realtek_usb4_pd', to: 'pg_compal_ai', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'USB4 Hub 與 Type-C PD 控制晶片' },
    { id: 'e_realtek_wistron_usb', from: 'pg_realtek_usb4_pd', to: 'pg_wistron_gb200_l10', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '商用電腦與伺服器 USB4／互聯晶片' },
    { id: 'e_realtek_inventec_pc', from: 'pg_realtek_pc_periph', to: 'pg_inventec_gb200', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '企業筆電音訊與乙太網晶片' },
    { id: 'e_realtek_pegatron_usb', from: 'pg_realtek_usb3_pd', to: 'pg_pegatron_gb200', role: 'primary', share: 55, diff: 'low', qual: 3, source: 'USB 3.2 Hub／讀卡機與網通模組' },
    { id: 'e_realtek_foxconn_hum', from: 'pg_realtek_auto_asild', to: 'pg_foxconn_humanoid_g2', status: 'qualification', role: 'secondary', share: 40, diff: 'medium', qual: 6, conf: 'likely', source: '人形機器人 EtherCAT / 單對乙太網' },

    // --- Realtek & Taiwan ODMs -> US Stock PC / Device / Peripheral Brands ---
    { id: 'e_realtek_dell_pc', from: 'pg_realtek_pc_periph', to: 'pg_dell_aipc', role: 'primary', share: 75, diff: 'medium', qual: 6, source: 'Dell 全線 AI PC 採用瑞昱 ALC 音訊與攝影機' },
    { id: 'e_realtek_dell_eth', from: 'pg_realtek_eth_25g', to: 'pg_dell_aipc', role: 'primary', share: 65, diff: 'medium', qual: 4, source: 'Dell 商用機／擴充底座 2.5G/5G 乙太網' },
    { id: 'e_realtek_dell_usb4', from: 'pg_realtek_usb4_pd', to: 'pg_dell_aipc', role: 'primary', share: 55, diff: 'medium', qual: 6, source: 'Dell USB4／Type-C PD 與讀卡機晶片' },
    { id: 'e_realtek_dell_disp', from: 'pg_realtek_tv_disp', to: 'pg_dell_aipc', role: 'primary', share: 50, diff: 'medium', qual: 6, source: 'Dell UltraSharp 4K/5K 顯示器控制 SoC' },
    { id: 'e_realtek_hpq_pc', from: 'pg_realtek_pc_periph', to: 'pg_hpq_aipc', role: 'primary', share: 75, diff: 'medium', qual: 6, source: 'HP EliteBook／ZBook 瑞昱 HD 音訊與 ISP' },
    { id: 'e_realtek_hpq_wifi7', from: 'pg_realtek_wifi7', to: 'pg_hpq_aipc', role: 'primary', share: 50, diff: 'medium', qual: 6, source: 'HP 筆電 Wi-Fi 7 無線網卡晶片' },
    { id: 'e_realtek_hpq_usb4', from: 'pg_realtek_usb4_pd', to: 'pg_hpq_aipc', role: 'primary', share: 55, diff: 'medium', qual: 6, source: 'HP AI PC USB4 Hub 與 Type-C PD' },
    { id: 'e_realtek_aapl_usb4', from: 'pg_realtek_usb4_pd', to: 'pg_aapl_mac_acc', role: 'secondary', share: 35, diff: 'medium', qual: 6, source: 'Mac／Studio Display Type-C Hub 互聯生態' },
    { id: 'e_realtek_aapl_eth', from: 'pg_realtek_eth_25g', to: 'pg_aapl_mac_acc', role: 'secondary', share: 45, diff: 'low', qual: 3, source: 'macOS 原生驅動 USB 2.5G/5G 乙太網配件' },
    { id: 'e_realtek_msft_pc', from: 'pg_realtek_pc_periph', to: 'pg_msft_surface_xbox', role: 'primary', share: 70, diff: 'medium', qual: 6, source: 'Surface AI PC 瑞昱 HD 音訊與攝影機 ISP' },
    { id: 'e_realtek_msft_eth', from: 'pg_realtek_eth_25g', to: 'pg_msft_surface_xbox', role: 'primary', share: 65, diff: 'medium', qual: 4, source: 'Xbox Series X 乙太網 (RTL8111) 與 Surface 底座' },
    { id: 'e_realtek_msft_usb4', from: 'pg_realtek_usb4_pd', to: 'pg_msft_surface_xbox', role: 'primary', share: 55, diff: 'medium', qual: 6, source: 'Surface Dock USB4／Type-C PD 控制晶片' },
    { id: 'e_realtek_logi_pc', from: 'pg_realtek_pc_periph', to: 'pg_logi_cam_audio', role: 'primary', share: 65, diff: 'medium', qual: 4, source: 'Logitech AI 視訊攝影機 ISP 與耳麥音訊' },
    { id: 'e_realtek_logi_usb', from: 'pg_realtek_usb3_pd', to: 'pg_logi_cam_audio', role: 'primary', share: 60, diff: 'low', qual: 3, source: 'Logitech USB Hub 與接收器控制晶片' },
    { id: 'e_quanta_dell', from: 'pg_quanta_gb200', to: 'pg_dell_aipc', role: 'primary', share: 35, diff: 'medium', qual: 4, source: '台廠 ODM 代工美股品牌' },
    { id: 'e_compal_dell', from: 'pg_compal_ai', to: 'pg_dell_aipc', role: 'primary', share: 40, diff: 'medium', qual: 4, source: '台廠 ODM 代工美股品牌' },
    { id: 'e_inventec_hpq', from: 'pg_inventec_gb200', to: 'pg_hpq_aipc', role: 'primary', share: 40, diff: 'medium', qual: 4, source: '台廠 ODM 代工美股品牌' },
    { id: 'e_quanta_hpq', from: 'pg_quanta_gb200', to: 'pg_hpq_aipc', role: 'primary', share: 35, diff: 'medium', qual: 4, source: '台廠 ODM 代工美股品牌' },
    { id: 'e_foxconn_aapl', from: 'pg_foxconn_gb200', to: 'pg_aapl_mac_acc', role: 'primary', share: 60, diff: 'high', qual: 6, source: '美股蘋果核心組裝夥伴' },
    { id: 'e_largan_aapl', from: 'pg_largan_peri', to: 'pg_aapl_mac_acc', role: 'primary', share: 55, diff: 'high', qual: 6, source: '高階光學鏡頭主力' },
    { id: 'e_quanta_msft', from: 'pg_quanta_gb200', to: 'pg_msft_surface_xbox', role: 'primary', share: 45, diff: 'medium', qual: 4, source: '微軟 Azure／Surface 合作夥伴' },
    { id: 'e_wiwynn_msft', from: 'pg_wiwynn_gb200', to: 'pg_msft_surface_xbox', role: 'primary', share: 50, diff: 'high', qual: 6, source: '微軟雲端伺服器 ODM Direct' },

    // --- Realtek & Taiwan Networking ODMs -> US Stock Networking Brands ---
    { id: 'e_realtek_csco_sw', from: 'pg_realtek_wifi7', to: 'pg_csco_campus', role: 'secondary', share: 35, diff: 'high', qual: 9, source: 'Cisco 園區多速率交換器與 Wi-Fi 7' },
    { id: 'e_realtek_csco_10g', from: 'pg_realtek_eth_10g_opt', to: 'pg_csco_campus', role: 'secondary', share: 30, diff: 'high', qual: 9, source: 'Cisco 10GbE Multi-G 與 100G 光電 PHY' },
    { id: 'e_realtek_hpe_sw', from: 'pg_realtek_wifi7', to: 'pg_hpe_aruba', role: 'primary', share: 45, diff: 'medium', qual: 6, source: 'HPE Aruba 園區交換器與 Wi-Fi 7' },
    { id: 'e_realtek_hpe_10g', from: 'pg_realtek_eth_10g_opt', to: 'pg_hpe_aruba', role: 'primary', share: 40, diff: 'medium', qual: 6, source: 'HPE Aruba 2.5G/10GbE PHY' },
    { id: 'e_realtek_ui_sw', from: 'pg_realtek_wifi7', to: 'pg_ui_unifi', role: 'primary', share: 65, diff: 'medium', qual: 6, source: 'Ubiquiti UniFi RTL83xx/93xx 網管交換晶片' },
    { id: 'e_realtek_ui_10g', from: 'pg_realtek_eth_10g_opt', to: 'pg_ui_unifi', role: 'primary', share: 55, diff: 'medium', qual: 6, source: 'Ubiquiti Pro Max 10GbE PHY' },
    { id: 'e_realtek_ntgr_wifi7', from: 'pg_realtek_wifi7', to: 'pg_ntgr_nighthawk', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'NETGEAR Nighthawk Wi-Fi 7 與交換晶片' },
    { id: 'e_realtek_ntgr_eth', from: 'pg_realtek_eth_25g', to: 'pg_ntgr_nighthawk', role: 'primary', share: 60, diff: 'medium', qual: 4, source: 'NETGEAR Multi-G 乙太網控制晶片' },
    { id: 'e_accton_csco', from: 'pg_accton_800g', to: 'pg_csco_campus', role: 'primary', share: 45, diff: 'high', qual: 6, source: '台廠交換器 ODM 合作' },
    { id: 'e_wnc_csco', from: 'pg_wnc_leo', to: 'pg_csco_campus', role: 'primary', share: 40, diff: 'medium', qual: 6, source: '企業無線網通代工' },
    { id: 'e_accton_hpe', from: 'pg_accton_800g', to: 'pg_hpe_aruba', role: 'primary', share: 45, diff: 'high', qual: 6, source: '企業交換器製造夥伴' },
    { id: 'e_sercomm_ntgr', from: 'pg_sercomm_wifi7', to: 'pg_ntgr_nighthawk', role: 'primary', share: 50, diff: 'medium', qual: 4, source: '路由器與寬頻設備代工' },
  ],
};
