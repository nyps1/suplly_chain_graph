# 跨產業供應鏈圖譜 — 資料庫 Schema 與系統架構規格書

本文件定義 **Supply Chain Graph** 的 SQLite 關聯式資料庫結構、多產業分級模型、嚴格產品世代對接規則、突發斷鏈模擬與同規格替代供應商演算法，以及 CSV / Google Sheets 雙向匯入匯出格式。

---

## 1. 核心架構原則（解決多關聯產業分級與快速變動）

| 設計難題 | 架構解法 | 對應資料表 / 機制 |
|---|---|---|
| **多個關聯產業如何分級？** | **產業分類與上下游層級解耦**：產業支援可選 2 層分類（大產業 ⊃ 次產業），上下游 Tier 1 / Tier 2 / Tier 3 不寫死，而是依選定目標（任一終端產品世代或公司）沿 `supply_edges` 反向 BFS 動態計算。 | `industries.parent_industry_id` + 動態 Tier 計算 API |
| **同一公司跨多個產業怎麼畫？** | **單一主歸屬框＋多產業次標籤**：每家公司在畫布上只出現一次（住在 `primary_industry_id` 框內），同時在 `company_secondary_industries` 掛載所有涉足的次要產業，供篩選與跨區連線。 | `companies.primary_industry_id` + `company_secondary_industries` |
| **每一代產品的供給鏈變遷** | **嚴格產品世代對接**：公司先建立「產品線 → 產品世代（含 `prev_generation_id`）」，所有供給關係均建立在 `供應商產品世代 → 客戶產品世代` 之間；收合框框時由系統自動向上彙總（Roll-up）成公司對公司／產業對產業連線。 | `product_lines` + `product_generations` + `supply_edges` |
| **A 公司突發財務或不可抗力斷鏈** | **雙層狀態＋互動 What-if 模擬**：可於公司層級（財務/停工）或產品世代/連線層級標記斷鏈；模擬時自動往下游遞迴標紅受波及鏈，依 `supply_role`、`share_pct`、`qualification_months` 判定致命度，並透過 `component_category_id` + `spec_grade` 自動找出同規格潛在替代廠。 | `companies.health_status` + `supply_edges` + `component_categories` |

---

## 2. Entity-Relationship (ER) 關聯圖

```mermaid
erDiagram
    industries ||--o{ industries : "parent_industry_id (2層次產業)"
    industries ||--o{ companies : "primary_industry_id (畫布主歸屬框)"
    companies ||--o{ company_secondary_industries : "跨產業次標籤"
    industries ||--o{ company_secondary_industries : "關聯產業"

    companies ||--o{ product_lines : "擁有產品線"
    component_categories ||--o{ product_lines : "標準零組件品類(找替代廠橋樑)"

    product_lines ||--o{ product_generations : "各世代版本"
    product_generations ||--o| product_generations : "prev_generation_id (歷代演進)"

    product_generations ||--o{ supply_edges : "from_product_gen_id (供給)"
    product_generations ||--o{ supply_edges : "to_product_gen_id (被供給)"

    industries {
        TEXT id PK
        TEXT name
        TEXT parent_industry_id FK
        TEXT color
        TEXT description
        INTEGER sort_order
    }

    component_categories {
        TEXT id PK
        TEXT name UK
        TEXT stage_hint
        TEXT description
    }

    companies {
        TEXT id PK
        TEXT name
        TEXT ticker
        TEXT market
        TEXT primary_industry_id FK
        TEXT health_status
        TEXT status_reason
        TEXT status_updated_at
        TEXT financial_summary
        TEXT notes_md
    }

    company_secondary_industries {
        TEXT company_id PK,FK
        TEXT industry_id PK,FK
    }

    product_lines {
        TEXT id PK
        TEXT company_id FK
        TEXT component_category_id FK
        TEXT name
        TEXT revenue_share_note
        TEXT notes_md
    }

    product_generations {
        TEXT id PK
        TEXT product_line_id FK
        TEXT generation_name
        INTEGER generation_order
        TEXT prev_generation_id FK
        TEXT spec_grade
        TEXT spec_tags
        TEXT lifecycle_status
        TEXT release_period
        TEXT notes_md
    }

    supply_edges {
        TEXT id PK
        TEXT from_product_gen_id FK
        TEXT to_product_gen_id FK
        TEXT status
        TEXT supply_role
        REAL share_pct
        TEXT switching_difficulty
        INTEGER qualification_months
        TEXT effective_from
        TEXT effective_to
        TEXT status_reason
        TEXT confidence
        TEXT source_url
        TEXT source_note
        TEXT notes
    }
```

---

## 3. 資料表欄位詳細定義

### 3.1 `industries`（產業分類表）
支援可選的 2 層結構（大產業 ⊃ 次產業），單純產業可保持 1 層不強制拆細。

| 欄位 | 型別 | 必填 | 說明與範例 |
|---|---|---|---|
| `id` | `TEXT PK` | Y | 唯一識別碼，如 `ind_semi`、`ind_foundry` |
| `name` | `TEXT` | Y | 產業名稱，如 `半導體`、`晶圓代工`、`網通與光通訊` |
| `parent_industry_id` | `TEXT FK` | N | 所屬大產業 ID；`NULL` 代表頂層大產業框 |
| `color` | `TEXT` | Y | 畫布框線與徽章色票（低飽和度專業色系），如 `#3B6E8C` |
| `description` | `TEXT` | N | 產業範疇簡述 |
| `sort_order` | `INTEGER` | Y | 同層排序權重 |

### 3.2 `component_categories`（標準零組件／能力品類表）
作為**跨公司比對與尋找替代供應商**的核心錨點。即使兩家公司分屬不同產業框、產品命名不同，只要指向同一個 `component_category_id`，系統就知道它們在供應鏈中提供相同功能環節。

| 欄位 | 型別 | 必填 | 說明與範例 |
|---|---|---|---|
| `id` | `TEXT PK` | Y | 如 `cat_ccl`、`cat_cold_plate`、`cat_adv_pkg` |
| `name` | `TEXT UK` | Y | 標準品類名稱，如 `銅箔基板 (CCL)`、`水冷板 (Cold Plate)` |
| `stage_hint` | `TEXT` | Y | 價值鏈參考階段：`material` / `equipment` / `component` / `module` / `system` / `end_product`（僅作無連線時的排序輔助，不覆蓋動態 Tier） |
| `description` | `TEXT` | N | 品類與技術門檻說明 |

### 3.3 `companies`（公司主表）
一家公司在畫布上只出現一次，位於 `primary_industry_id` 對應的產業框中。

| 欄位 | 型別 | 必填 | 說明與範例 |
|---|---|---|---|
| `id` | `TEXT PK` | Y | 如 `co_tsmc`、`co_emct`、`co_avc` |
| `name` | `TEXT` | Y | 公司簡稱／名稱，如 `台積電`、`台光電`、`NVIDIA` |
| `ticker` | `TEXT` | N | 股票代號，如 `2330.TW`、`2383.TW`、`NVDA` |
| `market` | `TEXT` | N | 市場別：`TW` / `US` / `JP` / `KR` / `CN` / `EU` / `PRIVATE` |
| `primary_industry_id` | `TEXT FK` | Y | 畫布主歸屬產業（可指向大產業或次產業） |
| `health_status` | `TEXT` | Y | 公司營運／財務狀態：`normal`（正常）/ `warning`（風險預警）/ `disrupted`（停工或斷鏈）/ `bankrupt`（財務危機停擺） |
| `status_reason` | `TEXT` | N | 異常原因說明，如 `主要廠區火災停工 6 週`、`財務重整影響出貨` |
| `status_updated_at` | `TEXT` | N | 狀態更新日期，如 `2026-10-15` |
| `financial_summary` | `TEXT` | N | 財務摘要（營收占比、毛利率等），如 `AI 伺服器營收占比 ~45%，毛利率 32%` |
| `notes_md` | `TEXT` | N | 個人研究筆記（支援 Markdown） |

### 3.4 `company_secondary_industries`（次要產業標籤表）
解決單一公司橫跨多產業（如台光電跨 AI 伺服器與網通交換器、台積電跨 AI 伺服器與手機/車用）。

| 欄位 | 型別 | 必填 | 說明 |
|---|---|---|---|
| `company_id` | `TEXT PK, FK` | Y | 指向 `companies.id` |
| `industry_id` | `TEXT PK, FK` | Y | 指向 `industries.id` |

### 3.5 `product_lines`（公司產品線表）
串接「公司」與「標準零組件品類」，並記錄該產品線的營收權重。

| 欄位 | 型別 | 必填 | 說明與範例 |
|---|---|---|---|
| `id` | `TEXT PK` | Y | 如 `pl_emct_ccl`、`pl_avc_coldplate` |
| `company_id` | `TEXT FK` | Y | 所屬公司 |
| `component_category_id` | `TEXT FK` | Y | 對應標準零組件品類（替代廠比對核心） |
| `name` | `TEXT` | Y | 產品線名稱，如 `高頻高速 CCL`、`資料中心 GPU` |
| `revenue_share_note` | `TEXT` | N | 該產品線佔公司營收／獲利備註 |
| `notes_md` | `TEXT` | N | 產品線層級研究筆記 |

### 3.6 `product_generations`（產品世代表 — 畫布最底層節點）
每條產品線的每一代版本（如 `M7` → `M8` → `M9`、`H100` → `B200` → `R100`、`GB200` → `GB300`）。

| 欄位 | 型別 | 必填 | 說明與範例 |
|---|---|---|---|
| `id` | `TEXT PK` | Y | 如 `pg_emct_m8`、`pg_nvda_b200` |
| `product_line_id` | `TEXT FK` | Y | 所屬產品線 |
| `generation_name` | `TEXT` | Y | 世代名稱／型號，如 `EM-892K (M8)`、`GB200 NVL72` |
| `generation_order` | `INTEGER` | Y | 世代排序（1, 2, 3...） |
| `prev_generation_id` | `TEXT FK` | N | 指向前一代 `product_generations.id`，供「歷代供應鏈比對 (Gen Diff)」使用 |
| `spec_grade` | `TEXT` | Y | 標準化規格等級（如 `M8`、`3nm`、`CoWoS-L`、`800G`、`Liquid-1200W`），用於斷鏈時精準篩選「同規格替代廠」 |
| `spec_tags` | `TEXT` | Y | JSON 字串陣列，補充技術標籤，如 `["M8","Low-Dk","HVLP3"]` |
| `lifecycle_status` | `TEXT` | Y | 生命週期：`rd`（研發）/ `qualification`（認證中）/ `ramp`（爬坡）/ `mass_production`（量產中）/ `eol`（停產退場）/ `disrupted`（斷鏈異常） |
| `release_period` | `TEXT` | N | 上市／量產時程，如 `2025 Q1`、`2026 H2` |
| `notes_md` | `TEXT` | N | 該世代規格升級重點、ASP 變化、瓶頸分析 |

### 3.7 `supply_edges`（產品世代供給關係表）
嚴格連結 `from_product_gen_id → to_product_gen_id`，並記錄動態狀態、時間軸、供貨角色與驗證可信度。

| 欄位 | 型別 | 必填 | 說明與範例 |
|---|---|---|---|
| `id` | `TEXT PK` | Y | 唯一邊 ID |
| `from_product_gen_id` | `TEXT FK` | Y | 供應商產品世代（上游） |
| `to_product_gen_id` | `TEXT FK` | Y | 客戶產品世代（下游） |
| `status` | `TEXT` | Y | 狀態：`active`（供貨中）/ `qualification`（認證驗證中）/ `backup`（備援待命）/ `disrupted`（突發斷鏈停供）/ `replaced`（遭取代）/ `ended`（世代自然結束） |
| `supply_role` | `TEXT` | Y | 供貨角色：`sole`（獨供）/ `primary`（一供主力）/ `secondary`（二供）/ `backup`（備援） |
| `share_pct` | `REAL` | N | 預估供貨占比（0~100），如 `75` |
| `switching_difficulty` | `TEXT` | Y | 切換難度：`low` / `medium` / `high` / `critical` |
| `qualification_months` | `INTEGER` | N | 替換新供應商所需認證月數，如 `9` |
| `effective_from` | `TEXT` | N | 生效起點，如 `2024-Q4` |
| `effective_to` | `TEXT` | N | 結束或斷鏈時間，空值代表持續中 |
| `status_reason` | `TEXT` | N | 狀態變動或斷鏈原因，如 `良率未達標降單`、`財務危機停止出貨` |
| `confidence` | `TEXT` | Y | 資訊可信度：`confirmed`（已證實）/ `likely`（高機率）/ `rumor`（市場傳聞） |
| `source_url` | `TEXT` | N | 法說會、財報或新聞連結 |
| `source_note` | `TEXT` | N | 資料來源簡記，如 `2025 Q4 法說會` |
| `notes` | `TEXT` | N | 額外補充說明 |

---

## 4. 核心分析演算法

### 4.1 動態上下游分級（Dynamic Relative Tiering）
當使用者選定任意目標節點（某個「產品世代」或「公司」）：
1. 僅沿有效供給邊（預設 `status IN ('active', 'backup', 'qualification')`）進行雙向 BFS：
   - **上游方向（Reverse BFS）**：距離 1 步 = `Tier 1`（直接供應商），2 步 = `Tier 2`，3 步 = `Tier 3`...
   - **下游方向（Forward BFS）**：距離 1 步 = `下游 +1`（直接客戶），2 步 = `下游 +2`...
2. 因此同一顆 `台光電 EM-892K (M8)`：
   - 以 `金像電 GB200 OAM 板` 為焦點時，它是 **Tier 1**；
   - 以 `鴻海 GB200 NVL72 機櫃` 為焦點時，它是 **Tier 2**；
   - 以 `智邦 800G 交換器` 為焦點時，它則是網通產業的 **Tier 2**。

### 4.2 斷鏈衝擊模擬與三層替代廠排序（What-if Disruption Engine）
當任一公司（財務/火災）或產品世代發生真實或模擬斷鏈：
1. **初始失效集合**：真實 `health_status IN ('disrupted','bankrupt')` 的公司旗下全部產品世代 + 真實 `lifecycle_status = 'disrupted'` 的世代 + 使用者於模擬器勾選的假設斷鏈公司/產品/連線。
2. **衝擊判定（單點瓶頸偵測）**：針對每個受斷鏈波及的「客戶產品世代 × 斷鏈零組件品類」：
   - **`critical`（致命停擺）**：斷裂邊為 `sole`（獨供），或該品類流失供貨占比 ≥ 60% 且無其他正常供應商，或 `switching_difficulty = 'critical'`。
   - **`high`（重大瓶頸）**：斷裂邊為 `primary`（一供）、流失占比 ≥ 30%，或認證週期 ≥ 6 個月。
   - **`moderate`（可轉單緩衝）**：已有其他正常的 `secondary` / `backup` 供應商可承接部分或全部份額。
3. **跨級聯傳導**：若某客戶產品世代遭受 `critical` 或 `high` 衝擊，系統進一步往下游標記間接連帶風險（Cascading Impact），讓使用者一眼看到跨產業終端產品會如何被拖累。
4. **自動推薦潛在替代供應商（3 級排序）**：
   - **Level 1 — 既有認證二供／備援廠**：已與該客戶產品世代建立 `active` / `backup` / `qualification` 連線、屬同一 `component_category_id` 且自身未斷鏈的廠商（切換最快）。
   - **Level 2 — 同品類＋同規格等級（`spec_grade` 完全一致）**：未連上該客戶，但其他公司擁有相同 `component_category_id` 且 `spec_grade` 相同、處於量產/爬坡狀態且公司健康的產品世代。
   - **Level 3 — 同品類其他規格同業**：同 `component_category_id` 的健康廠商，列為中長期候選（需確認規格相容與認證週期）。

### 4.3 畫布自動聚合連線（Nested Collapse Roll-up）
當巢狀框框處於收合狀態時：
- 任何底層 `from_product_gen_id → to_product_gen_id` 連線會分別向上解析到目前畫布上**最深的可見祖先節點**（產品世代 → 公司框 → 次產業框 → 大產業框）。
- 相同 `(visibleSource, visibleTarget)` 的多條底層連線會自動彙總成一條**聚合邊**，顯示「總條數、獨供數、斷鏈警示數」，點擊可展開查看每一條明細，確保跨多產業縮放時完全不會變毛線球。

---

## 5. CSV / Google Sheets 匯入匯出規範

系統支援將 7 張表完整匯出為標準 CSV（可直接貼進 Google Sheets 分頁維護），亦支援單表上傳/貼上 CSV 執行 `UPSERT`（依 `id` 新增或更新），欄位順序與上述資料表欄位一致。
