/**
 * ============================================================================
 * 中医疾病推演引擎 (TCM Disease Simulation Engine)
 * ============================================================================
 *
 * 灵感来自 MiroFish 多智能体架构，采用分阶段流水线设计：
 *   图谱构建 → 环境搭建 → 模拟推演 → 报告生成
 *
 * 使用预定义中医知识图谱 + 规则引擎 + 状态机替代 LLM，
 * 实现完全本地化的中医辨证论治推演。
 *
 * 模式：IIFE（立即调用函数表达式）
 * 暴露接口：window.TCMSimulation
 *
 * @version 1.0.0
 * @author TCM Simulation Engine
 * @license MIT
 * ============================================================================
 */
(function (global) {
  'use strict';

  // ==========================================================================
  // 第一部分：常量与枚举定义
  // ==========================================================================

  /**
   * 实体类型枚举
   * 定义中医知识图谱中所有实体类型
   */
  var ENTITY_TYPES = {
    ORGAN: '脏腑',       // 肝、心、脾、肺、肾、胆、小肠、胃、大肠、膀胱、心包、三焦
    MERIDIAN: '经络',    // 十二正经 + 奇经八脉
    HERB: '中药',        // 常用中药
    FORMULA: '方剂',     // 经典方剂
    SYMPTOM: '症状',     // 临床症状
    SYNDROME: '证型',    // 中医证型
    ACUPOINT: '穴位',    // 常用穴位
    PATHOGEN: '病邪'     // 风、寒、暑、湿、燥、火、痰、瘀、食积
  };

  /**
   * 关系类型枚举
   * 定义实体之间的关系类型
   */
  var RELATION_TYPES = {
    BELONGS_TO: '归属',         // 症状→证型, 中药→方剂
    TREATS: '治疗',             // 方剂→证型, 穴位→证型
    MERIDIAN_ENTERS: '归经',    // 中药→经络
    ORGAN_RELATED: '脏腑相关',  // 经络→脏腑
    CAUSES: '导致',             // 病邪→症状, 病邪→证型
    INTERACTS: '相互作用',      // 中药↔中药（配伍）
    TRANSFORMS: '传变',         // 证型→证型（病情演变）
    CONTRAINDICATED: '禁忌'     // 中药↔中药（十八反十九畏）
  };

  /**
   * 五行相生相克关系
   */
  var FIVE_ELEMENTS = {
    木: { generates: '火', restricts: '土', color: '#4CAF50' },
    火: { generates: '土', restricts: '金', color: '#F44336' },
    土: { generates: '金', restricts: '水', color: '#FF9800' },
    金: { generates: '水', restricts: '木', color: '#FFD700' },
    水: { generates: '木', restricts: '火', color: '#2196F3' }
  };

  // ==========================================================================
  // 第二部分：脏腑数据
  // ==========================================================================

  /**
   * 五脏六腑数据
   * 包含脏腑的基本属性、功能、相关症状和证型
   */
  var ORGANS = [
    {
      id: 'liver', name: '肝', element: '木', meridian: '足厥陰肝经', pair: 'gallbladder',
      functions: '主疏泄、主藏血、主筋、开窍于目',
      symptoms: ['脅痛', '頭痛', '目赤', '口苦', '易怒', '眩暈', '抽搐', '月經不調', '耳鳴', '煩躁', '胸悶', '善太息'],
      syndromes: ['肝氣鬱結', '肝火上炎', '肝陰虛', '肝陽上亢', '肝血虛', '肝膽濕熱']
    },
    {
      id: 'heart', name: '心', element: '火', meridian: '手少陰心經', pair: 'small_intestine',
      functions: '主神明、主血脉、主汗、開竅於舌',
      symptoms: ['心悸', '失眠', '多夢', '健忘', '舌痛', '胸悶', '怔忡', '煩躁', '神昏', '口舌生瘡'],
      syndromes: ['心氣虛', '心血虛', '心火亢盛', '心陰虛', '痰火擾心', '心血瘀阻']
    },
    {
      id: 'spleen', name: '脾', element: '土', meridian: '足太陰脾經', pair: 'stomach',
      functions: '主運化、主統血、主升清、主肌肉四肢、開竅於口',
      symptoms: ['食少', '腹脹', '便溏', '乏力', '水腫', '出血', '脫垂', '面色萎黃', '口淡', '噯氣'],
      syndromes: ['脾氣虛', '脾陽虛', '脾不統血', '寒濕困脾', '濕熱蘊脾']
    },
    {
      id: 'lung', name: '肺', element: '金', meridian: '手太陰肺經', pair: 'large_intestine',
      functions: '主氣、司呼吸、主宣發肅降、通調水道、主皮毛、開竅於鼻',
      symptoms: ['咳嗽', '氣喘', '胸悶', '鼻塞', '自汗', '惡風', '咽痛', '痰多', '聲音嘶啞', '皮毛枯槁'],
      syndromes: ['肺氣虛', '肺陰虛', '風寒束肺', '風熱犯肺', '痰熱壅肺', '燥邪傷肺']
    },
    {
      id: 'kidney', name: '腎', element: '水', meridian: '足少陰腎經', pair: 'bladder',
      functions: '主藏精、主水液代謝、主納氣、主骨生髓、開竅於耳',
      symptoms: ['腰膝酸軟', '耳鳴', '遺精', '水腫', '小便異常', '陽痿', '早洩', '頭暈', '齒搖', '髮白'],
      syndromes: ['腎陽虛', '腎陰虛', '腎精虧虛', '腎氣不固', '腎水泛濫']
    },
    {
      id: 'gallbladder', name: '膽', element: '木', meridian: '足少陽膽經', pair: 'liver',
      functions: '貯存膽汁、主決斷',
      symptoms: ['口苦', '咽乾', '目眩', '脅痛', '驚悸', '失眠'],
      syndromes: ['肝膽濕熱', '膽鬱痰擾']
    },
    {
      id: 'stomach', name: '胃', element: '土', meridian: '足陽明胃經', pair: 'spleen',
      functions: '主受納腐熟水谷、主通降',
      symptoms: ['胃痛', '噯氣', '噁心', '嘔吐', '消谷善飢', '口臭', '齦腫'],
      syndromes: ['胃火熾盛', '胃陰虛', '食滯胃脘', '寒邪犯胃', '胃氣虛']
    },
    {
      id: 'small_intestine', name: '小腸', element: '火', meridian: '手太陽小腸經', pair: 'heart',
      functions: '主受盛化物、主泌別清濁',
      symptoms: ['腹痛', '腹瀉', '小便赤澀'],
      syndromes: ['小腸實熱', '小腸虛寒']
    },
    {
      id: 'large_intestine', name: '大腸', element: '金', meridian: '手陽明大腸經', pair: 'lung',
      functions: '主傳導糟粕、主津',
      symptoms: ['便秘', '腹瀉', '腹痛', '裏急後重'],
      syndromes: ['大腸濕熱', '腸道津虧', '大腸虛寒']
    },
    {
      id: 'bladder', name: '膀胱', element: '水', meridian: '足太陽膀胱經', pair: 'kidney',
      functions: '主貯尿排尿、主津液',
      symptoms: ['尿頻', '尿急', '尿痛', '遺尿', '小便不利'],
      syndromes: ['膀胱濕熱', '膀胱虛寒']
    },
    {
      id: 'pericardium', name: '心包', element: '火', meridian: '手厥陰心包經', pair: 'triple_burner',
      functions: '代心行令、保護心臟',
      symptoms: ['心煩', '胸悶', '神昏', '譫語'],
      syndromes: ['熱陷心包', '痰蒙心竅']
    },
    {
      id: 'triple_burner', name: '三焦', element: '火', meridian: '手少陽三焦經', pair: 'pericardium',
      functions: '主持諸氣、總司全身氣機和氣化、為水液運行的通道',
      symptoms: ['水腫', '小便不利', '耳鳴', '脅脹'],
      syndromes: ['三焦不通']
    }
  ];

  // ==========================================================================
  // 第三部分：证型数据（30+ 证型）
  // ==========================================================================

  /**
   * 中医证型数据
   * 每个证型包含所属脏腑、主要症状、舌象、脉象、治法和代表方剂
   */
  var SYNDROMES = [
    // ---- 肝系证型 ----
    {
      id: 'liver_qi_stagnation', name: '肝氣鬱結', organ: 'liver', category: '實證',
      symptoms: ['脅痛', '善太息', '易怒', '胸悶', '精神抑鬱', '咽中如有物阻'],
      tongue: '舌淡紅，苔薄白', pulse: '弦',
      treatment: '疏肝理氣', formula: '逍遙散',
      pathogen: null
    },
    {
      id: 'liver_fire_flaming', name: '肝火上炎', organ: 'liver', category: '熱證',
      symptoms: ['頭痛', '目赤', '口苦', '易怒', '脅痛', '耳鳴', '便秘', '尿黃'],
      tongue: '舌紅，苔黃', pulse: '弦數',
      treatment: '清肝瀉火', formula: '龍膽瀉肝湯',
      pathogen: '火'
    },
    {
      id: 'liver_yin_deficiency', name: '肝陰虛', organ: 'liver', category: '虛證',
      symptoms: ['眩暈', '目澀', '脅痛', '五心煩熱', '盜汗', '口乾'],
      tongue: '舌紅少苔', pulse: '弦細數',
      treatment: '養陰柔肝', formula: '一貫煎',
      pathogen: null
    },
    {
      id: 'liver_yang_hyperactivity', name: '肝陽上亢', organ: 'liver', category: '本虛標實',
      symptoms: ['眩暈', '頭痛', '耳鳴', '面紅目赤', '急躁易怒', '腰膝酸軟'],
      tongue: '舌紅，苔薄黃', pulse: '弦有力',
      treatment: '平肝潛陽', formula: '天麻鉤藤飲',
      pathogen: null
    },
    {
      id: 'liver_blood_deficiency', name: '肝血虛', organ: 'liver', category: '虛證',
      symptoms: ['眩暈', '視物模糊', '面色萎黃', '肢體麻木', '月經量少', '爪甲枯脆'],
      tongue: '舌淡', pulse: '弦細',
      treatment: '補血養肝', formula: '四物湯',
      pathogen: null
    },
    {
      id: 'liver_gallbladder_damp_heat', name: '肝膽濕熱', organ: 'liver', category: '實證',
      symptoms: ['脅痛', '口苦', '噁心', '嘔吐', '身目發黃', '尿黃', '帶下黃臭'],
      tongue: '舌紅，苔黃膩', pulse: '弦滑數',
      treatment: '清熱利濕', formula: '龍膽瀉肝湯',
      pathogen: '濕熱'
    },
    // ---- 心系证型 ----
    {
      id: 'heart_qi_deficiency', name: '心氣虛', organ: 'heart', category: '虛證',
      symptoms: ['心悸', '氣短', '自汗', '乏力', '活動後加重', '面色淡白'],
      tongue: '舌淡', pulse: '虛弱',
      treatment: '補益心氣', formula: '養心湯',
      pathogen: null
    },
    {
      id: 'heart_blood_deficiency', name: '心血虛', organ: 'heart', category: '虛證',
      symptoms: ['心悸', '失眠', '多夢', '健忘', '眩暈', '面色淡白'],
      tongue: '舌淡', pulse: '細弱',
      treatment: '補養心血', formula: '歸脾湯',
      pathogen: null
    },
    {
      id: 'heart_fire_hyperactivity', name: '心火亢盛', organ: 'heart', category: '熱證',
      symptoms: ['心煩', '失眠', '口舌生瘡', '面赤', '口渴', '尿黃', '吐血'],
      tongue: '舌尖紅絳', pulse: '數',
      treatment: '清心瀉火', formula: '導赤散',
      pathogen: '火'
    },
    {
      id: 'heart_yin_deficiency', name: '心陰虛', organ: 'heart', category: '虛證',
      symptoms: ['心悸', '失眠', '五心煩熱', '盜汗', '口乾', '健忘'],
      tongue: '舌紅少津', pulse: '細數',
      treatment: '滋陰養心', formula: '天王補心丹',
      pathogen: null
    },
    {
      id: 'phlegm_fire_disturbing_heart', name: '痰火擾心', organ: 'heart', category: '實證',
      symptoms: ['心煩', '失眠', '譫語', '狂躁', '咳吐黃痰', '便秘'],
      tongue: '舌紅，苔黃膩', pulse: '滑數',
      treatment: '清心豁痰', formula: '溫膽湯',
      pathogen: '痰火'
    },
    {
      id: 'heart_blood_stasis', name: '心血瘀阻', organ: 'heart', category: '實證',
      symptoms: ['心悸', '胸悶', '胸痛如刺', '痛引肩背', '唇甲青紫'],
      tongue: '舌暗紅，有瘀斑', pulse: '澀',
      treatment: '活血化瘀', formula: '血府逐瘀湯',
      pathogen: '瘀'
    },
    // ---- 脾系证型 ----
    {
      id: 'spleen_qi_deficiency', name: '脾氣虛', organ: 'spleen', category: '虛證',
      symptoms: ['食少', '腹脹', '便溏', '乏力', '面色萎黃', '消瘦', '脫垂'],
      tongue: '舌淡，苔白', pulse: '緩弱',
      treatment: '健脾益氣', formula: '四君子湯',
      pathogen: null
    },
    {
      id: 'spleen_yang_deficiency', name: '脾陽虛', organ: 'spleen', category: '虛寒證',
      symptoms: ['腹脹', '食少', '便溏', '畏寒肢冷', '腹痛喜溫', '水腫'],
      tongue: '舌淡胖，苔白滑', pulse: '沉遲無力',
      treatment: '溫中健脾', formula: '理中湯',
      pathogen: '寒'
    },
    {
      id: 'spleen_fails_to_govern_blood', name: '脾不統血', organ: 'spleen', category: '虛證',
      symptoms: ['便血', '尿血', '皮下出血', '月經過多', '面色淡白', '乏力'],
      tongue: '舌淡', pulse: '細弱',
      treatment: '補脾攝血', formula: '歸脾湯',
      pathogen: null
    },
    {
      id: 'cold_damp_encumbering_spleen', name: '寒濕困脾', organ: 'spleen', category: '實證',
      symptoms: ['腹脹', '食少', '便溏', '噁心', '頭身困重', '黃疸色暗'],
      tongue: '舌淡胖，苔白膩', pulse: '濡緩',
      treatment: '溫中化濕', formula: '胃苓湯',
      pathogen: '寒濕'
    },
    {
      id: 'damp_heat_accumulating_spleen', name: '濕熱蘊脾', organ: 'spleen', category: '實證',
      symptoms: ['腹脹', '食少', '噁心', '身目發黃', '身熱不揚', '便溏不爽'],
      tongue: '舌紅，苔黃膩', pulse: '濡數',
      treatment: '清熱化濕', formula: '連朴飲',
      pathogen: '濕熱'
    },
    // ---- 肺系证型 ----
    {
      id: 'lung_qi_deficiency', name: '肺氣虛', organ: 'lung', category: '虛證',
      symptoms: ['咳嗽', '氣短', '自汗', '惡風', '乏力', '易感冒', '聲音低弱'],
      tongue: '舌淡', pulse: '虛弱',
      treatment: '補肺益氣', formula: '補肺湯',
      pathogen: null
    },
    {
      id: 'lung_yin_deficiency', name: '肺陰虛', organ: 'lung', category: '虛證',
      symptoms: ['乾咳', '少痰', '咽乾', '聲音嘶啞', '五心煩熱', '盜汗'],
      tongue: '舌紅少苔', pulse: '細數',
      treatment: '滋陰潤肺', formula: '百合固金湯',
      pathogen: null
    },
    {
      id: 'wind_cold_binding_lung', name: '風寒束肺', organ: 'lung', category: '實證',
      symptoms: ['咳嗽', '氣喘', '痰白清稀', '惡寒', '發熱', '鼻塞', '無汗'],
      tongue: '舌淡紅，苔薄白', pulse: '浮緊',
      treatment: '宣肺散寒', formula: '麻黃湯',
      pathogen: '風寒'
    },
    {
      id: 'wind_heat_invading_lung', name: '風熱犯肺', organ: 'lung', category: '實證',
      symptoms: ['咳嗽', '痰黃稠', '發熱', '口渴', '咽痛', '鼻塞流黃涕'],
      tongue: '舌紅，苔薄黃', pulse: '浮數',
      treatment: '疏風清熱，宣肺止咳', formula: '桑菊飲',
      pathogen: '風熱'
    },
    {
      id: 'phlegm_heat_obstructing_lung', name: '痰熱壅肺', organ: 'lung', category: '實證',
      symptoms: ['咳嗽', '氣喘', '痰多黃稠', '發熱', '胸痛', '口渴'],
      tongue: '舌紅，苔黃膩', pulse: '滑數',
      treatment: '清熱化痰，宣肺平喘', formula: '清氣化痰丸',
      pathogen: '痰熱'
    },
    {
      id: 'dryness_injuring_lung', name: '燥邪傷肺', organ: 'lung', category: '實證',
      symptoms: ['乾咳', '無痰或少痰', '咽乾', '鼻燥', '胸痛', '皮膚乾燥'],
      tongue: '舌紅少津，苔薄白而乾', pulse: '浮細數',
      treatment: '潤肺止咳', formula: '桑杏湯',
      pathogen: '燥'
    },
    // ---- 肾系证型 ----
    {
      id: 'kidney_yang_deficiency', name: '腎陽虛', organ: 'kidney', category: '虛寒證',
      symptoms: ['腰膝酸軟', '畏寒肢冷', '陽痿', '早洩', '小便清長', '水腫', '面色白'],
      tongue: '舌淡胖，苔白', pulse: '沉遲無力',
      treatment: '溫補腎陽', formula: '金匱腎氣丸',
      pathogen: '寒'
    },
    {
      id: 'kidney_yin_deficiency', name: '腎陰虛', organ: 'kidney', category: '虛證',
      symptoms: ['腰膝酸軟', '頭暈耳鳴', '遺精', '五心煩熱', '盜汗', '口乾咽燥'],
      tongue: '舌紅少苔', pulse: '細數',
      treatment: '滋補腎陰', formula: '六味地黃丸',
      pathogen: null
    },
    {
      id: 'kidney_essence_deficiency', name: '腎精虧虛', organ: 'kidney', category: '虛證',
      symptoms: ['發育遲緩', '早衰', '健忘', '耳鳴', '齒搖', '不孕不育'],
      tongue: '舌淡', pulse: '沉細',
      treatment: '補益腎精', formula: '左歸丸',
      pathogen: null
    },
    {
      id: 'kidney_qi_not_solid', name: '腎氣不固', organ: 'kidney', category: '虛證',
      symptoms: ['腰膝酸軟', '小便頻數', '遺尿', '滑精', '胎動不安'],
      tongue: '舌淡', pulse: '沉弱',
      treatment: '補腎固澀', formula: '縮泉丸',
      pathogen: null
    },
    {
      id: 'kidney_water_overflow', name: '腎水泛濫', organ: 'kidney', category: '虛寒證',
      symptoms: ['全身水腫', '腰以下尤甚', '畏寒肢冷', '腰膝酸軟', '小便不利'],
      tongue: '舌淡胖，苔白滑', pulse: '沉遲',
      treatment: '溫腎利水', formula: '真武湯',
      pathogen: '水'
    },
    // ---- 胃系证型 ----
    {
      id: 'stomach_fire', name: '胃火熾盛', organ: 'stomach', category: '熱證',
      symptoms: ['胃痛', '消谷善飢', '口臭', '齦腫出血', '便秘', '尿黃'],
      tongue: '舌紅，苔黃', pulse: '滑數',
      treatment: '清胃瀉火', formula: '清胃散',
      pathogen: '火'
    },
    {
      id: 'stomach_yin_deficiency', name: '胃陰虛', organ: 'stomach', category: '虛證',
      symptoms: ['胃痛隱隱', '飢不欲食', '口燥咽乾', '乾嘔', '大便乾結'],
      tongue: '舌紅少苔', pulse: '細數',
      treatment: '養陰益胃', formula: '益胃湯',
      pathogen: null
    },
    {
      id: 'food_retention_stomach', name: '食滯胃脘', organ: 'stomach', category: '實證',
      symptoms: ['胃脘脹痛', '噯腐吞酸', '厭食', '噁心嘔吐', '大便酸臭'],
      tongue: '舌苔厚膩', pulse: '滑',
      treatment: '消食導滯', formula: '保和丸',
      pathogen: '食積'
    },
    // ---- 外感证型 ----
    {
      id: 'taiyang_wind_cold', name: '外感風寒', organ: 'lung', category: '實證',
      symptoms: ['惡寒', '發熱', '頭痛', '身痛', '無汗', '鼻塞', '噴嚏'],
      tongue: '舌淡紅，苔薄白', pulse: '浮緊',
      treatment: '辛溫解表', formula: '麻黃湯',
      pathogen: '風寒'
    },
    {
      id: 'shaoyang_syndrome', name: '少陽證', organ: 'gallbladder', category: '實證',
      symptoms: ['往來寒熱', '胸脇苦滿', '口苦', '咽乾', '目眩', '不欲飲食'],
      tongue: '舌淡紅，苔白', pulse: '弦',
      treatment: '和解少陽', formula: '小柴胡湯',
      pathogen: null
    },
    {
      id: 'yangming_heat', name: '陽明經證', organ: 'stomach', category: '熱證',
      symptoms: ['大熱', '大汗', '大渴', '脈洪大', '面赤', '心煩'],
      tongue: '舌紅，苔黃燥', pulse: '洪大',
      treatment: '清熱生津', formula: '白虎湯',
      pathogen: '熱'
    },
    {
      id: 'yangming_organ', name: '陽明腑證', organ: 'large_intestine', category: '實證',
      symptoms: ['日晡潮熱', '腹滿痛', '便秘', '譫語', '手足濈然汗出'],
      tongue: '舌紅，苔黃燥或焦黑', pulse: '沉實',
      treatment: '峻下熱結', formula: '大承氣湯',
      pathogen: '熱結'
    }
  ];

  // ==========================================================================
  // 第四部分：方剂数据（20+ 经典方剂）
  // ==========================================================================

  /**
   * 经典方剂数据
   * 包含方剂组成、来源、主治证型及加减变化
   */
  var FORMULAS = [
    {
      id: 'mahuang_tang', name: '麻黃湯', source: '傷寒論', author: '張仲景',
      herbs: ['麻黃', '桂枝', '杏仁', '甘草'],
      syndromes: ['風寒束肺', '外感風寒'],
      modifications: [
        { condition: '發熱重', add: '石膏', remove: [] },
        { condition: '咳嗽重', add: '紫菀', remove: [] },
        { condition: '汗出惡風', add: '白芍', remove: ['麻黃'] }
      ]
    },
    {
      id: 'guizhi_tang', name: '桂枝湯', source: '傷寒論', author: '張仲景',
      herbs: ['桂枝', '白芍', '甘草', '生薑', '大棗'],
      syndromes: ['外感風寒'],
      modifications: [
        { condition: '項背強痛', add: '葛根', remove: [] },
        { condition: '喘息', add: '厚朴', remove: [] },
        { condition: '惡寒重', add: '附子', remove: [] }
      ]
    },
    {
      id: 'xiaochaihu_tang', name: '小柴胡湯', source: '傷寒論', author: '張仲景',
      herbs: ['柴胡', '黃芩', '人參', '半夏', '甘草', '生薑', '大棗'],
      syndromes: ['少陽證', '肝氣鬱結'],
      modifications: [
        { condition: '胸脇苦滿', add: '鬱金', remove: [] },
        { condition: '口苦甚', add: '梔子', remove: [] },
        { condition: '嘔吐甚', add: '竹茹', remove: [] }
      ]
    },
    {
      id: 'sini_tang', name: '四逆湯', source: '傷寒論', author: '張仲景',
      herbs: ['附子', '乾薑', '甘草'],
      syndromes: ['腎陽虛', '脾陽虛'],
      modifications: [
        { condition: '腹瀉甚', add: '肉豆蔻', remove: [] },
        { condition: '脫陽危證', add: '人參', remove: [] }
      ]
    },
    {
      id: 'lizhong_tang', name: '理中湯', source: '傷寒論', author: '張仲景',
      herbs: ['人參', '乾薑', '白朮', '甘草'],
      syndromes: ['脾陽虛'],
      modifications: [
        { condition: '腹瀉甚', add: '肉豆蔻', remove: [] },
        { condition: '嘔吐甚', add: '半夏', remove: [] },
        { condition: '寒重', add: '附子', remove: [] }
      ]
    },
    {
      id: 'baihu_tang', name: '白虎湯', source: '傷寒論', author: '張仲景',
      herbs: ['石膏', '知母', '甘草', '粳米'],
      syndromes: ['陽明經證'],
      modifications: [
        { condition: '氣陰兩傷', add: '人參', remove: [] },
        { condition: '溫病壯熱', add: '犀角', remove: [] }
      ]
    },
    {
      id: 'dachengqi_tang', name: '大承氣湯', source: '傷寒論', author: '張仲景',
      herbs: ['大黃', '厚朴', '枳實', '芒硝'],
      syndromes: ['陽明腑證'],
      modifications: [
        { condition: '痞滿甚', add: '木香', remove: [] },
        { condition: '陰虛便秘', add: '玄參', remove: [] }
      ]
    },
    {
      id: 'sijunzi_tang', name: '四君子湯', source: '太平惠民和劑局方', author: '陳師文等',
      herbs: ['人參', '白朮', '茯苓', '甘草'],
      syndromes: ['脾氣虛'],
      modifications: [
        { condition: '食少腹脹', add: '陳皮', remove: [] },
        { condition: '氣虛下陷', add: '黃芪', remove: [] },
        { condition: '痰多', add: '半夏', remove: [] }
      ]
    },
    {
      id: 'siwu_tang', name: '四物湯', source: '太平惠民和劑局方', author: '陳師文等',
      herbs: ['熟地黃', '當歸', '白芍', '川芎'],
      syndromes: ['肝血虛', '心血虛'],
      modifications: [
        { condition: '血虛有寒', add: '肉桂', remove: [] },
        { condition: '血虛有熱', add: '牡丹皮', remove: [] },
        { condition: '出血', add: '阿膠', remove: [] }
      ]
    },
    {
      id: 'liuwei_dihuang_wan', name: '六味地黃丸', source: '小兒藥證直訣', author: '錢乙',
      herbs: ['熟地黃', '山藥', '山茱萸', '茯苓', '牡丹皮', '澤瀉'],
      syndromes: ['腎陰虛', '肝陰虛'],
      modifications: [
        { condition: '陰虛火旺', add: '知母', remove: [] },
        { condition: '骨蒸潮熱', add: '龜甲', remove: [] },
        { condition: '頭暈目眩', add: '枸杞子', remove: [] }
      ]
    },
    {
      id: 'guipi_tang', name: '歸脾湯', source: '濟生方', author: '嚴用和',
      herbs: ['黃芪', '人參', '白朮', '當歸', '龍眼肉', '酸棗仁', '茯神', '遠志', '木香', '甘草', '生薑', '大棗'],
      syndromes: ['心血虛', '脾不統血'],
      modifications: [
        { condition: '出血甚', add: '艾葉', remove: [] },
        { condition: '失眠甚', add: '合歡皮', remove: [] }
      ]
    },
    {
      id: 'xiaoyao_san', name: '逍遙散', source: '太平惠民和劑局方', author: '陳師文等',
      herbs: ['柴胡', '當歸', '白芍', '白朮', '茯苓', '甘草', '薄荷', '生薑'],
      syndromes: ['肝氣鬱結'],
      modifications: [
        { condition: '肝鬱化火', add: '牡丹皮', remove: [] },
        { condition: '血虛甚', add: '熟地黃', remove: [] },
        { condition: '脅痛甚', add: '延胡索', remove: [] }
      ]
    },
    {
      id: 'longdan_xiegan_tang', name: '龍膽瀉肝湯', source: '醫方集解', author: '汪昂',
      herbs: ['龍膽草', '黃芩', '梔子', '澤瀉', '木通', '車前子', '當歸', '生地黃', '柴胡', '甘草'],
      syndromes: ['肝火上炎', '肝膽濕熱'],
      modifications: [
        { condition: '濕重', add: '茵陳', remove: [] },
        { condition: '熱重', add: '黃連', remove: [] }
      ]
    },
    {
      id: 'wendan_tang', name: '溫膽湯', source: '三因極一病證方論', author: '陳言',
      herbs: ['半夏', '竹茹', '枳實', '陳皮', '茯苓', '甘草'],
      syndromes: ['痰火擾心', '膽鬱痰擾'],
      modifications: [
        { condition: '心煩甚', add: '黃連', remove: [] },
        { condition: '嘔吐甚', add: '生薑', remove: [] }
      ]
    },
    {
      id: 'xuefu_zhuyu_tang', name: '血府逐瘀湯', source: '醫林改錯', author: '王清任',
      herbs: ['桃仁', '紅花', '當歸', '生地黃', '川芎', '赤芍', '牛膝', '桔梗', '柴胡', '枳殼', '甘草'],
      syndromes: ['心血瘀阻'],
      modifications: [
        { condition: '胸痛甚', add: '延胡索', remove: [] },
        { condition: '氣虛', add: '黃芪', remove: [] }
      ]
    },
    {
      id: 'buzhong_yiqi_tang', name: '補中益氣湯', source: '脾胃論', author: '李東垣',
      herbs: ['黃芪', '人參', '白朮', '甘草', '當歸', '陳皮', '升麻', '柴胡'],
      syndromes: ['脾氣虛'],
      modifications: [
        { condition: '腹瀉甚', add: '補骨脂', remove: [] },
        { condition: '血虛', add: '熟地黃', remove: [] }
      ]
    },
    {
      id: 'shenling_baizhu_san', name: '參苓白朮散', source: '太平惠民和劑局方', author: '陳師文等',
      herbs: ['人參', '白朮', '茯苓', '甘草', '山藥', '蓮子', '薏苡仁', '砂仁', '桔梗', '白扁豆'],
      syndromes: ['脾氣虛'],
      modifications: [
        { condition: '濕重', add: '蒼朮', remove: [] },
        { condition: '食滯', add: '山楂', remove: [] }
      ]
    },
    {
      id: 'zhenwu_tang', name: '真武湯', source: '傷寒論', author: '張仲景',
      herbs: ['附子', '白朮', '茯苓', '白芍', '生薑'],
      syndromes: ['腎水泛濫', '腎陽虛'],
      modifications: [
        { condition: '水腫甚', add: '澤瀉', remove: [] },
        { condition: '嘔吐甚', add: '半夏', remove: [] }
      ]
    },
    {
      id: 'gegen_tang', name: '葛根湯', source: '傷寒論', author: '張仲景',
      herbs: ['葛根', '麻黃', '桂枝', '白芍', '甘草', '生薑', '大棗'],
      syndromes: ['外感風寒'],
      modifications: [
        { condition: '項背強痛甚', add: '桂枝', remove: [] },
        { condition: '嘔吐', add: '半夏', remove: [] }
      ]
    },
    {
      id: 'banxia_xiexin_tang', name: '半夏瀉心湯', source: '傷寒論', author: '張仲景',
      herbs: ['半夏', '黃芩', '乾薑', '人參', '黃連', '大棗', '甘草'],
      syndromes: ['寒濕困脾', '脾氣虛'],
      modifications: [
        { condition: '腹脹甚', add: '厚朴', remove: [] },
        { condition: '水腫', add: '茯苓', remove: [] }
      ]
    },
    {
      id: 'suanzaoren_tang', name: '酸棗仁湯', source: '金匱要略', author: '張仲景',
      herbs: ['酸棗仁', '茯苓', '知母', '川芎', '甘草'],
      syndromes: ['心陰虛', '心血虛'],
      modifications: [
        { condition: '盜汗', add: '五味子', remove: [] },
        { condition: '心煩甚', add: '梔子', remove: [] }
      ]
    }
  ];

  // ==========================================================================
  // 第五部分：中药配伍禁忌数据（十八反、十九畏）
  // ==========================================================================

  /**
   * 十八反：两药合用会产生毒副作用
   */
  var EIGHTEEN_ANTAGONISMS = [
    { herb1: '甘草', herb2: '甘遂', type: '反' },
    { herb1: '甘草', herb2: '大戟', type: '反' },
    { herb1: '甘草', herb2: '芫花', type: '反' },
    { herb1: '甘草', herb2: '海藻', type: '反' },
    { herb1: '烏頭', herb2: '貝母', type: '反' },
    { herb1: '烏頭', herb2: '瓜蔞', type: '反' },
    { herb1: '烏頭', herb2: '半夏', type: '反' },
    { herb1: '烏頭', herb2: '白蘞', type: '反' },
    { herb1: '烏頭', herb2: '白及', type: '反' },
    { herb1: '藜蘆', herb2: '人參', type: '反' },
    { herb1: '藜蘆', herb2: '沙參', type: '反' },
    { herb1: '藜蘆', herb2: '丹參', type: '反' },
    { herb1: '藜蘆', herb2: '玄參', type: '反' },
    { herb1: '藜蘆', herb2: '苦參', type: '反' },
    { herb1: '藜蘆', herb2: '細辛', type: '反' },
    { herb1: '藜蘆', herb2: '芍藥', type: '反' }
  ];

  /**
   * 十九畏：两药合用会降低药效或产生不良反应
   */
  var NINETEEN_MUTUAL_ANTIPATHIES = [
    { herb1: '硫黃', herb2: '朴硝', type: '畏' },
    { herb1: '水銀', herb2: '砒霜', type: '畏' },
    { herb1: '狼毒', herb2: '密陀僧', type: '畏' },
    { herb1: '巴豆', herb2: '牽牛', type: '畏' },
    { herb1: '丁香', herb2: '鬱金', type: '畏' },
    { herb1: '川烏', herb2: '犀角', type: '畏' },
    { herb1: '草烏', herb2: '犀角', type: '畏' },
    { herb1: '牙硝', herb2: '三稜', type: '畏' },
    { herb1: '官桂', herb2: '石脂', type: '畏' },
    { herb1: '人參', herb2: '五靈脂', type: '畏' }
  ];

  // ==========================================================================
  // 第六部分：病情传变规则（20+ 条）
  // ==========================================================================

  /**
   * 病情传变规则
   * 描述证型之间的演变关系、条件和概率
   */
  var TRANSFORM_RULES = [
    // 肺系传变
    { from: '風寒束肺', to: '風熱犯肺', condition: '化熱', probability: 0.3, days: 3 },
    { from: '風寒束肺', to: '肺氣虛', condition: '遷延不愈', probability: 0.2, days: 7 },
    { from: '風寒束肺', to: '痰熱壅肺', condition: '寒郁化熱煉液成痰', probability: 0.15, days: 5 },
    { from: '風熱犯肺', to: '肺陰虛', condition: '熱傷肺陰', probability: 0.25, days: 5 },
    { from: '風熱犯肺', to: '痰熱壅肺', condition: '熱盛煉液成痰', probability: 0.3, days: 3 },
    { from: '痰熱壅肺', to: '肺陰虛', condition: '久咳傷陰', probability: 0.2, days: 10 },
    { from: '肺氣虛', to: '肺陰虛', condition: '氣虛及陰', probability: 0.15, days: 14 },
    { from: '肺氣虛', to: '脾氣虛', condition: '土不生金（子盜母氣）', probability: 0.3, days: 10 },
    // 肝系传变
    { from: '肝氣鬱結', to: '肝火上炎', condition: '氣鬱化火', probability: 0.4, days: 5 },
    { from: '肝氣鬱結', to: '肝血虛', condition: '久鬱耗血', probability: 0.2, days: 14 },
    { from: '肝氣鬱結', to: '肝膽濕熱', condition: '氣鬱生濕化熱', probability: 0.15, days: 7 },
    { from: '肝火上炎', to: '肝陰虛', condition: '火盛傷陰', probability: 0.35, days: 7 },
    { from: '肝陰虛', to: '肝陽上亢', condition: '陰虛陽亢', probability: 0.4, days: 10 },
    { from: '肝陽上亢', to: '肝風內動', condition: '陽極化風', probability: 0.2, days: 3 },
    // 心系传变
    { from: '心火亢盛', to: '心陰虛', condition: '火盛傷陰', probability: 0.4, days: 5 },
    { from: '心血虛', to: '心陰虛', condition: '血虛及陰', probability: 0.3, days: 10 },
    { from: '心血瘀阻', to: '心氣虛', condition: '瘀阻氣機', probability: 0.25, days: 14 },
    // 脾系传变
    { from: '脾氣虛', to: '脾陽虛', condition: '陽氣漸虛', probability: 0.3, days: 10 },
    { from: '脾氣虛', to: '脾不統血', condition: '氣不攝血', probability: 0.15, days: 14 },
    { from: '脾氣虛', to: '寒濕困脾', condition: '脾虛生濕', probability: 0.2, days: 7 },
    { from: '脾陽虛', to: '腎陽虛', condition: '火不生土（命門火衰）', probability: 0.25, days: 14 },
    // 肾系传变
    { from: '腎陰虛', to: '肝陰虛', condition: '水不涵木', probability: 0.5, days: 7 },
    { from: '腎陰虛', to: '心陰虛', condition: '水火不濟', probability: 0.3, days: 10 },
    { from: '腎陽虛', to: '脾陽虛', condition: '命門火衰不能溫脾', probability: 0.35, days: 10 },
    { from: '腎陰虛', to: '肺陰虛', condition: '金水不生', probability: 0.3, days: 10 },
    // 跨脏腑传变
    { from: '肝氣鬱結', to: '脾氣虛', condition: '木鬱乘土', probability: 0.3, days: 7 },
    { from: '肝火上炎', to: '心火亢盛', condition: '木火刑金，母病及子', probability: 0.25, days: 5 }
  ];

  // ==========================================================================
  // 第七部分：多医家 Agent 数据
  // ==========================================================================

  /**
   * 历代名医 Agent 人设
   * 每位医家有独特的辨证风格、用药偏好和专长领域
   */
  var DOCTORS = [
    {
      id: 'zhang_zhongjing', name: '張仲景', era: '東漢', school: '經方派',
      style: '辨六經，用經方，藥簡力專',
      description: '醫聖，創立辨證論治體系，著有《傷寒論》《金匱要略》。',
      preferences: {
        formulaSource: '傷寒論',
        herbTaste: '辛甘',
        dosage: '精確',
        treatmentPrinciple: '六經辨證'
      },
      specialties: ['外感病', '脾胃病', '少陰病', '太陽病'],
      weightFactors: {
        sixMeridianSyndrome: 0.9,    // 六经辨证权重
        organSyndrome: 0.6,           // 脏腑辨证权重
        weiQiYingBlood: 0.3,         // 卫气营血辨证权重
        eightPrinciples: 0.8          // 八纲辨证权重
      }
    },
    {
      id: 'li_shizhen', name: '李時珍', era: '明朝', school: '本草派',
      style: '重本草，精辨藥性，善用藥對',
      description: '藥聖，著有《本草綱目》，精通藥物學，善用藥物配伍。',
      preferences: {
        formulaSource: '本草綱目',
        herbTaste: '甘平',
        dosage: '溫和',
        treatmentPrinciple: '藥性辨析'
      },
      specialties: ['本草學', '藥物配伍', '養生保健', '疑難雜症'],
      weightFactors: {
        sixMeridianSyndrome: 0.5,
        organSyndrome: 0.7,
        weiQiYingBlood: 0.4,
        eightPrinciples: 0.7,
        herbCompatibility: 0.95       // 药物配伍权重
      }
    },
    {
      id: 'ni_haisha', name: '倪海廈', era: '現代', school: '經方派',
      style: '古方今用，辨證精準，針藥並用',
      description: '現代中醫大家，精通經方，善治疑難重症，主張針藥並用。',
      preferences: {
        formulaSource: '傷寒金匱',
        herbTaste: '辛溫',
        dosage: '大膽',
        treatmentPrinciple: '經方直擊'
      },
      specialties: ['癌症', '心臟病', '肝膽病', '糖尿病', '腎臟病'],
      weightFactors: {
        sixMeridianSyndrome: 0.95,
        organSyndrome: 0.7,
        weiQiYingBlood: 0.3,
        eightPrinciples: 0.85,
        modernDisease: 0.9             // 现代疾病对应权重
      }
    },
    {
      id: 'ye_tianshi', name: '葉天士', era: '清朝', school: '溫病派',
      style: '衛氣營血辨證，善用清熱養陰',
      description: '溫病學大家，創立衛氣營血辨證體系，著有《溫熱論》《臨證指南醫案》。',
      preferences: {
        formulaSource: '溫熱論',
        herbTaste: '辛苦甘',
        dosage: '輕靈',
        treatmentPrinciple: '衛氣營血辨證'
      },
      specialties: ['溫病', '熱病', '陰虛', '外感熱病'],
      weightFactors: {
        sixMeridianSyndrome: 0.5,
        organSyndrome: 0.6,
        weiQiYingBlood: 0.95,         // 卫气营血辨证权重
        eightPrinciples: 0.7,
        yinNourishing: 0.9             // 养阴权重
      }
    }
  ];

  // ==========================================================================
  // 第八部分：TCMKnowledgeGraph 类 —— 中医知识图谱
  // ==========================================================================

  /**
   * TCMKnowledgeGraph 类
   * 中医知识图谱的核心数据结构，存储所有实体和关系
   */
  function TCMKnowledgeGraph() {
    // 实体存储：{ entityType: { id: entityData } }
    this.entities = {};
    // 关系存储：[{ from, to, type, data }]
    this.relations = [];
    // 初始化知识图谱
    this._init();
  }

  /**
   * 初始化知识图谱，加载所有预定义数据
   */
  TCMKnowledgeGraph.prototype._init = function () {
    var self = this;

    // 注册实体类型
    var types = Object.keys(ENTITY_TYPES);
    for (var i = 0; i < types.length; i++) {
      self.entities[ENTITY_TYPES[types[i]]] = {};
    }

    // 加载脏腑数据
    for (var j = 0; j < ORGANS.length; j++) {
      var organ = ORGANS[j];
      self.addEntity(ENTITY_TYPES.ORGAN, organ.id, organ);
    }

    // 加载证型数据
    for (var k = 0; k < SYNDROMES.length; k++) {
      var syndrome = SYNDROMES[k];
      self.addEntity(ENTITY_TYPES.SYNDROME, syndrome.id, syndrome);
      // 建立证型与脏腑的关系
      self.addRelation(syndrome.id, syndrome.organ, RELATION_TYPES.BELONGS_TO, {
        label: syndrome.name + ' → ' + self.getEntityName(ENTITY_TYPES.ORGAN, syndrome.organ)
      });
      // 建立证型与症状的关系
      for (var si = 0; si < syndrome.symptoms.length; si++) {
        self.addRelation(syndrome.id, syndrome.symptoms[si], RELATION_TYPES.CAUSES, {
          label: syndrome.name + ' → ' + syndrome.symptoms[si]
        });
      }
    }

    // 加载方剂数据
    for (var m = 0; m < FORMULAS.length; m++) {
      var formula = FORMULAS[m];
      self.addEntity(ENTITY_TYPES.FORMULA, formula.id, formula);
      // 建立方剂与证型的关系
      for (var fi = 0; fi < formula.syndromes.length; fi++) {
        self.addRelation(formula.id, formula.syndromes[fi], RELATION_TYPES.TREATS, {
          label: formula.name + ' 治療 ' + formula.syndromes[fi]
        });
      }
      // 建立方剂与中药的关系
      for (var hi = 0; hi < formula.herbs.length; hi++) {
        self.addEntity(ENTITY_TYPES.HERB, formula.herbs[hi], {
          id: formula.herbs[hi], name: formula.herbs[hi]
        });
        self.addRelation(formula.herbs[hi], formula.id, RELATION_TYPES.BELONGS_TO, {
          label: formula.herbs[hi] + ' → ' + formula.name
        });
      }
    }

    // 加载传变规则
    for (var n = 0; n < TRANSFORM_RULES.length; n++) {
      var rule = TRANSFORM_RULES[n];
      self.addRelation(rule.from, rule.to, RELATION_TYPES.TRANSFORMS, rule);
    }

    // 加载配伍禁忌
    var allContraindications = EIGHTEEN_ANTAGONISMS.concat(NINETEEN_MUTUAL_ANTIPATHIES);
    for (var ci = 0; ci < allContraindications.length; ci++) {
      var c = allContraindications[ci];
      self.addRelation(c.herb1, c.herb2, RELATION_TYPES.CONTRAINDICATED, {
        type: c.type, description: c.herb1 + '與' + c.herb2 + c.type
      });
    }
  };

  /**
   * 添加实体到知识图谱
   * @param {string} entityType - 实体类型
   * @param {string} id - 实体ID
   * @param {object} data - 实体数据
   */
  TCMKnowledgeGraph.prototype.addEntity = function (entityType, id, data) {
    if (!this.entities[entityType]) {
      this.entities[entityType] = {};
    }
    this.entities[entityType][id] = data;
  };

  /**
   * 添加关系到知识图谱
   * @param {string} from - 起始实体ID
   * @param {string} to - 目标实体ID
   * @param {string} type - 关系类型
   * @param {object} data - 关系数据
   */
  TCMKnowledgeGraph.prototype.addRelation = function (from, to, type, data) {
    this.relations.push({
      from: from,
      to: to,
      type: type,
      data: data || {}
    });
  };

  /**
   * 获取实体数据
   * @param {string} entityType - 实体类型
   * @param {string} id - 实体ID
   * @returns {object|null} 实体数据
   */
  TCMKnowledgeGraph.prototype.getEntity = function (entityType, id) {
    if (this.entities[entityType] && this.entities[entityType][id]) {
      return this.entities[entityType][id];
    }
    return null;
  };

  /**
   * 获取实体名称
   * @param {string} entityType - 实体类型
   * @param {string} id - 实体ID
   * @returns {string} 实体名称
   */
  TCMKnowledgeGraph.prototype.getEntityName = function (entityType, id) {
    var entity = this.getEntity(entityType, id);
    return entity ? (entity.name || id) : id;
  };

  /**
   * 根据关系类型查询关系
   * @param {string} type - 关系类型
   * @param {string} [fromId] - 起始实体ID（可选）
   * @returns {Array} 匹配的关系列表
   */
  TCMKnowledgeGraph.prototype.findRelations = function (type, fromId) {
    var results = [];
    for (var i = 0; i < this.relations.length; i++) {
      var rel = this.relations[i];
      if (rel.type === type) {
        if (fromId === undefined || rel.from === fromId) {
          results.push(rel);
        }
      }
    }
    return results;
  };

  /**
   * 根据症状匹配可能的证型
   * @param {Array<string>} symptoms - 症状列表
   * @returns {Array} 匹配的证型列表，按匹配度排序
   */
  TCMKnowledgeGraph.prototype.matchSyndromes = function (symptoms) {
    var syndromeEntities = this.entities[ENTITY_TYPES.SYNDROME];
    var matches = [];

    var syndromeIds = Object.keys(syndromeEntities);
    for (var i = 0; i < syndromeIds.length; i++) {
      var syndrome = syndromeEntities[syndromeIds[i]];
      var matchedSymptoms = [];
      var unmatchedSymptoms = [];

      for (var j = 0; j < symptoms.length; j++) {
        var found = false;
        for (var k = 0; k < syndrome.symptoms.length; k++) {
          if (symptoms[j] === syndrome.symptoms[k]) {
            found = true;
            break;
          }
        }
        if (found) {
          matchedSymptoms.push(symptoms[j]);
        } else {
          unmatchedSymptoms.push(symptoms[j]);
        }
      }

      if (matchedSymptoms.length > 0) {
        var score = matchedSymptoms.length / syndrome.symptoms.length;
        matches.push({
          syndrome: syndrome,
          matchedSymptoms: matchedSymptoms,
          unmatchedSymptoms: unmatchedSymptoms,
          score: score,
          matchCount: matchedSymptoms.length,
          totalSymptoms: syndrome.symptoms.length
        });
      }
    }

    // 按匹配分数和匹配数量排序
    matches.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.matchCount - a.matchCount;
    });

    return matches;
  };

  /**
   * 获取证型对应的方剂
   * @param {string} syndromeName - 证型名称
   * @returns {Array} 方剂列表
   */
  TCMKnowledgeGraph.prototype.getFormulasForSyndrome = function (syndromeName) {
    var formulas = [];
    var formulaEntities = this.entities[ENTITY_TYPES.FORMULA];
    var formulaIds = Object.keys(formulaEntities);

    for (var i = 0; i < formulaIds.length; i++) {
      var formula = formulaEntities[formulaIds[i]];
      for (var j = 0; j < formula.syndromes.length; j++) {
        if (formula.syndromes[j] === syndromeName) {
          formulas.push(formula);
          break;
        }
      }
    }
    return formulas;
  };

  /**
   * 获取证型的传变路径
   * @param {string} syndromeName - 证型名称
   * @returns {Array} 传变规则列表
   */
  TCMKnowledgeGraph.prototype.getTransformations = function (syndromeName) {
    var results = [];
    for (var i = 0; i < this.relations.length; i++) {
      var rel = this.relations[i];
      if (rel.type === RELATION_TYPES.TRANSFORMS && rel.from === syndromeName) {
        results.push(rel.data);
      }
    }
    return results;
  };

  /**
   * 获取所有证型列表
   * @returns {Array} 证型数据列表
   */
  TCMKnowledgeGraph.prototype.getAllSyndromes = function () {
    var syndromeEntities = this.entities[ENTITY_TYPES.SYNDROME];
    return Object.keys(syndromeEntities).map(function (id) {
      return syndromeEntities[id];
    });
  };

  /**
   * 获取所有方剂列表
   * @returns {Array} 方剂数据列表
   */
  TCMKnowledgeGraph.prototype.getAllFormulas = function () {
    var formulaEntities = this.entities[ENTITY_TYPES.FORMULA];
    return Object.keys(formulaEntities).map(function (id) {
      return formulaEntities[id];
    });
  };

  // ==========================================================================
  // 第九部分：TCMRuleEngine 类 —— 规则引擎
  // ==========================================================================

  /**
   * TCMRuleEngine 类
   * 中医辨证论治规则引擎，实现辨证、方剂加减、禁忌检查、传变预测和疗效评估
   */
  function TCMRuleEngine(graph) {
    this.graph = graph || new TCMKnowledgeGraph();
  }

  /**
   * 辨证论治：根据症状、舌象、脉象推断证型
   * @param {Array<string>} symptoms - 症状列表
   * @param {string} tongue - 舌象描述
   * @param {string} pulse - 脉象描述
   * @returns {object} 辨证结果
   */
  TCMRuleEngine.prototype.differentiate = function (symptoms, tongue, pulse) {
    // 第一步：根据症状匹配证型
    var matches = this.graph.matchSyndromes(symptoms);

    // 第二步：舌象辅助判断
    if (tongue) {
      matches = this._applyTongueFilter(matches, tongue);
    }

    // 第三步：脉象辅助判断
    if (pulse) {
      matches = this._applyPulseFilter(matches, pulse);
    }

    // 第四步：综合评分
    var results = [];
    for (var i = 0; i < matches.length; i++) {
      var m = matches[i];
      var finalScore = m.score;

      // 舌象加分
      if (tongue && m.syndrome.tongue) {
        var tongueMatch = this._calculateTongueMatch(tongue, m.syndrome.tongue);
        finalScore = finalScore * 0.7 + tongueMatch * 0.3;
      }

      // 脉象加分
      if (pulse && m.syndrome.pulse) {
        var pulseMatch = this._calculatePulseMatch(pulse, m.syndrome.pulse);
        finalScore = finalScore * 0.7 + pulseMatch * 0.3;
      }

      results.push({
        syndrome: m.syndrome,
        score: finalScore,
        matchedSymptoms: m.matchedSymptoms,
        unmatchedSymptoms: m.unmatchedSymptoms,
        confidence: Math.min(finalScore * 100, 100).toFixed(1) + '%'
      });
    }

    // 按综合分数排序
    results.sort(function (a, b) { return b.score - a.score; });

    return {
      primarySyndrome: results.length > 0 ? results[0] : null,
      differentialDiagnosis: results.slice(0, 5),
      allMatches: results
    };
  };

  /**
   * 舌象过滤辅助方法
   * @private
   */
  TCMRuleEngine.prototype._applyTongueFilter = function (matches, tongue) {
    return matches.map(function (m) {
      var tongueMatch = 0;
      if (m.syndrome.tongue) {
        // 简单的关键词匹配
        var tongueKeywords = ['紅', '淡', '胖', '瘦', '膩', '黃', '白', '少苔', '無苔', '瘀斑', '暗'];
        for (var i = 0; i < tongueKeywords.length; i++) {
          if (tongue.indexOf(tongueKeywords[i]) !== -1 &&
              m.syndrome.tongue.indexOf(tongueKeywords[i]) !== -1) {
            tongueMatch += 0.1;
          }
        }
      }
      m.tongueBonus = tongueMatch;
      return m;
    });
  };

  /**
   * 脉象过滤辅助方法
   * @private
   */
  TCMRuleEngine.prototype._applyPulseFilter = function (matches, pulse) {
    return matches.map(function (m) {
      var pulseMatch = 0;
      if (m.syndrome.pulse) {
        var pulseKeywords = ['浮', '沉', '遲', '數', '滑', '澀', '弦', '細', '洪', '弱', '緊', '緩', '虛', '實'];
        for (var i = 0; i < pulseKeywords.length; i++) {
          if (pulse.indexOf(pulseKeywords[i]) !== -1 &&
              m.syndrome.pulse.indexOf(pulseKeywords[i]) !== -1) {
            pulseMatch += 0.1;
          }
        }
      }
      m.pulseBonus = pulseMatch;
      return m;
    });
  };

  /**
   * 计算舌象匹配度
   * @private
   */
  TCMRuleEngine.prototype._calculateTongueMatch = function (inputTongue, syndromeTongue) {
    var keywords = ['紅', '淡', '胖', '瘦', '膩', '黃', '白', '少苔', '無苔', '瘀斑', '暗', '絳', '乾', '潤', '滑'];
    var matchCount = 0;
    var totalChecks = 0;
    for (var i = 0; i < keywords.length; i++) {
      var inInput = inputTongue.indexOf(keywords[i]) !== -1;
      var inSyndrome = syndromeTongue.indexOf(keywords[i]) !== -1;
      if (inInput || inSyndrome) {
        totalChecks++;
        if (inInput && inSyndrome) matchCount++;
      }
    }
    return totalChecks > 0 ? matchCount / totalChecks : 0.5;
  };

  /**
   * 计算脉象匹配度
   * @private
   */
  TCMRuleEngine.prototype._calculatePulseMatch = function (inputPulse, syndromePulse) {
    var keywords = ['浮', '沉', '遲', '數', '滑', '澀', '弦', '細', '洪', '弱', '緊', '緩', '虛', '實', '有力', '無力'];
    var matchCount = 0;
    var totalChecks = 0;
    for (var i = 0; i < keywords.length; i++) {
      var inInput = inputPulse.indexOf(keywords[i]) !== -1;
      var inSyndrome = syndromePulse.indexOf(keywords[i]) !== -1;
      if (inInput || inSyndrome) {
        totalChecks++;
        if (inInput && inSyndrome) matchCount++;
      }
    }
    return totalChecks > 0 ? matchCount / totalChecks : 0.5;
  };

  /**
   * 方剂加减：根据兼症调整方剂
   * @param {string} formulaId - 方剂ID
   * @param {Array<string>} additionalSymptoms - 兼症列表
   * @returns {object} 加减后的方剂方案
   */
  TCMRuleEngine.prototype.modifyFormula = function (formulaId, additionalSymptoms) {
    var formula = this.graph.getEntity(ENTITY_TYPES.FORMULA, formulaId);
    if (!formula) {
      return { error: '未找到方劑：' + formulaId };
    }

    var modifiedHerbs = formula.herbs.slice(); // 复制原始药物列表
    var modifications = [];
    var appliedModifications = [];

    // 检查方剂自带的加减规则
    for (var i = 0; i < formula.modifications.length; i++) {
      var mod = formula.modifications[i];
      if (additionalSymptoms.indexOf(mod.condition) !== -1) {
        appliedModifications.push(mod);
        // 添加药物
        if (mod.add && modifiedHerbs.indexOf(mod.add) === -1) {
          modifiedHerbs.push(mod.add);
          modifications.push('加：' + mod.add + '（' + mod.condition + '）');
        }
        // 移除药物
        if (mod.remove && mod.remove.length > 0) {
          for (var r = 0; r < mod.remove.length; r++) {
            var idx = modifiedHerbs.indexOf(mod.remove[r]);
            if (idx !== -1) {
              modifiedHerbs.splice(idx, 1);
              modifications.push('減：' + mod.remove[r] + '（' + mod.condition + '）');
            }
          }
        }
      }
    }

    // 通用加减规则（基于症状的智能推荐）
    var generalAdditions = this._getGeneralAdditions(additionalSymptoms, modifiedHerbs);
    for (var g = 0; g < generalAdditions.length; g++) {
      if (modifiedHerbs.indexOf(generalAdditions[g].herb) === -1) {
        modifiedHerbs.push(generalAdditions[g].herb);
        modifications.push('加：' + generalAdditions[g].herb + '（' + generalAdditions[g].reason + '）');
      }
    }

    return {
      originalFormula: formula,
      modifiedHerbs: modifiedHerbs,
      appliedModifications: appliedModifications,
      modifications: modifications,
      generalAdditions: generalAdditions
    };
  };

  /**
   * 通用加减规则（基于症状的智能推荐）
   * @private
   */
  TCMRuleEngine.prototype._getGeneralAdditions = function (symptoms, currentHerbs) {
    var additions = [];

    // 症状→药物映射规则
    var symptomHerbMap = {
      '頭痛': { herb: '川芎', reason: '頭痛加川芎' },
      '發熱': { herb: '柴胡', reason: '發熱加柴胡' },
      '咳嗽': { herb: '杏仁', reason: '咳嗽加杏仁' },
      '痰多': { herb: '半夏', reason: '痰多加半夏' },
      '水腫': { herb: '茯苓', reason: '水腫加茯苓' },
      '食少': { herb: '山楂', reason: '食少加山楂' },
      '便秘': { herb: '大黃', reason: '便秘加大黃' },
      '腹瀉': { herb: '車前子', reason: '腹瀉加車前子' },
      '失眠': { herb: '酸棗仁', reason: '失眠加酸棗仁' },
      '疼痛': { herb: '延胡索', reason: '疼痛加延胡索' },
      '盜汗': { herb: '五味子', reason: '盜汗加五味子' },
      '自汗': { herb: '黃芪', reason: '自汗加黃芪' },
      '口渴': { herb: '天花粉', reason: '口渴加天花粉' },
      '噁心': { herb: '竹茹', reason: '噁心加竹茹' },
      '眩暈': { herb: '天麻', reason: '眩暈加天麻' },
      '月經不調': { herb: '香附', reason: '月經不調加香附' },
      '腰痛': { herb: '杜仲', reason: '腰痛加杜仲' },
      '鼻塞': { herb: '蒼耳子', reason: '鼻塞加蒼耳子' },
      '咽痛': { herb: '桔梗', reason: '咽痛加桔梗' },
      '黃疸': { herb: '茵陳', reason: '黃疸加茵陳' }
    };

    for (var i = 0; i < symptoms.length; i++) {
      var mapping = symptomHerbMap[symptoms[i]];
      if (mapping && currentHerbs.indexOf(mapping.herb) === -1) {
        additions.push(mapping);
      }
    }

    return additions;
  };

  /**
   * 配伍禁忌检查（十八反、十九畏）
   * @param {Array<string>} herbList - 中药列表
   * @returns {object} 检查结果
   */
  TCMRuleEngine.prototype.checkContraindications = function (herbList) {
    var warnings = [];
    var allRules = EIGHTEEN_ANTAGONISMS.concat(NINETEEN_MUTUAL_ANTIPATHIES);

    for (var i = 0; i < allRules.length; i++) {
      var rule = allRules[i];
      var hasHerb1 = herbList.indexOf(rule.herb1) !== -1;
      var hasHerb2 = herbList.indexOf(rule.herb2) !== -1;

      if (hasHerb1 && hasHerb2) {
        warnings.push({
          type: rule.type === '反' ? '十八反' : '十九畏',
          herb1: rule.herb1,
          herb2: rule.herb2,
          severity: rule.type === '反' ? 'high' : 'medium',
          message: rule.type === '反'
            ? '【十八反】' + rule.herb1 + '與' + rule.herb2 + '相反，合用可能產生毒副作用！'
            : '【十九畏】' + rule.herb1 + '與' + rule.herb2 + '相畏，合用可能降低藥效！'
        });
      }
    }

    return {
      safe: warnings.length === 0,
      warnings: warnings,
      summary: warnings.length === 0
        ? '配伍安全，未發現禁忌'
        : '發現 ' + warnings.length + ' 項配伍禁忌，請注意！'
    };
  };

  /**
   * 病情演变预测
   * @param {string} currentSyndrome - 当前证型名称
   * @param {number} days - 预测天数
   * @returns {object} 预测结果
   */
  TCMRuleEngine.prototype.predictTransformation = function (currentSyndrome, days) {
    var rules = this.graph.getTransformations(currentSyndrome);

    if (rules.length === 0) {
      return {
        currentSyndrome: currentSyndrome,
        predictions: [],
        summary: '未找到「' + currentSyndrome + '」的傳變規則'
      };
    }

    var predictions = [];
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      // 如果预测天数 >= 传变所需天数，则计算传变概率
      if (days >= rule.days) {
        // 多天累积概率：1 - (1-p)^(days/days_required)
        var cycles = Math.floor(days / rule.days);
        var cumulativeProbability = 1 - Math.pow(1 - rule.probability, cycles);
        cumulativeProbability = Math.min(cumulativeProbability, 0.95); // 上限95%

        predictions.push({
          targetSyndrome: rule.to,
          condition: rule.condition,
          baseProbability: rule.probability,
          cumulativeProbability: cumulativeProbability,
          estimatedDays: rule.days,
          risk: cumulativeProbability > 0.7 ? 'high' : (cumulativeProbability > 0.3 ? 'medium' : 'low'),
          description: rule.condition + '，可能轉為「' + rule.to + '」'
        });
      } else {
        predictions.push({
          targetSyndrome: rule.to,
          condition: rule.condition,
          baseProbability: rule.probability,
          cumulativeProbability: 0,
          estimatedDays: rule.days,
          risk: 'low',
          description: rule.condition + '，理論上' + rule.days + '天后可能轉為「' + rule.to + '」'
        });
      }
    }

    // 按累积概率排序
    predictions.sort(function (a, b) { return b.cumulativeProbability - a.cumulativeProbability; });

    return {
      currentSyndrome: currentSyndrome,
      predictionDays: days,
      predictions: predictions,
      summary: '「' + currentSyndrome + '」在 ' + days + ' 天內可能的傳變方向：' +
        predictions.map(function (p) { return p.targetSyndrome + '(' + (p.cumulativeProbability * 100).toFixed(0) + '%)'; }).join('、')
    };
  };

  /**
   * 疗效评估
   * @param {object} formula - 方剂数据
   * @param {object} syndrome - 证型数据
   * @param {number} days - 治疗天数
   * @returns {object} 疗效评估结果
   */
  TCMRuleEngine.prototype.evaluateEfficacy = function (formula, syndrome, days) {
    // 检查方剂是否对症
    var isTargeted = formula.syndromes.indexOf(syndrome.name) !== -1;

    // 基础疗效评分
    var baseScore = isTargeted ? 0.8 : 0.4;

    // 根据治疗天数调整
    var timeFactor = Math.min(days / 14, 1.0); // 14天为标准疗程
    var efficacyScore = baseScore * timeFactor;

    // 症状改善预测
    var improvedSymptoms = [];
    var persistentSymptoms = [];

    for (var i = 0; i < syndrome.symptoms.length; i++) {
      var symptom = syndrome.symptoms[i];
      var improvementRate = isTargeted
        ? Math.min(0.7 + Math.random() * 0.3, 1.0) * timeFactor
        : Math.min(0.2 + Math.random() * 0.3, 0.5) * timeFactor;

      if (improvementRate > 0.5) {
        improvedSymptoms.push({
          symptom: symptom,
          improvementRate: improvementRate,
          status: improvementRate > 0.8 ? '顯著改善' : '部分改善'
        });
      } else {
        persistentSymptoms.push({
          symptom: symptom,
          improvementRate: improvementRate,
          status: '未明顯改善'
        });
      }
    }

    // 综合评估
    var overallEfficacy;
    if (efficacyScore > 0.7) {
      overallEfficacy = '顯效';
    } else if (efficacyScore > 0.4) {
      overallEfficacy = '有效';
    } else if (efficacyScore > 0.2) {
      overallEfficacy = '改善';
    } else {
      overallEfficacy = '效果不明顯';
    }

    return {
      formula: formula.name,
      syndrome: syndrome.name,
      isTargeted: isTargeted,
      treatmentDays: days,
      efficacyScore: efficacyScore,
      overallEfficacy: overallEfficacy,
      improvedSymptoms: improvedSymptoms,
      persistentSymptoms: persistentSymptoms,
      recommendation: isTargeted
        ? '方證對應，建議繼續治療'
        : '方證不完全對應，建議調整方劑或合併用藥'
    };
  };

  // ==========================================================================
  // 第十部分：TCMAgent 类 —— 医家 Agent
  // ==========================================================================

  /**
   * TCMAgent 类
   * 模拟历代名医的辨证论治思维，每位 Agent 有独特的诊断风格
   */
  function TCMAgent(doctorProfile, graph, ruleEngine) {
    this.profile = doctorProfile;
    this.graph = graph;
    this.ruleEngine = ruleEngine;
    this.diagnosisHistory = [];
  }

  /**
   * Agent 进行诊断
   * @param {object} patientData - 患者数据
   * @returns {object} 诊断结果
   */
  TCMAgent.prototype.diagnose = function (patientData) {
    var symptoms = patientData.symptoms || [];
    var tongue = patientData.tongue || '';
    var pulse = patientData.pulse || '';

    // 使用规则引擎进行基础辨证
    var baseDiagnosis = this.ruleEngine.differentiate(symptoms, tongue, pulse);

    // 应用 Agent 特有的辨证权重
    var weightedDiagnosis = this._applyWeightedDiagnosis(baseDiagnosis, patientData);

    // 选择治疗方案
    var treatmentPlan = this._selectTreatment(weightedDiagnosis, patientData);

    // 记录诊断历史
    var diagnosisRecord = {
      doctor: this.profile.name,
      era: this.profile.era,
      school: this.profile.school,
      timestamp: Date.now(),
      patientSymptoms: symptoms,
      diagnosis: weightedDiagnosis,
      treatment: treatmentPlan
    };
    this.diagnosisHistory.push(diagnosisRecord);

    return diagnosisRecord;
  };

  /**
   * 应用 Agent 特有的辨证权重
   * @private
   */
  TCMAgent.prototype._applyWeightedDiagnosis = function (baseDiagnosis, patientData) {
    var weights = this.profile.weightFactors;
    var adjustedResults = [];

    for (var i = 0; i < baseDiagnosis.differentialDiagnosis.length; i++) {
      var item = baseDiagnosis.differentialDiagnosis[i];
      var adjustedScore = item.score;
      var syndrome = item.syndrome;

      // 根据医家偏好调整分数
      // 经方派偏好伤寒论方剂
      if (weights.sixMeridianSyndrome > 0.7) {
        var sixMeridianSyndromes = ['外感風寒', '少陽證', '陽明經證', '陽明腑證', '太陰證', '少陰證', '厥陰證'];
        if (sixMeridianSyndromes.indexOf(syndrome.name) !== -1) {
          adjustedScore *= (1 + weights.sixMeridianSyndrome * 0.2);
        }
      }

      // 温病派偏好温病相关证型
      if (weights.weiQiYingBlood > 0.7) {
        var wenbingKeywords = ['風熱', '熱', '火', '陰虛', '燥'];
        for (var w = 0; w < wenbingKeywords.length; w++) {
          if (syndrome.name.indexOf(wenbingKeywords[w]) !== -1) {
            adjustedScore *= (1 + weights.weiQiYingBlood * 0.15);
            break;
          }
        }
      }

      // 养阴偏好
      if (weights.yinNourishing > 0.7 && syndrome.category === '虛證') {
        if (syndrome.name.indexOf('陰虛') !== -1) {
          adjustedScore *= (1 + weights.yinNourishing * 0.2);
        }
      }

      adjustedResults.push({
        syndrome: syndrome,
        score: Math.min(adjustedScore, 1.0),
        matchedSymptoms: item.matchedSymptoms,
        unmatchedSymptoms: item.unmatchedSymptoms,
        confidence: Math.min(adjustedScore * 100, 100).toFixed(1) + '%'
      });
    }

    adjustedResults.sort(function (a, b) { return b.score - a.score; });

    return {
      primarySyndrome: adjustedResults.length > 0 ? adjustedResults[0] : null,
      differentialDiagnosis: adjustedResults.slice(0, 5),
      allMatches: adjustedResults
    };
  };

  /**
   * 选择治疗方案
   * @private
   */
  TCMAgent.prototype._selectTreatment = function (diagnosis, patientData) {
    if (!diagnosis.primarySyndrome) {
      return { error: '無法確定證型' };
    }

    var primarySyndrome = diagnosis.primarySyndrome.syndrome;
    var formulas = this.graph.getFormulasForSyndrome(primarySyndrome.name);

    // 如果没有直接匹配的方剂，尝试查找相关方剂
    if (formulas.length === 0) {
      // 根据治法搜索方剂
      for (var f = 0; f < FORMULAS.length; f++) {
        if (FORMULAS[f].syndromes.indexOf(primarySyndrome.name) !== -1) {
          formulas.push(FORMULAS[f]);
        }
      }
    }

    // 根据医家偏好排序方剂
    formulas = this._rankFormulas(formulas);

    var selectedFormula = formulas.length > 0 ? formulas[0] : null;

    // 方剂加减
    var modification = null;
    if (selectedFormula && diagnosis.primarySyndrome.unmatchedSymptoms) {
      modification = this.ruleEngine.modifyFormula(
        selectedFormula.id,
        diagnosis.primarySyndrome.unmatchedSymptoms
      );
    }

    // 配伍禁忌检查
    var contraindicationCheck = null;
    if (modification) {
      contraindicationCheck = this.ruleEngine.checkContraindications(modification.modifiedHerbs);
    } else if (selectedFormula) {
      contraindicationCheck = this.ruleEngine.checkContraindications(selectedFormula.herbs);
    }

    return {
      primarySyndrome: primarySyndrome,
      selectedFormula: selectedFormula,
      alternativeFormulas: formulas.slice(1),
      modification: modification,
      contraindicationCheck: contraindicationCheck,
      treatmentPrinciple: primarySyndrome.treatment,
      doctorStyle: this.profile.style
    };
  };

  /**
   * 根据医家偏好排序方剂
   * @private
   */
  TCMAgent.prototype._rankFormulas = function (formulas) {
    var preferences = this.profile.preferences;
    var self = this;

    return formulas.sort(function (a, b) {
      var scoreA = 0;
      var scoreB = 0;

      // 来源偏好
      if (a.source === preferences.formulaSource) scoreA += 2;
      if (b.source === preferences.formulaSource) scoreB += 2;

      // 药物数量偏好（经方派偏好药简力专）
      if (preferences.dosage === '精確' || preferences.dosage === '大膽') {
        scoreA += (10 - a.herbs.length) * 0.1;
        scoreB += (10 - b.herbs.length) * 0.1;
      }

      // 药味偏好
      if (preferences.herbTaste === '辛甘') {
        var pungentSweetA = self._countHerbTaste(a.herbs, ['辛', '甘']);
        var pungentSweetB = self._countHerbTaste(b.herbs, ['辛', '甘']);
        scoreA += pungentSweetA * 0.2;
        scoreB += pungentSweetB * 0.2;
      }

      return scoreB - scoreA;
    });
  };

  /**
   * 统计药味（简化版，基于常见药性）
   * @private
   */
  TCMAgent.prototype._countHerbTaste = function (herbs, tastes) {
    // 简化处理：根据常见中药的药性进行判断
    var herbTasteMap = {
      '麻黃': '辛', '桂枝': '辛甘', '杏仁': '苦', '甘草': '甘',
      '柴胡': '辛苦', '黃芩': '苦', '人參': '甘', '半夏': '辛',
      '附子': '辛', '乾薑': '辛', '石膏': '辛甘', '知母': '苦甘',
      '大黃': '苦', '白朮': '苦甘', '茯苓': '甘淡', '當歸': '甘辛',
      '白芍': '苦酸', '熟地黃': '甘', '黃芪': '甘', '黃連': '苦',
      '龍膽草': '苦', '梔子': '苦'
    };
    var count = 0;
    for (var i = 0; i < herbs.length; i++) {
      var taste = herbTasteMap[herbs[i]];
      if (taste) {
        for (var j = 0; j < tastes.length; j++) {
          if (taste.indexOf(tastes[j]) !== -1) {
            count++;
            break;
          }
        }
      }
    }
    return count;
  };

  /**
   * 获取 Agent 的诊断历史
   * @returns {Array} 诊断历史记录
   */
  TCMAgent.prototype.getHistory = function () {
    return this.diagnosisHistory.slice();
  };

  // ==========================================================================
  // 第十一部分：TCMSimulationEngine 类 —— 模拟引擎
  // ==========================================================================

  /**
   * TCMSimulationEngine 类
   * 核心模拟引擎，管理整个推演流程
   */
  function TCMSimulationEngine() {
    this.graph = new TCMKnowledgeGraph();
    this.ruleEngine = new TCMRuleEngine(this.graph);
    this.agents = [];
    this.timeline = [];       // 模拟时间线
    this.patientProfile = null; // 患者档案
    this.currentRound = 0;    // 当前轮次
    this.isRunning = false;   // 是否正在运行
    this.maxRounds = 5;       // 最大模拟轮次
  }

  /**
   * 初始化模拟
   * @param {object} patientProfile - 患者档案
   */
  TCMSimulationEngine.prototype.init = function (patientProfile) {
    this.patientProfile = patientProfile;
    this.timeline = [];
    this.currentRound = 0;
    this.isRunning = false;

    // 初始化所有医家 Agent
    this.agents = [];
    for (var i = 0; i < DOCTORS.length; i++) {
      this.agents.push(new TCMAgent(DOCTORS[i], this.graph, this.ruleEngine));
    }

    // 记录初始状态
    this._addTimelineEvent('init', '系統初始化', {
      patientProfile: patientProfile,
      agentsCount: this.agents.length,
      agentsNames: DOCTORS.map(function (d) { return d.name; })
    });

    return {
      success: true,
      message: '推演引擎初始化完成',
      agents: DOCTORS.map(function (d) {
        return { name: d.name, era: d.era, school: d.school, style: d.style };
      })
    };
  };

  /**
   * 运行一轮模拟
   * @returns {object} 本轮模拟结果
   */
  TCMSimulationEngine.prototype.runRound = function () {
    if (!this.patientProfile) {
      return { error: '請先初始化患者档案' };
    }
    if (this.currentRound >= this.maxRounds) {
      return { error: '已達最大模擬輪次（' + this.maxRounds + '輪）' };
    }

    this.currentRound++;
    this.isRunning = true;

    var roundResult = {
      round: this.currentRound,
      timestamp: Date.now(),
      agentDiagnoses: [],
      consensus: null,
      evolution: null
    };

    // 每个 Agent 进行诊断
    for (var i = 0; i < this.agents.length; i++) {
      var agent = this.agents[i];
      var diagnosis = agent.diagnose(this.patientProfile);
      roundResult.agentDiagnoses.push(diagnosis);
    }

    // 生成共识诊断
    roundResult.consensus = this._generateConsensus(roundResult.agentDiagnoses);

    // 预测病情演变
    if (roundResult.consensus.primarySyndrome) {
      roundResult.evolution = this.ruleEngine.predictTransformation(
        roundResult.consensus.primarySyndrome.syndrome.name,
        7 // 默认预测7天
      );
    }

    // 记录时间线事件
    this._addTimelineEvent('round', '第' + this.currentRound + '輪模擬', roundResult);

    this.isRunning = false;
    return roundResult;
  };

  /**
   * 生成共识诊断
   * @private
   */
  TCMSimulationEngine.prototype._generateConsensus = function (diagnoses) {
    if (diagnoses.length === 0) return { primarySyndrome: null };

    // 统计各证型的支持度
    var syndromeVotes = {};
    for (var i = 0; i < diagnoses.length; i++) {
      var d = diagnoses[i];
      if (d.diagnosis && d.diagnosis.primarySyndrome) {
        var name = d.diagnosis.primarySyndrome.syndrome.name;
        if (!syndromeVotes[name]) {
          syndromeVotes[name] = {
            name: name,
            syndrome: d.diagnosis.primarySyndrome.syndrome,
            votes: 0,
            totalScore: 0,
            supporters: []
          };
        }
        syndromeVotes[name].votes++;
        syndromeVotes[name].totalScore += d.diagnosis.primarySyndrome.score;
        syndromeVotes[name].supporters.push(d.doctor);
      }
    }

    // 按票数和分数排序
    var ranked = Object.keys(syndromeVotes).map(function (key) {
      return syndromeVotes[key];
    });
    ranked.sort(function (a, b) {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return b.totalScore - a.totalScore;
    });

    // 汇总治疗方案
    var treatmentOptions = [];
    for (var j = 0; j < diagnoses.length; j++) {
      if (diagnoses[j].treatment && diagnoses[j].treatment.selectedFormula) {
        treatmentOptions.push({
          doctor: diagnoses[j].doctor,
          formula: diagnoses[j].treatment.selectedFormula.name,
          modification: diagnoses[j].treatment.modification
            ? diagnoses[j].treatment.modification.modifications
            : [],
          principle: diagnoses[j].treatment.treatmentPrinciple
        });
      }
    }

    return {
      primarySyndrome: ranked.length > 0 ? ranked[0] : null,
      allCandidates: ranked,
      agreementRate: ranked.length > 0
        ? (ranked[0].votes / diagnoses.length * 100).toFixed(0) + '%'
        : '0%',
      treatmentOptions: treatmentOptions
    };
  };

  /**
   * 预测病情演变
   * @param {number} days - 预测天数
   * @returns {object} 演变预测结果
   */
  TCMSimulationEngine.prototype.predictEvolution = function (days) {
    if (!this.patientProfile) {
      return { error: '請先初始化患者档案' };
    }

    // 获取最近的共识诊断
    var lastRound = this.timeline.filter(function (e) { return e.type === 'round'; });
    if (lastRound.length === 0) {
      return { error: '請先運行至少一輪模擬' };
    }

    var lastResult = lastRound[lastRound.length - 1].data;
    var consensus = lastResult.consensus;

    if (!consensus.primarySyndrome) {
      return { error: '無法確定當前證型' };
    }

    // 生成演变路径树
    var evolutionTree = this._buildEvolutionTree(
      consensus.primarySyndrome.name,
      days,
      0,
      3 // 最大深度
    );

    return {
      currentSyndrome: consensus.primarySyndrome.name,
      predictionDays: days,
      evolutionTree: evolutionTree,
      summary: '基於「' + consensus.primarySyndrome.name + '」預測 ' + days + ' 天內可能的病情演變'
    };
  };

  /**
   * 构建演变路径树（递归）
   * @private
   */
  TCMSimulationEngine.prototype._buildEvolutionTree = function (syndromeName, remainingDays, depth, maxDepth) {
    if (depth >= maxDepth || remainingDays <= 0) {
      return { syndrome: syndromeName, probability: 1.0, children: [] };
    }

    var prediction = this.ruleEngine.predictTransformation(syndromeName, remainingDays);
    var children = [];

    for (var i = 0; i < prediction.predictions.length; i++) {
      var pred = prediction.predictions[i];
      if (pred.cumulativeProbability > 0.1) {
        children.push({
          syndrome: pred.targetSyndrome,
          probability: pred.cumulativeProbability,
          condition: pred.condition,
          risk: pred.risk,
          children: this._buildEvolutionTree(
            pred.targetSyndrome,
            remainingDays - pred.estimatedDays,
            depth + 1,
            maxDepth
          ).children
        });
      }
    }

    return {
      syndrome: syndromeName,
      probability: 1.0,
      children: children
    };
  };

  /**
   * 生成综合报告
   * @returns {object} 综合分析报告
   */
  TCMSimulationEngine.prototype.generateReport = function () {
    if (this.timeline.length === 0) {
      return { error: '無模擬數據，請先運行模擬' };
    }

    var rounds = this.timeline.filter(function (e) { return e.type === 'round'; });
    if (rounds.length === 0) {
      return { error: '無模擬輪次數據' };
    }

    var lastRound = rounds[rounds.length - 1].data;
    var consensus = lastRound.consensus;

    // 生成各部分报告
    var report = {
      generatedAt: new Date().toLocaleString('zh-TW'),
      patientProfile: this.patientProfile,
      totalRounds: this.currentRound,
      // 第一部分：患者症状分析
      symptomAnalysis: this._generateSymptomAnalysis(),
      // 第二部分：各医家诊断结果
      agentDiagnoses: this._generateAgentDiagnoses(lastRound.agentDiagnoses),
      // 第三部分：共识诊断
      consensusDiagnosis: consensus,
      // 第四部分：治疗方案汇总
      treatmentSummary: this._generateTreatmentSummary(lastRound),
      // 第五部分：病情演变预测
      evolutionPrediction: lastRound.evolution,
      // 第六部分：综合建议
      recommendations: this._generateRecommendations(consensus, lastRound)
    };

    this._addTimelineEvent('report', '生成綜合報告', { reportId: Date.now() });

    return report;
  };

  /**
   * 生成症状分析部分
   * @private
   */
  TCMSimulationEngine.prototype._generateSymptomAnalysis = function () {
    var symptoms = this.patientProfile.symptoms || [];
    var analysis = {
      totalSymptoms: symptoms.length,
      symptomCategories: {}
    };

    // 按脏腑归类症状
    for (var i = 0; i < ORGANS.length; i++) {
      var organ = ORGANS[i];
      var relatedSymptoms = [];
      for (var j = 0; j < symptoms.length; j++) {
        if (organ.symptoms.indexOf(symptoms[j]) !== -1) {
          relatedSymptoms.push(symptoms[j]);
        }
      }
      if (relatedSymptoms.length > 0) {
        analysis.symptomCategories[organ.name] = relatedSymptoms;
      }
    }

    // 舌象脉象分析
    analysis.tongueAnalysis = this.patientProfile.tongue || '未提供';
    analysis.pulseAnalysis = this.patientProfile.pulse || '未提供';

    return analysis;
  };

  /**
   * 生成各医家诊断部分
   * @private
   */
  TCMSimulationEngine.prototype._generateAgentDiagnoses = function (diagnoses) {
    var results = [];
    for (var i = 0; i < diagnoses.length; i++) {
      var d = diagnoses[i];
      results.push({
        doctor: d.doctor,
        era: d.era,
        school: d.school,
        primarySyndrome: d.diagnosis.primarySyndrome
          ? d.diagnosis.primarySyndrome.syndrome.name
          : '未確定',
        confidence: d.diagnosis.primarySyndrome
          ? d.diagnosis.primarySyndrome.confidence
          : 'N/A',
        selectedFormula: d.treatment && d.treatment.selectedFormula
          ? d.treatment.selectedFormula.name
          : '未選擇',
        treatmentPrinciple: d.treatment ? d.treatment.treatmentPrinciple : '',
        style: d.treatment ? d.treatment.doctorStyle : ''
      });
    }
    return results;
  };

  /**
   * 生成治疗方案汇总
   * @private
   */
  TCMSimulationEngine.prototype._generateTreatmentSummary = function (roundData) {
    var formulas = {};
    var contraindications = [];

    for (var i = 0; i < roundData.agentDiagnoses.length; i++) {
      var d = roundData.agentDiagnoses[i];
      if (d.treatment && d.treatment.selectedFormula) {
        var fName = d.treatment.selectedFormula.name;
        if (!formulas[fName]) {
          formulas[fName] = { supporters: [], herbs: d.treatment.selectedFormula.herbs };
        }
        formulas[fName].supporters.push(d.doctor);
      }

      // 收集禁忌警告
      if (d.treatment && d.treatment.contraindicationCheck) {
        var warnings = d.treatment.contraindicationCheck.warnings;
        for (var w = 0; w < warnings.length; w++) {
          contraindications.push({
            doctor: d.doctor,
            warning: warnings[w]
          });
        }
      }
    }

    return {
      formulaConsensus: formulas,
      contraindications: contraindications,
      safetySummary: contraindications.length === 0
        ? '所有醫家方案配伍安全'
        : '存在 ' + contraindications.length + ' 項配伍注意事項'
    };
  };

  /**
   * 生成综合建议
   * @private
   */
  TCMSimulationEngine.prototype._generateRecommendations = function (consensus, roundData) {
    var recommendations = [];

    if (consensus.primarySyndrome) {
      recommendations.push({
        type: 'diagnosis',
        priority: 'high',
        content: '共識診斷：' + consensus.primarySyndrome.name +
          '（' + consensus.agreementRate + '醫家一致）'
      });
    }

    if (consensus.treatmentOptions && consensus.treatmentOptions.length > 0) {
      // 统计最推荐的方剂
      var formulaCount = {};
      for (var i = 0; i < consensus.treatmentOptions.length; i++) {
        var opt = consensus.treatmentOptions[i];
        if (!formulaCount[opt.formula]) formulaCount[opt.formula] = 0;
        formulaCount[opt.formula]++;
      }

      var topFormula = '';
      var maxCount = 0;
      var formulaKeys = Object.keys(formulaCount);
      for (var f = 0; f < formulaKeys.length; f++) {
        if (formulaCount[formulaKeys[f]] > maxCount) {
          maxCount = formulaCount[formulaKeys[f]];
          topFormula = formulaKeys[f];
        }
      }

      if (topFormula) {
        recommendations.push({
          type: 'treatment',
          priority: 'high',
          content: '推薦方劑：' + topFormula + '（' + maxCount + '位醫家推薦）'
        });
      }
    }

    if (roundData.evolution && roundData.evolution.predictions) {
      var highRiskTransforms = roundData.evolution.predictions.filter(function (p) {
        return p.risk === 'high';
      });
      if (highRiskTransforms.length > 0) {
        for (var h = 0; h < highRiskTransforms.length; h++) {
          recommendations.push({
            type: 'warning',
            priority: 'high',
            content: '病情傳變風險：可能轉為「' + highRiskTransforms[h].targetSyndrome +
              '」（概率：' + (highRiskTransforms[h].cumulativeProbability * 100).toFixed(0) + '%）'
          });
        }
      }
    }

    recommendations.push({
      type: 'general',
      priority: 'medium',
      content: '本報告僅供參考，實際診療請遵醫囑。中醫辨證論治需結合四診合參，不可僅憑症狀判斷。'
    });

    return recommendations;
  };

  /**
   * 添加时间线事件
   * @private
   */
  TCMSimulationEngine.prototype._addTimelineEvent = function (type, description, data) {
    this.timeline.push({
      type: type,
      description: description,
      data: data,
      timestamp: Date.now(),
      round: this.currentRound
    });
  };

  /**
   * 获取时间线
   * @returns {Array} 时间线事件列表
   */
  TCMSimulationEngine.prototype.getTimeline = function () {
    return this.timeline.slice();
  };

  /**
   * 获取完整报告的 Markdown 文本
   * @returns {string} Markdown 格式的报告
   */
  TCMSimulationEngine.prototype.getReportMarkdown = function () {
    var report = this.generateReport();
    if (report.error) return '# 推演報告\n\n' + report.error + '\n';

    var md = '';
    md += '# 中醫疾病推演報告\n\n';
    md += '生成時間：' + report.generatedAt + '\n\n';

    // 患者信息
    md += '## 一、患者資料\n\n';
    if (this.patientProfile) {
      if (this.patientProfile.name) md += '- 姓名：' + this.patientProfile.name + '\n';
      if (this.patientProfile.age) md += '- 年齡：' + this.patientProfile.age + '\n';
      if (this.patientProfile.gender) md += '- 性別：' + this.patientProfile.gender + '\n';
      if (this.patientProfile.symptoms) md += '- 主訴症狀：' + this.patientProfile.symptoms.join('、') + '\n';
      if (this.patientProfile.tongue) md += '- 舌象：' + this.patientProfile.tongue + '\n';
      if (this.patientProfile.pulse) md += '- 脈象：' + this.patientProfile.pulse + '\n';
    }
    md += '\n';

    // 症状分析
    md += '## 二、症狀分析\n\n';
    if (report.symptomAnalysis) {
      var cats = Object.keys(report.symptomAnalysis.symptomCategories || {});
      for (var c = 0; c < cats.length; c++) {
        md += '### ' + cats[c] + '系症狀\n\n';
        md += report.symptomAnalysis.symptomCategories[cats[c]].join('、') + '\n\n';
      }
    }
    md += '\n';

    // 各医家诊断
    md += '## 三、各醫家診斷意見\n\n';
    if (report.agentDiagnoses) {
      for (var a = 0; a < report.agentDiagnoses.length; a++) {
        var ad = report.agentDiagnoses[a];
        md += '### ' + ad.doctor + '（' + ad.era + '，' + ad.school + '）\n\n';
        md += '- 辨證風格：' + ad.style + '\n';
        md += '- 主要診斷：' + ad.primarySyndrome + '\n';
        md += '- 置信度：' + ad.confidence + '\n';
        md += '- 選用方劑：' + ad.selectedFormula + '\n';
        md += '- 治療原則：' + ad.treatmentPrinciple + '\n\n';
      }
    }
    md += '\n';

    // 共识诊断
    md += '## 四、共識診斷\n\n';
    if (report.consensusDiagnosis) {
      var cd = report.consensusDiagnosis;
      if (cd.primarySyndrome) {
        md += '- **共識證型**：' + cd.primarySyndrome.name + '\n';
        md += '- **一致率**：' + cd.agreementRate + '\n';
        md += '- **支持醫家**：' + cd.primarySyndrome.supporters.join('、') + '\n\n';
      }
      if (cd.allCandidates && cd.allCandidates.length > 1) {
        md += '### 候選證型\n\n';
        for (var cc = 0; cc < cd.allCandidates.length; cc++) {
          var candidate = cd.allCandidates[cc];
          md += '- ' + candidate.name + '（' + candidate.votes + '票，支持者：' +
            candidate.supporters.join('、') + '）\n';
        }
        md += '\n';
      }
    }
    md += '\n';

    // 治疗方案
    md += '## 五、治療方案匯總\n\n';
    if (report.treatmentSummary) {
      var ts = report.treatmentSummary;
      var fKeys = Object.keys(ts.formulaConsensus);
      for (var fk = 0; fk < fKeys.length; fk++) {
        var fData = ts.formulaConsensus[fKeys[fk]];
        md += '### ' + fKeys[fk] + '\n\n';
        md += '- 推薦醫家：' + fData.supporters.join('、') + '\n';
        md += '- 組成：' + fData.herbs.join('、') + '\n\n';
      }
      md += '**安全性**：' + ts.safetySummary + '\n\n';
    }
    md += '\n';

    // 病情演变
    md += '## 六、病情演變預測\n\n';
    if (report.evolutionPrediction) {
      var ep = report.evolutionPrediction;
      md += ep.summary + '\n\n';
      if (ep.predictions) {
        for (var p = 0; p < ep.predictions.length; p++) {
          var pred = ep.predictions[p];
          var riskLabel = pred.risk === 'high' ? '⚠ 高風險' : (pred.risk === 'medium' ? '中等風險' : '低風險');
          md += '- ' + riskLabel + '：' + pred.description +
            '（累積概率：' + (pred.cumulativeProbability * 100).toFixed(0) + '%）\n';
        }
      }
    }
    md += '\n';

    // 综合建议
    md += '## 七、綜合建議\n\n';
    if (report.recommendations) {
      for (var r = 0; r < report.recommendations.length; r++) {
        var rec = report.recommendations[r];
        var priorityLabel = rec.priority === 'high' ? '【重要】' : '【參考】';
        md += '- ' + priorityLabel + ' ' + rec.content + '\n';
      }
    }
    md += '\n';

    md += '---\n\n';
    md += '*本報告由中醫疾病推演引擎自動生成，僅供學習參考，不構成醫療建議。*\n';

    return md;
  };

  // ==========================================================================
  // 第十二部分：暴露的公共接口 —— window.TCMSimulation
  // ==========================================================================

  var _engine = null; // 内部模拟引擎实例

  /**
   * TCMSimulation 公共接口
   * 提供初始化、模拟控制、报告生成和外部联动功能
   */
  var TCMSimulation = {
    /**
     * 初始化推演模块
     * @param {HTMLElement} [container] - 可选的DOM容器，用于渲染UI
     * @returns {object} 初始化结果
     */
    init: function (container) {
      _engine = new TCMSimulationEngine();

      var result = {
        success: true,
        message: '中醫疾病推演引擎初始化完成',
        version: '1.0.0',
        capabilities: [
          '知識圖譜查詢',
          '辨證論治',
          '方劑加減',
          '配伍禁忌檢查',
          '病情傳變預測',
          '多醫家會診模擬',
          '綜合報告生成'
        ],
        dataStats: {
          organs: ORGANS.length,
          syndromes: SYNDROMES.length,
          formulas: FORMULAS.length,
          transformRules: TRANSFORM_RULES.length,
          doctors: DOCTORS.length,
          antagonisms: EIGHTEEN_ANTAGONISMS.length,
          antipathies: NINETEEN_MUTUAL_ANTIPATHIES.length
        }
      };

      if (container && typeof container === 'object' && container.appendChild) {
        this._renderUI(container);
      }

      return result;
    },

    /**
     * 开始新的推演
     * @param {object} patientData - 患者数据
     * @param {string} patientData.name - 姓名
     * @param {number} patientData.age - 年龄
     * @param {string} patientData.gender - 性别
     * @param {Array<string>} patientData.symptoms - 症状列表
     * @param {string} patientData.tongue - 舌象
     * @param {string} patientData.pulse - 脉象
     * @param {number} [patientData.rounds] - 模拟轮次（默认5轮）
     * @returns {object} 推演结果
     */
    startSimulation: function (patientData) {
      if (!_engine) {
        this.init();
      }

      // 初始化
      var initResult = _engine.init(patientData);

      if (patientData.rounds) {
        _engine.maxRounds = patientData.rounds;
      }

      // 运行所有轮次
      var allRounds = [];
      for (var i = 0; i < _engine.maxRounds; i++) {
        var roundResult = _engine.runRound();
        if (roundResult.error) break;
        allRounds.push(roundResult);
      }

      // 生成最终报告
      var finalReport = _engine.generateReport();

      return {
        init: initResult,
        rounds: allRounds,
        report: finalReport,
        reportMarkdown: _engine.getReportMarkdown()
      };
    },

    /**
     * 获取推演结果（JSON格式）
     * @returns {object} 推演结果
     */
    getReport: function () {
      if (!_engine) {
        return { error: '引擎未初始化，請先調用 init() 或 startSimulation()' };
      }
      return _engine.generateReport();
    },

    /**
     * 获取推演报告（Markdown格式）
     * @returns {string} Markdown格式的报告
     */
    getReportMarkdown: function () {
      if (!_engine) {
        return '# 錯誤\n\n引擎未初始化，請先調用 init() 或 startSimulation()';
      }
      return _engine.getReportMarkdown();
    },

    /**
     * 与现有辨证系统联动
     * @param {object} diagnosisResult - 外部辨证系统的诊断结果
     * @returns {object} 联动后的推演结果
     */
    linkWithDiagnosis: function (diagnosisResult) {
      if (!_engine) {
        this.init();
      }

      // 将外部诊断结果转换为患者数据
      var patientData = {
        name: diagnosisResult.patientName || '未知',
        age: diagnosisResult.age || 0,
        gender: diagnosisResult.gender || '未知',
        symptoms: diagnosisResult.symptoms || [],
        tongue: diagnosisResult.tongue || '',
        pulse: diagnosisResult.pulse || ''
      };

      // 如果外部系统已有证型判断，作为参考
      if (diagnosisResult.syndrome) {
        patientData._externalSyndrome = diagnosisResult.syndrome;
      }

      return this.startSimulation(patientData);
    },

    /**
     * 单次辨证查询（不启动完整模拟）
     * @param {Array<string>} symptoms - 症状列表
     * @param {string} [tongue] - 舌象
     * @param {string} [pulse] - 脉象
     * @returns {object} 辨证结果
     */
    differentiate: function (symptoms, tongue, pulse) {
      if (!_engine) {
        _engine = new TCMSimulationEngine();
      }
      return _engine.ruleEngine.differentiate(symptoms, tongue, pulse);
    },

    /**
     * 查询方剂信息
     * @param {string} formulaName - 方剂名称
     * @returns {object|null} 方剂数据
     */
    getFormula: function (formulaName) {
      if (!_engine) {
        _engine = new TCMSimulationEngine();
      }
      var formulas = _engine.graph.getAllFormulas();
      for (var i = 0; i < formulas.length; i++) {
        if (formulas[i].name === formulaName) return formulas[i];
      }
      return null;
    },

    /**
     * 查询证型信息
     * @param {string} syndromeName - 证型名称
     * @returns {object|null} 证型数据
     */
    getSyndrome: function (syndromeName) {
      if (!_engine) {
        _engine = new TCMSimulationEngine();
      }
      var syndromes = _engine.graph.getAllSyndromes();
      for (var i = 0; i < syndromes.length; i++) {
        if (syndromes[i].name === syndromeName) return syndromes[i];
      }
      return null;
    },

    /**
     * 配伍禁忌检查
     * @param {Array<string>} herbList - 中药列表
     * @returns {object} 检查结果
     */
    checkContraindications: function (herbList) {
      if (!_engine) {
        _engine = new TCMSimulationEngine();
      }
      return _engine.ruleEngine.checkContraindications(herbList);
    },

    /**
     * 病情传变预测
     * @param {string} syndromeName - 当前证型名称
     * @param {number} days - 预测天数
     * @returns {object} 预测结果
     */
    predictTransformation: function (syndromeName, days) {
      if (!_engine) {
        _engine = new TCMSimulationEngine();
      }
      return _engine.ruleEngine.predictTransformation(syndromeName, days);
    },

    /**
     * 获取知识图谱统计信息
     * @returns {object} 统计信息
     */
    getStats: function () {
      return {
        organs: ORGANS.length,
        syndromes: SYNDROMES.length,
        formulas: FORMULAS.length,
        transformRules: TRANSFORM_RULES.length,
        doctors: DOCTORS.length,
        antagonisms: EIGHTEEN_ANTAGONISMS.length,
        antipathies: NINETEEN_MUTUAL_ANTIPATHIES.length
      };
    },

    /**
     * 获取所有证型列表
     * @returns {Array} 证型名称列表
     */
    getAllSyndromes: function () {
      return SYNDROMES.map(function (s) { return s.name; });
    },

    /**
     * 获取所有方剂列表
     * @returns {Array} 方剂名称列表
     */
    getAllFormulas: function () {
      return FORMULAS.map(function (f) { return f.name; });
    },

    /**
     * 获取所有医家列表
     * @returns {Array} 医家信息列表
     */
    getAllDoctors: function () {
      return DOCTORS.map(function (d) {
        return { name: d.name, era: d.era, school: d.school, style: d.style };
      });
    },

    /**
     * 渲染UI（可选功能）
     * @private
     */
    _renderUI: function (container) {
      container.innerHTML = '<div style="padding:20px;font-family:sans-serif;">' +
        '<h2>中醫疾病推演引擎</h2>' +
        '<p>版本 1.0.0 | 知識圖譜已加載</p>' +
        '<p>臟腑：' + ORGANS.length + ' | 證型：' + SYNDROMES.length +
        ' | 方劑：' + FORMULAS.length + ' | 傳變規則：' + TRANSFORM_RULES.length + '</p>' +
        '</div>';
    }
  };

  // 暴露到全局
  global.TCMSimulation = TCMSimulation;

})(typeof window !== 'undefined' ? window : this);
