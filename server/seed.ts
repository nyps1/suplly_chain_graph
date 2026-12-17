import type Database from 'better-sqlite3';
import { clearAllTables, getDb } from './db.ts';

export function seedSampleData(db: Database.Database = getDb(), force = false): { seeded: boolean } {
  const existingCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM industries').get() as { cnt: number }
  ).cnt;

  if (existingCount > 0 && !force) {
    return { seeded: false };
  }

  const run = db.transaction(() => {
    clearAllTables(db);

    const insertIndustry = db.prepare(`
      INSERT INTO industries (id, name, parent_industry_id, color, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    // 5 Top-level industries (4 two-level + 1 one-level)
    insertIndustry.run('ind_semi', '半導體', null, '#2B5B84', '上游晶圓製造、先進封裝與核心運算／網通／機器人邊緣 IC 設計', 1);
    insertIndustry.run('ind_foundry', '晶圓代工與先進封裝', 'ind_semi', '#2B5B84', '先進邏輯製程與 2.5D/3D 先進封裝產能', 1);
    insertIndustry.run('ind_ic_design', 'IC 設計', 'ind_semi', '#366E9E', 'AI GPU、高速交換器主晶片與機器人邊緣運算平台', 2);

    insertIndustry.run('ind_pcb_mat', 'PCB 與關鍵材料', null, '#2E6F65', '跨 AI 伺服器與高速網通共用之高階板材與多層板', 2);
    insertIndustry.run('ind_ccl', '銅箔基板 (CCL)', 'ind_pcb_mat', '#2E6F65', '低損耗 M7 / M8 / M9 高頻高速基板材料', 1);
    insertIndustry.run('ind_pcb', '高階伺服器與網通 PCB', 'ind_pcb_mat', '#3D877B', 'UBB / OAM / Compute Board 與 800G 交換器多層板', 2);

    insertIndustry.run('ind_robotics', '機器人與自動化 (工具機)', null, '#6D4C6E', '物理 AI 機器人非紅供應鏈：精密傳動、減速機、伺服驅動、AI 視覺與整機本體', 3);
    insertIndustry.run('ind_transmission', '精密傳動與減速機', 'ind_robotics', '#6D4C6E', '滾珠螺桿、微型／標準線性滑軌、諧波減速機與行星減速機', 1);
    insertIndustry.run('ind_servo_robot', '伺服驅動、視覺與機器人本體', 'ind_robotics', '#825E83', '精密線性／無框馬達、AI 3D 視覺與協作／人形機器人整機', 2);

    insertIndustry.run('ind_ai_server', 'AI 伺服器與 OEM/ODM', null, '#8B5A2B', '資料中心 AI 訓練／推論整機櫃、熱電基礎設施與 OEM/ODM 代工體系', 4);
    insertIndustry.run('ind_thermal_power', '液冷散熱與電源', 'ind_ai_server', '#8B5A2B', '水冷板、分歧管、高瓦數 Power Shelf 與跨機器人伺服驅動', 1);
    insertIndustry.run('ind_odm', 'OEM / ODM 系統組裝與基板', 'ind_ai_server', '#A16B38', 'L6 GPU 基板、L10/L11 液冷整機櫃組裝與人形機器人代工', 2);

    insertIndustry.run('ind_networking', '網通與光通訊', null, '#4C5B7A', '單層產業框範例：高速乙太網交換器、光收發模組與雷射磊晶', 5);

    // Standard Component Categories (bridge for same-spec substitute matching)
    const insertCat = db.prepare(`
      INSERT INTO component_categories (id, name, stage_hint, description)
      VALUES (?, ?, ?, ?)
    `);
    insertCat.run('cat_wafer', '先進晶圓代工', 'material', '4nm / 3nm 等先進邏輯晶圓製造');
    insertCat.run('cat_adv_pkg', '先進封裝 (2.5D/CoWoS)', 'component', '高頻寬記憶體整合與矽中介層封裝');
    insertCat.run('cat_ai_gpu', 'AI 加速器 GPU', 'component', '資料中心 AI 訓練與推論主晶片');
    insertCat.run('cat_robot_soc', '機器人邊緣 AI 運算平台', 'component', '人形與協作機器人專用物理 AI 主運算晶片');
    insertCat.run('cat_switch_ic', '高速交換器晶片', 'component', '51.2T / 102.4T 資料中心乙太網交換晶片');
    insertCat.run('cat_ccl', '高頻高速銅箔基板 (CCL)', 'material', 'Ultra Low Loss 等級 M7 / M8 / M9 基板材料');
    insertCat.run('cat_server_pcb', '高階多層 PCB', 'component', 'AI 伺服器 Compute/Switch Board 與高速網通主板');
    insertCat.run('cat_gpu_board', 'AI GPU 運算基板 (L6)', 'module', 'HGX Baseboard 與 Blackwell Compute Board (Bianca)');
    insertCat.run('cat_cooling', '伺服器散熱模組', 'module', '3D VC 氣冷與液冷 Cold Plate / Manifold 散熱模組');
    insertCat.run('cat_power', 'AI 伺服器電源系統', 'module', '高功率 PSU 與 33kW+ 機櫃 Power Shelf');
    insertCat.run('cat_optical', '高速光通訊元件／模組', 'module', '800G / 1.6T 光纖連接器、光收發模組與雷射磊晶');
    insertCat.run('cat_linear_motion', '精密線性傳動 (線軌／螺桿)', 'component', '工具機與人形機器人關節／靈巧手用滾珠螺桿與微型線性滑軌');
    insertCat.run('cat_reducer', '機器人精密減速機', 'component', '諧波減速機、行星減速機與一體化關節模組');
    insertCat.run('cat_servo_drive', '機器人伺服馬達與驅動控制', 'module', '高扭矩無框馬達、微米／奈米線性馬達與關節驅動器');
    insertCat.run('cat_robot_vision', 'AI 3D 機器視覺與控制軟體', 'module', '整合物理 AI 模型之 3D 視覺辨識與手臂運動控制');
    insertCat.run('cat_robot_system', '協作與人形機器人整機', 'end_product', '工業協作手臂與次世代 AI 人形機器人本體／整機代工');
    insertCat.run('cat_ai_rack', 'AI 伺服器系統整機 (OEM/ODM)', 'end_product', 'HGX 8U 伺服器與 NVL72 液冷整機櫃系統');
    insertCat.run('cat_eth_switch', '資料中心高速交換器', 'end_product', '400G / 800G / 1.6T 雲端與 AI 叢集交換器');

    // Companies
    const insertCompany = db.prepare(`
      INSERT INTO companies (
        id, name, ticker, market, primary_industry_id, health_status,
        status_reason, status_updated_at, financial_summary, notes_md
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertSecInd = db.prepare(`
      INSERT INTO company_secondary_industries (company_id, industry_id) VALUES (?, ?)
    `);

    const companiesSeed: Array<{
      id: string;
      name: string;
      ticker: string;
      market: string;
      primary: string;
      secondary: string[];
      health: string;
      reason: string;
      updated: string;
      fin: string;
      notes: string;
    }> = [
      // --- Semiconductor ---
      {
        id: 'co_tsmc',
        name: '台積電',
        ticker: '2330.TW',
        market: 'TW',
        primary: 'ind_foundry',
        secondary: ['ind_ai_server', 'ind_networking', 'ind_robotics'],
        health: 'normal',
        reason: '',
        updated: '2026-12-01',
        fin: 'HPC 營收占比 >52%，毛利率 56%~58%，先進封裝產能持續擴張',
        notes: '### 關鍵瓶頸觀察\n- **CoWoS-L** 為 Blackwell / Rubin 世代最核心瓶頸，產能利用率滿載。\n- 橫跨 AI 伺服器、網通晶片與機器人 Jetson 晶片，為跨產業最高權重上游節點。',
      },
      {
        id: 'co_ase',
        name: '日月光投控',
        ticker: '3711.TW',
        market: 'TW',
        primary: 'ind_foundry',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-01',
        fin: '先進封裝 (LEAP) 營收倍增，毛利率受惠產品組合改善',
        notes: '### 替代與承接角色\n- **FoCoS-B** 具備承接部分 CoWoS 外溢與後段 oS 封裝能力，為先進封裝重要備援與擴產夥伴。',
      },
      {
        id: 'co_nvda',
        name: 'NVIDIA',
        ticker: 'NVDA',
        market: 'US',
        primary: 'ind_ic_design',
        secondary: ['ind_ai_server', 'ind_networking', 'ind_robotics'],
        health: 'normal',
        reason: '',
        updated: '2026-12-10',
        fin: '資料中心營收占比 >85%，毛利率 ~73%；同步推動 Isaac / Jetson Thor 物理 AI 生態',
        notes: '### 雙軸世代節奏\n- **資料中心**：Hopper H100 → Blackwell B200 → Rubin R100。\n- **物理 AI 機器人**：Jetson Orin → Jetson Thor，串聯所羅門、達明與鴻海機器人整機。',
      },
      {
        id: 'co_avgo',
        name: 'Broadcom',
        ticker: 'AVGO',
        market: 'US',
        primary: 'ind_ic_design',
        secondary: ['ind_networking', 'ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-05',
        fin: 'AI 網通與客製化 ASIC 雙引擎驅動，毛利率 >75%',
        notes: '### 高速交換器主導者\n- Tomahawk 5 (800G) 與 Tomahawk 6 (1.6T) 主導雲端 AI 叢集乙太網升級。',
      },

      // --- PCB & Materials ---
      {
        id: 'co_emct',
        name: '台光電',
        ticker: '2383.TW',
        market: 'TW',
        primary: 'ind_ccl',
        secondary: ['ind_ai_server', 'ind_networking'],
        health: 'normal',
        reason: '',
        updated: '2026-12-05',
        fin: '高階基礎設施營收占比 >60%，毛利率 ~29%',
        notes: '### 跨產業高市佔 CCL 龍頭\n- **EM-892K (M8)** 同時供應 AI 伺服器 GB200 與 800G 交換器主板。\n- 若發生產能異常，將同時波及 **AI 伺服器** 與 **網通交換器** 兩大產業。',
      },
      {
        id: 'co_tuc',
        name: '台燿',
        ticker: '6274.TW',
        market: 'TW',
        primary: 'ind_ccl',
        secondary: ['ind_networking', 'ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-05',
        fin: '高速 CCL 營收占比持續拉升，800G 交換器滲透率高',
        notes: '### M8 同規格核心替代廠\n- **TU-933 (M8)** 已大量出貨 800G 交換器，具備 AI 伺服器同級 M8 替代潛力。',
      },
      {
        id: 'co_iteq',
        name: '聯茂',
        ticker: '6213.TW',
        market: 'TW',
        primary: 'ind_ccl',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-11-28',
        fin: '網通與 AI 伺服器高階材料比重逐步提升',
        notes: '### GB200 M8 備援／二供角色\n- **IT-988G (M8)** 積極推進 AI 伺服器板廠認證，屬於同規格 M8 既有備援候選。',
      },
      {
        id: 'co_gce',
        name: '金像電',
        ticker: '2368.TW',
        market: 'TW',
        primary: 'ind_pcb',
        secondary: ['ind_ai_server', 'ind_networking'],
        health: 'normal',
        reason: '',
        updated: '2026-12-08',
        fin: '伺服器＋網通營收占比 >85%，高層數板良率領先',
        notes: '### 雙軸受惠板廠\n- 同時掌握 AI 伺服器 OAM/Compute Board 與 800G 交換器高層數主板訂單。',
      },
      {
        id: 'co_tripod',
        name: '健鼎',
        ticker: '3044.TW',
        market: 'TW',
        primary: 'ind_pcb',
        secondary: ['ind_ai_server', 'ind_networking'],
        health: 'normal',
        reason: '',
        updated: '2026-11-20',
        fin: '伺服器板營收占比突破 30%，財務結構穩健',
        notes: '### 高層數伺服器板替代候選\n- 具備 24 層以上高階伺服器多層板量產能力，同時切入技嘉／緯創等伺服器板供應。',
      },

      // --- Robotics & Automation (Machine Tools) ---
      {
        id: 'co_hiwin',
        name: '上銀',
        ticker: '2049.TW',
        market: 'TW',
        primary: 'ind_transmission',
        secondary: ['ind_robotics', 'ind_semi'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: '全球前二線性滑軌與滾珠螺桿廠；受惠非紅供應鏈轉單，人形機器人關節模組與先進封裝設備雙引擎啟動',
        notes: '### 機器人與半導體雙重切入\n- **精密傳動**：滾珠螺桿、線性滑軌與自研諧波減速機，供應協作／人形機器人關鍵關節。\n- **跨半導體設備**：與子公司大銀微系統聯手切入 CoWoS / FOPLP / CPO 先進封裝設備。',
      },
      {
        id: 'co_cpc',
        name: '直得',
        ticker: '1597.TW',
        market: 'TW',
        primary: 'ind_transmission',
        secondary: ['ind_robotics', 'ind_semi'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: '全球前三大微型線性滑軌廠，毛利率優於傳統工具機同業',
        notes: '### 微型線軌與靈巧手關鍵廠\n- **微型線性滑軌**精度高、體積小，適用於人形機器人靈巧手、精密關節與半導體檢測設備。\n- 與上銀在「精密線性傳動」品類具備同規格替代／備援關係。',
      },
      {
        id: 'co_apex',
        name: '台灣精銳',
        ticker: '4583.TW',
        market: 'TW',
        primary: 'ind_transmission',
        secondary: ['ind_robotics'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: '超精密行星減速機龍頭，毛利率長期維持 50% 以上',
        notes: '### 高精密行星減速機護城河\n- 亞洲少數自主研發高精密伺服行星減速機大廠，切入協作與人形機器人高扭矩關節供應鏈。',
      },
      {
        id: 'co_mirle',
        name: '盟立',
        ticker: '2464.TW',
        market: 'TW',
        primary: 'ind_transmission',
        secondary: ['ind_robotics', 'ind_semi'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: '半導體物流設備 (OHT) 滿載；子公司盟英諧波減速機通過北美客戶認證量產',
        notes: '### 諧波減速機關鍵替代廠\n- 旗下盟英之**諧波減速機與一體化關節模組**已進入北美與台廠機器人供應鏈，與上銀互為同規格諧波減速機替代廠。',
      },
      {
        id: 'co_hiwin_mikro',
        name: '大銀微系統',
        ticker: '4576.TW',
        market: 'TW',
        primary: 'ind_servo_robot',
        secondary: ['ind_robotics', 'ind_semi'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: '上銀集團機電整合核心，微米／奈米級定位系統與高階驅動器受惠半導體設備與物理 AI 雙題材',
        notes: '### 機電整合關鍵大腦與肌肉\n- 供應精密線性馬達、高扭矩無框伺服馬達與驅動器，與上銀傳動件深度整合。\n- 跨界打入台積電 CoWoS / FOPLP 先進封裝設備供應鏈；在機器人驅動環節可與台達電互作同規格替代比對。',
      },
      {
        id: 'co_solomon',
        name: '所羅門',
        ticker: '2359.TW',
        market: 'TW',
        primary: 'ind_servo_robot',
        secondary: ['ind_robotics', 'ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-15',
        fin: 'AI 3D 機器視覺領導廠商，與 NVIDIA Isaac 生態系緊密整合',
        notes: '### 物理 AI 機器人之眼\n- AccuPick 3D 視覺系統搭載 NVIDIA Jetson Orin → Thor 平台，賦能工業手臂與人形機器人即時視覺辨識與抓取。',
      },
      {
        id: 'co_tmrobot',
        name: '達明',
        ticker: '4585.TW',
        market: 'TW',
        primary: 'ind_servo_robot',
        secondary: ['ind_robotics', 'ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-15',
        fin: '廣達集團旗下全球前二協作機器人品牌，切入 AI 視覺雙臂／人形機器人',
        notes: '### 台廠機器人整機指標\n- 整合上游 NVIDIA Jetson、上銀／盟立諧波減速機、台灣精銳行星減速機、大銀微系統伺服驅動與所羅門 AI 視覺，適合用於示範機器人動態 Tier 與歷代比對。',
      },

      // --- AI Server Thermal, Power & OEM/ODM ---
      {
        id: 'co_avc',
        name: '奇鋐',
        ticker: '3017.TW',
        market: 'TW',
        primary: 'ind_thermal_power',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-08',
        fin: '液冷散熱營收快速放量，越南擴產強化交付韌性',
        notes: '### 世代技術躍升\n- 從 H100 的 3D VC 氣冷全面升級至 GB200 水冷板與分歧管，供應鴻海、技嘉與緯穎。',
      },
      {
        id: 'co_auras',
        name: '雙鴻',
        ticker: '3324.TW',
        market: 'TW',
        primary: 'ind_thermal_power',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-08',
        fin: '水冷板與分歧管營收比重突破 25%',
        notes: '### 水冷二供關鍵備援\n- 在 GB200 世代同時切入鴻海、技嘉、緯穎之水冷板供應，有效降低單一散熱廠斷鏈風險。',
      },
      {
        id: 'co_delta',
        name: '台達電',
        ticker: '2308.TW',
        market: 'TW',
        primary: 'ind_thermal_power',
        secondary: ['ind_ai_server', 'ind_networking', 'ind_robotics'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: 'AI 伺服器電源＋智慧製造機器人雙引擎，毛利率 >32%',
        notes: '### 跨 AI 伺服器與機器人雙棲龍頭\n- **AI 伺服器**：GB200 33kW Power Shelf 主力一供，認證週期長達 9 個月。\n- **機器人自動化**：完整布局關節伺服馬達與驅動器，為大銀微系統同規格強力替代廠。',
      },
      {
        id: 'co_wistron',
        name: '緯創',
        ticker: '3231.TW',
        market: 'TW',
        primary: 'ind_odm',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-12',
        fin: 'NVIDIA AI GPU 基板 (UBB / Compute Board) 核心主力製造商，同步布局 L10/L11 企業伺服器',
        notes: '### AI 伺服器中游 L6 關鍵樞紐\n- 掌握 H100 Baseboard → Blackwell B200 Compute Board (Bianca) → Rubin Compute Board 關鍵份額。\n- 上游整合 NVIDIA GPU 與金像電／健鼎 PCB，下游供貨給鴻海、緯穎、技嘉等整機櫃組裝廠。',
      },
      {
        id: 'co_foxconn',
        name: '鴻海',
        ticker: '2317.TW',
        market: 'TW',
        primary: 'ind_odm',
        secondary: ['ind_ai_server', 'ind_robotics'],
        health: 'normal',
        reason: '',
        updated: '2026-12-16',
        fin: 'AI 伺服器市佔逾 40%；並與 NVIDIA 合作打造智慧製造與 AI 人形機器人整機代工',
        notes: '### AI 伺服器＋人形機器人雙引擎龍頭\n- **AI 伺服器**：HGX H100 → GB200 NVL72 → Rubin/GB300 整機櫃龍頭。\n- **機器人代工**：結合 NVIDIA Jetson Thor 與台廠精密傳動／伺服鏈（上銀、直得、大銀微系統、台達電）打造 AI 人形機器人整機。',
      },
      {
        id: 'co_quanta',
        name: '廣達',
        ticker: '2382.TW',
        market: 'TW',
        primary: 'ind_odm',
        secondary: ['ind_ai_server', 'ind_robotics'],
        health: 'normal',
        reason: '',
        updated: '2026-12-14',
        fin: '北美四大 CSP 核心 ODM，AI 伺服器營收占比 >55%；集團旗下並持有協作機器人廠達明',
        notes: '### 雲端巨頭 AI 機櫃主力\n- 與鴻海共享 NVIDIA GPU、金像電 PCB 與台達電 Power Shelf 上游關鍵節點。',
      },
      {
        id: 'co_gigabyte',
        name: '技嘉',
        ticker: '2376.TW',
        market: 'TW',
        primary: 'ind_odm',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-15',
        fin: '旗下技鋼科技 (Giga Computing) 為企業與新雲端 (Neocloud) AI 伺服器主力 OEM/ODM',
        notes: '### 品牌＋整機櫃叢集 (GIGAPOD)\n- 從 G593 HGX H100 氣冷系統快速升級至 GIGAPOD GB200 / GB300 液冷整機櫃方案。\n- 上游串接 NVIDIA GPU、緯創 Compute Board、健鼎／金像電 PCB 與奇鋐／雙鴻液冷模組。',
      },
      {
        id: 'co_wiwynn',
        name: '緯穎',
        ticker: '6669.TW',
        market: 'TW',
        primary: 'ind_odm',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-15',
        fin: '緯創集團旗下純雲端 CSP AI 伺服器 ODM，同時深耕 ASIC 與 NVIDIA GB200/GB300 整機櫃',
        notes: '### 純雲端直接出貨模式 (ODM Direct)\n- 與母公司緯創垂直分工：由緯創負責 L6 Compute Board，緯穎負責 CSP 客製化整機櫃液冷整合。',
      },
      {
        id: 'co_inventec',
        name: '英業達',
        ticker: '2356.TW',
        market: 'TW',
        primary: 'ind_odm',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-14',
        fin: '北美雲端大廠伺服器主力 ODM，L6 主板與 L10/L11 AI 機櫃出貨穩步放大',
        notes: '### 雲端伺服器老牌 ODM\n- 兼具 L6 製造與 L10/L11 AI 伺服器系統組裝能力，涵蓋 H100 與 GB200 世代。',
      },

      // --- Networking & Optical ---
      {
        id: 'co_accton',
        name: '智邦',
        ticker: '2345.TW',
        market: 'TW',
        primary: 'ind_networking',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-10',
        fin: '800G 高速交換器與 AI 加速卡出貨創高',
        notes: '### 網通與 AI 伺服器交會點\n- 同時依賴 Broadcom 交換晶片、台光電／台燿 M8 CCL、金像電主板與光通訊模組。',
      },
      {
        id: 'co_ezconn',
        name: '光聖',
        ticker: '6442.TW',
        market: 'TW',
        primary: 'ind_networking',
        secondary: ['ind_ai_server'],
        health: 'normal',
        reason: '',
        updated: '2026-12-08',
        fin: '美系資料中心高芯數光被動元件主力供應商，毛利率逾 50%',
        notes: '### 光通訊主力\n- 800G 升級至 1.6T 帶動高密度光纖連接器用量大幅成長。',
      },
      {
        id: 'co_landmark',
        name: '聯亞',
        ticker: '3081.TW',
        market: 'TW',
        primary: 'ind_networking',
        secondary: ['ind_ai_server'],
        health: 'warning',
        reason: '範例情境：高功率 CW 雷射磊晶良率爬坡與產能瓶頸，部分客戶評估分流備援',
        updated: '2026-12-10',
        fin: '矽光 CW Laser 磊晶片需求強勁，觀察良率與產能利用率',
        notes: '### 風險追蹤範例\n- 此節點預設為 **風險預警 (Warning)** 並含一條示意斷鏈供給線，示範真實風險與 What-if 模擬疊加效果。',
      },
    ];

    for (const c of companiesSeed) {
      insertCompany.run(
        c.id,
        c.name,
        c.ticker,
        c.market,
        c.primary,
        c.health,
        c.reason,
        c.updated,
        c.fin,
        c.notes,
      );
      for (const sec of c.secondary) {
        insertSecInd.run(c.id, sec);
      }
    }

    // Product Lines
    const insertLine = db.prepare(`
      INSERT INTO product_lines (id, company_id, component_category_id, name, revenue_share_note, notes_md)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertLine.run('pl_tsmc_wafer', 'co_tsmc', 'cat_wafer', '先進邏輯晶圓代工', '佔營收 ~60%', '4nm / 3nm AI、網通與機器人主晶片代工');
    insertLine.run('pl_tsmc_cowos', 'co_tsmc', 'cat_adv_pkg', 'CoWoS 先進封裝', '佔營收 ~9%，增速最快', 'AI GPU 必備 2.5D 封裝');
    insertLine.run('pl_ase_focos', 'co_ase', 'cat_adv_pkg', 'FoCoS 先進封裝', '高階封裝成長主力', '具備承接 CoWoS-L 級外溢產能潛力');
    insertLine.run('pl_nvda_gpu', 'co_nvda', 'cat_ai_gpu', '資料中心 AI GPU', '核心營收引擎', 'Hopper → Blackwell → Rubin 逐代演進');
    insertLine.run('pl_nvda_jetson', 'co_nvda', 'cat_robot_soc', 'Jetson 物理 AI 機器人平台', '物理 AI 生態核心', 'Jetson Orin → Jetson Thor');
    insertLine.run('pl_avgo_switch', 'co_avgo', 'cat_switch_ic', 'Tomahawk 交換晶片', '高速網通核心晶片', '主導 800G 與 1.6T 叢集網路');

    insertLine.run('pl_emct_ccl', 'co_emct', 'cat_ccl', '高頻高速 CCL 材料', '高毛利主力產品線', 'M7 → M8 → M9 全世代領先');
    insertLine.run('pl_tuc_ccl', 'co_tuc', 'cat_ccl', '超低損耗高速 CCL', '網通與 AI 雙線成長', 'M8 同級核心替代廠');
    insertLine.run('pl_iteq_ccl', 'co_iteq', 'cat_ccl', 'AI 伺服器高速 CCL', '高階板材轉型主力', 'M8 級備援供應商');
    insertLine.run('pl_gce_pcb', 'co_gce', 'cat_server_pcb', 'AI 伺服器與交換器 PCB', '佔營收 >75%', 'UBB / OAM / 800G Switch 主板');
    insertLine.run('pl_tripod_pcb', 'co_tripod', 'cat_server_pcb', '高層數伺服器多層板', '伺服器板佔比 ~30%', '24L+ 高階板材替代候選');

    // Robotics & Machine Tools product lines
    insertLine.run('pl_hiwin_linear', 'co_hiwin', 'cat_linear_motion', '精密滾珠螺桿與線性滑軌', '核心本業營收占比 >75%', '工具機、半導體與人形機器人關節線性傳動');
    insertLine.run('pl_hiwin_reducer', 'co_hiwin', 'cat_reducer', '諧波減速機與關節模組', '機器人高成長動能', '工業機器人與人形關節關鍵減速機構');
    insertLine.run('pl_cpc_linear', 'co_cpc', 'cat_linear_motion', '微型與精密線性滑軌', '微型線軌全球前三', '人形機器人靈巧手、半導體設備關鍵傳動');
    insertLine.run('pl_apex_reducer', 'co_apex', 'cat_reducer', '超精密行星減速機', '毛利率 >50% 主力線', '高剛性伺服與機器人關節減速機');
    insertLine.run('pl_mirle_reducer', 'co_mirle', 'cat_reducer', '盟英諧波減速機／關節模組', '物理 AI 轉機主力', '通過北美人形機器人認證之諧波減速機');
    insertLine.run('pl_mikro_servo', 'co_hiwin_mikro', 'cat_servo_drive', '精密伺服／線性馬達與驅動器', '機電一體核心線', '微米定位平台與人形關節高扭矩無框驅動');
    insertLine.run('pl_solomon_vision', 'co_solomon', 'cat_robot_vision', 'AI 3D 機器視覺平台', '物理 AI 軟體核心', 'AccuPick 3D 視覺與運動控制');
    insertLine.run('pl_tmrobot_sys', 'co_tmrobot', 'cat_robot_system', 'AI 協作與人形機器人本體', '整機系統主力', '內建 AI 視覺之協作手臂與次世代雙臂／人形機器人');

    // AI Server Thermal, Power & OEM/ODM product lines
    insertLine.run('pl_avc_cool', 'co_avc', 'cat_cooling', 'AI 伺服器散熱系統', '液冷營收快速攀升', '3D VC 氣冷跨入水冷板／分歧管');
    insertLine.run('pl_auras_cool', 'co_auras', 'cat_cooling', '伺服器液冷模組', '液冷佔比突破 25%', '水冷板核心二供');
    insertLine.run('pl_delta_pwr', 'co_delta', 'cat_power', 'AI 機櫃電源系統', '高毛利核心電源業務', '3kW PSU 升級至 33kW Power Shelf');
    insertLine.run('pl_delta_servo', 'co_delta', 'cat_servo_drive', '工業與機器人關節伺服驅動', '工業自動化核心線', '高扭矩關節伺服馬達與驅動器（與大銀微系統同規格比對）');
    insertLine.run('pl_wistron_board', 'co_wistron', 'cat_gpu_board', 'AI GPU 基板與 Compute Board (L6)', '高毛利核心 AI 業務', 'H100 Baseboard → B200 Bianca → Rubin 運算板');
    insertLine.run('pl_wistron_sys', 'co_wistron', 'cat_ai_rack', '企業級 AI 伺服器系統 (L10/L11)', '系統組裝成長線', '企業級 GB200 運算機箱與機櫃');
    insertLine.run('pl_foxconn_rack', 'co_foxconn', 'cat_ai_rack', 'AI 伺服器整機系統', '雲端網路事業主力', 'HGX H100 → GB200 NVL72 → GB300');
    insertLine.run('pl_foxconn_robot', 'co_foxconn', 'cat_robot_system', '智慧製造與 AI 人形機器人代工', '新興物理 AI 成長引擎', 'FoxBot 工業手臂升級至 Jetson Thor 人形機器人');
    insertLine.run('pl_quanta_rack', 'co_quanta', 'cat_ai_rack', 'AI 伺服器機櫃系統', 'CSP 客製化主力', 'HGX H100 → GB200 NVL36/72 → GB300');
    insertLine.run('pl_gigabyte_rack', 'co_gigabyte', 'cat_ai_rack', 'Giga Computing AI 伺服器與液冷叢集', '營收佔比逾 75%', 'G593 HGX H100 → GIGAPOD GB200 → GB300');
    insertLine.run('pl_wiwynn_rack', 'co_wiwynn', 'cat_ai_rack', 'CSP AI 伺服器整機櫃 (ODM Direct)', '純雲端伺服器 100%', 'ASIC AI 伺服器與 GB200 NVL72 液冷整機櫃');
    insertLine.run('pl_inventec_rack', 'co_inventec', 'cat_ai_rack', '雲端 AI 伺服器系統 (L10/L11)', '伺服器業務核心', 'HGX H100 → GB200 液冷機櫃');

    // Networking & Optical
    insertLine.run('pl_accton_sw', 'co_accton', 'cat_eth_switch', '資料中心高速交換器', '營收主力', '400G → 800G → 1.6T 持續升級');
    insertLine.run('pl_ezconn_opt', 'co_ezconn', 'cat_optical', '高速光被動／光模組', '資料中心高毛利線', '800G → 1.6T 高密度光連接');
    insertLine.run('pl_landmark_opt', 'co_landmark', 'cat_optical', '矽光雷射磊晶片', 'AI 矽光關鍵上游', '800G/1.6T CW 雷射磊晶');

    // Product Generations
    const insertGen = db.prepare(`
      INSERT INTO product_generations (
        id, product_line_id, generation_name, generation_order, prev_generation_id,
        spec_grade, spec_tags, lifecycle_status, release_period, notes_md
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Semiconductor
    insertGen.run('pg_tsmc_n4p', 'pl_tsmc_wafer', 'N4P 先進製程', 1, null, '4nm', JSON.stringify(['4nm', 'FinFET']), 'mass_production', '2023 Q2', '供應 H100、B200 與 Jetson Thor 主晶片裸晶');
    insertGen.run('pg_tsmc_n3e', 'pl_tsmc_wafer', 'N3E 先進製程', 2, 'pg_tsmc_n4p', '3nm', JSON.stringify(['3nm', 'AI-NextGen']), 'mass_production', '2025 Q1', '供應 Rubin GPU 與 Tomahawk 6 交換晶片');
    insertGen.run('pg_tsmc_cowos_s', 'pl_tsmc_cowos', 'CoWoS-S', 1, null, 'CoWoS-S', JSON.stringify(['2.5D', 'Si-Interposer']), 'mass_production', '2023 Q1', 'H100 世代主力封裝');
    insertGen.run('pg_tsmc_cowos_l', 'pl_tsmc_cowos', 'CoWoS-L', 2, 'pg_tsmc_cowos_s', 'CoWoS-L', JSON.stringify(['2.5D', 'LSI-Bridge']), 'mass_production', '2024 Q4', 'Blackwell / Rubin 獨供關鍵瓶頸');
    insertGen.run('pg_ase_focos_b', 'pl_ase_focos', 'FoCoS-B (2.5D)', 1, null, 'CoWoS-L', JSON.stringify(['2.5D', 'Backup-Capable']), 'ramp', '2025 H2', '同級 2.5D 封裝能力，可作 CoWoS-L 分流備援');

    insertGen.run('pg_nvda_h100', 'pl_nvda_gpu', 'Hopper H100', 1, null, 'Hopper-700W', JSON.stringify(['HBM3', '700W']), 'mass_production', '2023 Q1', '前一代 AI 訓練主力平台');
    insertGen.run('pg_nvda_b200', 'pl_nvda_gpu', 'Blackwell B200', 2, 'pg_nvda_h100', 'Blackwell-1200W', JSON.stringify(['HBM3e', '1200W', 'Liquid']), 'mass_production', '2024 Q4', '雙裸晶架構，導入 CoWoS-L 與液冷散熱');
    insertGen.run('pg_nvda_r100', 'pl_nvda_gpu', 'Rubin R100', 3, 'pg_nvda_b200', 'Rubin-NextGen', JSON.stringify(['HBM4', '3nm']), 'qualification', '2026 H2', '次世代 3nm + HBM4 旗艦平台');
    insertGen.run('pg_nvda_orin', 'pl_nvda_jetson', 'Jetson Orin (邊緣 AI)', 1, null, 'Robot-AI-275T', JSON.stringify(['Edge-AI', 'Cobot']), 'mass_production', '2023 Q2', '工業協作手臂與 3D 視覺主力平台');
    insertGen.run('pg_nvda_thor', 'pl_nvda_jetson', 'Jetson Thor (人形機器人)', 2, 'pg_nvda_orin', 'Robot-AI-800T', JSON.stringify(['Blackwell', 'Humanoid', 'Physical-AI']), 'ramp', '2025 H2', '專為通用人形機器人與大型物理 AI 模型打造');

    insertGen.run('pg_avgo_th5', 'pl_avgo_switch', 'Tomahawk 5 (51.2T)', 1, null, '800G-SwitchIC', JSON.stringify(['51.2T', '800G']), 'mass_production', '2024 Q1', '800G AI 叢集交換器主力晶片');
    insertGen.run('pg_avgo_th6', 'pl_avgo_switch', 'Tomahawk 6 (102.4T)', 2, 'pg_avgo_th5', '1.6T-SwitchIC', JSON.stringify(['102.4T', '1.6T', '3nm']), 'ramp', '2026 Q1', '1.6T 世代 3nm 交換器晶片');

    // PCB & CCL
    insertGen.run('pg_emct_m7', 'pl_emct_ccl', 'EM-890K (M7)', 1, null, 'M7', JSON.stringify(['M7', 'Low-Dk']), 'mass_production', '2023 Q1', 'HGX H100 與 400G 交換器主力 CCL');
    insertGen.run('pg_emct_m8', 'pl_emct_ccl', 'EM-892K (M8)', 2, 'pg_emct_m7', 'M8', JSON.stringify(['M8', 'Ultra-Low-Loss']), 'mass_production', '2024 Q4', '跨 AI 伺服器 GB200 與 800G 網通核心材料');
    insertGen.run('pg_emct_m9', 'pl_emct_ccl', 'EM-896K (M9)', 3, 'pg_emct_m8', 'M9', JSON.stringify(['M9', 'Q-Glass']), 'qualification', '2026 H2', '鎖定 Rubin 與 1.6T 交換器次世代板材');
    insertGen.run('pg_tuc_m7', 'pl_tuc_ccl', 'TU-883 (M7)', 1, null, 'M7', JSON.stringify(['M7']), 'mass_production', '2023 Q1', '400G 網通與伺服器板材');
    insertGen.run('pg_tuc_m8', 'pl_tuc_ccl', 'TU-933 (M8)', 2, 'pg_tuc_m7', 'M8', JSON.stringify(['M8', 'Ultra-Low-Loss']), 'mass_production', '2024 Q4', '與台光電 EM-892K 同屬 M8 規格之核心替代廠');
    insertGen.run('pg_iteq_m8', 'pl_iteq_ccl', 'IT-988G (M8)', 1, null, 'M8', JSON.stringify(['M8', 'AI-Server']), 'ramp', '2025 Q2', 'M8 同規格備援，已進入 AI 伺服器板廠驗證／二供');

    insertGen.run('pg_gce_h100_pcb', 'pl_gce_pcb', 'HGX H100 UBB 板', 1, null, 'Server-PCB-M7', JSON.stringify(['20L+', 'M7']), 'mass_production', '2023 Q2', 'H100 世代主力 UBB 基板');
    insertGen.run('pg_gce_gb200_pcb', 'pl_gce_pcb', 'GB200 Compute/Switch 板', 2, 'pg_gce_h100_pcb', 'Server-PCB-M8', JSON.stringify(['24L+', 'M8', 'HDI']), 'mass_production', '2024 Q4', '層數與良率門檻大增，改採 M8 材料');
    insertGen.run('pg_gce_800g_pcb', 'pl_gce_pcb', '800G 交換器主板', 3, null, 'Switch-PCB-M8', JSON.stringify(['32L+', 'M8']), 'mass_production', '2024 Q3', '高層數高速網通主板');
    insertGen.run('pg_tripod_gb200_pcb', 'pl_tripod_pcb', 'AI Server 24L+ 板 (M8級)', 1, null, 'Server-PCB-M8', JSON.stringify(['24L+', 'M8']), 'mass_production', '2025 Q3', '與金像電 GB200 板同級規格，供應緯創／技嘉等');

    // Robotics & Machine Tools generations
    insertGen.run('pg_hiwin_ballscrew_g1', 'pl_hiwin_linear', '工業級滾珠螺桿／線軌 (G1)', 1, null, 'Linear-C3', JSON.stringify(['Ball-Screw', 'CNC', 'Cobot']), 'mass_production', '2023 Q1', '傳統工具機與工業手臂精密傳動主力');
    insertGen.run('pg_hiwin_linear_humanoid', 'pl_hiwin_linear', '人形關節微型螺桿／線軌 (G2)', 2, 'pg_hiwin_ballscrew_g1', 'Linear-Micro-Humanoid', JSON.stringify(['Planetary-Roller-Screw', 'Humanoid']), 'ramp', '2026 Q1', '升級輕量化、高剛性微型螺桿與線軌，打入人形機器人腿部與手部關節');
    insertGen.run('pg_hiwin_harmonic_g1', 'pl_hiwin_reducer', 'HIWIN 諧波減速機 (G1)', 1, null, 'Harmonic-Cobot', JSON.stringify(['Harmonic-Drive', 'Cobot']), 'mass_production', '2024 Q1', '協作機器人旋轉關節主力減速機');
    insertGen.run('pg_hiwin_harmonic_g2', 'pl_hiwin_reducer', '人形關節輕量諧波模組 (G2)', 2, 'pg_hiwin_harmonic_g1', 'Harmonic-Humanoid', JSON.stringify(['Harmonic-Drive', 'Humanoid', 'Non-Red']), 'ramp', '2026 Q2', '高扭矩密度輕量化諧波減速機，受惠非紅供應鏈轉單');

    insertGen.run('pg_cpc_micro_g1', 'pl_cpc_linear', '標準微型線性滑軌 (G1)', 1, null, 'Linear-C3', JSON.stringify(['Mini-Rail', 'Semi-Equip']), 'mass_production', '2023 Q2', '精密電子、半導體自動化設備主力');
    insertGen.run('pg_cpc_micro_humanoid', 'pl_cpc_linear', '超微型線軌 (靈巧手/關節 G2)', 2, 'pg_cpc_micro_g1', 'Linear-Micro-Humanoid', JSON.stringify(['Mini-Rail', 'Dexterous-Hand', 'Humanoid']), 'ramp', '2026 Q1', '同屬 Linear-Micro-Humanoid 規格，可與上銀在精密線性傳動環節互補／替代');

    insertGen.run('pg_apex_planetary_g1', 'pl_apex_reducer', '超精密行星減速機 (G1)', 1, null, 'Planetary-Precision', JSON.stringify(['Planetary', 'High-Torque']), 'mass_production', '2023 Q1', '高負載工業手臂與工具機主力');
    insertGen.run('pg_apex_planetary_g2', 'pl_apex_reducer', '人形關節超薄行星減速機 (G2)', 2, 'pg_apex_planetary_g1', 'Planetary-Humanoid', JSON.stringify(['Planetary', 'Slim', 'Humanoid']), 'ramp', '2026 Q1', '高承載人形機器人下肢與髖部關節專用');

    insertGen.run('pg_mirle_harmonic', 'pl_mirle_reducer', '盟英諧波減速機 (人形級)', 1, null, 'Harmonic-Humanoid', JSON.stringify(['Harmonic-Drive', 'Humanoid', 'Actuator']), 'ramp', '2026 Q1', '與上銀 G2 同屬 Harmonic-Humanoid 規格，為非紅供應鏈關鍵替代廠');

    insertGen.run('pg_mikro_linear_g1', 'pl_mikro_servo', '微米線性馬達與驅動器 (G1)', 1, null, 'Servo-Industrial', JSON.stringify(['Linear-Motor', 'Semi-CoWoS']), 'mass_production', '2024 Q1', '半導體 CoWoS/FOPLP 設備與工業自動化核心驅動');
    insertGen.run('pg_mikro_frameless_g2', 'pl_mikro_servo', '人形關節無框馬達／驅動 (G2)', 2, 'pg_mikro_linear_g1', 'Servo-Humanoid-48V', JSON.stringify(['Frameless-Motor', '48V', 'Humanoid']), 'ramp', '2026 Q2', '高功率密度無框力矩馬達＋微驅動整合，與上銀傳動深度配合');

    insertGen.run('pg_solomon_accupick_g1', 'pl_solomon_vision', 'AccuPick 3D 視覺 (Orin)', 1, null, 'Vision-3D-Orin', JSON.stringify(['3D-Vision', 'Orin']), 'mass_production', '2024 Q1', '工業隨機取放與協作手臂 AI 視覺');
    insertGen.run('pg_solomon_thor_g2', 'pl_solomon_vision', '物理 AI 視覺控制系統 (Thor)', 2, 'pg_solomon_accupick_g1', 'Vision-PhysicalAI-Thor', JSON.stringify(['Physical-AI', 'Isaac', 'Thor']), 'ramp', '2026 Q2', '升級整合 NVIDIA Jetson Thor，支援人形機器人動態避障與抓取');

    insertGen.run('pg_tmrobot_cobot_g1', 'pl_tmrobot_sys', 'TM AI Cobot 協作手臂 (G1)', 1, null, 'Robot-Cobot', JSON.stringify(['Cobot', 'Built-in-Vision']), 'mass_production', '2024 Q1', '前一代內建視覺協作手臂');
    insertGen.run('pg_tmrobot_humanoid_g2', 'pl_tmrobot_sys', 'TM AI 雙臂／人形機器人 (G2)', 2, 'pg_tmrobot_cobot_g1', 'Robot-Humanoid-Thor', JSON.stringify(['Humanoid', 'Dual-Arm', 'Thor']), 'qualification', '2026 H2', '次世代 AI 人形機器人，可進行 G1→G2 歷代供應鏈對照');

    // AI Server Thermal, Power & OEM/ODM generations
    insertGen.run('pg_avc_3dvc', 'pl_avc_cool', '3D VC 氣冷模組', 1, null, 'Air-700W', JSON.stringify(['3D-VC', 'Air']), 'mass_production', '2023 Q2', 'H100 世代氣冷主力方案');
    insertGen.run('pg_avc_coldplate', 'pl_avc_cool', 'GB200 水冷板/分歧管', 2, 'pg_avc_3dvc', 'Liquid-1200W', JSON.stringify(['Cold-Plate', 'Manifold', 'Liquid']), 'mass_production', '2024 Q4', 'Blackwell 液冷主力一供');
    insertGen.run('pg_auras_coldplate', 'pl_auras_cool', 'GB200 水冷板模組', 1, null, 'Liquid-1200W', JSON.stringify(['Cold-Plate', 'Liquid']), 'mass_production', '2025 Q1', '同規格 Liquid-1200W 既有二供');

    insertGen.run('pg_delta_3kw', 'pl_delta_pwr', 'H100 3kW PSU', 1, null, 'PSU-3kW', JSON.stringify(['3kW', 'Titanium']), 'mass_production', '2023 Q1', 'H100 伺服器電源主力');
    insertGen.run('pg_delta_33kw', 'pl_delta_pwr', 'GB200 33kW Power Shelf', 2, 'pg_delta_3kw', 'PowerShelf-33kW', JSON.stringify(['33kW', 'HVDC-Ready']), 'mass_production', '2024 Q4', '整機櫃高功率電源機箱，認證門檻極高');
    insertGen.run('pg_delta_robot_servo', 'pl_delta_servo', 'Delta 48V 關節伺服驅動模組', 1, null, 'Servo-Humanoid-48V', JSON.stringify(['Servo', '48V', 'Humanoid']), 'ramp', '2026 Q1', '與大銀微系統 G2 同屬 Servo-Humanoid-48V 規格，為強力替代供應商');

    insertGen.run('pg_wistron_h100_bb', 'pl_wistron_board', 'HGX H100 GPU Baseboard', 1, null, 'GPU-Board-H100', JSON.stringify(['L6', 'Baseboard', 'H100']), 'mass_production', '2023 Q2', 'H100 世代高市佔 GPU 基板主力');
    insertGen.run('pg_wistron_b200_cb', 'pl_wistron_board', 'B200 Compute Board (Bianca)', 2, 'pg_wistron_h100_bb', 'GPU-Board-B200', JSON.stringify(['L6', 'Compute-Board', 'Blackwell']), 'mass_production', '2024 Q4', 'GB200 世代核心運算板，供給鴻海／緯穎／技嘉等整機廠');
    insertGen.run('pg_wistron_r100_cb', 'pl_wistron_board', 'Rubin Compute Board (L6)', 3, 'pg_wistron_b200_cb', 'GPU-Board-Rubin', JSON.stringify(['L6', 'Rubin']), 'qualification', '2026 H2', '次世代 Rubin 平台運算板開發中');
    insertGen.run('pg_wistron_gb200_l10', 'pl_wistron_sys', 'GB200 企業級 L10 運算機箱', 1, null, 'AI-Rack-NVL72', JSON.stringify(['L10', 'Enterprise']), 'mass_production', '2025 Q2', '緯創自製企業級 AI 伺服器系統');

    insertGen.run('pg_foxconn_h100', 'pl_foxconn_rack', 'HGX H100 8U 系統', 1, null, 'AI-Server-H100', JSON.stringify(['8U', 'Air']), 'mass_production', '2023 Q3', '上一代氣冷 AI 伺服器整機');
    insertGen.run('pg_foxconn_gb200', 'pl_foxconn_rack', 'GB200 NVL72 整機櫃', 2, 'pg_foxconn_h100', 'AI-Rack-NVL72', JSON.stringify(['NVL72', 'Liquid']), 'mass_production', '2025 Q1', '本世代旗艦液冷整機櫃');
    insertGen.run('pg_foxconn_gb300', 'pl_foxconn_rack', 'Rubin / GB300 機櫃', 3, 'pg_foxconn_gb200', 'AI-Rack-NextGen', JSON.stringify(['NextGen', 'Liquid']), 'qualification', '2026 H2', '次世代 3nm + M9 平台整機櫃');
    insertGen.run('pg_foxconn_foxbot_g1', 'pl_foxconn_robot', 'FoxBot 工業機械手臂 (G1)', 1, null, 'Robot-Cobot', JSON.stringify(['Factory-Automation']), 'mass_production', '2023 Q1', '關燈工廠自用與工業手臂');
    insertGen.run('pg_foxconn_humanoid_g2', 'pl_foxconn_robot', 'AI 人形機器人整機代工 (G2)', 2, 'pg_foxconn_foxbot_g1', 'Robot-Humanoid-Thor', JSON.stringify(['Humanoid', 'EMS', 'Thor']), 'qualification', '2026 H2', '結合 Jetson Thor 與台廠精密傳動／驅動供應鏈打造 AI 人形機器人');

    insertGen.run('pg_quanta_h100', 'pl_quanta_rack', 'HGX H100 雲端伺服器', 1, null, 'AI-Server-H100', JSON.stringify(['H100', 'CSP']), 'mass_production', '2023 Q3', '北美 CSP 前代 AI 伺服器主力');
    insertGen.run('pg_quanta_gb200', 'pl_quanta_rack', 'GB200 NVL36/72 機櫃', 2, 'pg_quanta_h100', 'AI-Rack-NVL72', JSON.stringify(['NVL72', 'Liquid']), 'mass_production', '2025 Q1', '北美大型雲端客戶主力 AI 機櫃');

    insertGen.run('pg_gigabyte_h100', 'pl_gigabyte_rack', 'G593 HGX H100 氣冷系統', 1, null, 'AI-Server-H100', JSON.stringify(['5U', 'Air', 'GigaComputing']), 'mass_production', '2023 Q3', '企業與新雲端客戶高密度 H100 系統');
    insertGen.run('pg_gigabyte_gb200', 'pl_gigabyte_rack', 'GIGAPOD GB200 液冷叢集', 2, 'pg_gigabyte_h100', 'AI-Rack-NVL72', JSON.stringify(['GIGAPOD', 'Liquid', 'NVL72']), 'mass_production', '2025 Q2', '技鋼科技主力液冷整機櫃叢集方案');

    insertGen.run('pg_wiwynn_gb200', 'pl_wiwynn_rack', 'GB200 NVL72 CSP 整機櫃', 1, null, 'AI-Rack-NVL72', JSON.stringify(['ODM-Direct', 'Liquid']), 'mass_production', '2025 Q2', '緯穎直接出貨美系 CSP 之液冷整機櫃');
    insertGen.run('pg_inventec_gb200', 'pl_inventec_rack', 'GB200 L10/L11 液冷機櫃', 1, null, 'AI-Rack-NVL72', JSON.stringify(['CSP', 'Liquid']), 'mass_production', '2025 Q2', '英業達雲端大廠液冷 AI 伺服器機櫃');

    // Networking & Optical
    insertGen.run('pg_accton_800g', 'pl_accton_sw', '800G AI 交換器', 1, null, 'Switch-800G', JSON.stringify(['800G', '51.2T']), 'mass_production', '2024 Q4', '跨接半導體與 PCB 材料之網通終端產品');
    insertGen.run('pg_accton_16t', 'pl_accton_sw', '1.6T 次世代交換器', 2, 'pg_accton_800g', 'Switch-1.6T', JSON.stringify(['1.6T', '102.4T']), 'qualification', '2026 H2', '導入 Tomahawk 6 與 M9 材料');
    insertGen.run('pg_ezconn_800g', 'pl_ezconn_opt', '800G 高密度光被動模組', 1, null, 'Optical-800G', JSON.stringify(['800G', 'Passive']), 'mass_production', '2024 Q3', '800G 資料中心光連接主力');
    insertGen.run('pg_ezconn_16t', 'pl_ezconn_opt', '1.6T 光連接模組', 2, 'pg_ezconn_800g', 'Optical-1.6T', JSON.stringify(['1.6T', 'CPO-Ready']), 'ramp', '2026 Q2', '升級支援 1.6T 交換器');
    insertGen.run('pg_landmark_cw800', 'pl_landmark_opt', '800G 矽光 CW 磊晶片', 1, null, 'Optical-800G', JSON.stringify(['800G', 'SiPh', 'CW-Laser']), 'mass_production', '2024 Q4', '範例：高功率雷射磊晶良率爬坡受限');

    // Supply Edges (strict Product Generation -> Product Generation)
    const insertEdge = db.prepare(`
      INSERT INTO supply_edges (
        id, from_product_gen_id, to_product_gen_id, status, supply_role, share_pct,
        switching_difficulty, qualification_months, effective_from, effective_to,
        status_reason, confidence, source_url, source_note, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // 1. Semiconductor -> GPU / Jetson / Switch IC
    insertEdge.run('e_n4p_h100', 'pg_tsmc_n4p', 'pg_nvda_h100', 'active', 'sole', 100, 'critical', 18, '2023-Q1', '', '', 'confirmed', '', '公開製程架構', 'H100 獨供先進製程');
    insertEdge.run('e_cowoss_h100', 'pg_tsmc_cowos_s', 'pg_nvda_h100', 'active', 'sole', 100, 'critical', 12, '2023-Q1', '', '', 'confirmed', '', '產業訪查', 'H100 CoWoS-S 封裝');
    insertEdge.run('e_n4p_b200', 'pg_tsmc_n4p', 'pg_nvda_b200', 'active', 'sole', 100, 'critical', 18, '2024-Q3', '', '', 'confirmed', '', 'NVIDIA 發表會', 'B200 雙裸晶客製 4NP 製程獨供');
    insertEdge.run('e_cowosl_b200', 'pg_tsmc_cowos_l', 'pg_nvda_b200', 'active', 'sole', 100, 'critical', 12, '2024-Q4', '', '', 'confirmed', '', '供應鏈研究', 'CoWoS-L 為 GB200 最大單點瓶頸');
    insertEdge.run('e_n3e_r100', 'pg_tsmc_n3e', 'pg_nvda_r100', 'qualification', 'sole', 100, 'critical', 18, '2026-Q2', '', '', 'likely', '', '技術藍圖', 'Rubin 升級至 3nm 製程');
    insertEdge.run('e_cowosl_r100', 'pg_tsmc_cowos_l', 'pg_nvda_r100', 'qualification', 'sole', 100, 'critical', 12, '2026-Q2', '', '', 'likely', '', '技術藍圖', '延續 CoWoS-L 擴充版封裝');
    insertEdge.run('e_n4p_thor', 'pg_tsmc_n4p', 'pg_nvda_thor', 'active', 'sole', 100, 'critical', 15, '2025-H2', '', '', 'confirmed', '', 'NVIDIA 發表會', 'Jetson Thor 採用 Blackwell 級先進製程');
    insertEdge.run('e_n4p_th5', 'pg_tsmc_n4p', 'pg_avgo_th5', 'active', 'sole', 100, 'critical', 15, '2024-Q1', '', '', 'confirmed', '', '產品規格', 'Tomahawk 5 交換晶片晶圓代工');
    insertEdge.run('e_n3e_th6', 'pg_tsmc_n3e', 'pg_avgo_th6', 'active', 'sole', 100, 'critical', 18, '2026-Q1', '', '', 'confirmed', '', '產品發表', 'Tomahawk 6 升級 3nm 製程');

    // 2. CCL -> PCB
    insertEdge.run('e_emctm7_gceh100', 'pg_emct_m7', 'pg_gce_h100_pcb', 'active', 'primary', 80, 'high', 6, '2023-Q1', '', '', 'confirmed', '', '法說會推估', 'H100 UBB 主力 CCL');
    insertEdge.run('e_emctm8_gcegb200', 'pg_emct_m8', 'pg_gce_gb200_pcb', 'active', 'primary', 80, 'high', 6, '2024-Q4', '', '', 'confirmed', '', '法說會推估', 'GB200 Compute/Switch 板 M8 主供');
    insertEdge.run('e_iteqm8_gcegb200', 'pg_iteq_m8', 'pg_gce_gb200_pcb', 'qualification', 'backup', 10, 'medium', 6, '2025-Q2', '', '認證爬坡中，作為 M8 備援二供', 'likely', '', '產業訪查', '若台光電供貨吃緊可承接轉單');
    insertEdge.run('e_emctm8_tripod', 'pg_emct_m8', 'pg_tripod_gb200_pcb', 'active', 'primary', 60, 'high', 6, '2025-Q3', '', '', 'likely', '', '產業訪查', '健鼎高層數伺服器板採用 M8 材料');
    insertEdge.run('e_tucm8_tripod', 'pg_tuc_m8', 'pg_tripod_gb200_pcb', 'active', 'secondary', 40, 'medium', 4, '2025-Q3', '', '', 'likely', '', '產業訪查', '台燿 M8 供應健鼎二供');
    insertEdge.run('e_emctm8_gce800g', 'pg_emct_m8', 'pg_gce_800g_pcb', 'active', 'primary', 55, 'medium', 4, '2024-Q3', '', '', 'confirmed', '', '供應鏈訪查', '台光電 M8 跨網通交換器供貨');
    insertEdge.run('e_tucm8_gce800g', 'pg_tuc_m8', 'pg_gce_800g_pcb', 'active', 'secondary', 45, 'medium', 4, '2024-Q3', '', '', 'confirmed', '', '法說會', '台燿 TU-933 在 800G 交換器為主力二供');

    // 3. GPU + PCB -> Wistron L6 Compute Board (OEM/ODM Hub!)
    insertEdge.run('e_h100_wis_bb', 'pg_nvda_h100', 'pg_wistron_h100_bb', 'active', 'sole', 100, 'critical', 12, '2023-Q2', '', '', 'confirmed', '', '供應鏈共識', '緯創承接 H100 GPU 基板組裝');
    insertEdge.run('e_gceh100_wis_bb', 'pg_gce_h100_pcb', 'pg_wistron_h100_bb', 'active', 'primary', 65, 'medium', 4, '2023-Q2', '', '', 'confirmed', '', '產業訪查', 'H100 UBB 基板 PCB');
    insertEdge.run('e_b200_wis_cb', 'pg_nvda_b200', 'pg_wistron_b200_cb', 'active', 'sole', 100, 'critical', 12, '2024-Q4', '', '', 'confirmed', '', '法說會', 'Blackwell Bianca 運算板核心晶片');
    insertEdge.run('e_gcegb200_wis_cb', 'pg_gce_gb200_pcb', 'pg_wistron_b200_cb', 'active', 'primary', 65, 'high', 6, '2024-Q4', '', '', 'confirmed', '', '供應鏈訪查', 'B200 Compute Board 主力 PCB');
    insertEdge.run('e_tripod_wis_cb', 'pg_tripod_gb200_pcb', 'pg_wistron_b200_cb', 'active', 'secondary', 35, 'medium', 4, '2025-Q3', '', '', 'likely', '', '產業訪查', '健鼎切入 B200 運算板二供');
    insertEdge.run('e_r100_wis_cb', 'pg_nvda_r100', 'pg_wistron_r100_cb', 'qualification', 'sole', 100, 'critical', 12, '2026-Q3', '', '', 'likely', '', '產業預期', 'Rubin Compute Board 共同開發');

    // 4. H100 Gen 1 OEM/ODM (Foxconn, Quanta, Gigabyte)
    insertEdge.run('e_wisbb_foxh100', 'pg_wistron_h100_bb', 'pg_foxconn_h100', 'active', 'primary', 70, 'high', 6, '2023-Q3', '', '', 'confirmed', '', '供應鏈共識', '緯創 GPU 基板供應鴻海 H100 系統');
    insertEdge.run('e_avc3dvc_foxh100', 'pg_avc_3dvc', 'pg_foxconn_h100', 'active', 'primary', 70, 'medium', 4, '2023-Q2', '', '', 'confirmed', '', '法說會', 'H100 氣冷散熱主力');
    insertEdge.run('e_delta3kw_foxh100', 'pg_delta_3kw', 'pg_foxconn_h100', 'active', 'primary', 65, 'high', 6, '2023-Q2', '', '', 'confirmed', '', '法說會', 'H100 PSU 電源');

    insertEdge.run('e_wisbb_quantah100', 'pg_wistron_h100_bb', 'pg_quanta_h100', 'active', 'primary', 75, 'high', 6, '2023-Q3', '', '', 'confirmed', '', '供應鏈共識', '廣達 HGX H100 採用緯創基板');
    insertEdge.run('e_delta3kw_quantah100', 'pg_delta_3kw', 'pg_quanta_h100', 'active', 'primary', 70, 'high', 6, '2023-Q3', '', '', 'confirmed', '', '法說會', 'H100 電源');

    insertEdge.run('e_wisbb_gigah100', 'pg_wistron_h100_bb', 'pg_gigabyte_h100', 'active', 'primary', 80, 'high', 6, '2023-Q3', '', '', 'confirmed', '', '供應鏈共識', '技嘉 G593 採用緯創 H100 GPU 基板');
    insertEdge.run('e_avc3dvc_gigah100', 'pg_avc_3dvc', 'pg_gigabyte_h100', 'active', 'primary', 60, 'medium', 4, '2023-Q3', '', '', 'likely', '', '產業訪查', '氣冷散熱模組');

    // 5. GB200 Gen 2 OEM/ODM Matrix (Foxconn, Quanta, Gigabyte, Wiwynn, Inventec, Wistron L10)
    insertEdge.run('e_wiscb_foxgb200', 'pg_wistron_b200_cb', 'pg_foxconn_gb200', 'active', 'primary', 55, 'high', 6, '2024-Q4', '', '', 'confirmed', '', '供應鏈訪查', '緯創 Compute Board 供應鴻海 NVL72（鴻海亦有部分自製）');
    insertEdge.run('e_b200_foxgb200', 'pg_nvda_b200', 'pg_foxconn_gb200', 'active', 'sole', 100, 'critical', 12, '2024-Q4', '', '', 'confirmed', '', '公開資訊', 'NVL72 核心 GPU');
    insertEdge.run('e_avccp_foxgb200', 'pg_avc_coldplate', 'pg_foxconn_gb200', 'active', 'primary', 65, 'high', 6, '2024-Q4', '', '', 'confirmed', '', '法說會', '水冷板與分歧管主力一供');
    insertEdge.run('e_aurascp_foxgb200', 'pg_auras_coldplate', 'pg_foxconn_gb200', 'active', 'secondary', 35, 'medium', 4, '2025-Q1', '', '', 'confirmed', '', '法說會', '水冷板既有二供，具備轉單彈性');
    insertEdge.run('e_delta33_foxgb200', 'pg_delta_33kw', 'pg_foxconn_gb200', 'active', 'primary', 70, 'high', 9, '2024-Q4', '', '', 'confirmed', '', '法說會', '33kW Power Shelf 主力供應');

    insertEdge.run('e_b200_quantagb200', 'pg_nvda_b200', 'pg_quanta_gb200', 'active', 'sole', 100, 'critical', 12, '2025-Q1', '', '', 'confirmed', '', '公開資訊', 'NVL36/72 核心 GPU');
    insertEdge.run('e_gcegb200_quantagb200', 'pg_gce_gb200_pcb', 'pg_quanta_gb200', 'active', 'primary', 50, 'high', 6, '2025-Q1', '', '', 'likely', '', '產業訪查', '共享金像電高層數板');
    insertEdge.run('e_delta33_quantagb200', 'pg_delta_33kw', 'pg_quanta_gb200', 'active', 'primary', 65, 'high', 9, '2025-Q1', '', '', 'confirmed', '', '法說會', '共享台達電高功率機櫃電源');

    insertEdge.run('e_wiscb_gigagb200', 'pg_wistron_b200_cb', 'pg_gigabyte_gb200', 'active', 'primary', 75, 'high', 6, '2025-Q2', '', '', 'confirmed', '', '產業訪查', '技嘉 GIGAPOD 採用緯創 B200 運算板');
    insertEdge.run('e_aurascp_gigagb200', 'pg_auras_coldplate', 'pg_gigabyte_gb200', 'active', 'primary', 60, 'medium', 4, '2025-Q2', '', '', 'likely', '', '產業訪查', '雙鴻供應技嘉液冷板模組');
    insertEdge.run('e_avccp_gigagb200', 'pg_avc_coldplate', 'pg_gigabyte_gb200', 'active', 'secondary', 40, 'medium', 4, '2025-Q2', '', '', 'likely', '', '產業訪查', '奇鋐液冷二供');
    insertEdge.run('e_delta33_gigagb200', 'pg_delta_33kw', 'pg_gigabyte_gb200', 'active', 'primary', 70, 'high', 9, '2025-Q2', '', '', 'confirmed', '', '法說會', 'GIGAPOD 機櫃電源主力');

    insertEdge.run('e_wiscb_wiwynngb200', 'pg_wistron_b200_cb', 'pg_wiwynn_gb200', 'active', 'sole', 100, 'critical', 9, '2025-Q2', '', '', 'confirmed', '', '集團垂直分工', '緯創集團內部垂直供應緯穎 L6 Compute Board');
    insertEdge.run('e_aurascp_wiwynngb200', 'pg_auras_coldplate', 'pg_wiwynn_gb200', 'active', 'primary', 55, 'medium', 4, '2025-Q2', '', '', 'likely', '', '供應鏈訪查', '緯穎液冷模組主力');
    insertEdge.run('e_delta33_wiwynngb200', 'pg_delta_33kw', 'pg_wiwynn_gb200', 'active', 'primary', 65, 'high', 9, '2025-Q2', '', '', 'confirmed', '', '法說會', '美系 CSP 機櫃 Power Shelf');

    insertEdge.run('e_wiscb_invgb200', 'pg_wistron_b200_cb', 'pg_inventec_gb200', 'active', 'primary', 60, 'high', 6, '2025-Q2', '', '', 'likely', '', '產業訪查', '英業達 GB200 採用部分緯創運算板');
    insertEdge.run('e_avccp_invgb200', 'pg_avc_coldplate', 'pg_inventec_gb200', 'active', 'primary', 60, 'high', 6, '2025-Q2', '', '', 'likely', '', '產業訪查', '液冷散熱模組');

    insertEdge.run('e_wiscb_wisl10', 'pg_wistron_b200_cb', 'pg_wistron_gb200_l10', 'active', 'sole', 100, 'low', 2, '2025-Q2', '', '', 'confirmed', '', '自製整合', '緯創自有 L6 向下延伸至 L10 企業機箱');

    // Gen 3 Rubin pipeline
    insertEdge.run('e_wisr100_foxgb300', 'pg_wistron_r100_cb', 'pg_foxconn_gb300', 'qualification', 'primary', 60, 'high', 6, '2026-Q3', '', '', 'rumor', '', '市場預期', '次世代 Rubin 運算板合作');
    insertEdge.run('e_r100_foxgb300', 'pg_nvda_r100', 'pg_foxconn_gb300', 'qualification', 'sole', 100, 'critical', 12, '2026-Q3', '', '', 'rumor', '', '市場預期', '次世代整機櫃合作開發中');

    // 6. Robotics & Machine Tools Supply Chain (Cross-industry with Semiconductor & Foxconn!)
    // Jetson Orin / Thor -> Solomon Vision -> TM Robot & Foxconn Humanoid
    insertEdge.run('e_orin_solomon', 'pg_nvda_orin', 'pg_solomon_accupick_g1', 'active', 'sole', 100, 'high', 9, '2024-Q1', '', '', 'confirmed', '', 'NVIDIA 合作夥伴', 'AccuPick 3D 視覺搭載 Jetson Orin');
    insertEdge.run('e_thor_solomon', 'pg_nvda_thor', 'pg_solomon_thor_g2', 'active', 'sole', 100, 'critical', 12, '2026-Q1', '', '', 'confirmed', '', 'NVIDIA Isaac 生態', '次世代物理 AI 視覺升級至 Jetson Thor');

    // TM Robot Gen 1 (Cobot)
    insertEdge.run('e_hiwin_h1_tm1', 'pg_hiwin_harmonic_g1', 'pg_tmrobot_cobot_g1', 'active', 'primary', 70, 'high', 6, '2024-Q1', '', '', 'confirmed', '', '台廠機器人供應鏈', '上銀諧波減速機供應協作手臂關節');
    insertEdge.run('e_apex1_tm1', 'pg_apex_planetary_g1', 'pg_tmrobot_cobot_g1', 'active', 'primary', 65, 'high', 6, '2024-Q1', '', '', 'likely', '', '產業訪查', '台灣精銳高精密行星減速機');
    insertEdge.run('e_mikro1_tm1', 'pg_mikro_linear_g1', 'pg_tmrobot_cobot_g1', 'active', 'primary', 60, 'high', 6, '2024-Q1', '', '', 'likely', '', '上銀集團機電整合', '大銀微系統精密馬達與驅動控制');
    insertEdge.run('e_sol1_tm1', 'pg_solomon_accupick_g1', 'pg_tmrobot_cobot_g1', 'active', 'primary', 50, 'medium', 3, '2024-Q1', '', '', 'confirmed', '', '生態系整合', 'AI 3D 視覺選配整合');

    // TM Robot Gen 2 (AI Dual-Arm / Humanoid) — Rich Gen Diff vs G1 + Substitutes!
    insertEdge.run('e_thor_tm2', 'pg_nvda_thor', 'pg_tmrobot_humanoid_g2', 'qualification', 'sole', 100, 'critical', 12, '2026-Q2', '', '', 'confirmed', '', '公開發表', '人形／雙臂機器人大腦導入 Jetson Thor');
    insertEdge.run('e_hiwin_h2_tm2', 'pg_hiwin_harmonic_g2', 'pg_tmrobot_humanoid_g2', 'active', 'primary', 65, 'high', 6, '2026-Q2', '', '', 'confirmed', '', '非紅供應鏈訪查', '上銀輕量化諧波模組主力一供');
    insertEdge.run('e_mirle_tm2', 'pg_mirle_harmonic', 'pg_tmrobot_humanoid_g2', 'qualification', 'secondary', 35, 'medium', 6, '2026-Q2', '', '非紅供應鏈二供導入驗證中', 'likely', '', '法說會', '盟立（盟英）諧波減速機作二供緩衝');
    insertEdge.run('e_apex2_tm2', 'pg_apex_planetary_g2', 'pg_tmrobot_humanoid_g2', 'active', 'primary', 70, 'high', 6, '2026-Q2', '', '', 'likely', '', '產業訪查', '下肢高承載超薄行星減速機');
    insertEdge.run('e_mikro2_tm2', 'pg_mikro_frameless_g2', 'pg_tmrobot_humanoid_g2', 'active', 'primary', 70, 'high', 6, '2026-Q2', '', '', 'likely', '', '集團整合', '大銀微系統 48V 無框關節驅動主力');
    insertEdge.run('e_sol2_tm2', 'pg_solomon_thor_g2', 'pg_tmrobot_humanoid_g2', 'qualification', 'primary', 60, 'medium', 4, '2026-Q2', '', '', 'likely', '', '生態系合作', '升級至 Thor 物理 AI 視覺系統');

    // Foxconn AI Humanoid Robot (Cross-industry convergence: Semiconductor + Robotics + AI Server EMS!)
    insertEdge.run('e_thor_foxhum', 'pg_nvda_thor', 'pg_foxconn_humanoid_g2', 'qualification', 'sole', 100, 'critical', 12, '2026-Q2', '', '', 'confirmed', '', '鴻海科技日', 'NVIDIA Jetson Thor 核心物理 AI 平台');
    insertEdge.run('e_hiwin_lin_foxhum', 'pg_hiwin_linear_humanoid', 'pg_foxconn_humanoid_g2', 'active', 'primary', 70, 'high', 6, '2026-Q2', '', '', 'likely', '', '產業訪查', '上銀人形關節精密螺桿與線軌主力');
    insertEdge.run('e_cpc_foxhum', 'pg_cpc_micro_humanoid', 'pg_foxconn_humanoid_g2', 'active', 'secondary', 30, 'medium', 4, '2026-Q2', '', '', 'likely', '', '產業訪查', '直得超微型線軌切入靈巧手與二供');
    insertEdge.run('e_hiwin_h2_foxhum', 'pg_hiwin_harmonic_g2', 'pg_foxconn_humanoid_g2', 'active', 'primary', 60, 'high', 6, '2026-Q2', '', '', 'likely', '', '非紅供應鏈', '上銀諧波關節模組');
    insertEdge.run('e_mikro2_foxhum', 'pg_mikro_frameless_g2', 'pg_foxconn_humanoid_g2', 'active', 'primary', 55, 'high', 6, '2026-Q2', '', '', 'likely', '', '機電整合', '大銀微系統高扭矩關節伺服馬達');
    insertEdge.run('e_deltasrv_foxhum', 'pg_delta_robot_servo', 'pg_foxconn_humanoid_g2', 'active', 'secondary', 45, 'medium', 4, '2026-Q2', '', '', 'likely', '', '供應鏈訪查', '台達電 48V 關節伺服驅動模組二供');

    // 7. Networking & Optical
    insertEdge.run('e_th5_accton800g', 'pg_avgo_th5', 'pg_accton_800g', 'active', 'sole', 100, 'critical', 12, '2024-Q4', '', '', 'confirmed', '', '產品規格', '800G 交換器主晶片');
    insertEdge.run('e_gce800g_accton800g', 'pg_gce_800g_pcb', 'pg_accton_800g', 'active', 'primary', 65, 'medium', 4, '2024-Q4', '', '', 'confirmed', '', '供應鏈研究', '32層高速網通主板');
    insertEdge.run('e_ezconn800g_accton800g', 'pg_ezconn_800g', 'pg_accton_800g', 'active', 'primary', 60, 'medium', 4, '2024-Q4', '', '', 'confirmed', '', '供應鏈研究', '高密度光被動模組主力');
    insertEdge.run(
      'e_landmark_accton800g',
      'pg_landmark_cw800',
      'pg_accton_800g',
      'disrupted',
      'secondary',
      25,
      'high',
      6,
      '2024-Q4',
      '2026-11',
      '範例斷鏈情境：高功率 CW 磊晶良率波動導致交付延遲，已啟動備援分流評估',
      'likely',
      '',
      '範例風險案例',
      '示範真實資料庫中的斷鏈邊標記效果',
    );
    insertEdge.run('e_th6_accton16t', 'pg_avgo_th6', 'pg_accton_16t', 'qualification', 'sole', 100, 'critical', 12, '2026-Q2', '', '', 'likely', '', '產業藍圖', '1.6T 主晶片');
    insertEdge.run('e_ezconn16t_accton16t', 'pg_ezconn_16t', 'pg_accton_16t', 'qualification', 'primary', 70, 'high', 6, '2026-Q2', '', '', 'likely', '', '產業藍圖', '1.6T 高密度光連接升級');
  });

  run();
  return { seeded: true };
}

// Allow running `npm run seed` directly from CLI
const isDirectRun = process.argv[1]?.endsWith('seed.ts');
if (isDirectRun) {
  const result = seedSampleData(getDb(), true);
  console.log('Database seeded:', result);
}
