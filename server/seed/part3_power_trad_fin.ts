import type { SeedBundle } from './types.ts';

/**
 * Part 3: Heavy Power Grid / Cable & Renewables
 * + Automotive Electronics & Parts
 * + Shipping, Aviation & Aerospace Defense
 * + Biotech & Pharma
 * + Financial Holdings / Leasing, Telecom & Consumer / Construction
 */
export const part3PowerTradFin: SeedBundle = {
  industries: [
    // 9. Power Grid, Cables & Renewables
    { id: 'ind_power_grid', name: '重電、綠能與電線電纜', parent: null, color: '#8A6D2F', desc: '台電強韌電網、北美 AI 資料中心高壓變壓器、GIS 氣體絕緣開關、電纜與風電太陽能', order: 9 },
    { id: 'ind_heavy_elec', name: '重電變壓器與配電系統', parent: 'ind_power_grid', color: '#8A6D2F', desc: '特高壓電力變壓器、GIS 開關設備與大型馬達動力系統', order: 1 },
    { id: 'ind_cable_green', name: '電線電纜、離岸風電與太陽能', parent: 'ind_power_grid', color: '#A3833D', desc: '高壓電纜、離岸風電水下基礎鋼構與太陽能模組', order: 2 },

    // 10. Automotive Electronics & Components (Single-level)
    { id: 'ind_auto', name: '車用電子與零組件', parent: null, color: '#7D4E45', desc: '電動車／油車整車平台、車用連接器線束、減速齒輪、AM 碰撞鈑金件與輪胎', order: 10 },

    // 11. Shipping, Aviation & Aerospace Defense
    { id: 'ind_transport', name: '航運、航空與航太國防', parent: null, color: '#2F5C6E', desc: '全球遠洋貨櫃三雄、散裝航運、國際航空客貨運與航太軍工機體製造', order: 11 },
    { id: 'ind_shipping', name: '貨櫃與散裝海運', parent: 'ind_transport', color: '#2F5C6E', desc: '歐美遠洋貨櫃航線、亞洲近洋航線與原物料散裝船隊', order: 1 },
    { id: 'ind_aviation', name: '航空貨運與航太國防', parent: 'ind_transport', color: '#407387', desc: '跨太平洋 AI 伺服器航空貨運、客運航網與國防航太結構件', order: 2 },

    // 12. Biotech & Pharma (Single-level)
    { id: 'ind_biotech', name: '生技醫療與製藥', parent: null, color: '#3E7358', desc: '國際 CDMO 委託製藥、特殊學名藥、新藥開發、保健生醫與醫材檢測', order: 12 },

    // 13. Financials, Telecom, Consumer & Construction
    { id: 'ind_fin_consumer', name: '金融租賃、電信與內需消費', parent: null, color: '#5D536B', desc: '11 大金控與設備租賃（資金聯貸樞紐）、電信 AI 機房、食品零售、機能成衣、遊戲與營建', order: 13 },
    { id: 'ind_finance', name: '金控與企業租賃', parent: 'ind_fin_consumer', color: '#5D536B', desc: '壽險銀行證券金控、綠色能源與科技擴廠聯貸、中小企業設備租賃', order: 1 },
    { id: 'ind_telecom_consumer', name: '電信、內需消費與營建', parent: 'ind_fin_consumer', color: '#756985', desc: '電信 AI 算力資料中心、民生食品通路、機能成衣代工、數位遊戲與住宅商辦營建', order: 2 },
  ],

  categories: [
    // Power Grid & Renewables
    { id: 'cat_transformer', name: '特高壓變壓器與 GIS 重電設備', stage: 'equipment', desc: 'AI 資料中心與國家電網核心變壓器、GIS 氣體絕緣開關與工業馬達' },
    { id: 'cat_cable_green', name: '高壓電纜與再生能源案場', stage: 'module', desc: '電網高壓電線電纜、離岸風電水下基礎與太陽能發電模組' },

    // Automotive
    { id: 'cat_auto_parts', name: '車用零組件 (端子／齒輪／鈑金／輪胎)', stage: 'component', desc: '車用連接器、電動車減速箱齒輪、AM 碰撞件與高性能輪胎' },
    { id: 'cat_ev_oem', name: '電動車與整車製造平台', stage: 'end_product', desc: '台灣自主與跨國合作乘用車／電動車整車組裝整合' },
    { id: 'cat_us_auto_oem', name: '全球電動車與智慧汽車品牌 (美股)', stage: 'end_product', desc: '美股上市軟體定義汽車 (SDV)、ADAS 與車用乙太網架構整車品牌' },

    // Transport & Aerospace
    { id: 'cat_ocean_freight', name: '遠洋貨櫃與散裝海運運力', stage: 'end_product', desc: '跨洲電子與製造業貨櫃海運、原物料散裝船運服務' },
    { id: 'cat_air_aero', name: '國際航空貨運與航太結構製造', stage: 'end_product', desc: 'AI 伺服器高價值空運急單運力與波音／空巴／國防航太結構件' },

    // Biotech
    { id: 'cat_pharma_cdmo', name: '製藥 CDMO、新藥與保健醫材', stage: 'end_product', desc: 'FDA 認證委託製造、特殊學名藥、新藥授權、保健飲品與血糖檢測試片' },

    // Finance, Telecom & Consumer
    { id: 'cat_fin_holding', name: '金控聯貸、資本市場與設備租賃', stage: 'end_product', desc: '科技擴廠與綠能專案融資、壽險資金、證券承銷與中小企業租賃' },
    { id: 'cat_telecom_idc', name: '電信網路與 AI 算力資料中心 (IDC)', stage: 'end_product', desc: '5G 電信骨幹、企業雲端與國內 AI 算力中心維運' },
    { id: 'cat_consumer_prop', name: '民生食品、機能紡織、遊戲與營建', stage: 'end_product', desc: '零售食品通路、國際品牌機能成衣、線上博弈遊戲與住宅商辦建案' },
    { id: 'cat_us_cloud_eco', name: '全球雲端、串流影音與智慧家庭生態 (美股)', stage: 'end_product', desc: '美股科技巨頭 Smart TV / OTT 影音平台、Matter 智慧家庭與雲端生態' },
  ],

  companies: [
    // --- Heavy Power Grid, Cables & Renewables ---
    { id: 'co_fortune', name: '華城', ticker: '1519.TW', primary: 'ind_heavy_elec', secondary: ['ind_power_grid', 'ind_ai_server'], fin: '台灣外銷美國 AI 資料中心與電力公司特高壓變壓器龍頭，能見度達 2028 年', notes: '北美電網汰換與 AI 資料中心供電關鍵受惠廠，交期長達 24~36 個月。' },
    { id: 'co_chem', name: '中興電', ticker: '1513.TW', primary: 'ind_heavy_elec', secondary: ['ind_power_grid'], fin: '台灣 345kV 特高壓 GIS 氣體絕緣開關市佔逾 80% 龍頭', notes: '台電強韌電網計畫核心受益股，與華城、士電並列重電核心陣營。' },
    { id: 'co_shihlin', name: '士電', ticker: '1503.TW', primary: 'ind_heavy_elec', secondary: ['ind_power_grid', 'ind_auto'], fin: '重電變壓器＋綠能儲能＋車用電裝品多角化大廠', notes: '與華城在高壓電力變壓器環節互為同規格重要替代夥伴。' },
    { id: 'co_teco', name: '東元', ticker: '1504.TW', primary: 'ind_heavy_elec', secondary: ['ind_power_grid', 'ind_ai_server', 'ind_robotics'], fin: '全球前五大工業馬達與重電工程大廠，切入 AI 資料中心機電統包與機器人關節', notes: '跨足電網工程、資料中心機電建置與電動車／機器人動力系統。' },
    { id: 'co_walsin', name: '華新', ticker: '1605.TW', primary: 'ind_cable_green', secondary: ['ind_power_grid', 'ind_materials'], fin: '高壓電線電纜、海底電纜與不鏽鋼／冰鎳資源巨頭', notes: '供應台電強韌電網與重電廠高壓銅纜，跨足離岸風電海底電纜。' },
    { id: 'co_taya', name: '大亞', ticker: '1609.TW', primary: 'ind_cable_green', secondary: ['ind_power_grid'], fin: '高壓漆包線與電力電纜大廠，同步建置大型太陽能與儲能案場', notes: '與華新在高壓電力電纜環節互為同規格替代廠。' },
    { id: 'co_century', name: '世紀鋼', ticker: '9958.TW', primary: 'ind_cable_green', secondary: ['ind_power_grid'], fin: '台灣離岸風電水下基礎 (Jacket) 鋼構龍頭，採購中鋼特厚鋼板', notes: '掌握台灣離岸風電國產化水下基礎高市佔份額。' },
    { id: 'co_tsec', name: '元晶', ticker: '6443.TW', primary: 'ind_cable_green', secondary: ['ind_power_grid'], fin: '台灣最大太陽能電池與大尺寸模組製造廠', notes: '上游整合台塑 EVA 封裝膜與中美晶電池技術，切入國內外綠電案場。' },

    // --- Automotive Electronics & Parts ---
    { id: 'co_tyc', name: '東陽', ticker: '1319.TW', primary: 'ind_auto', secondary: ['ind_auto'], fin: '全球最大汽車售後維修 (AM) 塑膠與鈑金碰撞件龍頭，受惠美國保險擴大採用 AM 件', notes: '採購中鋼鋼板與塑化料，毛利率創歷史高檔並穩步擴產。' },
    { id: 'co_hulan', name: '胡連', ticker: '6279.TW', primary: 'ind_auto', secondary: ['ind_auto'], fin: '亞洲車用端子與高壓連接器主力，深度切入陸系與歐美電動車廠', notes: '車用保險絲盒與高頻高壓端子核心廠，與貿聯-KY 同屬車用互連指標。' },
    { id: 'co_hota', name: '和大', ticker: '1536.TW', primary: 'ind_auto', secondary: ['ind_auto', 'ind_robotics'], fin: '電動車減速齒輪箱龍頭，並跨足機器人齒輪與半導體封測設備', notes: '美系電動車減速齒輪主力，利用精密齒輪加工技術延伸至機器人領域。' },
    { id: 'co_cst', name: '正新', ticker: '2105.TW', primary: 'ind_auto', secondary: ['ind_auto'], fin: '全球前十大輪胎廠 (瑪吉斯 MAXXIS)，切入電動車低滾阻專用胎', notes: '供應海內外整車廠 OE 原廠配胎與售後市場。' },
    { id: 'co_yulon', name: '裕隆', ticker: '2201.TW', primary: 'ind_auto', secondary: ['ind_auto', 'ind_fin_consumer'], fin: '台灣最大整車製造與移動服務集團，與鴻海合資鴻華先進打造 n7 電動車平台', notes: '匯聚敬鵬車用 PCB、國巨車規 MLCC、強茂 SiC、友達智慧座艙、亞光鏡頭與貿聯線束。' },
    // US Stock EV / SDV Automakers (Automotive Ethernet & Robotics TSN)
    { id: 'co_tsla', name: '特斯拉 (Tesla)', ticker: 'TSLA', market: 'US', primary: 'ind_auto', secondary: ['ind_robotics', 'ind_ai_server'], fin: '美股全球電動車、軟體定義汽車 (SDV) 與 Optimus 人形機器人領導廠', notes: '車用區域乙太網架構與機器人即時通訊生態推進車規乙太網 PHY／交換器需求，並串接台廠和大、貿聯-KY、亞光、胡連與強茂。' },
    { id: 'co_ford', name: '福特 (Ford)', ticker: 'F', market: 'US', primary: 'ind_auto', secondary: ['ind_auto'], fin: '美股北美傳統與電動車大廠，加速導入 SDV 車用乙太網區域控制架構', notes: '次世代 ADAS 與智慧座艙導入 1G/2.5GBASE-T1 車用乙太網與 ASIL-D 交換晶片方案，並採購台廠車用端子與精密零組件。' },

    // --- Shipping, Aviation & Aerospace Defense ---
    { id: 'co_evergreen', name: '長榮', ticker: '2603.TW', primary: 'ind_shipping', secondary: ['ind_transport'], fin: '全球前七大貨櫃航商，新世代甲醇雙燃料大船成本優勢居冠，高殖利率指標', notes: '承運亞洲至歐美電子科技與製造業出口貨櫃，具顯著運價彈性。' },
    { id: 'co_yangming', name: '陽明', ticker: '2609.TW', primary: 'ind_shipping', secondary: ['ind_transport'], fin: '台灣遠洋貨櫃三雄之一，聚焦歐美遠洋幹線運力', notes: '與長榮、萬海在遠洋貨櫃海運環節互為同規格替代運力。' },
    { id: 'co_wanhai', name: '萬海', ticker: '2615.TW', primary: 'ind_shipping', secondary: ['ind_transport'], fin: '亞洲區間航線霸主並兼營美西航線，運價靈敏度極高（精選標的）', notes: '串聯台灣、東南亞與中國電子零組件跨廠轉運關鍵海運網絡。' },
    { id: 'co_uming', name: '裕民', ticker: '2606.TW', primary: 'ind_shipping', secondary: ['ind_transport', 'ind_materials'], fin: '遠東集團旗下台灣最大散裝航運龍頭，主力海岬型 (Capesize) 船隊', notes: '載運鐵礦砂、煤炭與穀物大宗原物料，與 BDI 波羅的海指數高度連動。' },
    { id: 'co_evaair', name: '長榮航', ticker: '2618.TW', primary: 'ind_aviation', secondary: ['ind_transport', 'ind_ai_server'], fin: '台灣跨太平洋客貨運龍頭，受惠 AI 伺服器高價值空運急單與客運滿載（精選標的）', notes: 'AI 伺服器機櫃與半導體設備空運高運價核心受惠航司。' },
    { id: 'co_cal', name: '華航', ticker: '2610.TW', primary: 'ind_aviation', secondary: ['ind_transport', 'ind_ai_server'], fin: '全台最大純貨機機隊 (747F / 777F)，跨洲科技貨運市佔領先', notes: '與長榮航在 AI 伺服器與半導體急單航空貨運環節互為核心替代運力。' },
    { id: 'co_aidc', name: '漢翔', ticker: '2634.TW', primary: 'ind_aviation', secondary: ['ind_transport'], fin: '台灣航太國防龍頭，承接波音／空巴發動機機匣與勇鷹高教機維保', notes: '上游採購榮剛航太認證特殊合金鋼，受惠全球航太復甦與國防自主。' },

    // --- Biotech & Pharma ---
    { id: 'co_bora', name: '保瑞', ticker: '6472.TW', primary: 'ind_biotech', secondary: ['ind_biotech'], fin: '台灣最大國際製藥 CDMO 龍頭，透過併購美國廠區打入全球前十大代工', notes: '具備 FDA 認證無菌針劑與口服劑型產線，承接國際與台灣藥廠商業化量產。' },
    { id: 'co_lotus', name: '美時', ticker: '1795.TW', primary: 'ind_biotech', secondary: ['ind_biotech'], fin: '台灣營收與獲利領先之特殊學名藥廠，主力癌症血癌藥與戒毒癮用藥外銷美國', notes: '具備全球法規註冊與商業化銷售通路，為台灣獲利能見度最高製藥指標。' },
    { id: 'co_oneness', name: '合一', ticker: '4743.TW', primary: 'ind_biotech', secondary: ['ind_biotech'], fin: '台灣指標新藥研發商，糖尿病足潰瘍新藥速必一推進國際醫保與授權', notes: '典型高研發彈性新藥代表，商業化量產可銜接國內外 CDMO 產能。' },
    { id: 'co_tci', name: '大江', ticker: '8436.TW', primary: 'ind_biotech', secondary: ['ind_biotech', 'ind_fin_consumer'], fin: '生物整合設計保健食品與機能飲品 ODM 龍頭，佈局歐美直銷品牌大廠', notes: '結合生物原料研發與自動化充填產線，外銷歐美保健消費市場。' },
    { id: 'co_taidoc', name: '泰博', ticker: '4736.TW', primary: 'ind_biotech', secondary: ['ind_biotech'], fin: '全球前五大血糖儀、試片與多參數醫療感測器材製造商', notes: '高毛利醫材代表，結合光電／感測技術深耕居家遠距醫療市場。' },

    // --- Financials & Leasing (ALL 12 qualified stocks!) ---
    { id: 'co_fubon', name: '富邦金', ticker: '2881.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '台灣獲利王金控，富邦人壽＋台北富邦銀＋富邦證三引擎齊發（精選標的）', notes: '積極參與國內外離岸風電、AI 資料中心與科技大廠企業聯貸。' },
    { id: 'co_cathay', name: '國泰金', ticker: '2882.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '台灣資產規模最大金控，國泰人壽＋國泰世華銀深耕永續金融與綠色聯貸（精選標的）', notes: '台灣再生能源專案融資與大型基礎建設聯貸領頭羊。' },
    { id: 'co_ctbc', name: '中信金', ticker: '2891.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '民營銀行獲利與信用卡消費金流龍頭，海外據點最廣（精選標的）', notes: '串聯台灣科技大廠赴美／東南亞設廠跨境聯貸與零售消費金流。' },
    { id: 'co_mega', name: '兆豐金', ticker: '2886.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '公股外匯清算與企業聯貸龍頭，半導體與海運外幣融資核心（精選標的）', notes: '台灣最大美元外匯清算銀行，深度支援高科技出口與航運船隊融資。' },
    { id: 'co_yuanta', name: '元大金', ticker: '2885.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '台灣證券經紀、期貨與 ETF 發行市佔第一霸主（精選標的）', notes: '本次期貨保證金表之主角券商母金控，主導台股資本市場籌資與衍生品造市。' },
    { id: 'co_sinopac', name: '永豐金', ticker: '2890.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer', 'ind_power_grid'], fin: '台灣太陽能光電融資市佔第一金控，綠能金融標竿（精選標的）', notes: '深度綁定台灣太陽能案場融資與中小企業數位金融。' },
    { id: 'co_firstfin', name: '第一金', ticker: '2892.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '百年公股大型銀行金控，穩健承作國內企金聯貸與高股息配發（精選標的）', notes: '深耕台灣中小製造業、工具機與房地產建築融資。' },
    { id: 'co_esun', name: '玉山金', ticker: '2884.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '財富管理、數位金融與跨境電商金流領先金控（精選標的）', notes: '積極佈局東協台商供應鏈融資與 ESG 永續聯貸。' },
    { id: 'co_taishin', name: '台新新光金', ticker: '2887.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '合併後躍居台灣第四大金控，跨銀行、壽險、證券與消費金流整合（精選標的）', notes: '擴大零售消費收單、財管與企業金融規模優勢。' },
    { id: 'co_hncb', name: '華南金', ticker: '2880.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '公股銀行金控，深耕台灣製造業供應鏈融資與都更危老聯貸（精選標的）', notes: '台灣傳產製造與大型營建專案融資主要公股支柱。' },
    { id: 'co_kgi', name: '凱基金', ticker: '2883.TW', primary: 'ind_finance', secondary: ['ind_fin_consumer'], fin: '凱基人壽＋凱基證券＋凱基銀行，強項併購財務顧問與創投直投（精選標的）', notes: '台灣產業併購承銷與債券市場關鍵資本仲介。' },
    { id: 'co_chailease', name: '中租-KY', ticker: '5871.TW', primary: 'ind_finance', secondary: ['ind_power_grid', 'ind_fin_consumer'], fin: '亞太中小企業設備租賃龍頭＋台灣最大太陽能電廠持有商（精選標的）', notes: '直接採購太陽能模組建置屋頂型電廠，並為製造業提供機台設備租賃融資。' },

    // --- Telecom, Consumer, Textile, Gaming & Construction ---
    { id: 'co_cht', name: '中華電', ticker: '2412.TW', primary: 'ind_telecom_consumer', secondary: ['ind_networking', 'ind_ai_server'], fin: '台灣電信與海纜 IDC 機房龍頭，建置主權 AI 算力與企業專網', notes: '採購智邦高速交換器、啟碁／中磊寬頻設備、台廠 AI 伺服器與重電變壓器建置 AI IDC。' },
    { id: 'co_twm', name: '台灣大', ticker: '3045.TW', primary: 'ind_telecom_consumer', secondary: ['ind_networking', 'ind_ai_server'], fin: '合併台灣之星後邁向電信雙雄，結合 momo 電商與 AI 算力中心（精選標的）', notes: '與富邦集團高度綜效，建置企業 AI 雲端機房與 5G 網路。' },
    { id: 'co_fet', name: '遠傳', ticker: '4904.TW', primary: 'ind_telecom_consumer', secondary: ['ind_networking', 'ind_ai_server'], fin: '遠東集團旗下電信大廠，深耕 5G 企業專網、智慧城市與綠色 IDC 機房', notes: '與中華電、台灣大共同構成台灣電信與 AI 算力基礎設施三雄。' },
    { id: 'co_uni', name: '統一', ticker: '1216.TW', primary: 'ind_telecom_consumer', secondary: ['ind_fin_consumer'], fin: '台灣食品飲料與超商零售 (7-ELEVEN) 龍頭，具高度防禦性現金流（精選標的）', notes: '導入元太電子貨架標籤 (ESL) 與金控聯名收單，構建全台最大零售消費生態系。' },
    { id: 'co_eclat', name: '儒鴻', ticker: '1476.TW', primary: 'ind_telecom_consumer', secondary: ['ind_materials'], fin: '全球高階彈性機能布與運動成衣代工龍頭，供應 Nike / Lululemon', notes: '上游採購台化尼龍／化纖原料，垂直整合織布染整與成衣製造。' },
    { id: 'co_makalot', name: '聚陽', ticker: '1477.TW', primary: 'ind_telecom_consumer', secondary: ['ind_materials'], fin: '台灣成衣代工雙雄，受惠全球運動盤與快時尚短急單', notes: '與儒鴻在國際品牌機能成衣代工環節互為同規格重要夥伴。' },
    { id: 'co_igs', name: '鈊象', ticker: '3293.TW', primary: 'ind_telecom_consumer', secondary: ['ind_fin_consumer'], fin: '台灣線上遊戲授權股王，毛利率逾 95%，東南亞與歐美博弈授權高成長（精選標的）', notes: '高獲利輕資產數位內容龍頭，仰賴雲端資料中心與電信網路提供全球即時連線。' },
    { id: 'co_highwealth', name: '興富發', ticker: '2542.TW', primary: 'ind_telecom_consumer', secondary: ['ind_materials', 'ind_fin_consumer'], fin: '台灣推案規模最大建商，佈局全台科技園區周邊住宅與頂級商辦', notes: '上游採購台泥水泥與鋼材，並串接公股與民營金控土地建築融資。' },
    { id: 'co_huaku', name: '華固', ticker: '2548.TW', primary: 'ind_telecom_consumer', secondary: ['ind_materials', 'ind_fin_consumer'], fin: '北台灣高毛利指標商辦與精品住宅建商，深受科技業總部青睞', notes: '與興富發並列營建雙指標，承接 AI 科技大廠廠辦與商辦開發需求。' },
    // US Stock Cloud / Smart Home / Streaming Ecosystems (supplied by Realtek & Taiwan AI/Networking)
    { id: 'co_amzn', name: '亞馬遜 (Amazon)', ticker: 'AMZN', market: 'US', primary: 'ind_telecom_consumer', secondary: ['ind_ai_server', 'ind_networking'], fin: '美股 AWS 雲端算力、Fire TV 串流與 Echo／Ring／eero 智慧家庭巨頭', notes: '智慧家庭終端（Matter／BLE／Wi-Fi IoT）與 Fire TV 影音生態採用瑞昱 Ameba IoT 與多媒體／Wi-Fi 晶片；AWS 雲端 AI 伺服器與交換器由緯穎、世芯-KY、智邦供應。' },
    { id: 'co_googl', name: 'Google (Alphabet)', ticker: 'GOOGL', market: 'US', primary: 'ind_telecom_consumer', secondary: ['ind_ai_server', 'ind_networking'], fin: '美股 Google TV 影音平台、Nest 智慧家庭與雲端 AI 基礎設施巨頭', notes: '瑞昱 RTD 系列邊緣 AI 機上盒與智慧電視 SoC 官方完整支援 Google TV／Android TV 認證生態，並以 Ameba Matter 晶片切入 Nest 智慧家庭；資料中心串接廣達／智邦。' },
  ],

  lines: [
    // Power Grid
    { id: 'pl_fortune_tx', company: 'co_fortune', cat: 'cat_transformer', name: '特高壓 AI / 電網電力變壓器', rev: '外銷美國高毛利' },
    { id: 'pl_chem_gis', company: 'co_chem', cat: 'cat_transformer', name: '345kV 特高壓 GIS 開關設備', rev: '台電市佔>80%' },
    { id: 'pl_shihlin_tx', company: 'co_shihlin', cat: 'cat_transformer', name: '高壓電力變壓器與配電盤', rev: '重電核心線' },
    { id: 'pl_teco_motor', company: 'co_teco', cat: 'cat_transformer', name: '工業馬達與資料中心機電統包', rev: '機電＋能源' },
    { id: 'pl_walsin_cable', company: 'co_walsin', cat: 'cat_cable_green', name: '高壓電纜與離岸風電海纜', rev: '資源＋電纜' },
    { id: 'pl_taya_cable', company: 'co_taya', cat: 'cat_cable_green', name: '特高壓電力電纜與儲能案場', rev: '電纜＋儲能' },
    { id: 'pl_century_wind', company: 'co_century', cat: 'cat_cable_green', name: '離岸風電水下基礎鋼構 (Jacket)', rev: '風電國產龍頭' },
    { id: 'pl_tsec_solar', company: 'co_tsec', cat: 'cat_cable_green', name: '大尺寸高效太陽能模組', rev: '台灣太陽能龍頭' },

    // Auto
    { id: 'pl_tyc_am', company: 'co_tyc', cat: 'cat_auto_parts', name: '汽車 AM 碰撞件與 OEM 鈑金', rev: '全球 AM 龍頭' },
    { id: 'pl_hulan_conn', company: 'co_hulan', cat: 'cat_auto_parts', name: '車用高壓端子與保險絲盒', rev: '車用連接器主力' },
    { id: 'pl_hota_gear', company: 'co_hota', cat: 'cat_auto_parts', name: '電動車減速齒輪箱與精密齒輪', rev: 'EV 傳動龍頭' },
    { id: 'pl_cst_tire', company: 'co_cst', cat: 'cat_auto_parts', name: '電動車低滾阻與乘用車輪胎', rev: '全球前十胎廠' },
    { id: 'pl_yulon_ev', company: 'co_yulon', cat: 'cat_ev_oem', name: '電動車 (n7) 與整車製造平台', rev: '台灣整車樞紐' },
    { id: 'pl_tsla_ev', company: 'co_tsla', cat: 'cat_us_auto_oem', name: 'SDV 電動車平台與 Optimus 人形機器人', rev: '美股電動車龍頭' },
    { id: 'pl_ford_ev', company: 'co_ford', cat: 'cat_us_auto_oem', name: '次世代電動車與車用乙太網區域架構', rev: '美股北美車廠主力' },

    // Transport & Aerospace
    { id: 'pl_evergreen_ship', company: 'co_evergreen', cat: 'cat_ocean_freight', name: '跨洲遠洋貨櫃海運船隊', rev: '全球前七航商' },
    { id: 'pl_yangming_ship', company: 'co_yangming', cat: 'cat_ocean_freight', name: '歐美幹線貨櫃海運運力', rev: '遠洋貨櫃主力' },
    { id: 'pl_wanhai_ship', company: 'co_wanhai', cat: 'cat_ocean_freight', name: '亞洲近洋與美西貨櫃航線', rev: '亞洲航線龍頭' },
    { id: 'pl_uming_bulk', company: 'co_uming', cat: 'cat_ocean_freight', name: 'Capesize 鐵礦砂散裝船隊', rev: '台灣散裝龍頭' },
    { id: 'pl_eva_cargo', company: 'co_evaair', cat: 'cat_air_aero', name: '跨太平洋科技空運與客運航網', rev: '客貨雙強' },
    { id: 'pl_cal_cargo', company: 'co_cal', cat: 'cat_air_aero', name: '747F/777F 高價值科技貨機運力', rev: '全台最大貨機隊' },
    { id: 'pl_aidc_aero', company: 'co_aidc', cat: 'cat_air_aero', name: '商用發動機機匣與國防航太結構', rev: '台灣航太龍頭' },

    // Biotech
    { id: 'pl_bora_cdmo', company: 'co_bora', cat: 'cat_pharma_cdmo', name: 'FDA 認證國際製藥 CDMO 代工', rev: '台灣最大CDMO' },
    { id: 'pl_lotus_drug', company: 'co_lotus', cat: 'cat_pharma_cdmo', name: '腫瘤與中樞神經特殊學名藥', rev: '外銷美歐主力' },
    { id: 'pl_oneness_new', company: 'co_oneness', cat: 'cat_pharma_cdmo', name: '傷口照護與免疫新藥研發', rev: '指標新藥授權' },
    { id: 'pl_tci_health', company: 'co_tci', cat: 'cat_pharma_cdmo', name: '機能保健飲品與生醫 ODM', rev: '歐美保健主力' },
    { id: 'pl_taidoc_med', company: 'co_taidoc', cat: 'cat_pharma_cdmo', name: '血糖試片與居家醫療感測器材', rev: '高毛利醫材' },

    // Financials & Leasing
    { id: 'pl_fubon_fin', company: 'co_fubon', cat: 'cat_fin_holding', name: '壽險資金與科技／基建企業聯貸', rev: '金控獲利王' },
    { id: 'pl_cathay_fin', company: 'co_cathay', cat: 'cat_fin_holding', name: '大型壽險資產與綠色能源專案融資', rev: '資產規模第一' },
    { id: 'pl_ctbc_fin', company: 'co_ctbc', cat: 'cat_fin_holding', name: '跨境台商聯貸與零售消費金流', rev: '民營銀行龍頭' },
    { id: 'pl_mega_fin', company: 'co_mega', cat: 'cat_fin_holding', name: '美元外匯清算與高科技／海運融資', rev: '外匯公股龍頭' },
    { id: 'pl_yuanta_fin', company: 'co_yuanta', cat: 'cat_fin_holding', name: '證券承銷、期貨造市與 ETF 生態', rev: '券商期貨龍頭' },
    { id: 'pl_sinopac_fin', company: 'co_sinopac', cat: 'cat_fin_holding', name: '太陽能綠電專案融資與企金', rev: '光電融資第一' },
    { id: 'pl_firstfin_fin', company: 'co_firstfin', cat: 'cat_fin_holding', name: '製造業企金聯貸與土建融資', rev: '穩健公股金控' },
    { id: 'pl_esun_fin', company: 'co_esun', cat: 'cat_fin_holding', name: '數位金融、ESG 聯貸與東協企金', rev: '財管數位標竿' },
    { id: 'pl_taishin_fin', company: 'co_taishin', cat: 'cat_fin_holding', name: '合併銀行壽險與零售收單金流', rev: '第四大金控' },
    { id: 'pl_hncb_fin', company: 'co_hncb', cat: 'cat_fin_holding', name: '製造業供應鏈融資與都更聯貸', rev: '公股企金主力' },
    { id: 'pl_kgi_fin', company: 'co_kgi', cat: 'cat_fin_holding', name: '企業併購承銷、壽險與創投直投', rev: '資本市場樞紐' },
    { id: 'pl_chailease_fin', company: 'co_chailease', cat: 'cat_fin_holding', name: '中小企業設備租賃與太陽能電廠持有', rev: '租賃＋光電雙強' },

    // Telecom & Consumer & Construction
    { id: 'pl_cht_idc', company: 'co_cht', cat: 'cat_telecom_idc', name: '5G 骨幹網路與主權 AI 算力 IDC', rev: '電信龍頭' },
    { id: 'pl_twm_idc', company: 'co_twm', cat: 'cat_telecom_idc', name: '5G 電信、企業 AI 機房與電商生態', rev: '電信＋電商' },
    { id: 'pl_fet_idc', company: 'co_fet', cat: 'cat_telecom_idc', name: '5G 企業專網與綠色 AI 資料中心', rev: '企業專網領先' },
    { id: 'pl_uni_retail', company: 'co_uni', cat: 'cat_consumer_prop', name: '民生食品製造與 7-ELEVEN 零售通路', rev: '內需消費龍頭' },
    { id: 'pl_eclat_app', company: 'co_eclat', cat: 'cat_consumer_prop', name: '國際品牌高階機能布與成衣代工', rev: '機能紡織龍頭' },
    { id: 'pl_makalot_app', company: 'co_makalot', cat: 'cat_consumer_prop', name: '全球運動與快時尚成衣代工', rev: '成衣雙雄' },
    { id: 'pl_igs_game', company: 'co_igs', cat: 'cat_consumer_prop', name: '全球線上博弈遊戲雲端授權平台', rev: '毛利率 >95%' },
    { id: 'pl_highwealth_dev', company: 'co_highwealth', cat: 'cat_consumer_prop', name: '科技廊帶住宅與商辦開發', rev: '營建推案王' },
    { id: 'pl_huaku_dev', company: 'co_huaku', cat: 'cat_consumer_prop', name: '科技園區頂級廠辦與商辦開發', rev: '高毛利商辦建商' },
    { id: 'pl_amzn_eco', company: 'co_amzn', cat: 'cat_us_cloud_eco', name: 'Fire TV / Echo / eero 智慧家庭與 AWS 算力', rev: '美股雲端＋智慧家庭' },
    { id: 'pl_googl_eco', company: 'co_googl', cat: 'cat_us_cloud_eco', name: 'Google TV 串流生態、Nest 與雲端資料中心', rev: '美股 TV OS＋AI 巨頭' },
  ],

  gens: [
    // Power Grid
    { id: 'pg_fortune_500kv', line: 'pl_fortune_tx', name: '500kV AI 資料中心特高壓變壓器', spec: 'Transformer-HV-AI', release: '2025 Q1' },
    { id: 'pg_chem_345kv', line: 'pl_chem_gis', name: '345kV 強韌電網 GIS 開關系統', spec: 'GIS-345kV', release: '量產' },
    { id: 'pg_shihlin_hv', line: 'pl_shihlin_tx', name: '高壓電力變壓器與儲能系統', spec: 'Transformer-HV-AI', release: '2025 Q1' },
    { id: 'pg_teco_idc', line: 'pl_teco_motor', name: 'AI 資料中心機電整合與重電馬達', spec: 'IDC-Power-MEP', release: '2025 Q2' },
    { id: 'pg_walsin_hv', line: 'pl_walsin_cable', name: '345kV 高壓電力電纜／海纜', spec: 'Cable-HV-345kV', release: '量產' },
    { id: 'pg_taya_hv', line: 'pl_taya_cable', name: '345kV 電力電纜與大型儲能', spec: 'Cable-HV-345kV', release: '量產' },
    { id: 'pg_century_jacket', line: 'pl_century_wind', name: '離岸風電大型水下基礎鋼構', spec: 'Wind-Jacket-Steel', release: '2025 Q1' },
    { id: 'pg_tsec_mod', line: 'pl_tsec_solar', name: 'M10/G12 高效太陽能發電模組', spec: 'Solar-Module-TW', release: '2025 Q1' },

    // Auto
    { id: 'pg_tyc_am', line: 'pl_tyc_am', name: '北美保險認證 AM 汽車碰撞鈑金', spec: 'Auto-Body-AM', release: '量產' },
    { id: 'pg_hulan_hv', line: 'pl_hulan_conn', name: 'EV 高壓端子與車用保險絲盒', spec: 'Auto-Conn-HV', release: '2025 Q1' },
    { id: 'pg_hota_ev', line: 'pl_hota_gear', name: '電動車高精密減速齒輪箱', spec: 'EV-Gearbox', release: '2025 Q1' },
    { id: 'pg_cst_ev', line: 'pl_cst_tire', name: '電動車專用低噪音耐磨輪胎', spec: 'EV-Tire-OE', release: '量產' },
    { id: 'pg_yulon_n7', line: 'pl_yulon_ev', name: '國產電動車平台與整車製造', spec: 'EV-Vehicle-TW', release: '2025 Q1' },
    { id: 'pg_tsla_sdv', line: 'pl_tsla_ev', name: 'SDV 車用區域乙太網平台與 Optimus', spec: 'EV-SDV-US', release: '2025 Q2' },
    { id: 'pg_ford_sdv', line: 'pl_ford_ev', name: '次世代電動車 ADAS 與座艙乙太網平台', spec: 'EV-SDV-US', release: '2025 Q2' },

    // Transport & Aerospace
    { id: 'pg_evergreen_24k', line: 'pl_evergreen_ship', name: '24,000 TEU 環保遠洋貨櫃運力', spec: 'Ocean-Container', release: '量產' },
    { id: 'pg_yangming_15k', line: 'pl_yangming_ship', name: '歐美幹線遠洋貨櫃運力', spec: 'Ocean-Container', release: '量產' },
    { id: 'pg_wanhai_asia', line: 'pl_wanhai_ship', name: '亞洲區間與美西貨櫃航運服務', spec: 'Ocean-Container', release: '量產' },
    { id: 'pg_uming_cape', line: 'pl_uming_bulk', name: '海岬型大宗原物料散裝海運', spec: 'Ocean-Bulk-Cape', release: '量產' },
    { id: 'pg_eva_777f', line: 'pl_eva_cargo', name: '跨太平洋 AI 伺服器空運貨機運力', spec: 'Air-Cargo-Tech', release: '量產' },
    { id: 'pg_cal_777f', line: 'pl_cal_cargo', name: '747F/777F 高科技貨運航網', spec: 'Air-Cargo-Tech', release: '量產' },
    { id: 'pg_aidc_engine', line: 'pl_aidc_aero', name: '波音／空巴發動機機匣與高教機', spec: 'Aero-Structure', release: '2025 Q1' },

    // Biotech
    { id: 'pg_bora_cdmo', line: 'pl_bora_cdmo', name: 'FDA 認證無菌針劑與口服 CDMO', spec: 'Pharma-CDMO', release: '2025 Q1' },
    { id: 'pg_lotus_onc', line: 'pl_lotus_drug', name: '高毛利血癌學名藥全球供應', spec: 'Pharma-Specialty', release: '量產' },
    { id: 'pg_oneness_dfu', line: 'pl_oneness_new', name: '速必一糖尿病足潰瘍新藥', spec: 'Pharma-NewDrug', release: '2025 Q1' },
    { id: 'pg_tci_bio', line: 'pl_tci_health', name: '國際品牌機能保健飲品 ODM', spec: 'Bio-Health-ODM', release: '量產' },
    { id: 'pg_taidoc_cgm', line: 'pl_taidoc_med', name: '居家醫療血糖與生醫檢測系統', spec: 'MedDevice-Diag', release: '量產' },

    // Financials & Leasing
    { id: 'pg_fubon_syn', line: 'pl_fubon_fin', name: 'AI 基建與高科技大型企業聯貸', spec: 'Fin-Corp-Syndicate', release: '常態營運' },
    { id: 'pg_cathay_green', line: 'pl_cathay_fin', name: '離岸風電與永續綠能專案融資', spec: 'Fin-Green-Project', release: '常態營運' },
    { id: 'pg_ctbc_cross', line: 'pl_ctbc_fin', name: '跨境企金聯貸與信用卡消費金流', spec: 'Fin-Corp-Syndicate', release: '常態營運' },
    { id: 'pg_mega_fx', line: 'pl_mega_fin', name: '美元外匯清算與科技出口聯貸', spec: 'Fin-Corp-Syndicate', release: '常態營運' },
    { id: 'pg_yuanta_cap', line: 'pl_yuanta_fin', name: '資本市場籌資、ETF 與期貨造市', spec: 'Fin-Capital-Mkt', release: '常態營運' },
    { id: 'pg_sinopac_pv', line: 'pl_sinopac_fin', name: '太陽能光電案場融資專案', spec: 'Fin-Green-Project', release: '常態營運' },
    { id: 'pg_firstfin_loan', line: 'pl_firstfin_fin', name: '企金與商辦土建融資方案', spec: 'Fin-Prop-Loan', release: '常態營運' },
    { id: 'pg_esun_esg', line: 'pl_esun_fin', name: 'ESG 永續績效連結聯貸與收單', spec: 'Fin-Corp-Syndicate', release: '常態營運' },
    { id: 'pg_taishin_pay', line: 'pl_taishin_fin', name: '零售消費金流收單與企業融資', spec: 'Fin-Retail-Pay', release: '常態營運' },
    { id: 'pg_hncb_loan', line: 'pl_hncb_fin', name: '製造業聯貸與都更建築融資', spec: 'Fin-Prop-Loan', release: '常態營運' },
    { id: 'pg_kgi_ib', line: 'pl_kgi_fin', name: '產業併購財顧與公司債承銷', spec: 'Fin-Capital-Mkt', release: '常態營運' },
    { id: 'pg_chailease_pv', line: 'pl_chailease_fin', name: '企業機台租賃與屋頂太陽能電廠', spec: 'Fin-Green-Project', release: '常態營運' },

    // Telecom & Consumer & Construction
    { id: 'pg_cht_ai_idc', line: 'pl_cht_idc', name: '主權 AI 算力資料中心與 5G 骨幹', spec: 'Telco-AI-IDC', release: '2025 Q2' },
    { id: 'pg_twm_ai_idc', line: 'pl_twm_idc', name: '企業 AI 雲端機房與 5G 電信', spec: 'Telco-AI-IDC', release: '2025 Q2' },
    { id: 'pg_fet_ai_idc', line: 'pl_fet_idc', name: '綠色 AI IDC 與 5G 企業專網', spec: 'Telco-AI-IDC', release: '2025 Q2' },
    { id: 'pg_uni_711', line: 'pl_uni_retail', name: '全台食品產銷與智慧零售通路', spec: 'Retail-FMCG', release: '常態營運' },
    { id: 'pg_eclat_func', line: 'pl_eclat_app', name: '高階運動彈性機能成衣', spec: 'Textile-Func', release: '量產' },
    { id: 'pg_makalot_app', line: 'pl_makalot_app', name: '品牌運動與快時尚機能服飾', spec: 'Textile-Func', release: '量產' },
    { id: 'pg_igs_cloud', line: 'pl_igs_game', name: '歐美東南亞雲端遊戲授權平台', spec: 'Gaming-Cloud-IP', release: '常態營運' },
    { id: 'pg_highwealth_prj', line: 'pl_highwealth_dev', name: '全台科技園區商辦與大型建案', spec: 'Prop-Dev-TW', release: '常態營運' },
    { id: 'pg_huaku_off', line: 'pl_huaku_dev', name: '北台灣科技總部頂級商辦', spec: 'Prop-Dev-TW', release: '常態營運' },
    { id: 'pg_amzn_devices', line: 'pl_amzn_eco', name: 'Fire TV / Echo / eero 智慧家庭與 AWS', spec: 'US-SmartHome-Cloud', release: '2025 Q2' },
    { id: 'pg_googl_tv_nest', line: 'pl_googl_eco', name: 'Google TV 認證生態、Nest 與雲端 AI', spec: 'US-SmartHome-Cloud', release: '2025 Q2' },
  ],

  edges: [
    // --- Power Grid & Renewables chain (Materials / Semi -> Power Grid) ---
    { id: 'e_walsin_fortune', from: 'pg_walsin_hv', to: 'pg_fortune_500kv', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '重電電纜材料鏈' },
    { id: 'e_taya_shihlin', from: 'pg_taya_hv', to: 'pg_shihlin_hv', role: 'primary', share: 50, diff: 'medium', qual: 4, source: '重電漆包線電纜' },
    { id: 'e_walsin_chem', from: 'pg_walsin_hv', to: 'pg_chem_345kv', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '強韌電網配套' },
    { id: 'e_csc_century', from: 'pg_csc_plate', to: 'pg_century_jacket', role: 'sole', share: 80, diff: 'high', qual: 6, source: '離岸風電鋼板國產化' },
    { id: 'e_fpc_tsec', from: 'pg_fpc_eva', to: 'pg_tsec_mod', role: 'primary', share: 55, diff: 'medium', qual: 3, source: '太陽能封裝膜料' },
    { id: 'e_sas_tsec', from: 'pg_sas_cell', to: 'pg_tsec_mod', role: 'primary', share: 50, diff: 'medium', qual: 4, source: '太陽能電池鏈' },

    // --- Automotive chain (Materials / Semi / PCB / Passive / Opto / AI-Server Connectors -> Auto) ---
    { id: 'e_csc_tyc', from: 'pg_csc_plate', to: 'pg_tyc_am', role: 'primary', share: 65, diff: 'medium', qual: 3, source: '車用鈑金鋼材' },
    { id: 'e_chinpoon_yulon', from: 'pg_chinpoon_auto', to: 'pg_yulon_n7', role: 'primary', share: 55, diff: 'high', qual: 9, source: '車規控制板 PCB' },
    { id: 'e_panjit_yulon', from: 'pg_panjit_sic', to: 'pg_yulon_n7', role: 'primary', share: 45, diff: 'high', qual: 9, source: '車用功率元件' },
    { id: 'e_winbond_yulon', from: 'pg_winbond_cube', to: 'pg_yulon_n7', role: 'primary', share: 50, diff: 'medium', qual: 6, source: '車用 NOR Flash' },
    { id: 'e_mxic_yulon', from: 'pg_mxic_nor', to: 'pg_yulon_n7', role: 'secondary', share: 40, diff: 'medium', qual: 6, source: '車用 NOR 二供' },
    { id: 'e_yageo_yulon', from: 'pg_yageo_ai', to: 'pg_yulon_n7', role: 'primary', share: 55, diff: 'medium', qual: 6, source: '車規 MLCC' },
    { id: 'e_auo_yulon', from: 'pg_auo_cockpit', to: 'pg_yulon_n7', role: 'primary', share: 65, diff: 'high', qual: 9, source: '智慧座艙面板' },
    { id: 'e_asiaopt_yulon', from: 'pg_asiaopt_adas', to: 'pg_yulon_n7', role: 'primary', share: 60, diff: 'high', qual: 9, source: 'ADAS 車載鏡頭' },
    { id: 'e_bizlink_yulon', from: 'pg_bizlink_aec', to: 'pg_yulon_n7', role: 'primary', share: 50, diff: 'high', qual: 9, source: '電動車高壓線束' },
    { id: 'e_hulan_yulon', from: 'pg_hulan_hv', to: 'pg_yulon_n7', role: 'primary', share: 60, diff: 'medium', qual: 6, source: '車用端子連接器' },
    { id: 'e_hota_yulon', from: 'pg_hota_ev', to: 'pg_yulon_n7', role: 'primary', share: 65, diff: 'high', qual: 9, source: '電動車減速齒輪' },
    { id: 'e_cst_yulon', from: 'pg_cst_ev', to: 'pg_yulon_n7', role: 'primary', share: 60, diff: 'low', qual: 3, source: '原廠 OE 配胎' },
    // Realtek Automotive Ethernet & Taiwan EV chain -> Yulon / US Auto OEMs (Tesla, Ford)
    { id: 'e_realtek_yulon', from: 'pg_realtek_auto_t1', to: 'pg_yulon_n7', role: 'primary', share: 55, diff: 'high', qual: 12, source: '車用 1G/2.5GBASE-T1 乙太網 PHY' },
    { id: 'e_realtek_tsla_auto', from: 'pg_realtek_auto_asild', to: 'pg_tsla_sdv', status: 'qualification', role: 'secondary', share: 30, diff: 'high', qual: 12, conf: 'likely', source: 'SDV 車用 ASIL-D 乙太網與機器人 TSN 生態' },
    { id: 'e_realtek_ford_auto', from: 'pg_realtek_auto_t1', to: 'pg_ford_sdv', role: 'primary', share: 45, diff: 'high', qual: 12, source: '北美車廠 SDV 車用乙太網 PHY' },
    { id: 'e_realtek_ford_asild', from: 'pg_realtek_auto_asild', to: 'pg_ford_sdv', status: 'qualification', role: 'secondary', share: 35, diff: 'high', qual: 12, conf: 'likely', source: '車規 ASIL-D 區域乙太網交換晶片' },
    { id: 'e_hota_tsla', from: 'pg_hota_ev', to: 'pg_tsla_sdv', role: 'primary', share: 55, diff: 'high', qual: 9, source: '美系電動車減速齒輪主力' },
    { id: 'e_bizlink_tsla', from: 'pg_bizlink_aec', to: 'pg_tsla_sdv', role: 'primary', share: 50, diff: 'high', qual: 9, source: '電動車高壓與資料線束' },
    { id: 'e_asiaopt_tsla', from: 'pg_asiaopt_adas', to: 'pg_tsla_sdv', role: 'primary', share: 50, diff: 'high', qual: 9, source: '車載 ADAS 玻璃鏡頭' },
    { id: 'e_hulan_ford', from: 'pg_hulan_hv', to: 'pg_ford_sdv', role: 'secondary', share: 35, diff: 'medium', qual: 6, source: '車用端子與高壓連接器' },

    // --- Transport & Aerospace (Materials + AI Server -> Shipping / Aviation / Aerospace) ---
    { id: 'e_gm_aidc', from: 'pg_gm_aero', to: 'pg_aidc_engine', role: 'sole', share: 75, diff: 'critical', qual: 12, source: '航太認證合金鋼' },
    { id: 'e_foxconn_eva', from: 'pg_foxconn_gb200', to: 'pg_eva_777f', role: 'primary', share: 55, diff: 'low', qual: 1, source: 'AI 伺服器跨洲空運急單' },
    { id: 'e_quanta_cal', from: 'pg_quanta_gb200', to: 'pg_cal_777f', role: 'primary', share: 55, diff: 'low', qual: 1, source: 'AI 伺服器跨洲空運急單' },
    { id: 'e_tcs_evergreen', from: 'pg_tcs_alu', to: 'pg_evergreen_24k', role: 'primary', share: 50, diff: 'low', qual: 1, source: '跨太平洋工業貨櫃出口' },
    { id: 'e_fpc_wanhai', from: 'pg_fpc_eva', to: 'pg_wanhai_asia', role: 'primary', share: 50, diff: 'low', qual: 1, source: '亞洲區間石化塑化貨櫃' },
    { id: 'e_csc_uming', from: 'pg_csc_plate', to: 'pg_uming_cape', role: 'primary', share: 60, diff: 'low', qual: 1, source: '鋼鐵原物料散裝航運合作' },

    // --- Biotech internal CDMO / Pharma chain ---
    { id: 'e_bora_lotus', from: 'pg_bora_cdmo', to: 'pg_lotus_onc', role: 'primary', share: 45, diff: 'high', qual: 12, source: '國際製藥 CDMO 委外製造' },
    { id: 'e_bora_oneness', from: 'pg_bora_cdmo', to: 'pg_oneness_dfu', status: 'qualification', role: 'backup', share: 30, diff: 'high', qual: 12, source: '新藥商業化量產合作' },

    // --- Telecom AI IDC & Consumer & Construction & Finance (Cross-industry convergence!) ---
    // Power Grid + Networking + AI Servers -> Telecom AI IDC
    { id: 'e_fortune_cht', from: 'pg_fortune_500kv', to: 'pg_cht_ai_idc', role: 'primary', share: 65, diff: 'critical', qual: 12, source: 'AI IDC 變壓器電力基建' },
    { id: 'e_shihlin_twm', from: 'pg_shihlin_hv', to: 'pg_twm_ai_idc', role: 'primary', share: 55, diff: 'high', qual: 9, source: '資料中心高壓配電' },
    { id: 'e_teco_fet', from: 'pg_teco_idc', to: 'pg_fet_ai_idc', role: 'primary', share: 60, diff: 'high', qual: 6, source: 'AI 機房機電統包' },
    { id: 'e_accton_cht', from: 'pg_accton_800g', to: 'pg_cht_ai_idc', role: 'primary', share: 60, diff: 'high', qual: 6, source: '電信 AI 算力骨幹交換器' },
    { id: 'e_wnc_twm', from: 'pg_wnc_leo', to: 'pg_twm_ai_idc', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '5G / Wi-Fi 7 電信設備' },
    { id: 'e_sercomm_fet', from: 'pg_sercomm_wifi7', to: 'pg_fet_ai_idc', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '電信寬頻閘道器' },
    { id: 'e_gigabyte_cht', from: 'pg_gigabyte_gb200', to: 'pg_cht_ai_idc', role: 'primary', share: 50, diff: 'medium', qual: 4, source: '主權 AI 算力機櫃部署' },
    { id: 'e_asus_twm', from: 'pg_asus_gb200', to: 'pg_twm_ai_idc', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '企業 AI 雲端算力合作' },
    { id: 'e_cht_igs', from: 'pg_cht_ai_idc', to: 'pg_igs_cloud', role: 'primary', share: 60, diff: 'low', qual: 2, source: '遊戲平台雲端機房骨幹' },

    // Realtek Multimedia & Edge AI IoT + Taiwan AI/Networking -> US Cloud / Smart Home Ecosystems
    { id: 'e_realtek_amzn_iot', from: 'pg_realtek_wifi8_iot', to: 'pg_amzn_devices', role: 'primary', share: 45, diff: 'medium', qual: 6, source: 'Ameba IoT／Matter 供應 Echo／Ring 生態' },
    { id: 'e_realtek_amzn_tv', from: 'pg_realtek_tv_disp', to: 'pg_amzn_devices', role: 'secondary', share: 35, diff: 'medium', qual: 6, source: 'Fire TV 智慧電視與串流顯示晶片' },
    { id: 'e_realtek_googl_tv', from: 'pg_realtek_tv_disp', to: 'pg_googl_tv_nest', role: 'primary', share: 55, diff: 'medium', qual: 6, source: 'Google TV／Android TV 官方認證 RTD 邊緣 AI SoC' },
    { id: 'e_realtek_googl_iot', from: 'pg_realtek_wifi8_iot', to: 'pg_googl_tv_nest', role: 'primary', share: 45, diff: 'medium', qual: 6, source: 'Matter over Thread／Ameba IoT 供應 Nest 生態' },
    { id: 'e_alchip_amzn', from: 'pg_alchip_t3', to: 'pg_amzn_devices', role: 'primary', share: 75, diff: 'critical', qual: 12, source: 'AWS Trainium 客製化 AI ASIC 設計' },
    { id: 'e_wiwynn_amzn', from: 'pg_wiwynn_gb200', to: 'pg_amzn_devices', role: 'primary', share: 55, diff: 'high', qual: 6, source: 'AWS 雲端 AI 伺服器整機櫃' },
    { id: 'e_accton_amzn', from: 'pg_accton_800g', to: 'pg_amzn_devices', role: 'primary', share: 55, diff: 'high', qual: 6, source: 'AWS 800G 資料中心交換器' },
    { id: 'e_quanta_googl', from: 'pg_quanta_gb200', to: 'pg_googl_tv_nest', role: 'primary', share: 50, diff: 'high', qual: 6, source: 'Google 雲端 AI 伺服器機櫃' },
    { id: 'e_accton_googl', from: 'pg_accton_800g', to: 'pg_googl_tv_nest', role: 'primary', share: 45, diff: 'high', qual: 6, source: '雲端 800G 高速交換器' },

    // Materials & Opto -> Consumer, Textile & Construction
    { id: 'e_fcfa_eclat', from: 'pg_fcfa_abs', to: 'pg_eclat_func', role: 'primary', share: 55, diff: 'medium', qual: 3, source: '尼龍／化纖紡織原料' },
    { id: 'e_fcfa_makalot', from: 'pg_fcfa_abs', to: 'pg_makalot_app', role: 'primary', share: 50, diff: 'medium', qual: 3, source: '成衣化纖原料' },
    { id: 'e_eink_uni', from: 'pg_eink_color', to: 'pg_uni_711', role: 'sole', share: 85, diff: 'high', qual: 6, source: '智慧零售電子貨架標籤 (ESL)' },
    { id: 'e_tcc_highwealth', from: 'pg_tcc_lowc', to: 'pg_highwealth_prj', role: 'primary', share: 60, diff: 'low', qual: 2, source: '低碳水泥建材供應' },
    { id: 'e_tcc_huaku', from: 'pg_tcc_lowc', to: 'pg_huaku_off', role: 'primary', share: 60, diff: 'low', qual: 2, source: '商辦建案水泥供應' },

    // Power Grid Renewables -> Green Finance / Leasing (All within or into ind_fin_consumer — zero cycles!)
    { id: 'e_century_cathay', from: 'pg_century_jacket', to: 'pg_cathay_green', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '離岸風電專案融資標的' },
    { id: 'e_tsec_sinopac', from: 'pg_tsec_mod', to: 'pg_sinopac_pv', role: 'primary', share: 55, diff: 'medium', qual: 3, source: '太陽能光電案場融資' },
    { id: 'e_tsec_chailease', from: 'pg_tsec_mod', to: 'pg_chailease_pv', role: 'primary', share: 60, diff: 'medium', qual: 3, source: '中租自建太陽能電廠採購' },

    // Financial Holdings internal funding links to Telecom / Retail / Construction (inside ind_fin_consumer)
    { id: 'e_fubon_twm', from: 'pg_fubon_syn', to: 'pg_twm_ai_idc', role: 'primary', share: 70, diff: 'low', qual: 2, source: '富邦集團金融與電信綜效' },
    { id: 'e_ctbc_uni', from: 'pg_ctbc_cross', to: 'pg_uni_711', role: 'primary', share: 55, diff: 'low', qual: 2, source: '零售消費金流與收單合作' },
    { id: 'e_taishin_uni', from: 'pg_taishin_pay', to: 'pg_uni_711', role: 'secondary', share: 40, diff: 'low', qual: 2, source: '超商消費金流收單' },
    { id: 'e_firstfin_highwealth', from: 'pg_firstfin_loan', to: 'pg_highwealth_prj', role: 'primary', share: 50, diff: 'low', qual: 2, source: '公股土建融資聯貸' },
    { id: 'e_hncb_huaku', from: 'pg_hncb_loan', to: 'pg_huaku_off', role: 'primary', share: 50, diff: 'low', qual: 2, source: '商辦專案聯貸融資' },
  ],
};
