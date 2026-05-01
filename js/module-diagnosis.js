/**
 * ============================================================================
 * 倪海厦中医辨证问诊针灸系统 - 问诊辨证与经方开方模块
 * ============================================================================
 * module-diagnosis.js
 *
 * 功能概述:
 *   1. 十问歌表单 - 按倪海厦问诊十问歌设计，含10大问诊项
 *   2. 舌诊脉诊 - 舌质、舌苔、舌体、舌下络脉 + 脉象
 *   3. 六经辨证引擎 - 基于syndrome_logic.json自动辨证
 *   4. 辨证结果展示 - 证型、匹配度、病机、舌脉印证、推荐经方/针灸
 *   5. 经方开方 - 智能匹配、开方编辑器、处方输出、方药-经络联动
 *
 * 数据: data/syndrome_logic.json, data/formulas_database.json, data/herbs_database.json
 *
 * 全局接口: window.TCM_Diagnosis
 * ============================================================================
 */

;(function (global) {
  'use strict';

  /* =========================================================================
   * 常量与配置
   * ========================================================================= */

  /** 数据文件路径 */
  const DATA_PATHS = {
    syndromeLogic: 'data/syndrome_logic.json',
    formulasDatabase: 'data/formulas_database.json',
    herbsDatabase: 'data/herbs_database.json'
  };

  /** 十问歌问诊项配置（严格按照倪海厦十问歌设计） */
  const TEN_QUESTIONS_CONFIG = [
    {
      id: 'cold_heat',
      label: '一问寒热',
      description: '询问患者寒热感觉，辨别表里寒热',
      symptoms: [
        { name: '恶寒发热', desc: '外感表证' },
        { name: '但寒不热', desc: '阳虚寒证' },
        { name: '但热不寒', desc: '里热证' },
        { name: '寒热往来', desc: '半表半里证' },
        { name: '恶风畏寒', desc: '表虚或阳虚' },
        { name: '手足不温', desc: '阳虚或气滞' },
        { name: '五心烦热', desc: '阴虚内热' },
        { name: '潮热盗汗', desc: '阴虚或阳明腑实' }
      ]
    },
    {
      id: 'sweat',
      label: '二问汗',
      description: '询问汗出情况，辨别阴阳虚实',
      symptoms: [
        { name: '无汗', desc: '表实寒证' },
        { name: '自汗', desc: '气虚或阳虚' },
        { name: '盗汗', desc: '阴虚内热' },
        { name: '大汗淋漓', desc: '阳明热盛或亡阳' },
        { name: '头汗', desc: '湿热郁蒸或上焦热盛' },
        { name: '手足心汗', desc: '阴虚或脾胃湿热' },
        { name: '半身汗出', desc: '气血不和或中风先兆' },
        { name: '黄汗', desc: '湿热蕴积' }
      ]
    },
    {
      id: 'head_body',
      label: '三问头身',
      description: '询问头身不适，辨别病位与病性',
      symptoms: [
        { name: '头痛', desc: '外感或内伤（需问部位）' },
        { name: '头晕', desc: '肝阳上亢或气血不足或痰湿' },
        { name: '身痛', desc: '外感风寒或气血不和或瘀血' },
        { name: '腰痛', desc: '肾虚或寒湿或瘀血' },
        { name: '关节痛', desc: '痹证' },
        { name: '四肢麻木', desc: '气血不足或瘀血阻络' },
        { name: '沉重乏力', desc: '湿邪困脾或气虚' }
      ]
    },
    {
      id: 'excretion',
      label: '四问二便',
      description: '询问大小便情况，辨别寒热虚实',
      symptoms: [
        { name: '便秘', desc: '实热或阴虚或气虚' },
        { name: '腹泻', desc: '脾虚或湿热或寒湿' },
        { name: '便溏', desc: '脾虚湿盛' },
        { name: '便血', desc: '脾不统血或肠道湿热' },
        { name: '小便频数', desc: '肾阳虚或下焦虚寒' },
        { name: '小便不利', desc: '水湿内停或肾阳虚' },
        { name: '小便赤涩', desc: '湿热下注' },
        { name: '小便清长', desc: '肾阳虚寒' },
        { name: '夜尿多', desc: '肾阳虚或下焦虚寒' }
      ]
    },
    {
      id: 'diet',
      label: '五问饮食',
      description: '询问饮食口味，辨别脾胃及脏腑情况',
      symptoms: [
        { name: '口渴多饮', desc: '热盛伤津或阴虚内热' },
        { name: '口渴不欲饮', desc: '湿邪内停或瘀血内阻' },
        { name: '食欲不振', desc: '脾胃虚弱或湿热蕴脾' },
        { name: '多食善饥', desc: '胃热炽盛或消渴病' },
        { name: '恶心呕吐', desc: '胃气上逆或痰饮内停' },
        { name: '嗳气', desc: '食积或肝胃不和' },
        { name: '口苦', desc: '肝胆湿热或少阳郁热' },
        { name: '口淡', desc: '脾虚湿盛' },
        { name: '口甜', desc: '脾蕴湿热' },
        { name: '口酸', desc: '肝胃不和或食积' }
      ]
    },
    {
      id: 'chest_abdomen',
      label: '六问胸腹',
      description: '询问胸腹情况，辨别脏腑病位',
      symptoms: [
        { name: '胸闷', desc: '气滞或痰阻或胸阳不振' },
        { name: '胸痛', desc: '瘀血或痰浊或寒凝' },
        { name: '心悸', desc: '心血不足或心阳不振或水饮凌心' },
        { name: '腹胀', desc: '气滞或食积或脾虚' },
        { name: '腹痛', desc: '寒凝或热结或血瘀或虚寒' },
        { name: '胁痛', desc: '肝气郁结或瘀血阻络' },
        { name: '胃脘痛', desc: '寒凝或食积或肝胃不和' }
      ]
    },
    {
      id: 'ear_eye',
      label: '七问耳目',
      description: '询问耳目情况，辨别肝肾及经络',
      symptoms: [
        { name: '耳鸣', desc: '肾虚或肝火或痰火' },
        { name: '耳聋', desc: '少阳经病或肾虚' },
        { name: '目眩', desc: '肝阳上亢或气血不足或痰湿' },
        { name: '目赤', desc: '肝火上炎或风热' },
        { name: '视物模糊', desc: '肝肾不足或气血亏虚' }
      ]
    },
    {
      id: 'sleep',
      label: '八问睡眠',
      description: '询问睡眠情况，辨别心神与阴阳',
      symptoms: [
        { name: '失眠', desc: '心脾两虚或心肾不交或肝火扰心或痰热内扰' },
        { name: '嗜睡', desc: '阳虚湿困或气血不足' },
        { name: '多梦', desc: '心火亢盛或心血不足' },
        { name: '易醒', desc: '心胆气虚或肝血不足' }
      ]
    },
    {
      id: 'past_illness',
      label: '九问旧病',
      description: '询问既往病史，了解患者体质',
      symptoms: [
        { name: '高血压', desc: '肝阳上亢或痰湿内阻' },
        { name: '糖尿病', desc: '消渴病（阴虚燥热）' },
        { name: '心脏病', desc: '心阳不振或心血瘀阻' },
        { name: '胃病', desc: '脾胃虚弱或肝胃不和' },
        { name: '肝病', desc: '肝郁气滞或肝胆湿热' },
        { name: '肾病', desc: '肾阳虚或肾阴虚' },
        { name: '手术史', desc: '气血损伤或瘀血内留' }
      ]
    },
    {
      id: 'women',
      label: '十问妇女',
      description: '询问妇女经带胎产，辨别冲任气血',
      symptoms: [
        { name: '月经先期', desc: '血热或气虚' },
        { name: '月经后期', desc: '血虚或寒凝' },
        { name: '痛经', desc: '寒凝血瘀或气滞血瘀' },
        { name: '闭经', desc: '血虚或气滞血瘀或寒凝' },
        { name: '经量过多', desc: '血热或气虚不固或瘀血' },
        { name: '经量过少', desc: '血虚或肾虚' },
        { name: '带下异常', desc: '脾虚湿盛或湿热下注或肾虚' }
      ]
    }
  ];

  /** 舌诊配置 */
  const TONGUE_CONFIG = {
    tongueQuality: {
      label: '舌质',
      options: [
        { value: '淡白', desc: '气血不足或阳虚' },
        { value: '淡红', desc: '正常舌色' },
        { value: '红', desc: '热证（实热或虚热）' },
        { value: '绛红', desc: '阴虚火旺或热入营血' },
        { value: '暗紫', desc: '血瘀或寒凝血滞' },
        { value: '有瘀点', desc: '血瘀证' }
      ]
    },
    tongueCoating: {
      label: '舌苔',
      options: [
        { value: '薄白', desc: '正常或表证' },
        { value: '薄黄', desc: '热证初起' },
        { value: '白腻', desc: '寒湿内盛' },
        { value: '黄腻', desc: '湿热蕴结' },
        { value: '灰黑', desc: '热极或寒极' },
        { value: '无苔', desc: '胃阴亏虚' },
        { value: '剥苔', desc: '胃气胃阴不足' }
      ]
    },
    tongueBody: {
      label: '舌体',
      options: [
        { value: '胖大有齿痕', desc: '脾虚湿盛或阳虚水泛' },
        { value: '瘦薄', desc: '气血两虚或阴虚火旺' },
        { value: '裂纹', desc: '阴虚或血虚或脾虚' }
      ]
    },
    sublingualVein: {
      label: '舌下络脉',
      options: [
        { value: '正常', desc: '舌下络脉不粗不紫' },
        { value: '曲张', desc: '血瘀证' },
        { value: '色紫暗', desc: '瘀血内阻' },
        { value: '色淡', desc: '气血不足' }
      ]
    }
  };

  /** 脉诊配置 */
  const PULSE_CONFIG = {
    label: '脉象',
    options: [
      { value: '浮', desc: '表证' },
      { value: '沉', desc: '里证' },
      { value: '迟', desc: '寒证' },
      { value: '数', desc: '热证' },
      { value: '滑', desc: '痰湿或妊娠或食积' },
      { value: '涩', desc: '血瘀或精亏或气滞' },
      { value: '弦', desc: '肝胆病或疼痛或痰饮' },
      { value: '紧', desc: '寒证或疼痛' },
      { value: '细', desc: '气血两虚或湿邪' },
      { value: '弱', desc: '气血不足' },
      { value: '洪', desc: '热盛' },
      { value: '微', desc: '阳气衰微' },
      { value: '濡', desc: '湿证或气虚' },
      { value: '促', desc: '阳热亢盛或瘀滞' },
      { value: '结', desc: '阴盛气结或寒凝' },
      { value: '代', desc: '脏气衰微或疼痛' }
    ]
  };

  /** 六经辨证匹配权重 */
  const SYNDROME_WEIGHTS = {
    keySymptomMatch: 3,       // 关键症状命中权重
    symptomMatch: 2,          // 一般症状命中权重
    tongueMatch: 2,           // 舌诊匹配权重
    pulseMatch: 2,            // 脉诊匹配权重
    tenQuestionMatch: 1.5,    // 十问歌症状匹配权重
    acupointBonus: 0.5        // 穴位关联加分
  };

  /** 辨证结果最低匹配阈值（百分比） */
  const MIN_MATCH_THRESHOLD = 15;

  /* =========================================================================
   * 状态管理
   * ========================================================================= */

  /** 模块内部状态 */
  const state = {
    /** 是否已初始化 */
    initialized: false,
    /** 是否正在加载数据 */
    loading: false,
    /** 数据是否已就绪 */
    dataReady: false,

    // ---- 原始数据 ----
    syndromeLogic: null,       // syndrome_logic.json 数据
    formulasDatabase: null,    // formulas_database.json 数据
    herbsDatabase: null,       // herbs_database.json 数据

    // ---- 表单状态 ----
    /** 十问歌已选症状 { categoryId: [symptomName, ...] } */
    selectedSymptoms: {},
    /** 十问歌自定义症状 { categoryId: string } */
    customSymptoms: {},
    /** 舌诊选择 { tongueQuality: string, tongueCoating: string, tongueBody: string, sublingualVein: string } */
    tongueDiagnosis: {},
    /** 脉诊选择 { pulse: [string, ...] } */
    pulseDiagnosis: { pulse: [] },

    // ---- 辨证结果 ----
    /** 辨证结果对象 */
    diagnosisResult: null,

    // ---- 开方状态 ----
    /** 当前编辑的方剂 */
    currentFormula: null,
    /** 方剂编辑历史（用于撤销） */
    editHistory: [],

    // ---- DOM 引用 ----
    container: null,
    formContainer: null,
    resultContainer: null,
    formulaContainer: null,
    prescriptionContainer: null,

    // ---- 事件监听器（用于销毁时清理） ----
    listeners: []
  };

  /* =========================================================================
   * 工具函数
   * ========================================================================= */

  /**
   * 安全获取DOM元素
   * @param {string} selector - CSS选择器
   * @param {HTMLElement} [parent=document] - 父元素
   * @returns {HTMLElement|null}
   */
  function $(selector, parent) {
    return (parent || document).querySelector(selector);
  }

  /**
   * 安全获取所有匹配的DOM元素
   * @param {string} selector - CSS选择器
   * @param {HTMLElement} [parent=document] - 父元素
   * @returns {HTMLElement[]}
   */
  function $$(selector, parent) {
    return Array.from((parent || document).querySelectorAll(selector));
  }

  /**
   * 创建DOM元素
   * @param {string} tag - 标签名
   * @param {Object} [attrs] - 属性
   * @param {string|HTMLElement|HTMLElement[]} [children] - 子内容
   * @returns {HTMLElement}
   */
  function createElement(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === 'className') {
          el.className = attrs[key];
        } else if (key === 'style' && typeof attrs[key] === 'object') {
          Object.assign(el.style, attrs[key]);
        } else if (key.startsWith('on')) {
          el.addEventListener(key.slice(2).toLowerCase(), attrs[key]);
        } else {
          el.setAttribute(key, attrs[key]);
        }
      });
    }
    if (children !== undefined) {
      if (Array.isArray(children)) {
        children.forEach(function (child) {
          if (typeof child === 'string') {
            el.appendChild(document.createTextNode(child));
          } else if (child instanceof HTMLElement) {
            el.appendChild(child);
          }
        });
      } else if (typeof children === 'string') {
        el.textContent = children;
      } else if (children instanceof HTMLElement) {
        el.appendChild(children);
      }
    }
    return el;
  }

  /**
   * 通过事件总线触发自定义事件
   * @param {string} eventName - 事件名称
   * @param {Object} [detail] - 事件数据
   */
  function emitEvent(eventName, detail) {
    // 使用 CustomEvent（模块内部监听）
    var event = new CustomEvent(eventName, {
      bubbles: true,
      detail: detail || null
    });
    document.dispatchEvent(event);
    // 同时使用 EventBus（index.html 跨模块通信）
    if (window.EventBus && typeof window.EventBus.emit === 'function') {
      window.EventBus.emit(eventName, detail || null);
    }
  }

  /**
   * 注册事件监听器（自动记录以便销毁时清理）
   * @param {EventTarget} target - 监听目标
   * @param {string} eventName - 事件名称
   * @param {Function} handler - 处理函数
   */
  function addListener(target, eventName, handler) {
    target.addEventListener(eventName, handler);
    state.listeners.push({ target: target, event: eventName, handler: handler });
  }

  /**
   * 计算匹配百分比
   * @param {number} matched - 匹配数
   * @param {number} total - 总数
   * @returns {number} 百分比（保留1位小数）
   */
  function calcPercentage(matched, total) {
    if (total === 0) return 0;
    return Math.round((matched / total) * 1000) / 10;
  }

  /**
   * 生成唯一ID
   * @returns {string}
   */
  function generateId() {
    return 'diag_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6);
  }

  /**
   * 获取当前时间戳字符串
   * @returns {string}
   */
  function getTimestamp() {
    var now = new Date();
    return now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
  }

  /* =========================================================================
   * 数据加载
   * ========================================================================= */

  /**
   * 加载JSON数据文件
   * @param {string} url - 数据文件URL
   * @returns {Promise<Object>}
   */
  function loadJSON(url) {
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to load: ' + url + ' (' + res.status + ')');
        return res.json();
      });
  }

  /**
   * 加载所有必要的数据文件
   * @returns {Promise<void>}
   */
  function loadAllData() {
    if (state.loading) return Promise.reject(new Error('Data is already loading'));
    state.loading = true;

    return Promise.all([
      loadJSON(DATA_PATHS.syndromeLogic),
      loadJSON(DATA_PATHS.formulasDatabase),
      loadJSON(DATA_PATHS.herbsDatabase)
    ]).then(function (results) {
      state.syndromeLogic = results[0];
      state.formulasDatabase = results[1];
      // herbs_database.json 的结构是 { herbs_database: [...] }
      state.herbsDatabase = Array.isArray(results[2])
        ? results[2]
        : (results[2].herbs_database || []);
      state.dataReady = true;
      state.loading = false;
    }).catch(function (err) {
      state.loading = false;
      console.error('[TCM_Diagnosis] Data loading error:', err);
      throw err;
    });
  }

  /* =========================================================================
   * UI 构建 - 十问歌表单
   * ========================================================================= */

  /**
   * 构建十问歌问诊表单
   * @param {HTMLElement} container - 表单容器
   */
  function buildTenQuestionsForm(container) {
    // 标题区域
    var header = createElement('div', { className: 'tcm-diag-section-header' }, [
      createElement('h2', { className: 'tcm-diag-section-title' }, '倪海厦十问歌问诊'),
      createElement('p', { className: 'tcm-diag-section-desc' },
        '一问寒热二问汗，三问头身四问便，五问饮食六问胸腹，七聋八渴俱当辨，九问旧病十问因')
    ]);

    var formWrapper = createElement('div', { className: 'tcm-diag-ten-questions' });

    TEN_QUESTIONS_CONFIG.forEach(function (category) {
      var categoryEl = buildQuestionCategory(category);
      formWrapper.appendChild(categoryEl);
    });

    container.appendChild(header);
    container.appendChild(formWrapper);
  }

  /**
   * 构建单个问诊分类
   * @param {Object} category - 问诊分类配置
   * @returns {HTMLElement}
   */
  function buildQuestionCategory(category) {
    var catEl = createElement('div', {
      className: 'tcm-diag-question-category',
      'data-category': category.id
    });

    // 分类标题
    var catHeader = createElement('div', { className: 'tcm-diag-cat-header' }, [
      createElement('span', { className: 'tcm-diag-cat-label' }, category.label),
      createElement('span', { className: 'tcm-diag-cat-desc' }, category.description)
    ]);
    catEl.appendChild(catHeader);

    // 症状复选框区域
    var symptomsGrid = createElement('div', { className: 'tcm-diag-symptoms-grid' });

    category.symptoms.forEach(function (symptom) {
      var checkboxId = 'symptom_' + category.id + '_' + symptom.name;
      var label = createElement('label', {
        className: 'tcm-diag-symptom-item',
        'data-symptom': symptom.name,
        'data-category': category.id,
        title: symptom.desc
      }, [
        createElement('input', {
          type: 'checkbox',
          id: checkboxId,
          name: category.id,
          value: symptom.name
        }),
        createElement('span', { className: 'tcm-diag-symptom-check' }),
        createElement('span', { className: 'tcm-diag-symptom-name' }, symptom.name),
        createElement('span', { className: 'tcm-diag-symptom-desc' }, symptom.desc)
      ]);

      // 绑定选中事件
      var input = label.querySelector('input');
      addListener(input, 'change', function () {
        handleSymptomChange(category.id, symptom.name, input.checked);
        updateCheckedCss(input, input.checked);
      });

      symptomsGrid.appendChild(label);
    });

    catEl.appendChild(symptomsGrid);

    // 自定义症状输入区域
    var customRow = createElement('div', { className: 'tcm-diag-custom-symptom' });
    var customInput = createElement('input', {
      type: 'text',
      className: 'tcm-diag-custom-input',
      placeholder: '输入自定义症状...',
      'data-category': category.id
    });
    var customBtn = createElement('button', {
      className: 'tcm-diag-custom-btn',
      type: 'button'
    }, '+ 添加');

    addListener(customBtn, 'click', function () {
      var value = customInput.value.trim();
      if (value) {
        addCustomSymptom(category.id, value, symptomsGrid);
        customInput.value = '';
      }
    });

    addListener(customInput, 'keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        customBtn.click();
      }
    });

    customRow.appendChild(customInput);
    customRow.appendChild(customBtn);
    catEl.appendChild(customRow);

    return catEl;
  }

  /**
   * 处理症状选中/取消
   * @param {string} categoryId - 分类ID
   * @param {string} symptomName - 症状名称
   * @param {boolean} checked - 是否选中
   */
  function handleSymptomChange(categoryId, symptomName, checked) {
    if (!state.selectedSymptoms[categoryId]) {
      state.selectedSymptoms[categoryId] = [];
    }
    var idx = state.selectedSymptoms[categoryId].indexOf(symptomName);
    if (checked && idx === -1) {
      state.selectedSymptoms[categoryId].push(symptomName);
    } else if (!checked && idx !== -1) {
      state.selectedSymptoms[categoryId].splice(idx, 1);
    }
  }

  /**
   * 更新症状/脉诊项的 CSS 选中状态
   * @param {HTMLElement} input - checkbox input 元素
   * @param {boolean} checked - 是否选中
   */
  function updateCheckedCss(input, checked) {
    var label = input.closest('.tcm-diag-symptom-item') || input.closest('.tcm-diag-pulse-item');
    if (label) {
      if (checked) {
        label.classList.add('checked');
      } else {
        label.classList.remove('checked');
      }
    }
  }

  /**
   * 添加自定义症状
   * @param {string} categoryId - 分类ID
   * @param {string} symptomName - 症状名称
   * @param {HTMLElement} grid - 症状网格容器
   */
  function addCustomSymptom(categoryId, symptomName, grid) {
    // 记录自定义症状
    if (!state.customSymptoms[categoryId]) {
      state.customSymptoms[categoryId] = '';
    }
    state.customSymptoms[categoryId] += (state.customSymptoms[categoryId] ? '、' : '') + symptomName;

    // 同时添加到已选症状
    handleSymptomChange(categoryId, symptomName, true);

    // 创建可视化的自定义标签
    var tag = createElement('span', {
      className: 'tcm-diag-custom-tag',
      'data-category': categoryId,
      'data-symptom': symptomName
    }, [
      createElement('span', {}, symptomName),
      createElement('button', {
        className: 'tcm-diag-custom-tag-remove',
        type: 'button',
        title: '移除'
      }, '\u00D7')
    ]);

    // 移除按钮事件
    addListener(tag.querySelector('.tcm-diag-custom-tag-remove'), 'click', function () {
      handleSymptomChange(categoryId, symptomName, false);
      if (tag.parentNode) tag.parentNode.removeChild(tag);
    });

    // 插入到grid后面
    var customArea = grid.parentNode.querySelector('.tcm-diag-custom-tags');
    if (!customArea) {
      customArea = createElement('div', { className: 'tcm-diag-custom-tags' });
      grid.parentNode.insertBefore(customArea, grid.nextSibling);
    }
    customArea.appendChild(tag);
  }

  /* =========================================================================
   * UI 构建 - 舌诊脉诊
   * ========================================================================= */

  /**
   * 构建舌诊脉诊表单
   * @param {HTMLElement} container - 容器
   */
  function buildTonguePulseForm(container) {
    var section = createElement('div', { className: 'tcm-diag-tongue-pulse-section' });

    // ---- 舌诊区域 ----
    var tongueSection = createElement('div', { className: 'tcm-diag-tongue-section' });
    tongueSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '舌诊'));

    // 舌质
    tongueSection.appendChild(buildSingleSelect(
      'tongue_quality', TONGUE_CONFIG.tongueQuality.label,
      TONGUE_CONFIG.tongueQuality.options,
      function (val) { state.tongueDiagnosis.tongueQuality = val; }
    ));

    // 舌苔
    tongueSection.appendChild(buildSingleSelect(
      'tongue_coating', TONGUE_CONFIG.tongueCoating.label,
      TONGUE_CONFIG.tongueCoating.options,
      function (val) { state.tongueDiagnosis.tongueCoating = val; }
    ));

    // 舌体
    tongueSection.appendChild(buildSingleSelect(
      'tongue_body', TONGUE_CONFIG.tongueBody.label,
      TONGUE_CONFIG.tongueBody.options,
      function (val) { state.tongueDiagnosis.tongueBody = val; }
    ));

    // 舌下络脉
    tongueSection.appendChild(buildSingleSelect(
      'sublingual_vein', TONGUE_CONFIG.sublingualVein.label,
      TONGUE_CONFIG.sublingualVein.options,
      function (val) { state.tongueDiagnosis.sublingualVein = val; }
    ));

    section.appendChild(tongueSection);

    // ---- 脉诊区域 ----
    var pulseSection = createElement('div', { className: 'tcm-diag-pulse-section' });
    pulseSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '脉诊'));

    var pulseGrid = createElement('div', { className: 'tcm-diag-pulse-grid' });
    PULSE_CONFIG.options.forEach(function (pulse) {
      var label = createElement('label', {
        className: 'tcm-diag-pulse-item',
        title: pulse.desc
      }, [
        createElement('input', {
          type: 'checkbox',
          name: 'pulse',
          value: pulse.value
        }),
        createElement('span', { className: 'tcm-diag-pulse-check' }),
        createElement('span', { className: 'tcm-diag-pulse-name' }, pulse.value),
        createElement('span', { className: 'tcm-diag-pulse-desc' }, pulse.desc)
      ]);

      var input = label.querySelector('input');
      addListener(input, 'change', function () {
        if (input.checked) {
          if (state.pulseDiagnosis.pulse.indexOf(pulse.value) === -1) {
            state.pulseDiagnosis.pulse.push(pulse.value);
          }
        } else {
          var idx = state.pulseDiagnosis.pulse.indexOf(pulse.value);
          if (idx !== -1) state.pulseDiagnosis.pulse.splice(idx, 1);
        }
        updateCheckedCss(input, input.checked);
      });

      pulseGrid.appendChild(label);
    });

    pulseSection.appendChild(pulseGrid);
    section.appendChild(pulseSection);

    container.appendChild(section);
  }

  /**
   * 构建单选选择器（舌诊用）
   * @param {string} id - 选择器ID
   * @param {string} label - 标签
   * @param {Array} options - 选项列表
   * @param {Function} onChange - 变更回调
   * @returns {HTMLElement}
   */
  function buildSingleSelect(id, label, options, onChange) {
    var wrapper = createElement('div', { className: 'tcm-diag-select-group' });
    wrapper.appendChild(createElement('label', { className: 'tcm-diag-select-label' }, label));

    var select = createElement('select', {
      id: id,
      className: 'tcm-diag-select'
    });

    // 默认空选项
    select.appendChild(createElement('option', { value: '' }, '-- 请选择 --'));

    options.forEach(function (opt) {
      var option = createElement('option', {
        value: opt.value,
        title: opt.desc
      }, opt.value + '（' + opt.desc + '）');
      select.appendChild(option);
    });

    addListener(select, 'change', function () {
      onChange(select.value);
    });

    wrapper.appendChild(select);
    return wrapper;
  }

  /* =========================================================================
   * UI 构建 - 操作按钮区域
   * ========================================================================= */

  /**
   * 构建操作按钮
   * @param {HTMLElement} container - 容器
   */
  function buildActionButtons(container) {
    var actions = createElement('div', { className: 'tcm-diag-actions' });

    // 开始辨证按钮
    var diagBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-primary',
      type: 'button'
    }, '开始辨证');

    addListener(diagBtn, 'click', function () {
      runDiagnosis();
    });

    // 重置表单按钮
    var resetBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-secondary',
      type: 'button'
    }, '重置表单');

    addListener(resetBtn, 'click', function () {
      resetForm();
    });

    actions.appendChild(diagBtn);
    actions.appendChild(resetBtn);
    container.appendChild(actions);
  }

  /* =========================================================================
   * 六经辨证引擎
   * ========================================================================= */

  /**
   * 收集所有已选症状（扁平列表）
   * @returns {string[]} 所有已选症状名称
   */
  function collectAllSymptoms() {
    var allSymptoms = [];
    Object.keys(state.selectedSymptoms).forEach(function (catId) {
      var symptoms = state.selectedSymptoms[catId];
      if (Array.isArray(symptoms)) {
        allSymptoms = allSymptoms.concat(symptoms);
      }
    });
    return allSymptoms;
  }

  /**
   * 收集所有自定义症状
   * @returns {string[]} 自定义症状列表
   */
  function collectCustomSymptoms() {
    var customs = [];
    Object.keys(state.customSymptoms).forEach(function (catId) {
      if (state.customSymptoms[catId]) {
        customs.push(state.customSymptoms[catId]);
      }
    });
    return customs;
  }

  /**
   * 执行六经辨证分析
   * 根据选中的症状组合，匹配六经证型，计算匹配度
   * @returns {Object} 辨证结果
   */
  function performDiagnosis() {
    if (!state.dataReady) {
      console.warn('[TCM_Diagnosis] Data not ready, cannot perform diagnosis');
      return null;
    }

    var allSymptoms = collectAllSymptoms();
    var customSymptoms = collectCustomSymptoms();
    var tongueInfo = state.tongueDiagnosis;
    var pulseInfo = state.pulseDiagnosis.pulse;

    // 如果没有任何输入，返回空结果
    if (allSymptoms.length === 0 && !tongueInfo.tongueQuality && pulseInfo.length === 0) {
      return {
        id: generateId(),
        timestamp: getTimestamp(),
        symptoms: [],
        customSymptoms: [],
        tongue: tongueInfo,
        pulse: pulseInfo,
        syndromes: [],
        primarySyndrome: null,
        secondarySyndromes: [],
        recommendedFormulas: [],
        recommendedAcupoints: [],
        pathogenesis: '未选择任何症状，无法进行辨证分析。请先完成问诊表单。',
        tonguePulseConfirm: ''
      };
    }

    var syndromes = state.syndromeLogic.six_meridian_syndromes;
    var tenQuestions = state.syndromeLogic.ten_questions;
    var symptomMapping = state.syndromeLogic.symptom_syndrome_mapping;

    // 证型名称映射：将细分的证型名称映射到六经名称
    var syndromeNameMap = {
      '太阳中风证': '太阳经', '太阳伤寒证': '太阳经', '太阳温病证': '太阳经',
      '阳明经证': '阳明经', '阳明腑证': '阳明经',
      '少阳病证': '少阳经', '少阳兼证': '少阳经',
      '太阴病': '太阴经', '太阴寒湿证': '太阴经',
      '少阴寒化证': '少阴经', '少阴热化证': '少阴经',
      '厥阴病': '厥阴经', '厥阴寒证': '厥阴经', '厥阴热证': '厥阴经'
    };

    function normalizeSyndromeName(name) {
      return syndromeNameMap[name] || name;
    }

    // ---- 第一步：匹配六经证型 ----
    var matchResults = [];

    syndromes.forEach(function (syndrome) {
      var score = 0;
      var maxScore = 0;
      var matchedKeySymptoms = [];
      var matchedSymptoms = [];

      // 1. 关键症状匹配（权重最高）
      syndrome.key_symptoms.forEach(function (keySymptom) {
        maxScore += SYNDROME_WEIGHTS.keySymptomMatch;
        // 模糊匹配：检查是否包含关键词
        var found = allSymptoms.some(function (s) {
          return s.indexOf(keySymptom) !== -1 || keySymptom.indexOf(s) !== -1;
        });
        if (found) {
          score += SYNDROME_WEIGHTS.keySymptomMatch;
          matchedKeySymptoms.push(keySymptom);
        }
      });

      // 2. 十问歌症状匹配
      tenQuestions.forEach(function (q) {
        q.symptoms.forEach(function (sym) {
          maxScore += SYNDROME_WEIGHTS.tenQuestionMatch;
          var isRelated = sym.related_syndromes.some(function (rs) {
            var normalizedRs = normalizeSyndromeName(rs);
            return syndrome.name.indexOf(normalizedRs) !== -1 || normalizedRs.indexOf(syndrome.name) !== -1;
          });
          if (isRelated && allSymptoms.indexOf(sym.name) !== -1) {
            score += SYNDROME_WEIGHTS.tenQuestionMatch;
            matchedSymptoms.push(sym.name);
          }
        });
      });

      // 3. 症状-证型映射匹配
      symptomMapping.forEach(function (mapping) {
        maxScore += SYNDROME_WEIGHTS.symptomMatch;
        var isRelated = mapping.syndromes.some(function (rs) {
          var normalizedRs = normalizeSyndromeName(rs);
          return syndrome.name.indexOf(normalizedRs) !== -1 || normalizedRs.indexOf(syndrome.name) !== -1;
        });
        if (isRelated && allSymptoms.some(function (s) {
          return s.indexOf(mapping.symptom) !== -1 || mapping.symptom.indexOf(s) !== -1;
        })) {
          score += SYNDROME_WEIGHTS.symptomMatch;
          if (matchedSymptoms.indexOf(mapping.symptom) === -1) {
            matchedSymptoms.push(mapping.symptom);
          }
        }
      });

      // 4. 舌诊匹配
      if (tongueInfo.tongueQuality || tongueInfo.tongueCoating) {
        maxScore += SYNDROME_WEIGHTS.tongueMatch;
        var tongueStr = syndrome.tongue_pulse.tongue || '';
        var userTongue = [
          tongueInfo.tongueQuality || '',
          tongueInfo.tongueCoating || '',
          tongueInfo.tongueBody || ''
        ].join('');
        // 检查舌诊关键词是否匹配
        var tongueKeywords = ['薄白', '黄燥', '焦黑', '淡', '红', '白腻', '黄腻', '紫', '暗'];
        var tongueMatched = tongueKeywords.some(function (kw) {
          return tongueStr.indexOf(kw) !== -1 && userTongue.indexOf(kw) !== -1;
        });
        if (tongueMatched) {
          score += SYNDROME_WEIGHTS.tongueMatch;
        }
      }

      // 5. 脉诊匹配
      if (pulseInfo.length > 0) {
        maxScore += SYNDROME_WEIGHTS.pulseMatch;
        var pulseStr = syndrome.tongue_pulse.pulse || '';
        var pulseMatched = pulseInfo.some(function (p) {
          return pulseStr.indexOf(p) !== -1;
        });
        if (pulseMatched) {
          score += SYNDROME_WEIGHTS.pulseMatch;
        }
      }

      var percentage = calcPercentage(score, maxScore);
      if (percentage >= MIN_MATCH_THRESHOLD) {
        matchResults.push({
          syndrome: syndrome,
          score: score,
          maxScore: maxScore,
          percentage: percentage,
          matchedKeySymptoms: matchedKeySymptoms,
          matchedSymptoms: matchedSymptoms
        });
      }
    });

    // 按匹配度降序排序
    matchResults.sort(function (a, b) { return b.percentage - a.percentage; });

    // ---- 第二步：生成辨证结果 ----
    var primarySyndrome = matchResults.length > 0 ? matchResults[0] : null;
    var secondarySyndromes = matchResults.slice(1, 4); // 取前3个兼夹证

    // ---- 第三步：生成病机分析 ----
    var pathogenesis = generatePathogenesis(primarySyndrome, secondarySyndromes, allSymptoms, tongueInfo, pulseInfo);

    // ---- 第四步：舌脉印证 ----
    var tonguePulseConfirm = generateTonguePulseConfirm(primarySyndrome, tongueInfo, pulseInfo);

    // ---- 第五步：推荐经方 ----
    var recommendedFormulas = matchRecommendedFormulas(matchResults);

    // ---- 第六步：推荐针灸取穴 ----
    var recommendedAcupoints = matchRecommendedAcupoints(matchResults);

    var result = {
      id: generateId(),
      timestamp: getTimestamp(),
      symptoms: allSymptoms,
      customSymptoms: customSymptoms,
      tongue: tongueInfo,
      pulse: pulseInfo,
      syndromes: matchResults.map(function (r) {
        return {
          name: r.syndrome.name,
          englishName: r.syndrome.english_name,
          percentage: r.percentage,
          matchedKeySymptoms: r.matchedKeySymptoms,
          matchedSymptoms: r.matchedSymptoms,
          description: r.syndrome.description,
          niComment: r.syndrome.ni_comment
        };
      }),
      primarySyndrome: primarySyndrome ? {
        name: primarySyndrome.syndrome.name,
        englishName: primarySyndrome.syndrome.english_name,
        percentage: primarySyndrome.percentage,
        description: primarySyndrome.syndrome.description,
        niComment: primarySyndrome.syndrome.ni_comment
      } : null,
      secondarySyndromes: secondarySyndromes.map(function (r) {
        return {
          name: r.syndrome.name,
          englishName: r.syndrome.english_name,
          percentage: r.percentage,
          description: r.syndrome.syndrome.description,
          niComment: r.syndrome.ni_comment
        };
      }),
      recommendedFormulas: recommendedFormulas,
      recommendedAcupoints: recommendedAcupoints,
      pathogenesis: pathogenesis,
      tonguePulseConfirm: tonguePulseConfirm
    };

    return result;
  }

  /**
   * 生成病机分析文本
   * @param {Object} primary - 主证型匹配结果
   * @param {Object[]} secondary - 兼夹证列表
   * @param {string[]} symptoms - 症状列表
   * @param {Object} tongue - 舌诊信息
   * @param {string[]} pulse - 脉诊信息
   * @returns {string} 病机分析
   */
  function generatePathogenesis(primary, secondary, symptoms, tongue, pulse) {
    if (!primary) {
      return '根据当前症状组合，未能明确匹配到具体六经证型。建议补充更多问诊信息或结合舌诊脉诊进行综合分析。';
    }

    var lines = [];
    var syndrome = primary.syndrome;

    // 主证型分析
    lines.push('【主证型分析】');
    lines.push('患者目前以' + syndrome.name + '（' + syndrome.english_name + '）为主证，匹配度' + primary.percentage + '%。');

    // 关键症状
    if (primary.matchedKeySymptoms.length > 0) {
      lines.push('核心症状：' + primary.matchedKeySymptoms.join('、') + '。');
    }

    // 倪师注解
    if (syndrome.ni_comment) {
      lines.push('');
      lines.push('【倪海厦注解】');
      lines.push(syndrome.ni_comment);
    }

    // 兼夹证
    if (secondary.length > 0) {
      lines.push('');
      lines.push('【兼夹证分析】');
      secondary.forEach(function (s) {
        lines.push(s.syndrome.name + '（匹配度' + s.percentage + '%）：' +
          (s.syndrome.description ? s.syndrome.description.substring(0, 60) + '...' : ''));
      });
    }

    // 舌脉参考
    if (tongue.tongueQuality || tongue.tongueCoating) {
      lines.push('');
      lines.push('【舌诊参考】舌质' + (tongue.tongueQuality || '未记录') +
        '，舌苔' + (tongue.tongueCoating || '未记录') +
        (tongue.tongueBody ? '，舌体' + tongue.tongueBody : '') +
        '。');
    }
    if (pulse.length > 0) {
      lines.push('【脉诊参考】脉象' + pulse.join('、') + '。');
    }

    return lines.join('\n');
  }

  /**
   * 生成舌脉印证分析
   * @param {Object} primary - 主证型匹配结果
   * @param {Object} tongue - 舌诊信息
   * @param {string[]} pulse - 脉诊信息
   * @returns {string} 舌脉印证文本
   */
  function generateTonguePulseConfirm(primary, tongue, pulse) {
    if (!primary) return '';

    var lines = [];
    var expectedTongue = primary.syndrome.tongue_pulse.tongue || '';
    var expectedPulse = primary.syndrome.tongue_pulse.pulse || '';

    lines.push('【舌象印证】');
    if (tongue.tongueQuality || tongue.tongueCoating) {
      lines.push('患者舌象：舌质' + (tongue.tongueQuality || '未记录') +
        '，舌苔' + (tongue.tongueCoating || '未记录') +
        (tongue.tongueBody ? '，舌体' + tongue.tongueBody : '') +
        (tongue.sublingualVein ? '，舌下络脉' + tongue.sublingualVein : '') + '。');
      lines.push('该证型预期舌象：' + expectedTongue + '。');
    } else {
      lines.push('舌诊信息未录入，建议补充舌诊以辅助辨证。');
    }

    lines.push('');
    lines.push('【脉象印证】');
    if (pulse.length > 0) {
      lines.push('患者脉象：' + pulse.join('、') + '。');
      lines.push('该证型预期脉象：' + expectedPulse + '。');
    } else {
      lines.push('脉诊信息未录入，建议补充脉诊以辅助辨证。');
    }

    return lines.join('\n');
  }

  /**
   * 匹配推荐经方
   * @param {Object[]} matchResults - 证型匹配结果
   * @returns {Object[]} 推荐方剂列表
   */
  function matchRecommendedFormulas(matchResults) {
    if (!state.formulasDatabase || matchResults.length === 0) return [];

    // 收集所有关联的方剂ID及其权重
    var formulaScores = {};

    matchResults.forEach(function (result, index) {
      var syndrome = result.syndrome;
      var weight = index === 0 ? 3 : (index === 1 ? 2 : 1); // 主证型权重最高

      if (syndrome.classic_formulas && Array.isArray(syndrome.classic_formulas)) {
        syndrome.classic_formulas.forEach(function (fid) {
          if (!formulaScores[fid]) {
            formulaScores[fid] = 0;
          }
          formulaScores[fid] += weight * result.percentage / 100;
        });
      }
    });

    // 从方剂数据库查找详情
    var formulasMap = {};
    if (Array.isArray(state.formulasDatabase)) {
      state.formulasDatabase.forEach(function (f) {
        formulasMap[f.id] = f;
      });
    }

    // 构建推荐列表
    var recommended = [];
    Object.keys(formulaScores).forEach(function (fid) {
      var formula = formulasMap[fid];
      if (formula) {
        recommended.push({
          id: formula.id,
          name: formula.name,
          source: formula.source || '',
          score: formulaScores[fid],
          indications: formula.indications || '',
          niComment: formula.ni_comment || '',
          contraindications: formula.contraindications || '',
          ingredients: formula.ingredients ? formula.ingredients.slice() : [],
          preparation: formula.preparation || '',
          originalText: formula.original_text || '',
          relatedMeridians: formula.related_meridians || [],
          relatedAcupoints: formula.related_acupoints || []
        });
      }
    });

    // 按分数降序排序，取前5个
    recommended.sort(function (a, b) { return b.score - a.score; });
    return recommended.slice(0, 5);
  }

  /**
   * 匹配推荐针灸取穴方案
   * @param {Object[]} matchResults - 证型匹配结果
   * @returns {Object[]} 推荐穴位列表（去重）
   */
  function matchRecommendedAcupoints(matchResults) {
    if (matchResults.length === 0) return [];

    var acupointMap = {};

    // 构建穴位名称查找表
    var acupointNameLookup = {};
    if (state.acupointsData) {
      var acupointList = Array.isArray(state.acupointsData) ? state.acupointsData : (state.acupointsData.acupoints || []);
      acupointList.forEach(function (ap) {
        if (ap.id) {
          acupointNameLookup[ap.id] = ap.name || ap.cn_name || '';
        }
      });
    }

    matchResults.forEach(function (result) {
      var syndrome = result.syndrome;
      if (syndrome.key_acupoints && Array.isArray(syndrome.key_acupoints)) {
        syndrome.key_acupoints.forEach(function (apid) {
          if (!acupointMap[apid]) {
            acupointMap[apid] = {
              id: apid,
              name: acupointNameLookup[apid] || '',
              syndromes: [],
              score: 0
            };
          }
          acupointMap[apid].syndromes.push(syndrome.name);
          acupointMap[apid].score += result.percentage;
        });
      }
    });

    // 转为数组并排序
    var acupoints = Object.keys(acupointMap).map(function (apid) {
      return acupointMap[apid];
    });
    acupoints.sort(function (a, b) { return b.score - a.score; });

    return acupoints;
  }

  /* =========================================================================
   * UI 构建 - 辨证结果展示
   * ========================================================================= */

  /**
   * 渲染辨证结果
   * @param {Object} result - 辨证结果
   */
  function renderDiagnosisResult(result) {
    if (!state.resultContainer) return;

    // 清空之前的结果
    state.resultContainer.innerHTML = '';

    var wrapper = createElement('div', { className: 'tcm-diag-result-wrapper' });

    // 标题
    wrapper.appendChild(createElement('h2', { className: 'tcm-diag-result-title' }, '辨证结果'));

    if (!result || !result.primarySyndrome) {
      // 无结果提示
      wrapper.appendChild(createElement('div', { className: 'tcm-diag-result-empty' }, [
        createElement('p', {}, result && result.pathogenesis ? result.pathogenesis : '未能完成辨证分析，请补充更多症状信息。')
      ]));
      state.resultContainer.appendChild(wrapper);
      return;
    }

    // ---- 主证型卡片 ----
    var primaryCard = createElement('div', { className: 'tcm-diag-primary-card' });
    primaryCard.appendChild(createElement('div', { className: 'tcm-diag-primary-label' }, '主证型'));
    primaryCard.appendChild(createElement('div', { className: 'tcm-diag-primary-name' },
      result.primarySyndrome.name + '（' + result.primarySyndrome.englishName + '）'));
    primaryCard.appendChild(createElement('div', { className: 'tcm-diag-primary-match' },
      '匹配度：' + result.primarySyndrome.percentage + '%'));

    // 匹配度进度条
    var progressBar = createElement('div', { className: 'tcm-diag-progress-bar' });
    var progressFill = createElement('div', {
      className: 'tcm-diag-progress-fill',
      style: { width: Math.min(result.primarySyndrome.percentage, 100) + '%' }
    });
    progressBar.appendChild(progressFill);
    primaryCard.appendChild(progressBar);

    wrapper.appendChild(primaryCard);

    // ---- 兼夹证 ----
    if (result.secondarySyndromes.length > 0) {
      var secondarySection = createElement('div', { className: 'tcm-diag-secondary-section' });
      secondarySection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '兼夹证'));

      result.secondarySyndromes.forEach(function (s) {
        var card = createElement('div', { className: 'tcm-diag-secondary-card' });
        card.appendChild(createElement('div', { className: 'tcm-diag-secondary-name' },
          s.name + '（' + s.englishName + '）'));
        card.appendChild(createElement('div', { className: 'tcm-diag-secondary-match' },
          '匹配度：' + s.percentage + '%'));

        var bar = createElement('div', { className: 'tcm-diag-progress-bar tcm-diag-progress-sm' });
        bar.appendChild(createElement('div', {
          className: 'tcm-diag-progress-fill tcm-diag-progress-fill-secondary',
          style: { width: Math.min(s.percentage, 100) + '%' }
        }));
        card.appendChild(bar);

        secondarySection.appendChild(card);
      });

      wrapper.appendChild(secondarySection);
    }

    // ---- 病机分析 ----
    var pathogenesisSection = createElement('div', { className: 'tcm-diag-pathogenesis-section' });
    pathogenesisSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '病机分析'));
    pathogenesisSection.appendChild(createElement('pre', { className: 'tcm-diag-pathogenesis-text' },
      result.pathogenesis));
    wrapper.appendChild(pathogenesisSection);

    // ---- 舌脉印证 ----
    if (result.tonguePulseConfirm) {
      var tpSection = createElement('div', { className: 'tcm-diag-tp-section' });
      tpSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '舌脉印证'));
      tpSection.appendChild(createElement('pre', { className: 'tcm-diag-tp-text' },
        result.tonguePulseConfirm));
      wrapper.appendChild(tpSection);
    }

    // ---- 推荐经方 ----
    if (result.recommendedFormulas.length > 0) {
      var formulaSection = createElement('div', { className: 'tcm-diag-formula-section' });
      formulaSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '推荐经方'));

      result.recommendedFormulas.forEach(function (formula, idx) {
        var card = createElement('div', {
          className: 'tcm-diag-formula-card',
          'data-formula-id': formula.id
        });

        var header = createElement('div', { className: 'tcm-diag-formula-header' }, [
          createElement('span', { className: 'tcm-diag-formula-rank' }, '#' + (idx + 1)),
          createElement('span', { className: 'tcm-diag-formula-name' }, formula.name),
          createElement('span', { className: 'tcm-diag-formula-source' }, formula.source)
        ]);
        card.appendChild(header);

        // 适应症
        if (formula.indications) {
          card.appendChild(createElement('div', { className: 'tcm-diag-formula-indications' },
            '适应症：' + formula.indications));
        }

        // 方剂组成
        if (formula.ingredients && formula.ingredients.length > 0) {
          var ingredientsList = formula.ingredients.map(function (ing) {
            return ing.name + ing.dosage + ing.unit;
          }).join('、');
          card.appendChild(createElement('div', { className: 'tcm-diag-formula-ingredients' },
            '组成：' + ingredientsList));
        }

        // 禁忌
        if (formula.contraindications) {
          card.appendChild(createElement('div', { className: 'tcm-diag-formula-contraindications' },
            '禁忌：' + formula.contraindications));
        }

        // 操作按钮
        var actions = createElement('div', { className: 'tcm-diag-formula-actions' });

        var editBtn = createElement('button', {
          className: 'tcm-diag-btn tcm-diag-btn-sm',
          type: 'button',
          'data-formula-id': formula.id
        }, '选方编辑');

        addListener(editBtn, 'click', function () {
          editFormula(formula.id);
        });

        actions.appendChild(editBtn);
        card.appendChild(actions);

        formulaSection.appendChild(card);
      });

      wrapper.appendChild(formulaSection);
    }

    // ---- 推荐针灸取穴 ----
    if (result.recommendedAcupoints.length > 0) {
      var acupointSection = createElement('div', { className: 'tcm-diag-acupoint-section' });
      acupointSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '推荐针灸取穴'));

      var acupointGrid = createElement('div', { className: 'tcm-diag-acupoint-grid' });
      result.recommendedAcupoints.forEach(function (ap) {
        var displayText = ap.id + (ap.name ? ' ' + ap.name : '');
        var tag = createElement('span', {
          className: 'tcm-diag-acupoint-tag',
          title: '关联证型：' + ap.syndromes.join('、')
        }, displayText);
        acupointGrid.appendChild(tag);
      });
      acupointSection.appendChild(acupointGrid);
      wrapper.appendChild(acupointSection);
    }

    state.resultContainer.appendChild(wrapper);
  }

  /* =========================================================================
   * 经方开方模块
   * ========================================================================= */

  /**
   * 编辑方剂 - 打开开方编辑器
   * @param {string} formulaId - 方剂ID
   */
  function editFormula(formulaId) {
    if (!state.formulasDatabase) return;

    // 查找方剂
    var formula = null;
    if (Array.isArray(state.formulasDatabase)) {
      formula = state.formulasDatabase.find(function (f) { return f.id === formulaId; });
    }
    if (!formula) {
      console.warn('[TCM_Diagnosis] Formula not found:', formulaId);
      return;
    }

    // 深拷贝方剂作为当前编辑对象
    state.currentFormula = JSON.parse(JSON.stringify(formula));
    state.editHistory = [];

    // 触发选中方剂事件
    emitEvent('tcm:formula-selected', {
      formulaId: formulaId,
      formulaName: formula.name,
      formula: state.currentFormula
    });

    // 渲染编辑器
    renderFormulaEditor();
  }

  /**
   * 渲染方剂编辑器
   */
  function renderFormulaEditor() {
    if (!state.formulaContainer || !state.currentFormula) return;

    state.formulaContainer.innerHTML = '';

    var formula = state.currentFormula;
    var wrapper = createElement('div', { className: 'tcm-diag-editor-wrapper' });

    // 标题
    wrapper.appendChild(createElement('h2', { className: 'tcm-diag-editor-title' },
      '处方编辑 - ' + formula.name));

    // ---- 方剂信息 ----
    var infoSection = createElement('div', { className: 'tcm-diag-editor-info' });
    infoSection.appendChild(createElement('div', { className: 'tcm-diag-editor-field' }, [
      createElement('label', {}, '方剂名称：'),
      createElement('input', {
        type: 'text',
        className: 'tcm-diag-editor-input',
        id: 'editor_formula_name',
        value: formula.name
      })
    ]));
    infoSection.appendChild(createElement('div', { className: 'tcm-diag-editor-field' }, [
      createElement('label', {}, '出处：'),
      createElement('span', {}, formula.source || '')
    ]));
    wrapper.appendChild(infoSection);

    // ---- 药味组成编辑 ----
    var ingredientsSection = createElement('div', { className: 'tcm-diag-editor-ingredients' });
    ingredientsSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '药味组成'));

    var ingredientsList = createElement('div', { className: 'tcm-diag-ingredients-list', id: 'editor_ingredients_list' });

    formula.ingredients.forEach(function (ing, idx) {
      var row = buildIngredientRow(ing, idx);
      ingredientsList.appendChild(row);
    });

    ingredientsSection.appendChild(ingredientsList);

    // 添加药材按钮
    var addHerbRow = createElement('div', { className: 'tcm-diag-add-herb-row' });
    var herbSelect = createElement('select', {
      className: 'tcm-diag-editor-select',
      id: 'editor_add_herb_select'
    });
    herbSelect.appendChild(createElement('option', { value: '' }, '-- 选择药材 --'));

    // 从药材库填充选项
    if (state.herbsDatabase && state.herbsDatabase.length > 0) {
      state.herbsDatabase.forEach(function (herb) {
        herbSelect.appendChild(createElement('option', {
          value: herb.name,
          title: herb.effects
        }, herb.name + '（' + herb.category + '）'));
      });
    }

    var addHerbDosage = createElement('input', {
      type: 'number',
      className: 'tcm-diag-editor-input-sm',
      id: 'editor_add_herb_dosage',
      placeholder: '剂量',
      min: '1'
    });
    var addHerbUnit = createElement('select', {
      className: 'tcm-diag-editor-select-sm',
      id: 'editor_add_herb_unit'
    });
    ['克', '两', '钱', '枚', '片', '枚', '升', '合', '分'].forEach(function (u) {
      addHerbUnit.appendChild(createElement('option', { value: u }, u));
    });

    var addHerbBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-sm tcm-diag-btn-add',
      type: 'button'
    }, '+ 添加药材');

    addListener(addHerbBtn, 'click', function () {
      var herbName = herbSelect.value;
      var dosage = parseFloat(addHerbDosage.value);
      var unit = addHerbUnit.value;
      if (herbName && dosage > 0 && unit) {
        state.currentFormula.ingredients.push({
          name: herbName,
          dosage: dosage,
          unit: unit
        });
        renderFormulaEditor(); // 重新渲染
      }
    });

    addHerbRow.appendChild(herbSelect);
    addHerbRow.appendChild(addHerbDosage);
    addHerbRow.appendChild(addHerbUnit);
    addHerbRow.appendChild(addHerbBtn);
    ingredientsSection.appendChild(addHerbRow);

    wrapper.appendChild(ingredientsSection);

    // ---- 煎服法编辑 ----
    var prepSection = createElement('div', { className: 'tcm-diag-editor-preparation' });
    prepSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '煎服法'));
    var prepTextarea = createElement('textarea', {
      className: 'tcm-diag-editor-textarea',
      id: 'editor_preparation',
      rows: '4'
    }, formula.preparation || '');
    prepSection.appendChild(prepTextarea);
    wrapper.appendChild(prepSection);

    // ---- 医嘱备注 ----
    var notesSection = createElement('div', { className: 'tcm-diag-editor-notes' });
    notesSection.appendChild(createElement('h3', { className: 'tcm-diag-sub-title' }, '医嘱备注'));
    var notesTextarea = createElement('textarea', {
      className: 'tcm-diag-editor-textarea',
      id: 'editor_notes',
      rows: '3',
      placeholder: '输入医嘱备注...'
    });
    notesSection.appendChild(notesTextarea);
    wrapper.appendChild(notesSection);

    // ---- 操作按钮 ----
    var editorActions = createElement('div', { className: 'tcm-diag-editor-actions' });

    var saveBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-primary',
      type: 'button'
    }, '保存修改');

    addListener(saveBtn, 'click', function () {
      saveFormulaEdit();
    });

    var generateBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-success',
      type: 'button'
    }, '生成处方');

    addListener(generateBtn, 'click', function () {
      generatePrescription();
    });

    var printBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-secondary',
      type: 'button'
    }, '打印处方');

    addListener(printBtn, 'click', function () {
      printPrescription();
    });

    editorActions.appendChild(saveBtn);
    editorActions.appendChild(generateBtn);
    editorActions.appendChild(printBtn);
    wrapper.appendChild(editorActions);

    state.formulaContainer.appendChild(wrapper);
  }

  /**
   * 构建单行药材编辑行
   * @param {Object} ingredient - 药材信息
   * @param {number} index - 索引
   * @returns {HTMLElement}
   */
  function buildIngredientRow(ingredient, index) {
    var row = createElement('div', { className: 'tcm-diag-ingredient-row', 'data-index': index });

    // 药材名称（可点击查看归经）
    var nameSpan = createElement('span', {
      className: 'tcm-diag-ingredient-name tcm-diag-herb-link',
      'data-herb-name': ingredient.name,
      title: '点击查看归经'
    }, ingredient.name);

    // 点击药材触发经络联动
    addListener(nameSpan, 'click', function () {
      handleHerbClick(ingredient.name);
    });

    // 剂量输入
    var dosageInput = createElement('input', {
      type: 'number',
      className: 'tcm-diag-editor-input-sm tcm-diag-dosage-input',
      value: ingredient.dosage,
      min: '0.5',
      step: '0.5',
      'data-index': index
    });

    addListener(dosageInput, 'change', function () {
      var val = parseFloat(dosageInput.value);
      if (val > 0 && state.currentFormula) {
        state.currentFormula.ingredients[index].dosage = val;
      }
    });

    // 单位选择
    var unitSelect = createElement('select', {
      className: 'tcm-diag-editor-select-sm tcm-diag-unit-select',
      'data-index': index
    });
    ['克', '两', '钱', '枚', '片', '升', '合', '分'].forEach(function (u) {
      var opt = createElement('option', { value: u }, u);
      if (u === ingredient.unit) opt.selected = true;
      unitSelect.appendChild(opt);
    });

    addListener(unitSelect, 'change', function () {
      if (state.currentFormula) {
        state.currentFormula.ingredients[index].unit = unitSelect.value;
      }
    });

    // 删除按钮
    var removeBtn = createElement('button', {
      className: 'tcm-diag-btn tcm-diag-btn-icon tcm-diag-btn-remove',
      type: 'button',
      title: '删除此药材',
      'data-index': index
    }, '\u00D7');

    addListener(removeBtn, 'click', function () {
      if (state.currentFormula && state.currentFormula.ingredients.length > 1) {
        state.currentFormula.ingredients.splice(index, 1);
        renderFormulaEditor();
      }
    });

    row.appendChild(nameSpan);
    row.appendChild(dosageInput);
    row.appendChild(unitSelect);
    row.appendChild(removeBtn);

    return row;
  }

  /**
   * 处理药材点击 - 触发经络联动
   * @param {string} herbName - 药材名称
   */
  function handleHerbClick(herbName) {
    // 从药材库查找归经信息
    var herbInfo = null;
    if (state.herbsDatabase) {
      herbInfo = state.herbsDatabase.find(function (h) { return h.name === herbName; });
    }

    // 触发药材点击事件，通知3D模块高亮对应经络
    emitEvent('tcm:herb-clicked', {
      herbName: herbName,
      meridianTropism: herbInfo ? herbInfo.meridian_tropism : '',
      herbInfo: herbInfo
    });

    // 如果药材库有归经信息，解析经络代码并通知
    if (herbInfo && herbInfo.meridian_tropism) {
      var meridians = parseMeridianTropism(herbInfo.meridian_tropism);
      if (meridians.length > 0) {
        emitEvent('tcm:highlight-meridians', {
          meridians: meridians,
          source: 'herb-click',
          herbName: herbName
        });
      }
    }
  }

  /**
   * 解析归经文本为经络代码
   * @param {string} tropism - 归经文本（如"肺经、膀胱经"）
   * @returns {string[]} 经络代码数组（如["LU", "BL"]）
   */
  function parseMeridianTropism(tropism) {
    var meridianMap = {
      '肺经': 'LU', '大肠经': 'LI', '胃经': 'ST', '脾经': 'SP',
      '心经': 'HT', '小肠经': 'SI', '膀胱经': 'BL', '肾经': 'KI',
      '心包经': 'PC', '三焦经': 'TE', '胆经': 'GB', '肝经': 'LV',
      '督脉': 'DU', '任脉': 'REN'
    };

    var codes = [];
    Object.keys(meridianMap).forEach(function (key) {
      if (tropism.indexOf(key) !== -1) {
        codes.push(meridianMap[key]);
      }
    });
    return codes;
  }

  /**
   * 保存方剂编辑
   */
  function saveFormulaEdit() {
    if (!state.currentFormula) return;

    // 保存编辑历史
    state.editHistory.push(JSON.parse(JSON.stringify(state.currentFormula)));

    // 更新方剂名称
    var nameInput = $('#editor_formula_name');
    if (nameInput) {
      state.currentFormula.name = nameInput.value;
    }

    // 更新煎服法
    var prepTextarea = $('#editor_preparation');
    if (prepTextarea) {
      state.currentFormula.preparation = prepTextarea.value;
    }

    // 更新医嘱
    var notesTextarea = $('#editor_notes');
    if (notesTextarea) {
      state.currentFormula.notes = notesTextarea.value;
    }

    // 提示保存成功
    showNotification('处方修改已保存', 'success');
  }

  /* =========================================================================
   * 处方输出
   * ========================================================================= */

  /**
   * 生成标准化处方单（HTML格式）
   * @returns {string} HTML处方内容
   */
  function generatePrescriptionHTML() {
    var formula = state.currentFormula;
    var diagnosis = state.diagnosisResult;

    if (!formula) {
      console.warn('[TCM_Diagnosis] No formula to generate prescription');
      return '';
    }

    var now = getTimestamp();
    var prescriptionId = 'RX-' + Date.now().toString(36).toUpperCase();

    // 构建处方HTML
    var html = '';
    html += '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">';
    html += '<title>中医处方 - ' + formula.name + '</title>';
    html += '<style>';
    html += 'body{font-family:"Noto Serif SC","SimSun",serif;max-width:800px;margin:0 auto;padding:40px 20px;color:#333;line-height:1.8}';
    html += '.rx-header{text-align:center;border-bottom:2px solid #333;padding-bottom:20px;margin-bottom:30px}';
    html += '.rx-title{font-size:28px;font-weight:bold;margin:0 0 5px 0}';
    html += '.rx-id{font-size:14px;color:#666}';
    html += '.rx-section{margin-bottom:24px}';
    html += '.rx-section-title{font-size:18px;font-weight:bold;border-left:4px solid #c9a96e;padding-left:12px;margin-bottom:12px}';
    html += '.rx-diagnosis{background:#f9f6f0;padding:16px;border-radius:8px;margin-bottom:16px}';
    html += '.rx-diagnosis p{margin:4px 0}';
    html += '.rx-ingredients{width:100%;border-collapse:collapse}';
    html += '.rx-ingredients th,.rx-ingredients td{border:1px solid #ddd;padding:8px 12px;text-align:left}';
    html += '.rx-ingredients th{background:#f5f0e8;font-weight:bold}';
    html += '.rx-ingredients .herb-name{cursor:pointer;color:#8a6a30}';
    html += '.rx-ingredients .herb-name:hover{text-decoration:underline}';
    html += '.rx-preparation{background:#f9f6f0;padding:16px;border-radius:8px;white-space:pre-wrap}';
    html += '.rx-notes{background:#fff8f0;padding:16px;border-radius:8px;border:1px dashed #c9a96e;white-space:pre-wrap}';
    html += '.rx-acupoints{display:flex;flex-wrap:wrap;gap:8px}';
    html += '.rx-acupoint-tag{background:#f0e8d8;padding:4px 12px;border-radius:16px;font-size:14px}';
    html += '.rx-footer{margin-top:40px;padding-top:20px;border-top:1px solid #ddd;display:flex;justify-content:space-between;font-size:14px;color:#666}';
    html += '.rx-stamp{width:120px;height:120px;border:3px solid #c75050;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#c75050;font-size:18px;font-weight:bold;transform:rotate(-15deg);margin-top:20px}';
    html += '@media print{body{padding:20px}.no-print{display:none}}';
    html += '</style></head><body>';

    // 处方头
    html += '<div class="rx-header">';
    html += '<h1 class="rx-title">中医处方笺</h1>';
    html += '<div class="rx-id">处方编号：' + prescriptionId + ' | 开方时间：' + now + '</div>';
    html += '</div>';

    // 辨证结果
    if (diagnosis) {
      html += '<div class="rx-section">';
      html += '<div class="rx-section-title">辨证结果</div>';
      html += '<div class="rx-diagnosis">';
      if (diagnosis.primarySyndrome) {
        html += '<p><strong>主证型：</strong>' + diagnosis.primarySyndrome.name +
          '（' + diagnosis.primarySyndrome.englishName + '） 匹配度 ' +
          diagnosis.primarySyndrome.percentage + '%</p>';
      }
      if (diagnosis.symptoms && diagnosis.symptoms.length > 0) {
        html += '<p><strong>主症：</strong>' + diagnosis.symptoms.join('、') + '</p>';
      }
      if (diagnosis.tongue) {
        var tongueParts = [];
        if (diagnosis.tongue.tongueQuality) tongueParts.push('舌质' + diagnosis.tongue.tongueQuality);
        if (diagnosis.tongue.tongueCoating) tongueParts.push('舌苔' + diagnosis.tongue.tongueCoating);
        if (diagnosis.tongue.tongueBody) tongueParts.push('舌体' + diagnosis.tongue.tongueBody);
        if (tongueParts.length > 0) {
          html += '<p><strong>舌诊：</strong>' + tongueParts.join('，') + '</p>';
        }
      }
      if (diagnosis.pulse && diagnosis.pulse.length > 0) {
        html += '<p><strong>脉诊：</strong>' + diagnosis.pulse.join('、') + '</p>';
      }
      html += '</div></div>';
    }

    // 方剂组成
    html += '<div class="rx-section">';
    html += '<div class="rx-section-title">方剂组成 - ' + formula.name + '</div>';
    html += '<table class="rx-ingredients">';
    html += '<thead><tr><th>序号</th><th>药材</th><th>剂量</th><th>单位</th></tr></thead>';
    html += '<tbody>';
    if (formula.ingredients) {
      formula.ingredients.forEach(function (ing, idx) {
        html += '<tr>';
        html += '<td>' + (idx + 1) + '</td>';
        html += '<td class="herb-name">' + ing.name + '</td>';
        html += '<td>' + ing.dosage + '</td>';
        html += '<td>' + ing.unit + '</td>';
        html += '</tr>';
      });
    }
    html += '</tbody></table></div>';

    // 煎服法
    if (formula.preparation) {
      html += '<div class="rx-section">';
      html += '<div class="rx-section-title">煎服法</div>';
      html += '<div class="rx-preparation">' + formula.preparation + '</div>';
      html += '</div>';
    }

    // 医嘱
    if (formula.notes) {
      html += '<div class="rx-section">';
      html += '<div class="rx-section-title">医嘱备注</div>';
      html += '<div class="rx-notes">' + formula.notes + '</div>';
      html += '</div>';
    }

    // 推荐针灸取穴
    if (diagnosis && diagnosis.recommendedAcupoints && diagnosis.recommendedAcupoints.length > 0) {
      html += '<div class="rx-section">';
      html += '<div class="rx-section-title">推荐针灸取穴</div>';
      html += '<div class="rx-acupoints">';
      diagnosis.recommendedAcupoints.forEach(function (ap) {
        html += '<span class="rx-acupoint-tag">' + ap.id + '</span>';
      });
      html += '</div></div>';
    }

    // 处方脚
    html += '<div class="rx-footer">';
    html += '<div>医师签名：_______________</div>';
    html += '<div>日期：' + now + '</div>';
    html += '</div>';

    html += '<div style="text-align:center"><div class="rx-stamp">处方专用</div></div>';

    html += '</body></html>';

    return html;
  }

  /**
   * 生成处方并显示
   */
  function generatePrescription() {
    if (!state.currentFormula) {
      showNotification('请先选方编辑', 'warning');
      return;
    }

    // 先保存当前编辑
    saveFormulaEdit();

    var html = generatePrescriptionHTML();
    if (!html) return;

    // 渲染到处方容器
    if (state.prescriptionContainer) {
      state.prescriptionContainer.innerHTML = '';

      var iframeWrapper = createElement('div', { className: 'tcm-diag-prescription-wrapper' });
      var iframe = createElement('iframe', {
        className: 'tcm-diag-prescription-iframe',
        style: { width: '100%', height: '600px', border: 'none' }
      });

      iframeWrapper.appendChild(iframe);
      state.prescriptionContainer.appendChild(iframeWrapper);

      // 写入iframe
      iframe.contentDocument.open();
      iframe.contentDocument.write(html);
      iframe.contentDocument.close();
    }
  }

  /**
   * 打印处方
   */
  function printPrescription() {
    if (!state.currentFormula) {
      showNotification('请先生成处方', 'warning');
      return;
    }

    var html = generatePrescriptionHTML();
    if (!html) return;

    // 打开新窗口打印
    var printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.onload = function () {
        printWindow.print();
      };
    }
  }

  /* =========================================================================
   * 通知系统
   * ========================================================================= */

  /**
   * 显示通知消息
   * @param {string} message - 消息内容
   * @param {string} [type='info'] - 类型：info/success/warning/error
   */
  function showNotification(message, type) {
    type = type || 'info';
    var existing = $('.tcm-diag-notification');
    if (existing) existing.parentNode.removeChild(existing);

    var notification = createElement('div', {
      className: 'tcm-diag-notification tcm-diag-notification-' + type
    }, message);

    document.body.appendChild(notification);

    // 自动消失
    setTimeout(function () {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }

  /* =========================================================================
   * 公共接口实现
   * ========================================================================= */

  /**
   * 初始化模块
   * @param {Object} [options] - 配置选项
   * @param {string|HTMLElement} [options.container] - 模块挂载容器（选择器或元素）
   * @returns {Promise<void>}
   */
  function init(options) {
    if (state.initialized) {
      console.warn('[TCM_Diagnosis] Module already initialized');
      return Promise.resolve();
    }

    options = options || {};
    var containerEl = null;

    if (typeof options.container === 'string') {
      containerEl = $(options.container);
    } else if (options.container instanceof HTMLElement) {
      containerEl = options.container;
    }

    if (!containerEl) {
      console.error('[TCM_Diagnosis] Container not found. Please provide a valid container selector or element.');
      return Promise.reject(new Error('Container not found'));
    }

    state.container = containerEl;

    // 创建表单区域（放入左侧面板）
    containerEl.innerHTML = '';
    state.formContainer = createElement('div', { className: 'tcm-diag-form-panel', id: 'tcm-diagnosis-form' });
    containerEl.appendChild(state.formContainer);

    // 如果提供了独立的结果容器，将结果/方剂/处方放入右侧面板
    var resultParent = containerEl;
    if (options.resultContainer) {
      var resultEl = typeof options.resultContainer === 'string' ? $(options.resultContainer) : options.resultContainer;
      if (resultEl) {
        resultParent = resultEl;
        resultEl.innerHTML = '';
      }
    }

    state.resultContainer = createElement('div', { className: 'tcm-diag-result-panel', id: 'tcm-diagnosis-result' });
    state.formulaContainer = createElement('div', { className: 'tcm-diag-formula-panel', id: 'tcm-diagnosis-formula' });
    state.prescriptionContainer = createElement('div', { className: 'tcm-diag-prescription-panel', id: 'tcm-diagnosis-prescription' });

    resultParent.appendChild(state.resultContainer);
    resultParent.appendChild(state.formulaContainer);
    resultParent.appendChild(state.prescriptionContainer);

    // 构建UI
    buildTenQuestionsForm(state.formContainer);
    buildTonguePulseForm(state.formContainer);
    buildActionButtons(state.formContainer);

    // 使用外部传入的数据或自行加载
    var dataPromise;
    if (options.data) {
      state.acupointsData = options.data.acupoints || null;
      state.formulasData = options.data.formulas || null;
      state.herbsData = options.data.herbs || null;
      state.syndromeData = options.data.syndromeLogic || options.data.syndrome || null;
      state.knowledgeData = options.data.knowledge || null;
      // 映射到内部数据字段
      state.syndromeLogic = state.syndromeData || null;
      state.formulasDatabase = Array.isArray(state.formulasData) ? state.formulasData : [];
      state.herbsDatabase = Array.isArray(state.herbsData)
        ? state.herbsData
        : (state.herbsData && state.herbsData.herbs_database ? state.herbsData.herbs_database : []);
      state.dataReady = true;
      state.loading = false;
      dataPromise = Promise.resolve();
    } else {
      dataPromise = loadAllData();
    }

    return dataPromise.then(function () {
      state.initialized = true;
      console.log('[TCM_Diagnosis] Module initialized successfully');
    });
  }

  /**
   * 获取已选症状
   * @returns {Object} 已选症状对象
   */
  function getSelectedSymptoms() {
    return {
      symptoms: JSON.parse(JSON.stringify(state.selectedSymptoms)),
      customSymptoms: JSON.parse(JSON.stringify(state.customSymptoms)),
      tongue: JSON.parse(JSON.stringify(state.tongueDiagnosis)),
      pulse: state.pulseDiagnosis.pulse.slice()
    };
  }

  /**
   * 执行辨证
   * @returns {Object|null} 辨证结果
   */
  function runDiagnosis() {
    if (!state.dataReady) {
      showNotification('数据尚未加载完成，请稍候', 'warning');
      return null;
    }

    var result = performDiagnosis();
    state.diagnosisResult = result;

    // 渲染结果
    renderDiagnosisResult(result);

    // 触发辨证完成事件
    emitEvent('tcm:diagnosis-result', {
      result: result,
      timestamp: result ? result.timestamp : null
    });

    if (result && result.primarySyndrome) {
      showNotification('辨证完成：' + result.primarySyndrome.name + '（匹配度 ' +
        result.primarySyndrome.percentage + '%）', 'success');
    } else {
      showNotification('辨证完成，但未能明确匹配证型，请补充更多信息', 'info');
    }

    return result;
  }

  /**
   * 获取辨证结果
   * @returns {Object|null} 辨证结果
   */
  function getDiagnosisResult() {
    return state.diagnosisResult;
  }

  /**
   * 获取推荐方剂
   * @returns {Object[]} 推荐方剂列表
   */
  function getRecommendedFormulas() {
    if (!state.diagnosisResult) return [];
    return state.diagnosisResult.recommendedFormulas || [];
  }

  /**
   * 编辑方剂
   * @param {string} formulaId - 方剂ID
   */
  function editFormulaPublic(formulaId) {
    editFormula(formulaId);
  }

  /**
   * 生成处方
   * @returns {string} HTML处方内容
   */
  function generatePrescriptionPublic() {
    generatePrescription();
    return generatePrescriptionHTML();
  }

  /**
   * 打印处方
   */
  function printPrescriptionPublic() {
    printPrescription();
  }

  /**
   * 重置表单
   */
  function resetForm() {
    // 重置症状选择
    state.selectedSymptoms = {};
    state.customSymptoms = {};
    state.tongueDiagnosis = {};
    state.pulseDiagnosis = { pulse: [] };
    state.diagnosisResult = null;
    state.currentFormula = null;
    state.editHistory = [];

    // 重置UI
    if (state.formContainer) {
      $$('.tcm-diag-symptom-item input[type="checkbox"]', state.formContainer).forEach(function (cb) {
        cb.checked = false;
      });
      $$('.tcm-diag-pulse-item input[type="checkbox"]', state.formContainer).forEach(function (cb) {
        cb.checked = false;
      });
      $$('.tcm-diag-select', state.formContainer).forEach(function (sel) {
        sel.selectedIndex = 0;
      });
      $$('.tcm-diag-custom-tags', state.formContainer).forEach(function (el) {
        el.innerHTML = '';
      });
      $$('.tcm-diag-custom-input', state.formContainer).forEach(function (input) {
        input.value = '';
      });
    }

    // 清空结果和编辑器
    if (state.resultContainer) state.resultContainer.innerHTML = '';
    if (state.formulaContainer) state.formulaContainer.innerHTML = '';
    if (state.prescriptionContainer) state.prescriptionContainer.innerHTML = '';

    showNotification('表单已重置', 'info');
  }

  /**
   * 加载历史辨证数据
   * @param {Object} data - 历史辨证数据
   */
  function loadDiagnosis(data) {
    if (!data) return;

    // 重置当前状态
    resetForm();

    // 恢复症状选择
    if (data.symptoms) {
      state.selectedSymptoms = JSON.parse(JSON.stringify(data.symptoms));
    }
    if (data.customSymptoms) {
      state.customSymptoms = JSON.parse(JSON.stringify(data.customSymptoms));
    }
    if (data.tongue) {
      state.tongueDiagnosis = JSON.parse(JSON.stringify(data.tongue));
    }
    if (data.pulse) {
      state.pulseDiagnosis = { pulse: Array.isArray(data.pulse) ? data.pulse.slice() : [] };
    }

    // 恢复UI选中状态
    if (state.formContainer) {
      Object.keys(state.selectedSymptoms).forEach(function (catId) {
        var symptoms = state.selectedSymptoms[catId];
        if (Array.isArray(symptoms)) {
          symptoms.forEach(function (symName) {
            var checkbox = state.formContainer.querySelector(
              '.tcm-diag-symptom-item[data-category="' + catId + '"][data-symptom="' + symName + '"] input[type="checkbox"]'
            );
            if (checkbox) checkbox.checked = true;
          });
        }
      });

      // 恢复脉诊
      state.pulseDiagnosis.pulse.forEach(function (p) {
        var checkbox = state.formContainer.querySelector(
          '.tcm-diag-pulse-item input[value="' + p + '"]'
        );
        if (checkbox) checkbox.checked = true;
      });

      // 恢复舌诊
      if (state.tongueDiagnosis.tongueQuality) {
        var sel = $('#tongue_quality');
        if (sel) sel.value = state.tongueDiagnosis.tongueQuality;
      }
      if (state.tongueDiagnosis.tongueCoating) {
        var sel2 = $('#tongue_coating');
        if (sel2) sel2.value = state.tongueDiagnosis.tongueCoating;
      }
      if (state.tongueDiagnosis.tongueBody) {
        var sel3 = $('#tongue_body');
        if (sel3) sel3.value = state.tongueDiagnosis.tongueBody;
      }
      if (state.tongueDiagnosis.sublingualVein) {
        var sel4 = $('#sublingual_vein');
        if (sel4) sel4.value = state.tongueDiagnosis.sublingualVein;
      }
    }

    showNotification('历史辨证数据已加载', 'success');
  }

  /**
   * 销毁模块，清理所有事件监听器和DOM
   */
  function dispose() {
    // 移除所有事件监听器
    state.listeners.forEach(function (item) {
      item.target.removeEventListener(item.event, item.handler);
    });
    state.listeners = [];

    // 清空容器
    if (state.container) {
      state.container.innerHTML = '';
    }

    // 重置状态
    state.initialized = false;
    state.dataReady = false;
    state.selectedSymptoms = {};
    state.customSymptoms = {};
    state.tongueDiagnosis = {};
    state.pulseDiagnosis = { pulse: [] };
    state.diagnosisResult = null;
    state.currentFormula = null;
    state.editHistory = [];
    state.container = null;
    state.formContainer = null;
    state.resultContainer = null;
    state.formulaContainer = null;
    state.prescriptionContainer = null;

    console.log('[TCM_Diagnosis] Module disposed');
  }

  /* =========================================================================
   * 事件监听 - 监听外部加载历史辨证请求
   * ========================================================================= */

  addListener(document, 'tcm:load-diagnosis', function (e) {
    if (e.detail && e.detail.data) {
      loadDiagnosis(e.detail.data);
    }
  });

  /* =========================================================================
   * 导出全局接口
   * ========================================================================= */

  global.TCM_Diagnosis = {
    init: init,
    getSelectedSymptoms: getSelectedSymptoms,
    runDiagnosis: runDiagnosis,
    getDiagnosisResult: getDiagnosisResult,
    getRecommendedFormulas: getRecommendedFormulas,
    showRecommendedFormulas: function(result) {
      if (!result) return;
      renderDiagnosisResult(result);
    },
    editFormula: editFormulaPublic,
    generatePrescription: generatePrescriptionPublic,
    printPrescription: printPrescriptionPublic,
    resetForm: resetForm,
    loadDiagnosis: loadDiagnosis,
    dispose: dispose
  };

})(window);
