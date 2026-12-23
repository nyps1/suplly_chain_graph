import type { SeedBundle } from './types.ts';

/**
 * Part 1: Raw Materials / Petrochemicals / Metals / Glass / Copper Foil
 * + Semiconductor (Wafer, Equipment/Testing, Foundry/OSAT, IC Design/ASIC, Memory, Compound)
 * + PCB / CCL / ABF Substrates
 * + Passive Components
 */
export const part1TechMaterials: SeedBundle = {
  industries: [
    // 1. Petrochemical, Steel & Basic Materials (Upstream Column 0)
    { id: 'ind_materials', name: '塑化、鋼鐵與基礎原物料', parent: null, color: '#5B6270', desc: '石化烯烴樹脂、特用化學、鋼鐵、航太特殊鋼與水泥建材', order: 1 },
    { id: 'ind_petrochem', name: '石化與特用化學', parent: 'ind_materials', color: '#5B6270', desc: '輕油裂解、環氧樹脂、塑化原料與電子特化乾膜', order: 1 },
    { id: 'ind_steel_cement', name: '鋼鐵與水泥建材', parent: 'ind_materials', color: '#6E7582', desc: '鋼板、特殊合金鋼、不鏽鋼通路與水泥基礎材料', order: 2 },

    // 2. Semiconductor (Full Taiwan Chain)
    { id: 'ind_semi', name: '半導體', parent: null, color: '#2B5B84', desc: '矽晶圓、廠務設備測試、晶圓代工與先進封測、IC設計/ASIC、記憶體與化合物半導體', order: 2 },
    { id: 'ind_semi_equip', name: '矽晶圓、廠務與測試介面', parent: 'ind_semi', color: '#254E70', desc: '12吋矽晶圓、無塵室廠務、EUV光罩盒、探針卡與量測設備', order: 1 },
    { id: 'ind_foundry', name: '晶圓代工與封測 (OSAT)', parent: 'ind_semi', color: '#2B5B84', desc: '先進／成熟製程晶圓代工、CoWoS封裝與晶片測試', order: 2 },
    { id: 'ind_memory', name: '記憶體與控制 IC', parent: 'ind_semi', color: '#336B99', desc: 'DRAM、NOR/NAND Flash、SSD主控晶片與記憶體模組', order: 3 },
    { id: 'ind_compound', name: '化合物半導體與功率元件', parent: 'ind_semi', color: '#3F79A8', desc: '砷化鎵磊晶/PA代工、碳化矽與功率二極體/MOSFET', order: 4 },
    { id: 'ind_ic_design', name: 'IC 設計、ASIC 與通路', parent: 'ind_semi', color: '#4A89BD', desc: 'AI GPU/ASIC、手機SoC、BMC、驅動/網通IC與半導體通路', order: 5 },

    // 3. PCB, CCL & ABF Substrates
    { id: 'ind_pcb_mat', name: 'PCB、CCL 與 ABF 載板', parent: null, color: '#2E6F65', desc: '上游Low-Dk玻纖布與高頻銅箔 → CCL銅箔基板 → ABF載板與AI高階多層板', order: 3 },
    { id: 'ind_pcb_upstream', name: '玻纖布與高頻銅箔', parent: 'ind_pcb_mat', color: '#245951', desc: '電子級Low-Dk玻纖布與HVLP3/4高頻高速電解銅箔', order: 1 },
    { id: 'ind_ccl', name: '銅箔基板 (CCL)', parent: 'ind_pcb_mat', color: '#2E6F65', desc: '低損耗 M7 / M8 / M9 高頻高速基板與軟板材料', order: 2 },
    { id: 'ind_pcb', name: 'ABF 載板與高階 PCB', parent: 'ind_pcb_mat', color: '#3D877B', desc: '高層數ABF封裝載板、AI伺服器主板、HDI與車用板', order: 3 },

    // 4. Passive Components
    { id: 'ind_passive', name: '被動元件與石英元件', parent: null, color: '#3E6B5C', desc: 'MLCC積層陶瓷電容、晶片電阻、電感與石英頻率元件（跨AI/車用/網通）', order: 4 },
  ],

  categories: [
    // Materials
    { id: 'cat_olefin', name: '石化上游烯烴與基礎原料', stage: 'material', desc: '乙烯、丙烯、苯等石化上游原料' },
    { id: 'cat_resin_chem', name: '電子樹脂／塑化與電子特化', stage: 'material', desc: 'CCL用環氧樹脂、工程塑膠與PCB乾膜光阻' },
    { id: 'cat_steel', name: '鋼材與航太特殊合金鋼', stage: 'material', desc: '風電鋼構板材、工具機／航太高強度合金鋼與鋁不鏽鋼' },
    { id: 'cat_cement', name: '水泥與低碳建材', stage: 'material', desc: '基礎建設、廠房與營建水泥原料' },

    // Semiconductor
    { id: 'cat_si_wafer', name: '半導體矽晶圓 (8/12吋)', stage: 'material', desc: '晶圓製造必備上游單晶矽晶圓與再生晶圓' },
    { id: 'cat_fab_facility', name: '半導體無塵室廠務與耗材', stage: 'equipment', desc: '先進晶圓廠MEP無塵室工程、EUV光罩盒與CMP鑽石碟' },
    { id: 'cat_semi_test_eq', name: '半導體測試設備與探針卡', stage: 'equipment', desc: 'SLT/ATE測試設備、垂直探針卡與高階測試載板' },
    { id: 'cat_wafer', name: '邏輯晶圓代工 (先進／成熟)', stage: 'component', desc: '3nm/4nm先進製程與28nm/40nm特殊成熟製程' },
    { id: 'cat_adv_pkg', name: '先進封裝與晶片測試 (OSAT)', stage: 'component', desc: 'CoWoS/FoCoS 2.5D封裝、AI晶片FT/CP測試與記憶體封測' },
    { id: 'cat_dram_flash', name: '記憶體晶圓 (DRAM/Flash)', stage: 'component', desc: 'DDR4/DDR5、客製化HBM/Cube與NOR/SLC NAND' },
    { id: 'cat_mem_ctrl', name: '記憶體控制 IC 與模組', stage: 'module', desc: 'Enterprise SSD控制IC與AI伺服器記憶體模組' },
    { id: 'cat_compound_epi', name: '化合物磊晶片 (GaAs/SiC)', stage: 'material', desc: '射頻PA與光通訊用砷化鎵／磷化銦磊晶片' },
    { id: 'cat_compound_pa', name: 'PA 晶圓代工與功率元件', stage: 'component', desc: 'Wi-Fi 7/5G PA代工與車用／電源功率二極體MOSFET' },
    { id: 'cat_ai_gpu', name: 'AI 加速器 GPU / ASIC 設計', stage: 'component', desc: '資料中心AI訓練GPU與雲端CSP客製化ASIC晶片' },
    { id: 'cat_robot_soc', name: '機器人邊緣 AI 運算平台', stage: 'component', desc: '人形與協作機器人專用物理AI主運算晶片' },
    { id: 'cat_switch_ic', name: '高速交換器／網通／BMC 晶片', stage: 'component', desc: '51.2T/102.4T交換晶片、伺服器BMC與乙太網/Wi-Fi IC' },
    { id: 'cat_consumer_ic', name: '手機 SoC／顯示驅動／高速傳輸 IC', stage: 'component', desc: '旗艦手機AP、OLED DDIC、PCIe/USB4控制IC與矽智財IP' },
    { id: 'cat_ic_dist', name: '半導體零組件通路代理', stage: 'module', desc: '跨國IC代理分銷與供應鏈倉儲調度' },

    // PCB / CCL / ABF
    { id: 'cat_fiberglass', name: '電子級 Low-Dk 玻纖布', stage: 'material', desc: 'AI伺服器M7/M8/M9高速CCL關鍵低介電玻纖布' },
    { id: 'cat_copper_foil', name: '高頻高速電解銅箔 (HVLP)', stage: 'material', desc: 'AI伺服器高速低損耗HVLP3/4銅箔' },
    { id: 'cat_ccl', name: '高頻高速銅箔基板 (CCL)', stage: 'material', desc: 'Ultra Low Loss 等級 M7 / M8 / M9 基板與FCCL軟板材料' },
    { id: 'cat_abf_sub', name: 'ABF / BT 高階封裝載板', stage: 'component', desc: 'AI GPU / ASIC / 交換晶片必備高層數ABF載板' },
    { id: 'cat_server_pcb', name: '高階多層 PCB (伺服器／HDI／車用)', stage: 'component', desc: 'AI伺服器主板、800G交換器板、低軌衛星HDI與車用板' },

    // Passive
    { id: 'cat_mlcc', name: '被動元件 (MLCC／電阻／電感)', stage: 'component', desc: '高容高壓AI伺服器與車規MLCC、晶片電阻與鉭質電容' },
    { id: 'cat_crystal', name: '石英頻率元件 (OSC/TCXO)', stage: 'component', desc: '網通、AI伺服器與車用高精度時脈石英振盪器' },
  ],

  companies: [
    // --- Petrochemical & Steel ---
    { id: 'co_fpcc', name: '台塑化', ticker: '6505.TW', primary: 'ind_petrochem', secondary: ['ind_materials'], fin: '台灣最大民營煉油與輕油裂解龍頭（精選標的）', notes: '供應台塑、南亞、台化上游乙烯／丙烯／芳香烴原料。' },
    { id: 'co_fpc', name: '台塑', ticker: '1301.TW', primary: 'ind_petrochem', secondary: ['ind_materials'], fin: 'PVC/PE/EVA與碳纖維大廠（精選標的）', notes: '受油價與中國產能循環影響，並供應太陽能封裝EVA與工業塑膠。' },
    { id: 'co_fcfa', name: '台化', ticker: '1326.TW', primary: 'ind_petrochem', secondary: ['ind_materials'], fin: '芳香烴、PTA、ABS與尼龍纖維大廠（精選標的）', notes: '上游接台塑化，下游供應紡織化纖（儒鴻/聚陽）與機殼ABS塑膠。' },
    { id: 'co_nanya_p', name: '南亞', ticker: '1303.TW', primary: 'ind_petrochem', secondary: ['ind_pcb_mat', 'ind_materials'], fin: '塑化＋電子材料（玻纖布／銅箔／環氧樹脂／CCL）垂直整合龍頭，均額逾200億', notes: '同時為台塑集團與電子材料關鍵樞紐，跨界直供CCL與南電ABF載板。' },
    { id: 'co_eternal', name: '長興', ticker: '1717.TW', primary: 'ind_petrochem', secondary: ['ind_pcb_mat', 'ind_semi'], fin: '全球最大乾膜光阻與合成樹脂供應商', notes: 'PCB製程乾膜光阻與先進封裝液態封裝材料(MUF)關鍵特化廠。' },
    { id: 'co_csc', name: '中鋼', ticker: '2002.TW', primary: 'ind_steel_cement', secondary: ['ind_power_grid', 'ind_auto'], fin: '台灣最大一貫作業鋼廠，供應風電水下基礎鋼板與車用電磁鋼片', notes: '供應世紀鋼離岸風電鋼板、東陽/汽車鈑金與工具機結構鋼材。' },
    { id: 'co_tcs', name: '大成鋼', ticker: '2027.TW', primary: 'ind_steel_cement', secondary: ['ind_materials'], fin: '美國最大不鏽鋼與工業鋁捲板通路商', notes: '受惠美國製造與基建拉貨之工業金屬通路龍頭。' },
    { id: 'co_gm', name: '榮剛', ticker: '5009.TW', primary: 'ind_steel_cement', secondary: ['ind_transport', 'ind_robotics'], fin: '台灣特殊合金鋼龍頭，切入航太、軍工與能源用鋼', notes: '供應漢翔航太結構件與高階工具機／發電機特殊合金鋼。' },
    { id: 'co_tcc', name: '台泥', ticker: '1101.TW', primary: 'ind_steel_cement', secondary: ['ind_power_grid'], fin: '兩岸／歐洲低碳水泥＋儲能電池(三元能源)雙軌轉型', notes: '傳統營建水泥與大型儲能案場並進。' },

    // --- Semiconductor: Silicon Wafer, Facility & Testing ---
    { id: 'co_gwc', name: '環球晶', ticker: '6488.TW', primary: 'ind_semi_equip', secondary: ['ind_semi'], fin: '全球前三大半導體矽晶圓廠，12吋與SiC晶圓並進（精選標的）', notes: '台積電與聯電核心12吋矽晶圓一供。' },
    { id: 'co_sas', name: '中美晶', ticker: '5483.TW', primary: 'ind_semi_equip', secondary: ['ind_power_grid'], fin: '環球晶母公司，兼具太陽能電池與綠電布局', notes: '跨半導體矽晶圓控股與再生能源售電。' },
    { id: 'co_waferw', name: '合晶', ticker: '6182.TW', primary: 'ind_semi_equip', secondary: ['ind_auto'], fin: '全球前三大車用重摻矽晶圓廠（精選標的）', notes: '供應功率元件與成熟製程晶圓代工，為環球晶8吋/車用矽晶圓同品類對照廠。' },
    { id: 'co_kinik', name: '中砂', ticker: '1560.TW', primary: 'ind_semi_equip', secondary: ['ind_semi'], fin: '先進製程3nm/2nm CMP鑽石碟與再生晶圓主力', notes: '台積電先進製程高市佔鑽石碟耗材供應商。' },
    { id: 'co_gudeng', name: '家登', ticker: '3680.TW', primary: 'ind_semi_equip', secondary: ['ind_semi'], fin: '全球EUV光罩傳送盒(EUV Pod)高市佔獨供等級夥伴', notes: '先進製程EUV光罩載具與FOUP晶圓載具龍頭。' },
    { id: 'co_uis', name: '漢唐', ticker: '2404.TW', primary: 'ind_semi_equip', secondary: ['ind_semi'], fin: '台積電海內外晶圓廠無塵室廠務工程最大主力（精選標的）', notes: '承接台積電先進製程與CoWoS擴廠無塵室工程。' },
    { id: 'co_lk', name: '亞翔', ticker: '6139.TW', primary: 'ind_semi_equip', secondary: ['ind_semi'], fin: '半導體無塵室與統包工程大廠（精選標的）', notes: '聯電與新加坡／台灣晶圓廠廠務主力，與漢唐同屬無塵室廠務環節替代廠。' },
    { id: 'co_chroma', name: '致茂', ticker: '2360.TW', primary: 'ind_semi_equip', secondary: ['ind_ai_server', 'ind_auto'], fin: 'AI GPU SLT系統級測試設備與電動車量測龍頭（精選標的）', notes: 'NVIDIA GPU與AI伺服器電源測試設備獨佔級主力。' },
    { id: 'co_mpi', name: '旺矽', ticker: '6223.TW', primary: 'ind_semi_equip', secondary: ['ind_ai_server'], fin: '全球前五大探針卡廠，AI GPU/ASIC VPC與MEMS探針卡主力', notes: '直接受惠NVIDIA與CSP自研ASIC晶片測試需求大增。' },
    { id: 'co_chpt', name: '精測', ticker: '6510.TW', primary: 'ind_semi_equip', secondary: ['ind_ai_server'], fin: '高階AP/AI晶片測試載板與MEMS探針卡（精選標的）', notes: '與旺矽同屬高階測試介面環節，可作同規格探針卡替代廠。' },
    { id: 'co_honjing', name: '鴻勁', ticker: '7769.TW', primary: 'ind_semi_equip', secondary: ['ind_ai_server'], fin: 'AI晶片高瓦數主動溫控(ATC)分選機(Handler)全球龍頭', notes: 'AI GPU/ASIC封測必備主動溫控測試分選設備獨供級大廠。' },

    // --- Semiconductor: Foundry & OSAT ---
    { id: 'co_tsmc', name: '台積電', ticker: '2330.TW', primary: 'ind_foundry', secondary: ['ind_ai_server', 'ind_networking', 'ind_robotics'], fin: 'HPC占比>52%，毛利率56%~58%，3nm/4nm與CoWoS-L全球獨霸（精選標的）', notes: 'CoWoS-L為Blackwell/Rubin核心單點瓶頸，橫跨AI、網通、手機與機器人。' },
    { id: 'co_umc', name: '聯電', ticker: '2303.TW', primary: 'ind_foundry', secondary: ['ind_auto', 'ind_opto'], fin: '22/28nm特殊製程晶圓代工主力，高配息穩健（精選標的）', notes: '供應OLED驅動IC(聯詠)、網通IC(瑞昱)與車用MCU成熟製程。' },
    { id: 'co_vis', name: '世界', ticker: '5347.TW', primary: 'ind_foundry', secondary: ['ind_auto'], fin: '8吋電源管理IC(PMIC)與DDIC代工大廠，台積電轉投資', notes: '與聯電同屬特殊成熟製程晶圓代工陣營。' },
    { id: 'co_psmc', name: '力積電', ticker: '6770.TW', primary: 'ind_foundry', secondary: ['ind_memory'], fin: '記憶體與邏輯雙軌代工，佈局3D堆疊中介層（精選標的）', notes: '切入WoW 3D堆疊與特殊DRAM代工。' },
    { id: 'co_ase', name: '日月光投控', ticker: '3711.TW', primary: 'ind_foundry', secondary: ['ind_ai_server'], fin: '全球最大OSAT封測龍頭，FoCoS先進封裝倍增（精選標的）', notes: '承接CoWoS外溢oS後段封裝與高階晶片封測。' },
    { id: 'co_kyec', name: '京元電子', ticker: '2449.TW', primary: 'ind_foundry', secondary: ['ind_ai_server'], fin: 'AI GPU最終測試(FT)與Burn-in主力代工廠', notes: 'NVIDIA H100/B200/Rubin晶片測試核心外包夥伴。' },
    { id: 'co_pti', name: '力成', ticker: '6239.TW', primary: 'ind_foundry', secondary: ['ind_memory'], fin: '全球最大記憶體封測廠，跨足FOPLP面板級封裝', notes: '專精DRAM/NAND與HBM相關記憶體封測。' },
    { id: 'co_xintec', name: '精材', ticker: '3374.TW', primary: 'ind_foundry', secondary: ['ind_opto'], fin: '台積電轉投資3D感測晶圓級封裝(WLCSP)與測試廠', notes: '負責CIS感測器封裝與台積電測試外包。' },

    // --- Semiconductor: Memory ---
    { id: 'co_nanya_t', name: '南亞科', ticker: '2408.TW', primary: 'ind_memory', secondary: ['ind_ai_server'], fin: '台灣最大DRAM製造廠，推進1B製程DDR5，均額逾140億', notes: '利基型與標準型DDR4/DDR5主力。' },
    { id: 'co_winbond', name: '華邦電', ticker: '2344.TW', primary: 'ind_memory', secondary: ['ind_auto', 'ind_networking'], fin: 'NOR Flash全球前二＋客製化CUBE 3D記憶體架構', notes: '網通、車用與邊緣AI裝置關鍵編碼型快閃記憶體與客製DRAM。' },
    { id: 'co_mxic', name: '旺宏', ticker: '2337.TW', primary: 'ind_memory', secondary: ['ind_auto'], fin: '高密度車規NOR Flash與ROM龍頭（精選標的）', notes: '與華邦電在車用／工業NOR Flash互為同規格替代廠。' },
    { id: 'co_phison', name: '群聯', ticker: '8299.TW', primary: 'ind_memory', secondary: ['ind_ai_server'], fin: 'NAND控制IC與企業級AI SSD(aiDAPTIV+)龍頭（精選標的）', notes: 'PCIe Gen5 SSD控制晶片直攻AI伺服器高速儲存。' },
    { id: 'co_adata', name: '威剛', ticker: '3260.TW', primary: 'ind_memory', secondary: ['ind_ai_server'], fin: '全球第二大DRAM記憶體模組與SSD品牌廠', notes: '上游採購DRAM/NAND與群聯主控，供應PC與企業伺服器模組。' },

    // --- Semiconductor: Compound & Power ---
    { id: 'co_vpec', name: '全新', ticker: '2455.TW', primary: 'ind_compound', secondary: ['ind_networking'], fin: '全球前二砷化鎵/磷化銦磊晶片廠，微電子＋光電子雙引擎', notes: '上游供應穩懋/宏捷科射頻PA磊晶，同時跨足AI 800G/1.6T光通訊接收端磊晶。' },
    { id: 'co_winsemi', name: '穩懋', ticker: '3105.TW', primary: 'ind_compound', secondary: ['ind_networking', 'ind_cpe_wifi'], fin: '全球最大砷化鎵PA晶圓代工龍頭，受惠 Wi-Fi 7 三頻 FEM/PA 與高速光通訊雷射需求，均額逾150億（精選標的）', notes: 'PQC 關聯度 ★★☆☆☆：隨 Wi-Fi 7 企業 AP／電信 CPE 升級帶動三頻 PA/FEM 用量，並涵蓋 5G 手機 PA、低軌衛星與光通訊雷射代工。' },
    { id: 'co_awsc', name: '宏捷科', ticker: '8086.TW', primary: 'ind_compound', secondary: ['ind_networking', 'ind_cpe_wifi'], fin: '全球第二大砷化鎵PA代工廠', notes: '與穩懋在Wi-Fi 7/手機PA代工環節互為同規格替代廠。' },
    { id: 'co_panjit', name: '強茂', ticker: '2481.TW', primary: 'ind_compound', secondary: ['ind_auto', 'ind_ai_server'], fin: '功率二極體、MOSFET與SiC元件大廠', notes: '切入AI伺服器電源與車用二極體供應鏈。' },

    // --- Semiconductor: IC Design, ASIC & Distribution ---
    { id: 'co_nvda', name: 'NVIDIA', ticker: 'NVDA', market: 'US', primary: 'ind_ic_design', secondary: ['ind_ai_server', 'ind_networking', 'ind_robotics'], fin: '資料中心AI GPU與Jetson物理AI平台霸主', notes: 'H100→B200→R100；Jetson Orin→Thor 跨 AI 伺服器與人形機器人。' },
    { id: 'co_avgo', name: 'Broadcom', ticker: 'AVGO', market: 'US', primary: 'ind_ic_design', secondary: ['ind_networking', 'ind_ai_server', 'ind_cybersecurity'], fin: '高速交換晶片(Tomahawk)、網通 Wi-Fi 7/PON SoC 與雲端 AI ASIC 龍頭', notes: '主導 800G/1.6T AI 叢集網路晶片，同時供應企業 Wi-Fi 7 與電信 PON/Cable 主晶片。' },
    { id: 'co_mtk', name: '聯發科', ticker: '2454.TW', primary: 'ind_ic_design', secondary: ['ind_ai_server', 'ind_auto', 'ind_networking', 'ind_cybersecurity'], fin: '全球手機SoC與 Filogic Wi-Fi 7/8 網通主晶片龍頭，跨足雲端AI ASIC與5G FWA，均額逾500億', notes: 'PQC 關聯度 ★★★☆☆（盒子裡的高速網通主晶片）：Filogic Wi-Fi 7/8 與 5G FWA 晶片整合硬體加解密引擎（Crypto Offload），支援線速 AES-256；2026–2027 主力為 Wi-Fi 7 與 5G FWA 升級。' },
    { id: 'co_alchip', name: '世芯-KY', ticker: '3661.TW', primary: 'ind_ic_design', secondary: ['ind_ai_server'], fin: '北美CSP 3nm/5nm AI ASIC設計服務龍頭，均額逾130億', notes: '掌握AWS Trainium等雲端巨頭客製化AI晶片設計。' },
    { id: 'co_guc', name: '創意', ticker: '3443.TW', primary: 'ind_ic_design', secondary: ['ind_ai_server'], fin: '台積電轉投資ASIC/NRE設計服務龍頭，強項HBM與CoWoS整合', notes: '與世芯-KY同屬高階AI ASIC設計服務替代廠。' },
    { id: 'co_aspeed', name: '信驊', ticker: '5274.TW', primary: 'ind_ic_design', secondary: ['ind_ai_server', 'ind_cybersecurity'], fin: '全球伺服器遠端管理晶片(BMC)市佔逾70%股王', notes: '每台AI伺服器與通用伺服器必備AST2600/AST2700 BMC晶片（整合硬體信任根安全啟動），幾乎具獨供地位。' },
    { id: 'co_novatek', name: '聯詠', ticker: '3034.TW', primary: 'ind_ic_design', secondary: ['ind_opto'], fin: '全球OLED顯示驅動IC(DDIC)與TDDI龍頭（精選標的）', notes: '下單聯電／台積電，供應友達、群創與品牌手機面板驅動IC。' },
    { id: 'co_realtek', name: '瑞昱', ticker: '2379.TW', primary: 'ind_ic_design', secondary: ['ind_networking', 'ind_cybersecurity', 'ind_ai_server', 'ind_auto', 'ind_robotics', 'ind_opto'], fin: '全球 PC 音訊／乙太網／網通主晶片龍頭，整合硬體加解密引擎支援 Wi-Fi 7/8、2.5G/10G 交換器與 10G PON（精選標的）', notes: 'PQC 關聯度 ★★★☆☆（盒子裡的高速網通主晶片）：2026–2027 真營收主力為 Wi-Fi 7、2.5GbE/10GbE 企業交換器與 10G PON 升級；完整收錄官網五大產品類別並串聯台美上下游客戶。' },
    { id: 'co_ememory', name: '力旺', ticker: '3529.TW', primary: 'ind_ic_design', secondary: ['ind_semi', 'ind_cybersecurity', 'ind_networking'], fin: '嵌入式非揮發性記憶體矽智財 (eNVM IP) 與 PUF／PQC 硬體信任根安全 IP 龍頭', notes: 'PQC 關聯度 ★★★★★（純度最高）：PUF 物理不可複製功能與 NeoFuse 安全 IP 負責硬體信任根（Root of Trust）、不可複製金鑰保護與安全開機驗證，解決舊機 Secure Boot 焊死痛點，隨 PQC 新機型與 CNSA 2.0 導入逐步放量。' },
    { id: 'co_wpg', name: '大聯大', ticker: '3702.TW', primary: 'ind_ic_design', secondary: ['ind_ai_server', 'ind_auto'], fin: '亞太最大半導體零組件通路商（精選標的）', notes: '代理原廠IC與被動元件，為下游ODM/OEM提供一站式調貨緩衝。' },
    { id: 'co_wt', name: '文曄', ticker: '3036.TW', primary: 'ind_ic_design', secondary: ['ind_ai_server', 'ind_auto'], fin: '併購Future Electronics躍升全球頂尖IC通路商', notes: '與大聯大互為半導體通路替代夥伴。' },

    // --- PCB, CCL & ABF ---
    { id: 'co_tg', name: '台玻', ticker: '1802.TW', primary: 'ind_pcb_upstream', secondary: ['ind_ai_server'], fin: '電子級Low-Dk一代／二代玻纖布核心供應商，均額逾130億（精選標的）', notes: 'AI伺服器M8/M9高速CCL最上游缺貨瓶頸原料，直供台光電、台燿與聯茂。' },
    { id: 'co_co_tech', name: '金居', ticker: '8358.TW', primary: 'ind_pcb_upstream', secondary: ['ind_ai_server'], fin: '台灣高頻高速HVLP3/4電解銅箔龍頭', notes: '專攻AI伺服器低粗度銅箔，與南亞銅箔同屬高頻CCL必備上游。' },
    { id: 'co_emct', name: '台光電', ticker: '2383.TW', primary: 'ind_ccl', secondary: ['ind_ai_server', 'ind_networking'], fin: '高階基礎設施M8/M9 CCL全球市佔第一，均額逾230億', notes: '上游拿台玻Low-Dk玻纖布＋金居HVLP銅箔，下游直供金像電、健鼎與欣興。' },
    { id: 'co_tuc', name: '台燿', ticker: '6274.TW', primary: 'ind_ccl', secondary: ['ind_networking', 'ind_ai_server'], fin: '高速低損耗M8 CCL主力，800G交換器滲透率領先，均額逾150億', notes: 'TU-933 (M8) 為台光電同規格核心替代廠。' },
    { id: 'co_iteq', name: '聯茂', ticker: '6213.TW', primary: 'ind_ccl', secondary: ['ind_ai_server'], fin: 'AI伺服器M8高速材料驗證放量，均額逾100億', notes: 'IT-988G (M8) 為GB200板材既有備援候選。' },
    { id: 'co_unimicron', name: '欣興', ticker: '3037.TW', primary: 'ind_pcb', secondary: ['ind_semi', 'ind_ai_server'], fin: '全球最大ABF載板與HDI廠，NVIDIA/AI GPU高層數載板主力，均額逾210億', notes: 'AI GPU與先進封裝CoWoS必備高層數ABF封裝載板一供。' },
    { id: 'co_ny_pcb', name: '南電', ticker: '8046.TW', primary: 'ind_pcb', secondary: ['ind_semi', 'ind_networking'], fin: '南亞集團ABF載板大廠，強項網通交換晶片與AI載板（精選標的）', notes: '與欣興在AI/網通ABF載板互為同規格替代廠。' },
    { id: 'co_kinsus', name: '景碩', ticker: '3189.TW', primary: 'ind_pcb', secondary: ['ind_semi', 'ind_ai_server'], fin: '和碩集團ABF/BT載板三雄之一，切入AI GPU與手機載板，均額逾170億', notes: 'ABF載板三雄同規格替代候選。' },
    { id: 'co_gce', name: '金像電', ticker: '2368.TW', primary: 'ind_pcb', secondary: ['ind_ai_server', 'ind_networking'], fin: 'AI伺服器OAM/Compute Board與800G交換器主板龍頭（精選標的）', notes: '高層數伺服器板主力一供。' },
    { id: 'co_tripod', name: '健鼎', ticker: '3044.TW', primary: 'ind_pcb', secondary: ['ind_ai_server', 'ind_auto'], fin: '高層數伺服器板、記憶體模組板與車用板主力', notes: '切入緯創B200運算板二供與威剛記憶體板。' },
    { id: 'co_zdt', name: '臻鼎-KY', ticker: '4958.TW', primary: 'ind_pcb', secondary: ['ind_ai_server'], fin: '鴻海集團全球營收第一PCB大廠，軟板＋高階HDI＋IC載板全布局（精選標的）', notes: '手機軟板龍頭並跨足AI伺服器高階HDI與IC載板。' },
    { id: 'co_compeq', name: '華通', ticker: '2313.TW', primary: 'ind_pcb', secondary: ['ind_networking', 'ind_ai_server'], fin: '全球低軌衛星板與高階HDI龍頭', notes: '低軌衛星地面／天上板高市佔並切入AI伺服器主板。' },
    { id: 'co_unitech', name: '燿華', ticker: '2367.TW', primary: 'ind_pcb', secondary: ['ind_auto', 'ind_networking'], fin: '低軌衛星板與車用雷達高階HDI大廠（精選標的）', notes: '與華通在低軌衛星HDI板互為同規格替代廠。' },
    { id: 'co_chinpoon', name: '敬鵬', ticker: '2355.TW', primary: 'ind_pcb', secondary: ['ind_auto'], fin: '全球前三大汽車板PCB大廠（精選標的）', notes: '專攻高信賴度車用控制板與ADAS雷達板。' },

    // --- Passive Components ---
    { id: 'co_yageo', name: '國巨*', ticker: '2327.TW', primary: 'ind_passive', secondary: ['ind_ai_server', 'ind_auto', 'ind_networking'], fin: '全球晶片電阻與鉭電容龍頭、MLCC全球前三，均額逾150億（精選標的）', notes: '高壓高容AI伺服器與車規被動元件主力，跨足全電子產業。' },
    { id: 'co_walsin_t', name: '華新科', ticker: '2492.TW', primary: 'ind_passive', secondary: ['ind_ai_server', 'ind_auto'], fin: '華新麗華集團MLCC與晶片電阻大廠', notes: '與國巨在MLCC／晶片電阻環節互為同規格替代廠。' },
    { id: 'co_txc', name: '晶技', ticker: '3042.TW', primary: 'ind_passive', secondary: ['ind_ai_server', 'ind_auto', 'ind_networking'], fin: '全球前三大石英頻率元件廠', notes: 'AI伺服器、高速網通與電動車高精度時脈振盪器主力。' },
  ],

  lines: [
    { id: 'pl_fpcc_ol', company: 'co_fpcc', cat: 'cat_olefin', name: '輕油裂解烯烴與芳香烴', rev: '石化最上游' },
    { id: 'pl_fpc_pvc', company: 'co_fpc', cat: 'cat_resin_chem', name: '工業塑化與太陽能 EVA', rev: '主力本業' },
    { id: 'pl_fcfa_pta', company: 'co_fcfa', cat: 'cat_resin_chem', name: '芳香烴／ABS 與化纖原料', rev: '主力本業' },
    { id: 'pl_nanyap_elec', company: 'co_nanya_p', cat: 'cat_resin_chem', name: '電子級環氧樹脂／銅箔與 CCL', rev: '電子材料高成長' },
    { id: 'pl_eternal_chem', company: 'co_eternal', cat: 'cat_resin_chem', name: 'PCB 乾膜光阻與先進封裝材料', rev: '特化主力' },
    { id: 'pl_csc_steel', company: 'co_csc', cat: 'cat_steel', name: '高階鋼板與電磁鋼片', rev: '本業核心' },
    { id: 'pl_tcs_metal', company: 'co_tcs', cat: 'cat_steel', name: '工業鋁捲板與不鏽鋼通路', rev: '北美主力' },
    { id: 'pl_gm_alloy', company: 'co_gm', cat: 'cat_steel', name: '航太與工具機特殊合金鋼', rev: '高毛利特鋼' },
    { id: 'pl_tcc_cem', company: 'co_tcc', cat: 'cat_cement', name: '低碳水泥與工業儲能', rev: '本業核心' },

    { id: 'pl_gwc_wafer', company: 'co_gwc', cat: 'cat_si_wafer', name: '12 吋先進矽晶圓與 SiC', rev: '核心本業' },
    { id: 'pl_sas_green', company: 'co_sas', cat: 'cat_si_wafer', name: '矽晶圓集團控股與太陽能電池', rev: '雙引擎' },
    { id: 'pl_waferw_si', company: 'co_waferw', cat: 'cat_si_wafer', name: '車用重摻 8/12 吋矽晶圓', rev: '車用主力' },
    { id: 'pl_kinik_cmp', company: 'co_kinik', cat: 'cat_fab_facility', name: '先進製程 CMP 鑽石碟', rev: '高毛利耗材' },
    { id: 'pl_gudeng_euv', company: 'co_gudeng', cat: 'cat_fab_facility', name: 'EUV 光罩傳送盒 (Pod)', rev: '獨佔級耗材' },
    { id: 'pl_uis_fab', company: 'co_uis', cat: 'cat_fab_facility', name: '先進晶圓廠無塵室統包', rev: '本業核心' },
    { id: 'pl_lk_fab', company: 'co_lk', cat: 'cat_fab_facility', name: '半導體無塵室廠務工程', rev: '工程主力' },
    { id: 'pl_chroma_slt', company: 'co_chroma', cat: 'cat_semi_test_eq', name: 'AI GPU SLT 測試與量測設備', rev: '高毛利主力' },
    { id: 'pl_mpi_probe', company: 'co_mpi', cat: 'cat_semi_test_eq', name: '高階 VPC / MEMS 探針卡', rev: 'AI測試主力' },
    { id: 'pl_chpt_probe', company: 'co_chpt', cat: 'cat_semi_test_eq', name: '高階測試載板與 MEMS 探針卡', rev: '測試介面' },
    { id: 'pl_honjing_atc', company: 'co_honjing', cat: 'cat_semi_test_eq', name: '主動溫控 (ATC) 測試分選機', rev: 'AI封測核心' },

    { id: 'pl_tsmc_wafer', company: 'co_tsmc', cat: 'cat_wafer', name: '先進邏輯晶圓代工', rev: '佔營收 ~60%' },
    { id: 'pl_tsmc_cowos', company: 'co_tsmc', cat: 'cat_adv_pkg', name: 'CoWoS 先進封裝', rev: '佔營收 ~9%，增速最快' },
    { id: 'pl_umc_wafer', company: 'co_umc', cat: 'cat_wafer', name: '22/28nm 特殊成熟製程代工', rev: '高毛利特殊製程' },
    { id: 'pl_vis_wafer', company: 'co_vis', cat: 'cat_wafer', name: '8 吋 PMIC / DDIC 晶圓代工', rev: '本業核心' },
    { id: 'pl_psmc_wafer', company: 'co_psmc', cat: 'cat_wafer', name: '記憶體／邏輯與 3D 堆疊代工', rev: '雙軌代工' },
    { id: 'pl_ase_focos', company: 'co_ase', cat: 'cat_adv_pkg', name: 'FoCoS 先進封裝與 OSAT', rev: 'LEAP 成長主力' },
    { id: 'pl_kyec_ft', company: 'co_kyec', cat: 'cat_adv_pkg', name: 'AI GPU 高瓦數成品測試 (FT)', rev: 'AI 測試主力' },
    { id: 'pl_pti_pkg', company: 'co_pti', cat: 'cat_adv_pkg', name: '記憶體封測與 FOPLP', rev: '記憶體封測龍頭' },
    { id: 'pl_xintec_pkg', company: 'co_xintec', cat: 'cat_adv_pkg', name: 'CIS 晶圓級封裝與晶圓測試', rev: '感測封裝主力' },

    { id: 'pl_nanyat_dram', company: 'co_nanya_t', cat: 'cat_dram_flash', name: '標準／利基型 DDR5 DRAM', rev: 'DRAM主力' },
    { id: 'pl_winbond_nor', company: 'co_winbond', cat: 'cat_dram_flash', name: 'NOR Flash 與 CUBE 記憶體', rev: '多元利基記憶體' },
    { id: 'pl_mxic_nor', company: 'co_mxic', cat: 'cat_dram_flash', name: '高密度車規 NOR Flash', rev: '車用記憶體' },
    { id: 'pl_phison_ctrl', company: 'co_phison', cat: 'cat_mem_ctrl', name: 'Enterprise PCIe Gen5 SSD 控制', rev: 'AI儲存核心' },
    { id: 'pl_adata_mod', company: 'co_adata', cat: 'cat_mem_ctrl', name: 'DDR5 記憶體與 SSD 模組', rev: '品牌模組龍頭' },

    { id: 'pl_vpec_epi', company: 'co_vpec', cat: 'cat_compound_epi', name: 'GaAs 射頻與 InP 光通訊磊晶片', rev: '微電子＋光電子' },
    { id: 'pl_winsemi_pa', company: 'co_winsemi', cat: 'cat_compound_pa', name: 'GaAs PA 與光通訊雷射代工', rev: '全球龍頭' },
    { id: 'pl_awsc_pa', company: 'co_awsc', cat: 'cat_compound_pa', name: 'Wi-Fi 7 / 5G PA 晶圓代工', rev: '全球前二' },
    { id: 'pl_panjit_pwr', company: 'co_panjit', cat: 'cat_compound_pa', name: '車用與伺服器功率元件 / SiC', rev: '高階功率轉型' },

    { id: 'pl_nvda_gpu', company: 'co_nvda', cat: 'cat_ai_gpu', name: '資料中心 AI GPU', rev: '核心引擎' },
    { id: 'pl_nvda_jetson', company: 'co_nvda', cat: 'cat_robot_soc', name: 'Jetson 物理 AI 機器人平台', rev: '物理 AI 生態' },
    { id: 'pl_avgo_switch', company: 'co_avgo', cat: 'cat_switch_ic', name: 'Tomahawk 高速交換晶片', rev: '高速網通核心' },
    { id: 'pl_mtk_soc', company: 'co_mtk', cat: 'cat_consumer_ic', name: '天璣旗艦手機 SoC 與車用座艙', rev: '手機與AI並進' },
    { id: 'pl_mtk_asic', company: 'co_mtk', cat: 'cat_ai_gpu', name: '雲端 CSP 客製化 AI ASIC', rev: '新成長引擎' },
    { id: 'pl_alchip_asic', company: 'co_alchip', cat: 'cat_ai_gpu', name: '3nm/5nm 雲端 AI ASIC 設計', rev: '北美CSP主力' },
    { id: 'pl_guc_asic', company: 'co_guc', cat: 'cat_ai_gpu', name: 'HBM/CoWoS AI ASIC 設計服務', rev: '台積電生態核心' },
    { id: 'pl_aspeed_bmc', company: 'co_aspeed', cat: 'cat_switch_ic', name: '伺服器遠端管理晶片 (BMC)', rev: '全球市佔>70%' },
    { id: 'pl_novatek_ddic', company: 'co_novatek', cat: 'cat_consumer_ic', name: 'OLED 顯示驅動 IC (DDIC)', rev: '顯示晶片龍頭' },
    { id: 'pl_realtek_conn_media', company: 'co_realtek', cat: 'cat_switch_ic', name: '聯網多媒體 IC（2.5G/5G/10G 乙太網與 100G 光電）', rev: 'PC／資料中心乙太網主力' },
    { id: 'pl_realtek_net', company: 'co_realtek', cat: 'cat_switch_ic', name: '通訊網路 IC（Wi-Fi 7/8、交換器、PON 與邊緣 AI IoT）', rev: '網通核心成長引擎' },
    { id: 'pl_realtek_auto_robot', company: 'co_realtek', cat: 'cat_switch_ic', name: '通訊網路 IC（車用乙太網與機器人 EtherCAT）', rev: '車規 ASIL-D／機器人新動能' },
    { id: 'pl_realtek_pc_periph', company: 'co_realtek', cat: 'cat_consumer_ic', name: '電腦週邊 IC（HD 音訊 Codec、AI 攝影機與 EC）', rev: '全球 PC 音訊市佔第一' },
    { id: 'pl_realtek_multimedia', company: 'co_realtek', cat: 'cat_consumer_ic', name: '多媒體 IC（AI Smart TV、智慧顯示與 OTT SoC）', rev: '電視與顯示器核心晶片' },
    { id: 'pl_realtek_smart_conn', company: 'co_realtek', cat: 'cat_consumer_ic', name: '智慧互聯 IC（USB4 Hub、Type-C PD 與讀卡機）', rev: '高速互聯滲透率攀升' },
    { id: 'pl_ememory_ip', company: 'co_ememory', cat: 'cat_consumer_ic', name: '嵌入式記憶體與安全矽智財 IP', rev: '高毛利權利金' },
    { id: 'pl_wpg_dist', company: 'co_wpg', cat: 'cat_ic_dist', name: '跨國半導體零組件通路', rev: '亞太第一通路' },
    { id: 'pl_wt_dist', company: 'co_wt', cat: 'cat_ic_dist', name: '全球電子元件通路代理', rev: '併購躍居全球前二' },

    { id: 'pl_tg_glass', company: 'co_tg', cat: 'cat_fiberglass', name: '電子級 Low-Dk 玻纖布', rev: 'AI關鍵上游缺料' },
    { id: 'pl_cotech_foil', company: 'co_co_tech', cat: 'cat_copper_foil', name: 'HVLP3/4 高頻高速電解銅箔', rev: 'AI伺服器專用銅箔' },
    { id: 'pl_emct_ccl', company: 'co_emct', cat: 'cat_ccl', name: '高頻高速 CCL 材料', rev: '高毛利主力' },
    { id: 'pl_tuc_ccl', company: 'co_tuc', cat: 'cat_ccl', name: '超低損耗高速 CCL', rev: '網通與 AI 雙線' },
    { id: 'pl_iteq_ccl', company: 'co_iteq', cat: 'cat_ccl', name: 'AI 伺服器高速 CCL', rev: 'M8 級備援' },
    { id: 'pl_unimicron_abf', company: 'co_unimicron', cat: 'cat_abf_sub', name: '高層數 AI GPU ABF 載板', rev: '載板龍頭' },
    { id: 'pl_nypcb_abf', company: 'co_ny_pcb', cat: 'cat_abf_sub', name: '網通與 AI ABF 載板', rev: '南亞集團載板' },
    { id: 'pl_kinsus_abf', company: 'co_kinsus', cat: 'cat_abf_sub', name: 'AI GPU / BT 封裝載板', rev: '載板三雄' },
    { id: 'pl_gce_pcb', company: 'co_gce', cat: 'cat_server_pcb', name: 'AI 伺服器與交換器 PCB', rev: '佔營收 >75%' },
    { id: 'pl_tripod_pcb', company: 'co_tripod', cat: 'cat_server_pcb', name: '高層數伺服器與車用多層板', rev: '伺服器板 ~30%' },
    { id: 'pl_zdt_pcb', company: 'co_zdt', cat: 'cat_server_pcb', name: '高階 HDI／軟板與 AI 伺服器板', rev: '全球PCB龍頭' },
    { id: 'pl_compeq_hdi', company: 'co_compeq', cat: 'cat_server_pcb', name: '低軌衛星與 AI 高階 HDI 板', rev: '衛星板高市佔' },
    { id: 'pl_unitech_hdi', company: 'co_unitech', cat: 'cat_server_pcb', name: '低軌衛星與車用雷達 HDI 板', rev: '衛星與車用雙線' },
    { id: 'pl_chinpoon_auto', company: 'co_chinpoon', cat: 'cat_server_pcb', name: '車用高信賴度多層 PCB', rev: '車用板全球前三' },

    { id: 'pl_yageo_mlcc', company: 'co_yageo', cat: 'cat_mlcc', name: '高壓高容 AI / 車規 MLCC 與電阻', rev: '高階利基 >75%' },
    { id: 'pl_walsint_mlcc', company: 'co_walsin_t', cat: 'cat_mlcc', name: 'AI 伺服器與車規 MLCC', rev: '華新集團主力' },
    { id: 'pl_txc_osc', company: 'co_txc', cat: 'cat_crystal', name: 'AI 與車用高精度石英振盪器', rev: '高毛利頻率元件' },
  ],

  gens: [
    // Materials
    { id: 'pg_fpcc_ol', line: 'pl_fpcc_ol', name: '乙烯／芳香烴基礎石化料', spec: 'Petro-Olefin', release: '量產' },
    { id: 'pg_fpc_eva', line: 'pl_fpc_pvc', name: '太陽能級 EVA / PVC 樹脂', spec: 'Solar-EVA', release: '量產' },
    { id: 'pg_fcfa_abs', line: 'pl_fcfa_pta', name: 'PTA 化纖料與機殼級 ABS', spec: 'Petro-Fiber-ABS', release: '量產' },
    { id: 'pg_nanyap_resin', line: 'pl_nanyap_elec', name: '低損耗電子環氧樹脂／銅箔', spec: 'Elec-Resin-HVLP', release: '2025 Q1' },
    { id: 'pg_eternal_muf', line: 'pl_eternal_chem', name: '高解析乾膜光阻／MUF 封裝膠', spec: 'PCB-DryFilm', release: '2025 Q2' },
    { id: 'pg_csc_plate', line: 'pl_csc_steel', name: '離岸風電鋼板與車用電磁鋼片', spec: 'Steel-Wind-Auto', release: '量產' },
    { id: 'pg_tcs_alu', line: 'pl_tcs_metal', name: '北美工業鋁捲板／不鏽鋼', spec: 'Metal-US-Dist', release: '量產' },
    { id: 'pg_gm_aero', line: 'pl_gm_alloy', name: '航太認證超高強度合金鋼', spec: 'Alloy-Aerospace', release: '2025 Q1' },
    { id: 'pg_tcc_lowc', line: 'pl_tcc_cem', name: '低碳石灰石水泥', spec: 'Cement-LowCarbon', release: '量產' },

    // Semi Equip & Wafer
    { id: 'pg_gwc_12in', line: 'pl_gwc_wafer', name: '12 吋先進拋光／磊晶矽晶圓', spec: 'Si-Wafer-12in', release: '量產' },
    { id: 'pg_sas_cell', line: 'pl_sas_green', name: 'N-Type 高效太陽能電池', spec: 'Solar-NType', release: '2025 Q1' },
    { id: 'pg_waferw_8in', line: 'pl_waferw_si', name: '車規重摻 8/12 吋矽晶圓', spec: 'Si-Wafer-12in', release: '量產' },
    { id: 'pg_kinik_3nm', line: 'pl_kinik_cmp', name: '3nm/2nm 先進 CMP 鑽石碟', spec: 'CMP-3nm', release: '2025 Q1' },
    { id: 'pg_gudeng_pod', line: 'pl_gudeng_euv', name: 'High-NA EUV 光罩傳送盒', spec: 'EUV-Pod', release: '2025 Q2' },
    { id: 'pg_uis_cleanroom', line: 'pl_uis_fab', name: '先進製程／CoWoS 無塵室工程', spec: 'Fab-Cleanroom', release: '2025 Q1' },
    { id: 'pg_lk_cleanroom', line: 'pl_lk_fab', name: '晶圓廠無塵室機電統包', spec: 'Fab-Cleanroom', release: '2025 Q1' },
    { id: 'pg_chroma_slt', line: 'pl_chroma_slt', name: 'Blackwell/AI GPU SLT 測試系統', spec: 'Test-SLT-AI', release: '2025 Q1' },
    { id: 'pg_mpi_mems', line: 'pl_mpi_probe', name: 'AI GPU/ASIC 高頻 MEMS 探針卡', spec: 'ProbeCard-MEMS', release: '2025 Q1' },
    { id: 'pg_chpt_mems', line: 'pl_chpt_probe', name: '高針數 AI 晶片 MEMS 探針卡', spec: 'ProbeCard-MEMS', release: '2025 Q2' },
    { id: 'pg_honjing_atc', line: 'pl_honjing_atc', name: '高瓦數 ATC 主動溫控分選機', spec: 'Handler-ATC-AI', release: '2025 Q1' },

    // Foundry & OSAT
    { id: 'pg_tsmc_n4p', line: 'pl_tsmc_wafer', name: 'N4P 先進製程', order: 1, spec: '4nm', release: '2023 Q2' },
    { id: 'pg_tsmc_n3e', line: 'pl_tsmc_wafer', name: 'N3E 先進製程', order: 2, prev: 'pg_tsmc_n4p', spec: '3nm', release: '2025 Q1' },
    { id: 'pg_tsmc_cowos_s', line: 'pl_tsmc_cowos', name: 'CoWoS-S', order: 1, spec: 'CoWoS-S', release: '2023 Q1' },
    { id: 'pg_tsmc_cowos_l', line: 'pl_tsmc_cowos', name: 'CoWoS-L', order: 2, prev: 'pg_tsmc_cowos_s', spec: 'CoWoS-L', release: '2024 Q4' },
    { id: 'pg_umc_28nm', line: 'pl_umc_wafer', name: '22/28nm HV 特殊製程', spec: 'Foundry-28nm', release: '量產' },
    { id: 'pg_vis_pmic', line: 'pl_vis_wafer', name: '8 吋 PMIC／車用特殊製程', spec: 'Foundry-8in-PMIC', release: '量產' },
    { id: 'pg_psmc_3d', line: 'pl_psmc_wafer', name: 'WoW 3D 堆疊中介層／成熟代工', spec: 'Foundry-28nm', lifecycle: 'ramp', release: '2025 H2' },
    { id: 'pg_ase_focos_b', line: 'pl_ase_focos', name: 'FoCoS-B (2.5D 先進封裝)', spec: 'CoWoS-L', lifecycle: 'ramp', release: '2025 H2' },
    { id: 'pg_kyec_b200_ft', line: 'pl_kyec_ft', name: 'Blackwell 高瓦數 FT/Burn-in 測試', spec: 'AI-FT-Test', release: '2024 Q4' },
    { id: 'pg_pti_mempkg', line: 'pl_pti_pkg', name: 'DDR5 / 企業級 NAND 封測', spec: 'Mem-OSAT', release: '量產' },
    { id: 'pg_xintec_cis', line: 'pl_xintec_pkg', name: '3D 感測／CIS 晶圓級封裝', spec: 'CIS-WLCSP', release: '量產' },

    // Memory
    { id: 'pg_nanyat_ddr5', line: 'pl_nanyat_dram', name: '1B 製程 DDR5 DRAM', spec: 'DRAM-DDR5', lifecycle: 'ramp', release: '2025 H2' },
    { id: 'pg_winbond_cube', line: 'pl_winbond_nor', name: '車規 NOR Flash / CUBE', spec: 'NOR-Auto', release: '2025 Q2' },
    { id: 'pg_mxic_nor', line: 'pl_mxic_nor', name: '車規高密度 NOR Flash', spec: 'NOR-Auto', release: '量產' },
    { id: 'pg_phison_gen5', line: 'pl_phison_ctrl', name: 'PCIe Gen5 Enterprise SSD 控制 IC', spec: 'SSD-Gen5', release: '2025 Q1' },
    { id: 'pg_adata_ddr5', line: 'pl_adata_mod', name: 'AI 伺服器 DDR5 / Gen5 SSD 模組', spec: 'MemMod-DDR5', release: '2025 Q1' },

    // Compound
    { id: 'pg_vpec_gaas', line: 'pl_vpec_epi', name: 'Wi-Fi 7 GaAs / 800G 光接收磊晶', spec: 'Epi-GaAs-InP', release: '2025 Q1' },
    { id: 'pg_winsemi_pa', line: 'pl_winsemi_pa', name: 'Wi-Fi 7 / 5G PA 與光雷射代工', spec: 'PA-WiFi7', release: '2025 Q1' },
    { id: 'pg_awsc_pa', line: 'pl_awsc_pa', name: 'Wi-Fi 7 / 手機 PA 代工', spec: 'PA-WiFi7', release: '2025 Q1' },
    { id: 'pg_panjit_sic', line: 'pl_panjit_pwr', name: '車規／AI 電源 MOSFET 與 SiC', spec: 'Power-MOSFET-SiC', release: '2025 Q2' },

    // IC Design & ASIC & Dist
    { id: 'pg_nvda_h100', line: 'pl_nvda_gpu', name: 'Hopper H100', order: 1, spec: 'Hopper-700W', release: '2023 Q1' },
    { id: 'pg_nvda_b200', line: 'pl_nvda_gpu', name: 'Blackwell B200', order: 2, prev: 'pg_nvda_h100', spec: 'Blackwell-1200W', release: '2024 Q4' },
    { id: 'pg_nvda_r100', line: 'pl_nvda_gpu', name: 'Rubin R100', order: 3, prev: 'pg_nvda_b200', spec: 'Rubin-NextGen', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_nvda_orin', line: 'pl_nvda_jetson', name: 'Jetson Orin (邊緣 AI)', order: 1, spec: 'Robot-AI-275T', release: '2023 Q2' },
    { id: 'pg_nvda_thor', line: 'pl_nvda_jetson', name: 'Jetson Thor (人形機器人)', order: 2, prev: 'pg_nvda_orin', spec: 'Robot-AI-800T', lifecycle: 'ramp', release: '2025 H2' },
    { id: 'pg_avgo_th5', line: 'pl_avgo_switch', name: 'Tomahawk 5 (51.2T)', order: 1, spec: '800G-SwitchIC', release: '2024 Q1' },
    { id: 'pg_avgo_th6', line: 'pl_avgo_switch', name: 'Tomahawk 6 (102.4T)', order: 2, prev: 'pg_avgo_th5', spec: '1.6T-SwitchIC', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_mtk_d9500', line: 'pl_mtk_soc', name: '天璣 9500 旗艦 3nm SoC', spec: 'Mobile-SoC-3nm', release: '2025 Q4' },
    { id: 'pg_mtk_asic', line: 'pl_mtk_asic', name: 'CSP 客製化 3nm AI ASIC', spec: 'AI-ASIC-3nm', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_alchip_t3', line: 'pl_alchip_asic', name: '北美 CSP 3nm AI 訓練 ASIC', spec: 'AI-ASIC-3nm', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_guc_asic', line: 'pl_guc_asic', name: '3nm HBM AI ASIC 設計案', spec: 'AI-ASIC-3nm', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_aspeed_2700', line: 'pl_aspeed_bmc', name: 'AST2700 次世代 AI 伺服器 BMC', spec: 'BMC-AST2700', release: '2025 Q2' },
    { id: 'pg_novatek_oled', line: 'pl_novatek_ddic', name: 'OLED 顯示驅動 IC (28nm HV)', spec: 'DDIC-OLED', release: '2025 Q1' },
    { id: 'pg_realtek_eth_25g', line: 'pl_realtek_conn_media', name: '2.5GbE / 5GbE 乙太網控制與 PHY', order: 1, spec: 'Eth-2.5G-5G', tags: ['2.5GbE', '2026-27主力'], release: '量產' },
    { id: 'pg_realtek_eth_10g_opt', line: 'pl_realtek_conn_media', name: '10GbE NIC / 100G Optical PHY', order: 2, prev: 'pg_realtek_eth_25g', spec: 'Eth-10G-Opt100G', tags: ['10GbE', 'Crypto-Offload'], lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_realtek_wifi6e', line: 'pl_realtek_net', name: 'Wi-Fi 6E / 2.5G Switch / GPON', order: 1, spec: 'Net-WiFi6E', release: '2023 Q2' },
    { id: 'pg_realtek_wifi7', line: 'pl_realtek_net', name: 'Wi-Fi 7 / 10G PON / 10G 網管交換器', order: 2, prev: 'pg_realtek_wifi6e', spec: 'Net-WiFi7', tags: ['Wi-Fi 7', '10G-PON', 'AES-256', 'PQC-★3', '2026-27主力'], release: '2025 Q1' },
    { id: 'pg_realtek_wifi8_iot', line: 'pl_realtek_net', name: 'Wi-Fi 8 / 25G PON / 邊緣 AI IoT (Ameba)', order: 3, prev: 'pg_realtek_wifi7', spec: 'Net-WiFi8-EdgeAI', tags: ['Wi-Fi 8', 'PQC-★3', '2027-30長線'], lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_realtek_auto_t1', line: 'pl_realtek_auto_robot', name: '車用 1G/2.5GBASE-T1 PHY (Toucan)', order: 1, spec: 'Auto-Eth-T1', release: '2024 Q3' },
    { id: 'pg_realtek_auto_asild', line: 'pl_realtek_auto_robot', name: 'ASIL-D 車用交換器 (Condor) / 機器人 EtherCAT', order: 2, prev: 'pg_realtek_auto_t1', spec: 'Auto-Eth-ASILD', lifecycle: 'ramp', release: '2026 Q1' },
    { id: 'pg_realtek_pc_periph', line: 'pl_realtek_pc_periph', name: 'HD Audio Codec (ALC) / AI 攝影機 ISP / EC', order: 1, spec: 'PC-AIPC-Periph', release: '2025 Q2' },
    { id: 'pg_realtek_tv_disp', line: 'pl_realtek_multimedia', name: 'AI Smart TV / 4K 120Hz 智慧顯示與 OTT SoC', order: 1, spec: 'MM-TV-Display-SoC', release: '2025 Q1' },
    { id: 'pg_realtek_usb3_pd', line: 'pl_realtek_smart_conn', name: 'USB 3.2 Hub / Type-C PD / 讀卡機 IC', order: 1, spec: 'USB3-PD-Hub', release: '量產' },
    { id: 'pg_realtek_usb4_pd', line: 'pl_realtek_smart_conn', name: 'USB4 40G/80G Hub & Type-C PD 控制 IC', order: 2, prev: 'pg_realtek_usb3_pd', spec: 'USB4-PD-Hub', lifecycle: 'ramp', release: '2025 H2' },
    { id: 'pg_ememory_puf', line: 'pl_ememory_ip', name: '3nm NeoFuse / PUF 安全 IP (G1)', order: 1, spec: 'IP-eNVM-3nm', tags: ['PUF', 'Root-of-Trust', 'PQC-★5'], release: '2025 Q1' },
    { id: 'pg_wpg_kit', line: 'pl_wpg_dist', name: 'AI／車用晶片整合分銷方案', spec: 'IC-Dist-Global', release: '量產' },
    { id: 'pg_wt_kit', line: 'pl_wt_dist', name: '歐美／AI 半導體通路分銷', spec: 'IC-Dist-Global', release: '量產' },

    // PCB Upstream / CCL / ABF / PCB
    { id: 'pg_tg_lowdk2', line: 'pl_tg_glass', name: 'Low-Dk2 二代電子級玻纖布', spec: 'Glass-LowDk2', release: '2025 Q1' },
    { id: 'pg_cotech_hvlp4', line: 'pl_cotech_foil', name: 'HVLP3/4 超低粗度高頻銅箔', spec: 'Foil-HVLP4', release: '2025 Q1' },
    { id: 'pg_emct_m7', line: 'pl_emct_ccl', name: 'EM-890K (M7)', order: 1, spec: 'M7', release: '2023 Q1' },
    { id: 'pg_emct_m8', line: 'pl_emct_ccl', name: 'EM-892K (M8)', order: 2, prev: 'pg_emct_m7', spec: 'M8', release: '2024 Q4' },
    { id: 'pg_emct_m9', line: 'pl_emct_ccl', name: 'EM-896K (M9)', order: 3, prev: 'pg_emct_m8', spec: 'M9', lifecycle: 'qualification', release: '2026 H2' },
    { id: 'pg_tuc_m7', line: 'pl_tuc_ccl', name: 'TU-883 (M7)', order: 1, spec: 'M7', release: '2023 Q1' },
    { id: 'pg_tuc_m8', line: 'pl_tuc_ccl', name: 'TU-933 (M8)', order: 2, prev: 'pg_tuc_m7', spec: 'M8', release: '2024 Q4' },
    { id: 'pg_iteq_m8', line: 'pl_iteq_ccl', name: 'IT-988G (M8)', order: 1, spec: 'M8', lifecycle: 'ramp', release: '2025 Q2' },
    { id: 'pg_unimicron_abf', line: 'pl_unimicron_abf', name: '20L+ Blackwell / AI ABF 載板', spec: 'ABF-AI-20L', release: '2024 Q4' },
    { id: 'pg_nypcb_abf', line: 'pl_nypcb_abf', name: '800G 網通與 AI ABF 載板', spec: 'ABF-AI-20L', release: '2025 Q1' },
    { id: 'pg_kinsus_abf', line: 'pl_kinsus_abf', name: 'AI GPU 高層數 ABF 載板', spec: 'ABF-AI-20L', lifecycle: 'ramp', release: '2025 Q2' },
    { id: 'pg_gce_h100_pcb', line: 'pl_gce_pcb', name: 'HGX H100 UBB 板', order: 1, spec: 'Server-PCB-M7', release: '2023 Q2' },
    { id: 'pg_gce_gb200_pcb', line: 'pl_gce_pcb', name: 'GB200 Compute/Switch 板', order: 2, prev: 'pg_gce_h100_pcb', spec: 'Server-PCB-M8', release: '2024 Q4' },
    { id: 'pg_gce_800g_pcb', line: 'pl_gce_pcb', name: '800G 交換器主板', order: 3, spec: 'Switch-PCB-M8', release: '2024 Q3' },
    { id: 'pg_tripod_gb200_pcb', line: 'pl_tripod_pcb', name: 'AI Server 24L+ 板 (M8級)', spec: 'Server-PCB-M8', release: '2025 Q3' },
    { id: 'pg_zdt_ai_hdi', line: 'pl_zdt_pcb', name: '高階軟板／AI 伺服器 HDI 板', spec: 'Server-PCB-M8', release: '2025 Q2' },
    { id: 'pg_compeq_leo', line: 'pl_compeq_hdi', name: '低軌衛星高階 HDI 板', spec: 'HDI-LEO-Sat', release: '2025 Q1' },
    { id: 'pg_unitech_leo', line: 'pl_unitech_hdi', name: '低軌衛星／車用雷達 HDI 板', spec: 'HDI-LEO-Sat', release: '2025 Q1' },
    { id: 'pg_chinpoon_auto', line: 'pl_chinpoon_auto', name: '車規 ADAS / 電動車控制 PCB', spec: 'PCB-Auto-Grade', release: '量產' },

    // Passive
    { id: 'pg_yageo_ai', line: 'pl_yageo_mlcc', name: '高壓高容 AI / 車規 MLCC 與鉭電容', spec: 'MLCC-AI-Auto', release: '2025 Q1' },
    { id: 'pg_walsint_ai', line: 'pl_walsint_mlcc', name: '高容伺服器／車規 MLCC', spec: 'MLCC-AI-Auto', release: '2025 Q1' },
    { id: 'pg_txc_osc', line: 'pl_txc_osc', name: '高速差動石英振盪器 (AI/800G)', spec: 'Crystal-HighFreq', release: '2025 Q1' },
  ],

  edges: [
    // Petrochemical internal -> Electronic resin -> CCL/PCB
    { id: 'e_fpcc_fpc', from: 'pg_fpcc_ol', to: 'pg_fpc_eva', role: 'primary', share: 80, diff: 'medium', qual: 3, source: '集團垂直分工' },
    { id: 'e_fpcc_fcfa', from: 'pg_fpcc_ol', to: 'pg_fcfa_abs', role: 'primary', share: 80, diff: 'medium', qual: 3, source: '集團垂直分工' },
    { id: 'e_fpcc_nanyap', from: 'pg_fpcc_ol', to: 'pg_nanyap_resin', role: 'primary', share: 75, diff: 'medium', qual: 3, source: '集團垂直分工' },
    { id: 'e_nanyap_emct', from: 'pg_nanyap_resin', to: 'pg_emct_m8', role: 'secondary', share: 30, diff: 'medium', qual: 4, source: '電子材料鏈' },
    { id: 'e_nanyap_nypcb', from: 'pg_nanyap_resin', to: 'pg_nypcb_abf', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '南亞集團分工' },
    { id: 'e_eternal_gce', from: 'pg_eternal_muf', to: 'pg_gce_gb200_pcb', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'PCB製程特化' },

    // Upstream Silicon Wafer / Facility / Testing -> TSMC / UMC / OSAT
    { id: 'e_gwc_tsmc', from: 'pg_gwc_12in', to: 'pg_tsmc_n4p', role: 'primary', share: 35, diff: 'high', qual: 9, source: '矽晶圓供應鏈' },
    { id: 'e_gwc_umc', from: 'pg_gwc_12in', to: 'pg_umc_28nm', role: 'primary', share: 45, diff: 'medium', qual: 6, source: '矽晶圓供應鏈' },
    { id: 'e_waferw_vis', from: 'pg_waferw_8in', to: 'pg_vis_pmic', role: 'primary', share: 40, diff: 'medium', qual: 6, source: '8吋矽晶圓鏈' },
    { id: 'e_kinik_n3e', from: 'pg_kinik_3nm', to: 'pg_tsmc_n3e', role: 'primary', share: 70, diff: 'high', qual: 9, source: '先進製程耗材' },
    { id: 'e_gudeng_n3e', from: 'pg_gudeng_pod', to: 'pg_tsmc_n3e', role: 'sole', share: 85, diff: 'critical', qual: 12, source: 'EUV 載具龍頭' },
    { id: 'e_uis_n3e', from: 'pg_uis_cleanroom', to: 'pg_tsmc_n3e', role: 'primary', share: 65, diff: 'high', qual: 6, source: '晶圓廠廠務' },
    { id: 'e_lk_umc', from: 'pg_lk_cleanroom', to: 'pg_umc_28nm', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '晶圓廠廠務' },
    { id: 'e_ememory_n3e', from: 'pg_ememory_puf', to: 'pg_tsmc_n3e', role: 'primary', share: 70, diff: 'high', qual: 9, source: '矽智財授權' },

    // Testing Equipment & Probe Cards -> OSAT / AI GPU
    { id: 'e_chroma_kyec', from: 'pg_chroma_slt', to: 'pg_kyec_b200_ft', role: 'sole', share: 85, diff: 'critical', qual: 12, source: 'AI GPU SLT設備' },
    { id: 'e_honjing_kyec', from: 'pg_honjing_atc', to: 'pg_kyec_b200_ft', role: 'sole', share: 80, diff: 'critical', qual: 12, source: 'ATC 溫控分選機' },
    { id: 'e_mpi_b200', from: 'pg_mpi_mems', to: 'pg_nvda_b200', role: 'primary', share: 55, diff: 'high', qual: 6, source: '探針卡供應鏈' },
    { id: 'e_chpt_mtk', from: 'pg_chpt_mems', to: 'pg_mtk_d9500', role: 'primary', share: 50, diff: 'high', qual: 6, source: 'AP 測試介面' },

    // Foundry & OSAT -> IC Design / ASIC / GPU
    { id: 'e_n4p_h100', from: 'pg_tsmc_n4p', to: 'pg_nvda_h100', role: 'sole', share: 100, diff: 'critical', qual: 18, source: '公開製程架構' },
    { id: 'e_cowoss_h100', from: 'pg_tsmc_cowos_s', to: 'pg_nvda_h100', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '產業訪查' },
    { id: 'e_n4p_b200', from: 'pg_tsmc_n4p', to: 'pg_nvda_b200', role: 'sole', share: 100, diff: 'critical', qual: 18, source: 'NVIDIA 發表會' },
    { id: 'e_cowosl_b200', from: 'pg_tsmc_cowos_l', to: 'pg_nvda_b200', role: 'sole', share: 100, diff: 'critical', qual: 12, source: '供應鏈研究' },
    { id: 'e_kyec_b200', from: 'pg_kyec_b200_ft', to: 'pg_nvda_b200', role: 'primary', share: 75, diff: 'high', qual: 9, source: 'AI 晶片測試外包' },
    { id: 'e_unimicron_b200', from: 'pg_unimicron_abf', to: 'pg_nvda_b200', role: 'primary', share: 60, diff: 'high', qual: 9, source: 'ABF 載板供應鏈' },
    { id: 'e_kinsus_b200', from: 'pg_kinsus_abf', to: 'pg_nvda_b200', status: 'qualification', role: 'backup', share: 15, diff: 'high', qual: 9, source: '載板二供驗證' },
    { id: 'e_n3e_r100', from: 'pg_tsmc_n3e', to: 'pg_nvda_r100', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 18, conf: 'likely', source: '技術藍圖' },
    { id: 'e_cowosl_r100', from: 'pg_tsmc_cowos_l', to: 'pg_nvda_r100', status: 'qualification', role: 'sole', share: 100, diff: 'critical', qual: 12, conf: 'likely', source: '技術藍圖' },
    { id: 'e_n4p_thor', from: 'pg_tsmc_n4p', to: 'pg_nvda_thor', role: 'sole', share: 100, diff: 'critical', qual: 15, source: 'NVIDIA 發表會' },
    { id: 'e_n4p_th5', from: 'pg_tsmc_n4p', to: 'pg_avgo_th5', role: 'sole', share: 100, diff: 'critical', qual: 15, source: '產品規格' },
    { id: 'e_nypcb_th5', from: 'pg_nypcb_abf', to: 'pg_avgo_th5', role: 'primary', share: 55, diff: 'high', qual: 6, source: '網通 ABF 載板' },
    { id: 'e_n3e_th6', from: 'pg_tsmc_n3e', to: 'pg_avgo_th6', role: 'sole', share: 100, diff: 'critical', qual: 18, source: '產品發表' },
    { id: 'e_n3e_mtk', from: 'pg_tsmc_n3e', to: 'pg_mtk_d9500', role: 'sole', share: 100, diff: 'critical', qual: 15, source: '法說會' },
    { id: 'e_n3e_alchip', from: 'pg_tsmc_n3e', to: 'pg_alchip_t3', role: 'sole', share: 100, diff: 'critical', qual: 18, source: 'ASIC 製造' },
    { id: 'e_cowosl_alchip', from: 'pg_tsmc_cowos_l', to: 'pg_alchip_t3', role: 'sole', share: 100, diff: 'critical', qual: 12, source: 'ASIC 先進封裝' },
    { id: 'e_n3e_guc', from: 'pg_tsmc_n3e', to: 'pg_guc_asic', role: 'sole', share: 100, diff: 'critical', qual: 18, source: '台積電生態' },
    { id: 'e_n4p_aspeed', from: 'pg_tsmc_n4p', to: 'pg_aspeed_2700', role: 'sole', share: 100, diff: 'high', qual: 12, source: 'BMC 先進製程' },
    { id: 'e_umc_novatek', from: 'pg_umc_28nm', to: 'pg_novatek_oled', role: 'primary', share: 65, diff: 'high', qual: 6, source: 'OLED DDIC 代工' },
    // Realtek full upstream (Foundry / OSAT / ABF Substrate) & Distributor channels
    { id: 'e_umc_realtek_eth', from: 'pg_umc_28nm', to: 'pg_realtek_eth_25g', role: 'primary', share: 60, diff: 'medium', qual: 6, source: '22/28nm 乙太網 PHY 代工' },
    { id: 'e_umc_realtek_wifi6e', from: 'pg_umc_28nm', to: 'pg_realtek_wifi6e', role: 'primary', share: 65, diff: 'medium', qual: 6, source: '28nm 網通成熟製程代工' },
    { id: 'e_umc_realtek', from: 'pg_umc_28nm', to: 'pg_realtek_wifi7', role: 'secondary', share: 35, diff: 'medium', qual: 6, source: '網通伴隨／28nm 射頻代工' },
    { id: 'e_tsmc_realtek_wifi7', from: 'pg_tsmc_n4p', to: 'pg_realtek_wifi7', role: 'primary', share: 65, diff: 'high', qual: 9, source: '先進製程 Wi-Fi 7 / 10G PON 代工' },
    { id: 'e_tsmc_realtek_wifi8', from: 'pg_tsmc_n3e', to: 'pg_realtek_wifi8_iot', status: 'qualification', role: 'primary', share: 80, diff: 'critical', qual: 12, conf: 'likely', source: 'Wi-Fi 8 / 25G PON 先進製程藍圖' },
    { id: 'e_tsmc_realtek_10g', from: 'pg_tsmc_n4p', to: 'pg_realtek_eth_10g_opt', role: 'primary', share: 75, diff: 'high', qual: 9, source: '10GbE / 100G 光電 PHY 先進製程' },
    { id: 'e_umc_realtek_auto', from: 'pg_umc_28nm', to: 'pg_realtek_auto_t1', role: 'primary', share: 65, diff: 'high', qual: 12, source: '車規 28nm 乙太網 PHY 代工' },
    { id: 'e_tsmc_realtek_auto', from: 'pg_tsmc_n4p', to: 'pg_realtek_auto_asild', role: 'primary', share: 75, diff: 'high', qual: 12, source: '車規 ASIL-D 交換器先進製程' },
    { id: 'e_umc_realtek_pc', from: 'pg_umc_28nm', to: 'pg_realtek_pc_periph', role: 'primary', share: 70, diff: 'medium', qual: 6, source: '音訊 Codec / AI 攝影機 ISP 代工' },
    { id: 'e_tsmc_realtek_tv', from: 'pg_tsmc_n4p', to: 'pg_realtek_tv_disp', role: 'primary', share: 70, diff: 'high', qual: 9, source: 'AI Smart TV / 4K 顯示 SoC 代工' },
    { id: 'e_umc_realtek_usb', from: 'pg_umc_28nm', to: 'pg_realtek_usb4_pd', role: 'primary', share: 65, diff: 'medium', qual: 6, source: 'USB4 Hub / Type-C PD 代工' },
    { id: 'e_ase_realtek_wifi7', from: 'pg_ase_focos_b', to: 'pg_realtek_wifi7', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '網通晶片 OSAT 封裝' },
    { id: 'e_kyec_realtek_auto', from: 'pg_kyec_b200_ft', to: 'pg_realtek_auto_asild', role: 'primary', share: 55, diff: 'high', qual: 6, source: '車規與高速網通晶片測試' },
    { id: 'e_nypcb_realtek_10g', from: 'pg_nypcb_abf', to: 'pg_realtek_eth_10g_opt', role: 'primary', share: 55, diff: 'high', qual: 6, source: '高階網通與 100G 光電載板' },
    { id: 'e_realtek_wpg', from: 'pg_realtek_eth_25g', to: 'pg_wpg_kit', role: 'primary', share: 55, diff: 'low', qual: 2, source: '大聯大亞太 IC 通路代理' },
    { id: 'e_realtek_wt', from: 'pg_realtek_auto_t1', to: 'pg_wt_kit', role: 'primary', share: 50, diff: 'low', qual: 2, source: '文曄歐美車用／網通通路代理' },

    // Memory Chain
    { id: 'e_nanyat_pti', from: 'pg_nanyat_ddr5', to: 'pg_pti_mempkg', role: 'primary', share: 60, diff: 'medium', qual: 4, source: '記憶體封測' },
    { id: 'e_pti_adata', from: 'pg_pti_mempkg', to: 'pg_adata_ddr5', role: 'primary', share: 50, diff: 'medium', qual: 3, source: '記憶體模組鏈' },
    { id: 'e_phison_adata', from: 'pg_phison_gen5', to: 'pg_adata_ddr5', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'SSD 主控供應' },

    // Compound Chain
    { id: 'e_vpec_winsemi', from: 'pg_vpec_gaas', to: 'pg_winsemi_pa', role: 'primary', share: 65, diff: 'high', qual: 6, source: 'PA 磊晶供應鏈' },
    { id: 'e_vpec_awsc', from: 'pg_vpec_gaas', to: 'pg_awsc_pa', role: 'primary', share: 70, diff: 'high', qual: 6, source: 'PA 磊晶供應鏈' },

    // Low-Dk Glass & HVLP Copper Foil -> CCL -> PCB
    { id: 'e_tg_emct', from: 'pg_tg_lowdk2', to: 'pg_emct_m8', role: 'primary', share: 55, diff: 'critical', qual: 9, source: 'Low-Dk2 關鍵缺料', notes: '台玻二代低介電玻纖布直供高階M8 CCL' },
    { id: 'e_tg_tuc', from: 'pg_tg_lowdk2', to: 'pg_tuc_m8', role: 'primary', share: 50, diff: 'high', qual: 6, source: '玻纖布供應鏈' },
    { id: 'e_tg_iteq', from: 'pg_tg_lowdk2', to: 'pg_iteq_m8', role: 'primary', share: 50, diff: 'high', qual: 6, source: '玻纖布供應鏈' },
    { id: 'e_cotech_emct', from: 'pg_cotech_hvlp4', to: 'pg_emct_m8', role: 'primary', share: 45, diff: 'high', qual: 6, source: 'HVLP4 高頻銅箔' },
    { id: 'e_cotech_tuc', from: 'pg_cotech_hvlp4', to: 'pg_tuc_m8', role: 'primary', share: 50, diff: 'high', qual: 6, source: 'HVLP4 高頻銅箔' },

    { id: 'e_emctm7_gceh100', from: 'pg_emct_m7', to: 'pg_gce_h100_pcb', role: 'primary', share: 80, diff: 'high', qual: 6, source: '法說會推估' },
    { id: 'e_emctm8_gcegb200', from: 'pg_emct_m8', to: 'pg_gce_gb200_pcb', role: 'primary', share: 80, diff: 'high', qual: 6, source: '法說會推估' },
    { id: 'e_iteqm8_gcegb200', from: 'pg_iteq_m8', to: 'pg_gce_gb200_pcb', status: 'qualification', role: 'backup', share: 10, diff: 'medium', qual: 6, reason: '認證爬坡中，作為 M8 備援二供', conf: 'likely', source: '產業訪查' },
    { id: 'e_emctm8_tripod', from: 'pg_emct_m8', to: 'pg_tripod_gb200_pcb', role: 'primary', share: 60, diff: 'high', qual: 6, conf: 'likely', source: '產業訪查' },
    { id: 'e_tucm8_tripod', from: 'pg_tuc_m8', to: 'pg_tripod_gb200_pcb', role: 'secondary', share: 40, diff: 'medium', qual: 4, conf: 'likely', source: '產業訪查' },
    { id: 'e_emctm8_gce800g', from: 'pg_emct_m8', to: 'pg_gce_800g_pcb', role: 'primary', share: 55, diff: 'medium', qual: 4, source: '供應鏈訪查' },
    { id: 'e_tucm8_gce800g', from: 'pg_tuc_m8', to: 'pg_gce_800g_pcb', role: 'secondary', share: 45, diff: 'medium', qual: 4, source: '法說會' },
    { id: 'e_emctm8_zdt', from: 'pg_emct_m8', to: 'pg_zdt_ai_hdi', role: 'primary', share: 55, diff: 'medium', qual: 4, source: 'HDI 板材鏈' },
  ],
};
