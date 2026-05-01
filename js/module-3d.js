/**
 * ============================================================================
 * 倪海厦中医辨证问诊针灸系统 - 3D人体经络穴位可视化模块
 * ============================================================================
 * module-3d.js
 *
 * 功能概述:
 *   1. 加载OBJ人体模型并渲染（Three.js）
 *   2. 穴位可视化（红色半透明球体，悬停高亮，点击详情）
 *   3. 十四正经 + 任督二脉经络线条绘制
 *   4. 穴位搜索、经络筛选、辨证联动
 *   5. 待机呼吸动画
 *
 * 依赖: Three.js (通过 importmap 或全局 THREE 对象)
 * 数据: data/acupoints_database.json
 * 模型: .uploads/8e2d751b-be0a-4dca-b02d-29259cd2db3f_真男模型1.obj
 *
 * 全局接口: window.TCM_3D
 * ============================================================================
 */

(function () {
  'use strict';

  // ==========================================================================
  // 常量配置
  // ==========================================================================

  /** 经络颜色方案：阴经蓝色系，阳经红色系，任督二脉金色，董氏奇穴绿色 */
  const MERIDIAN_COLORS = {
    LU:   0x4A90D9, // 手太阴肺经 - 蓝色
    LI:   0xE74C3C, // 手阳明大肠经 - 红色
    ST:   0xE67E22, // 足阳明胃经 - 橙色
    SP:   0x9B59B6, // 足太阴脾经 - 紫色
    HT:   0xE74C3C, // 手少阴心经 - 红色
    SI:   0x4A90D9, // 手太阳小肠经 - 蓝色
    BL:   0xE67E22, // 足太阳膀胱经 - 橙色
    KI:   0x9B59B6, // 足少阴肾经 - 紫色
    PC:   0xE74C3C, // 手厥阴心包经 - 红色
    TE:   0x4A90D9, // 手少阳三焦经 - 蓝色
    GB:   0xE67E22, // 足少阳胆经 - 橙色
    LV:   0x9B59B6, // 足厥阴肝经 - 紫色
    DU:   0xF1C40F, // 督脉 - 金色
    REN:  0xF1C40F, // 任脉 - 金色
    DONG: 0x00FF88  // 董氏奇穴 - 绿色
  };

  /** 经络中文名称映射 */
  const MERIDIAN_NAMES = {
    LU:   '手太阴肺经',
    LI:   '手阳明大肠经',
    ST:   '足阳明胃经',
    SP:   '足太阴脾经',
    HT:   '手少阴心经',
    SI:   '手太阳小肠经',
    BL:   '足太阳膀胱经',
    KI:   '足少阴肾经',
    PC:   '手厥阴心包经',
    TE:   '手少阳三焦经',
    GB:   '足少阳胆经',
    LV:   '足厥阴肝经',
    DU:   '督脉',
    REN:  '任脉',
    DONG: '董氏奇穴'
  };

  /**
   * 十四正经穴位路径顺序（按流注顺序排列）
   * 每条经络的穴位编号按从远端到近端（或从头到脚/从脚到头）的流注顺序
   */
  const MERIDIAN_PATHS = {
    // 旧经络路径定义（已废弃，改用 MERIDIAN_3D_PATHS 精确坐标）
    // 逐条验证后在此恢复
    LU: [], LI: [], ST: [], SP: [], HT: [], SI: [],
    BL: [], KI: [], PC: [], TE: [], GB: [], LV: [],
    DU: [], REN: [], DONG: []
  };

  /**
   * 12正经+任督二脉的精确3D路径坐标（基于OBJ模型表面）
   * 每个点是 [x, y, z]，贴合模型表面
   * 坐标系: Y向上(0=脚底, 1.714=头顶), X左右, Z前后(正=正面)
   */
  /**
   * 经络精确3D路径坐标（从OBJ模型顶点直接提取的表面坐标）
   * 目前只启用任脉，其他经络待逐条验证后添加
   */
  const MERIDIAN_3D_PATHS = {
    // 任脉线路（79个密集采样点，保证贴合模型表面）
    REN: [
      [0.0, 0.8272, 0.0755],
      [0.0, 0.8415, 0.0989],
      [0.0, 0.8608, 0.1146],
      [0.0, 0.8817, 0.1232],
      [0.0, 0.904, 0.1273],
      [0.0, 0.9264, 0.1306],
      [0.0, 0.952, 0.1325],
      [0.0, 0.983, 0.1347],
      [0.0, 1.0132, 0.1365],
      [0.0, 1.0326, 0.136],
      [0.0, 1.0627, 0.1332],
      [0.0, 1.0861, 0.1329],
      [0.0, 1.1091, 0.1345],
      [0.0, 1.1351, 0.1373],
      [0.0, 1.163, 0.1394],
      [0.0, 1.1914, 0.1392],
      [0.0, 1.2214, 0.1392],
      [0.0, 1.2436, 0.1376],
      [0.0, 1.259, 0.1331],
      [0.0, 1.271, 0.1305],
      [0.0, 1.2855, 0.1266],
      [0.0, 1.3118, 0.1214],
      [0.0, 1.3283, 0.1158],
      [0.0, 1.3467, 0.1091],
      [0.0, 1.3621, 0.1018],
      [0.0, 1.3881, 0.0872],
      [0.0, 1.3996, 0.0804],
      [0.0, 1.4106, 0.0761],
      [0.0, 1.4223, 0.0756],
      [0.0, 1.4342, 0.0778],
      [0.0, 1.4469, 0.082],
      [0.0, 1.4595, 0.0869],
      [0.0, 1.473, 0.0884],
      [0.0, 1.4849, 0.0946],
      [0.0, 1.4877, 0.1069],
      [0.0, 1.4898, 0.1237],
      [0.0, 1.4928, 0.1391],
      [0.0, 1.4972, 0.1451],
      [0.0, 1.5008, 0.1486],
      [0.0, 1.5066, 0.1505],
      [0.0, 1.5116, 0.1508],
      [0.0, 1.5165, 0.15],
      [0.0, 1.5192, 0.1509],
      [0.0, 1.523, 0.1563],
      [0.0, 1.5264, 0.1575],
      [0.0, 1.5294, 0.1576],
      [0.0, 1.532, 0.1572],
      [0.0, 1.5385, 0.1592],
      [0.0, 1.5443, 0.1615],
      [0.0, 1.549, 0.1577],
      [0.0, 1.555, 0.1571],
      [0.0, 1.5597, 0.1613],
      [0.0, 1.5623, 0.1668],
      [0.0, 1.5646, 0.1677],
      [0.0, 1.5667, 0.1679],
      [0.0, 1.569, 0.1672],
      [0.0, 1.5745, 0.1648],
      [0.0, 1.5783, 0.1621],
      [0.0, 1.5817, 0.1601],
      [0.0, 1.5861, 0.157],
      [0.0, 1.591, 0.1536],
      [0.0, 1.5951, 0.151],
      [0.0, 1.5986, 0.1495],
      [0.0, 1.602, 0.1486],
      [0.0, 1.6077, 0.1487],
      [0.0, 1.6114, 0.1496],
      [0.0, 1.6165, 0.151],
      [0.0, 1.6226, 0.1522],
      [0.0, 1.6282, 0.1523],
      [0.0, 1.6341, 0.1518],
      [0.0, 1.6405, 0.1506],
      [0.0, 1.6462, 0.1492],
      [0.0, 1.6516, 0.1477],
      [0.0, 1.6566, 0.1459],
      [0.0, 1.6621, 0.1434],
      [0.0, 1.6687, 0.14],
      [0.0, 1.6768, 0.1343],
      [0.0, 1.6878, 0.1262]
    ]
  };

  /**
   * 标准穴位位置（与线路分开，只显示真正的穴位点）
   */
  const MERIDIAN_ACUPOINTS = {
    REN: [
      {code: 'REN2', name: '曲骨', pos: [0.0, 0.8272, 0.0755]},
      {code: 'REN3', name: '中极', pos: [0.0, 0.8608, 0.1146]},
      {code: 'REN4', name: '关元', pos: [0.0, 0.9264, 0.1306]},
      {code: 'REN5', name: '石门', pos: [0.0, 0.952, 0.1325]},
      {code: 'REN6', name: '气海', pos: [0.0, 1.0197, 0.1375]},
      {code: 'REN7', name: '阴交', pos: [0.0, 1.0433, 0.1364]},
      {code: 'REN8', name: '神阙', pos: [0.0, 1.1092, 0.1358]},
      {code: 'REN9', name: '水分', pos: [0.0, 1.163, 0.1394]},
      {code: 'REN10', name: '下脘', pos: [0.0, 1.1923, 0.1394]},
      {code: 'REN11', name: '建里', pos: [0.0, 1.2214, 0.1392]},
      {code: 'REN12', name: '中脘', pos: [0.0, 1.271, 0.1305]},
      {code: 'REN13', name: '上脘', pos: [0.0, 1.3118, 0.1214]},
      {code: 'REN14', name: '巨阙', pos: [0.0, 1.3467, 0.1091]},
      {code: 'REN15', name: '鸠尾', pos: [0.0, 1.3757, 0.0947]},
      {code: 'REN16', name: '中庭', pos: [0.0, 1.4469, 0.082]},
      {code: 'REN17', name: '膻中', pos: [0.0, 1.5066, 0.1505]},
      {code: 'REN18', name: '玉堂', pos: [0.0, 1.5385, 0.1592]},
      {code: 'REN19', name: '紫宫', pos: [0.0, 1.555, 0.1613]},
      {code: 'REN20', name: '华盖', pos: [0.0, 1.5817, 0.1601]},
      {code: 'REN21', name: '璇玑', pos: [0.0, 1.6077, 0.1487]},
      {code: 'REN22', name: '天突', pos: [0.0, 1.6282, 0.1523]},
      {code: 'REN23', name: '廉泉', pos: [0.0, 1.6516, 0.1477]},
      {code: 'REN24', name: '承浆', pos: [0.0, 1.6878, 0.1262]}
    ]
  };

  /** 模型路径（相对路径） */
  const MODEL_PATH = 'models/human.obj';

  /** 穴位数据库路径 */
  const ACUPOINTS_DB_PATH = 'data/acupoints_database.json';

  /** 穴位球体参数 */
  const ACUPOINT_RADIUS = 0.008;
  const ACUPOINT_COLOR = 0xff3333;
  const ACUPOINT_OPACITY = 0.9;

  /** 高亮穴位球体参数 */
  const HIGHLIGHT_RADIUS = 0.014;
  const HIGHLIGHT_COLOR = 0xffff00;

  /** 呼吸动画参数 */
  const BREATHING_MIN_SCALE = 0.8;
  const BREATHING_MAX_SCALE = 1.2;
  const BREATHING_SPEED = 0.002;

  /** 经络线条参数 */
  const MERIDIAN_SURFACE_OFFSET = 0; // 直接贴在皮肤表面 // 经络线条浮于皮肤表面的偏移量
  const MERIDIAN_TUBE_RADIUS = 0.004; // 经络管半径
  const MERIDIAN_LINE_OPACITY = 0.85;
  const SIGNAL_SPEED = 0.3; // 信号流动速度
  const SIGNAL_LENGTH = 0.15; // 信号长度（占曲线总长比例）

  // ==========================================================================
  // 内部状态
  // ==========================================================================

  let scene, camera, renderer, controls;
  let humanModel = null;
  let acupointMeshes = [];       // 所有穴位球体 { mesh, data }
  let meridianLines = {};        // 经络线条 { meridianCode: Line }
  let meridianGroups = {};       // 经络穴位分组 { meridianCode: Group }
  let acupointDataMap = {};      // 穴位数据索引 { code: acupointData }
  let allAcupointsData = [];     // 全部穴位数据
  let raycaster, mouse;
  let hoveredMesh = null;
  let selectedMesh = null;
  let animationId = null;
  let isStandbyMode = false;
  let standbyTimer = null;
  let lastInteractionTime = 0;
  let containerEl = null;
  let _onResize = null;

  // UI 元素引用
  let searchInput = null;
  let meridianSelect = null;
  let resetBtn = null;
  let detailPanel = null;
  let infoPanel = null;

  // ==========================================================================
  // 工具函数
  // ==========================================================================

  /**
   * 获取Three.js对象（兼容importmap和全局THREE）
   */
  function getTHREE() {
    if (typeof THREE !== 'undefined') return THREE;
    throw new Error('Three.js 未加载，请确保已通过importmap或script标签引入Three.js');
  }

  /**
   * 获取OrbitControls构造函数
   */
  function getOrbitControls() {
    var THREE = getTHREE();
    if (THREE.OrbitControls) return THREE.OrbitControls;
    throw new Error('OrbitControls 未加载');
  }

  /**
   * 获取OBJLoader构造函数
   */
  function getOBJLoader() {
    var THREE = getTHREE();
    if (THREE.OBJLoader) return THREE.OBJLoader;
    throw new Error('OBJLoader 未加载');
  }

  /**
   * 异步加载JSON文件
   */
  function loadJSON(url) {
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('加载失败: ' + url + ' (' + res.status + ')');
        return res.json();
      });
  }

  /**
   * 创建DOM元素并设置属性
   */
  function createElement(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === 'className') {
          el.className = attrs[key];
        } else if (key === 'innerHTML') {
          el.innerHTML = attrs[key];
        } else if (key === 'textContent') {
          el.textContent = attrs[key];
        } else if (key.startsWith('on')) {
          el.addEventListener(key.slice(2).toLowerCase(), attrs[key]);
        } else {
          el.setAttribute(key, attrs[key]);
        }
      });
    }
    if (children) {
      if (!Array.isArray(children)) children = [children];
      children.forEach(function (child) {
        if (typeof child === 'string') {
          el.appendChild(document.createTextNode(child));
        } else if (child) {
          el.appendChild(child);
        }
      });
    }
    return el;
  }

  /**
   * 解析穴位编号中的数字部分（如 "LU5" -> 5）
   */
  function parseAcupointNumber(code) {
    var match = code.match(/^([A-Z]+)(\d+)$/);
    return match ? parseInt(match[2], 10) : 0;
  }

  // ==========================================================================
  // UI 构建
  // ==========================================================================

  /**
   * 创建控制面板UI
   */
  function createUI(container) {
    // ---- 搜索栏 ----
    var searchBox = createElement('div', { className: 'tcm3d-search-box' });
    searchInput = createElement('input', {
      type: 'text',
      placeholder: '搜索穴位名称/编码...',
      className: 'tcm3d-search-input',
      onInput: function () { onSearchInput(); }
    });
    searchBox.appendChild(searchInput);

    // 搜索结果下拉
    var searchResults = createElement('div', { className: 'tcm3d-search-results', id: 'tcm3d-search-results' });
    searchBox.appendChild(searchResults);

    // ---- 经络筛选下拉 ----
    var filterBox = createElement('div', { className: 'tcm3d-filter-box' });
    var filterLabel = createElement('label', {
      className: 'tcm3d-filter-label',
      textContent: '经络筛选:'
    });
    filterBox.appendChild(filterLabel);

    meridianSelect = createElement('select', {
      className: 'tcm3d-meridian-select',
      onChange: function () { onMeridianFilterChange(); }
    });
    // 默认选项：全部经络
    meridianSelect.appendChild(createElement('option', { value: 'ALL', textContent: '全部经络' }));
    // 添加各经络选项
    Object.keys(MERIDIAN_NAMES).forEach(function (code) {
      var opt = createElement('option', { value: code, textContent: MERIDIAN_NAMES[code] });
      meridianSelect.appendChild(opt);
    });
    filterBox.appendChild(meridianSelect);

    // ---- 复位按钮 ----
    resetBtn = createElement('button', {
      className: 'tcm3d-reset-btn',
      textContent: '复位视图',
      onClick: function () { resetView(); }
    });

    // ---- 顶部工具栏 ----
    var toolbar = createElement('div', { className: 'tcm3d-toolbar' });
    toolbar.appendChild(searchBox);
    toolbar.appendChild(filterBox);
    toolbar.appendChild(resetBtn);

    // ---- 穴位详情面板 ----
    detailPanel = createElement('div', {
      className: 'tcm3d-detail-panel',
      id: 'tcm3d-detail-panel'
    });
    detailPanel.style.display = 'none';

    // ---- 信息面板（左下角经络图例）----
    infoPanel = createElement('div', { className: 'tcm3d-info-panel' });
    var legendTitle = createElement('div', { className: 'tcm3d-legend-title', textContent: '经络图例' });
    infoPanel.appendChild(legendTitle);
    Object.keys(MERIDIAN_COLORS).forEach(function (code) {
      var colorHex = '#' + MERIDIAN_COLORS[code].toString(16).padStart(6, '0');
      var item = createElement('div', { className: 'tcm3d-legend-item' });
      var dot = createElement('span', {
        className: 'tcm3d-legend-dot',
        style: 'background:' + colorHex
      });
      var label = createElement('span', { className: 'tcm3d-legend-label', textContent: MERIDIAN_NAMES[code] });
      item.appendChild(dot);
      item.appendChild(label);
      infoPanel.appendChild(item);
    });

    // ---- 加载提示 ----
    var loadingOverlay = createElement('div', {
      className: 'tcm3d-loading-overlay',
      id: 'tcm3d-loading-overlay'
    });
    var spinner = createElement('div', { className: 'tcm3d-spinner' });
    var loadingText = createElement('div', { className: 'tcm3d-loading-text', textContent: '正在加载3D人体模型...' });
    loadingOverlay.appendChild(spinner);
    loadingOverlay.appendChild(loadingText);

    // 注入样式
    injectStyles();

    // 组装DOM
    container.appendChild(loadingOverlay);
    container.appendChild(toolbar);
    container.appendChild(detailPanel);
    container.appendChild(infoPanel);
  }

  /**
   * 注入CSS样式
   */
  function injectStyles() {
    if (document.getElementById('tcm3d-styles')) return;

    var css = [
      /* 基础容器 */
      '.tcm3d-container { position: relative; width: 100%; height: 100%; overflow: hidden; background: #1a1a2e; }',
      '.tcm3d-container canvas { display: block; }',

      /* 加载遮罩 */
      '.tcm3d-loading-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%;',
      '  background: rgba(26,26,46,0.95); display: flex; flex-direction: column; align-items: center;',
      '  justify-content: center; z-index: 1000; }',
      '.tcm3d-spinner { width: 50px; height: 50px; border: 4px solid rgba(255,255,255,0.2);',
      '  border-top-color: #4A90D9; border-radius: 50%; animation: tcm3d-spin 1s linear infinite; }',
      '@keyframes tcm3d-spin { to { transform: rotate(360deg); } }',
      '.tcm3d-loading-text { color: #ccc; margin-top: 16px; font-size: 14px; font-family: "Microsoft YaHei", sans-serif; }',

      /* 工具栏 */
      '.tcm3d-toolbar { position: absolute; top: 12px; left: 12px; right: 12px; z-index: 100;',
      '  display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }',

      /* 搜索框 */
      '.tcm3d-search-box { position: relative; flex: 1; min-width: 200px; max-width: 320px; }',
      '.tcm3d-search-input { width: 100%; padding: 8px 12px; border: 1px solid rgba(255,255,255,0.2);',
      '  border-radius: 6px; background: rgba(0,0,0,0.5); color: #fff; font-size: 13px;',
      '  font-family: "Microsoft YaHei", sans-serif; outline: none; box-sizing: border-box; }',
      '.tcm3d-search-input::placeholder { color: rgba(255,255,255,0.4); }',
      '.tcm3d-search-input:focus { border-color: #4A90D9; }',
      '.tcm3d-search-results { position: absolute; top: 100%; left: 0; right: 0;',
      '  background: rgba(20,20,40,0.95); border: 1px solid rgba(255,255,255,0.15);',
      '  border-radius: 0 0 6px 6px; max-height: 240px; overflow-y: auto; display: none; z-index: 200; }',
      '.tcm3d-search-results.active { display: block; }',
      '.tcm3d-search-result-item { padding: 8px 12px; cursor: pointer; color: #ddd; font-size: 13px;',
      '  font-family: "Microsoft YaHei", sans-serif; border-bottom: 1px solid rgba(255,255,255,0.05); }',
      '.tcm3d-search-result-item:hover { background: rgba(74,144,217,0.3); color: #fff; }',
      '.tcm3d-search-result-item .code { color: #4A90D9; margin-right: 8px; font-weight: bold; }',
      '.tcm3d-search-result-item .meridian { color: #888; margin-left: 8px; font-size: 11px; }',

      /* 经络筛选 */
      '.tcm3d-filter-box { display: flex; align-items: center; gap: 6px; }',
      '.tcm3d-filter-label { color: #aaa; font-size: 13px; white-space: nowrap;',
      '  font-family: "Microsoft YaHei", sans-serif; }',
      '.tcm3d-meridian-select { padding: 8px 10px; border: 1px solid rgba(255,255,255,0.2);',
      '  border-radius: 6px; background: rgba(0,0,0,0.5); color: #fff; font-size: 13px;',
      '  font-family: "Microsoft YaHei", sans-serif; outline: none; cursor: pointer; }',
      '.tcm3d-meridian-select:focus { border-color: #4A90D9; }',
      '.tcm3d-meridian-select option { background: #1a1a2e; color: #fff; }',

      /* 复位按钮 */
      '.tcm3d-reset-btn { padding: 8px 16px; border: 1px solid rgba(255,255,255,0.2);',
      '  border-radius: 6px; background: rgba(74,144,217,0.2); color: #4A90D9; font-size: 13px;',
      '  cursor: pointer; font-family: "Microsoft YaHei", sans-serif; white-space: nowrap;',
      '  transition: all 0.2s; }',
      '.tcm3d-reset-btn:hover { background: rgba(74,144,217,0.4); border-color: #4A90D9; }',

      /* 穴位详情面板 */
      '.tcm3d-detail-panel { position: absolute; top: 60px; right: 12px; width: 320px;',
      '  max-height: calc(100% - 80px); overflow-y: auto; background: rgba(20,20,40,0.92);',
      '  border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; padding: 16px;',
      '  z-index: 100; color: #ddd; font-family: "Microsoft YaHei", sans-serif; }',
      '.tcm3d-detail-panel .close-btn { position: absolute; top: 8px; right: 12px; cursor: pointer;',
      '  color: #888; font-size: 18px; line-height: 1; }',
      '.tcm3d-detail-panel .close-btn:hover { color: #fff; }',
      '.tcm3d-detail-title { font-size: 18px; font-weight: bold; color: #fff; margin-bottom: 4px; }',
      '.tcm3d-detail-code { font-size: 14px; color: #4A90D9; margin-bottom: 12px; }',
      '.tcm3d-detail-meridian { display: inline-block; padding: 2px 8px; border-radius: 4px;',
      '  font-size: 12px; margin-bottom: 12px; }',
      '.tcm3d-detail-section { margin-bottom: 12px; }',
      '.tcm3d-detail-section-title { font-size: 13px; font-weight: bold; color: #aaa;',
      '  margin-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px; }',
      '.tcm3d-detail-section-content { font-size: 13px; line-height: 1.6; color: #ccc; }',
      '.tcm3d-detail-ni { background: rgba(241,196,15,0.1); border-left: 3px solid #F1C40F;',
      '  padding: 8px 12px; border-radius: 0 4px 4px 0; margin-top: 8px; }',
      '.tcm3d-detail-ni .ni-label { color: #F1C40F; font-size: 12px; font-weight: bold; margin-bottom: 4px; }',
      '.tcm3d-detail-ni .ni-content { color: #ddd; font-size: 13px; line-height: 1.6; }',

      /* 图例面板 */
      '.tcm3d-info-panel { position: absolute; bottom: 12px; left: 12px; background: rgba(20,20,40,0.85);',
      '  border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 12px;',
      '  z-index: 100; max-height: 300px; overflow-y: auto; }',
      '.tcm3d-legend-title { font-size: 13px; font-weight: bold; color: #fff; margin-bottom: 8px;',
      '  font-family: "Microsoft YaHei", sans-serif; }',
      '.tcm3d-legend-item { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }',
      '.tcm3d-legend-dot { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }',
      '.tcm3d-legend-label { font-size: 12px; color: #aaa; font-family: "Microsoft YaHei", sans-serif; }'
    ].join('\n');

    var style = document.createElement('style');
    style.id = 'tcm3d-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  // ==========================================================================
  // Three.js 场景初始化
  // ==========================================================================

  /**
   * 初始化Three.js场景
   */
  function initScene(container) {
    var THREE = getTHREE();

    // 场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    // 相机
    var aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(45, aspect, 0.01, 100);
    camera.position.set(0, 0.857, 1.8); // 正面视角，对准模型中心
    camera.lookAt(0, 0.857, 0.134);

    // 渲染器（多种参数尝试，确保兼容性）
    var rendererCreated = false;
    var webglConfigs = [
      { antialias: true, alpha: true },
      { antialias: false, alpha: true },
      { antialias: false, alpha: false },
      { antialias: true, alpha: false }
    ];
    for (var ci = 0; ci < webglConfigs.length; ci++) {
      try {
        renderer = new THREE.WebGLRenderer(webglConfigs[ci]);
        rendererCreated = true;
        break;
      } catch (e) {
        // 尝试下一种配置
      }
    }
    if (!rendererCreated) {
      throw new Error('WebGL not available');
    }
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 轨道控制器
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.857, 0.134); // 模型中心
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.5;
    controls.maxDistance = 5.0;
    controls.update();

    // 灯光
    setupLights(THREE);

    // 射线检测器
    raycaster = new THREE.Raycaster();
    raycaster.params.Points.threshold = 0.01;
    mouse = new THREE.Vector2();

    // 事件监听
    setupEventListeners(container);

    // 窗口大小变化
    _onResize = function() { onWindowResize(container); };
    window.addEventListener('resize', _onResize);
  }

  /**
   * 设置灯光
   */
  function setupLights(THREE) {
    // 环境光
    var ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // 主方向光（模拟日光）
    var directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 2, 1.5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    scene.add(directionalLight);

    // 补光（从左侧）
    var fillLight = new THREE.DirectionalLight(0x4A90D9, 0.3);
    fillLight.position.set(-1, 1, 0.5);
    scene.add(fillLight);

    // 背光（从后方）
    var backLight = new THREE.DirectionalLight(0xffffff, 0.2);
    backLight.position.set(0, 1, -1);
    scene.add(backLight);

    // 半球光（天空/地面）
    var hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x362D26, 0.3);
    scene.add(hemiLight);
  }

  /**
   * 设置事件监听
   */
  function setupEventListeners(container) {
    // 鼠标移动 - 悬停检测
    container.addEventListener('mousemove', function (event) {
      onMouseMove(event, container);
      recordInteraction();
    }, false);

    // 鼠标点击 - 选中穴位
    container.addEventListener('click', function (event) {
      onMouseClick(event, container);
      recordInteraction();
    }, false);

    // 触摸支持
    container.addEventListener('touchstart', function (event) {
      if (event.touches.length === 1) {
        var touch = event.touches[0];
        onMouseClick({ clientX: touch.clientX, clientY: touch.clientY }, container);
      }
      recordInteraction();
    }, false);
  }

  /**
   * 记录交互时间（用于待机模式判断）
   */
  function recordInteraction() {
    lastInteractionTime = Date.now();
    if (isStandbyMode) {
      exitStandbyMode();
    }
  }

  /**
   * 窗口大小变化处理
   */
  function onWindowResize(container) {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  // ==========================================================================
  // 模型加载
  // ==========================================================================

  /**
   * 加载OBJ人体模型
   */
  function loadHumanModel() {
    var THREE = getTHREE();
    var loader = new THREE.OBJLoader();

    return new Promise(function (resolve, reject) {
      loader.load(
        MODEL_PATH,
        function (object) {
          // 遍历模型子网格，应用标准材质
          object.traverse(function (child) {
            if (child.isMesh) {
              // 浅肤色标准材质
              var material = new THREE.MeshPhongMaterial({
                color: 0xFFDBBC,        // 浅肤色
                specular: 0x222222,
                shininess: 25,
                transparent: true,
                opacity: 0.95
              });
              child.material = material;
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          // 模型居中（根据已知坐标范围调整）
          // Y轴：0~1.714，中心0.857
          // X轴：-0.557~0.557，中心0
          // Z轴：-0.099~0.368，中心0.134
          // 模型已经接近正确位置，微调即可
          object.position.set(0, 0, 0);
          scene.add(object);
          humanModel = object;
          resolve(object);
        },
        function (progress) {
          // 加载进度（可选）
          if (progress.total > 0) {
            var pct = Math.round((progress.loaded / progress.total) * 100);
            var loadingText = document.querySelector('.tcm3d-loading-text');
            if (loadingText) loadingText.textContent = '正在加载3D人体模型... ' + pct + '%';
          }
        },
        function (error) {
          console.error('模型加载失败:', error);
          reject(error);
        }
      );
    });
  }

  // ==========================================================================
  // 穴位可视化
  // ==========================================================================

  /**
   * 加载穴位数据库并创建穴位球体
   */
  function loadAcupoints() {
    return loadJSON(ACUPOINTS_DB_PATH).then(function (data) {
      allAcupointsData = data.acupoints || [];

      // 建立索引
      allAcupointsData.forEach(function (point) {
        acupointDataMap[point.code] = point;
      });

      // 使用精确3D路径创建穴位和经络
      createAcupointMeshes();
      createMeridianLines();
      // 不再需要 buildDongPaths
    });
  }

  /**
   * 根据穴位code精确匹配数据库中的穴位信息
   */
  function findAcupointByCode(code) {
    for (var i = 0; i < allAcupointsData.length; i++) {
      if (allAcupointsData[i].code === code) {
        return allAcupointsData[i];
      }
    }
    return null;
  }

  /**
   * 根据3D坐标找最近的穴位（兼容旧逻辑）
   */
  function findNearestAcupoint(x, y, z) {
    var minDist = Infinity;
    var nearest = null;
    for (var i = 0; i < allAcupointsData.length; i++) {
      var p = allAcupointsData[i];
      if (!p.position_3d || p.position_3d.length < 3) continue;
      var dx = p.position_3d[0] - x;
      var dy = p.position_3d[1] - y;
      var dz = p.position_3d[2] - z;
      var dist = dx*dx + dy*dy + dz*dz;
      if (dist < minDist) {
        minDist = dist;
        nearest = p;
      }
    }
    return nearest;
  }

  /**
   * 为每个穴位创建发光亮点标记（贴合皮肤表面）
   */
  function createAcupointMeshes() {
    var THREE = getTHREE();
    var dotGeo = new THREE.SphereGeometry(ACUPOINT_RADIUS, 8, 8);

    Object.keys(MERIDIAN_ACUPOINTS).forEach(function (meridianCode) {
      var acupointList = MERIDIAN_ACUPOINTS[meridianCode];
      var meridianColor = MERIDIAN_COLORS[meridianCode] || ACUPOINT_COLOR;

      acupointList.forEach(function (acupoint) {
        var coreMat = new THREE.MeshPhongMaterial({
          color: meridianColor,
          transparent: true,
          opacity: 0.9,
          emissive: meridianColor,
          emissiveIntensity: 0.3
        });

        var coreMesh = new THREE.Mesh(dotGeo, coreMat);
        var surfacePos = new THREE.Vector3(acupoint.pos[0], acupoint.pos[1], acupoint.pos[2]);
        coreMesh.position.copy(surfacePos);

        var acupointInfo = findAcupointByCode(acupoint.code);
        coreMesh.userData = {
          acupointData: acupointInfo || {code: acupoint.code, name: acupoint.name},
          originalColor: meridianColor,
          originalOpacity: 0.9,
          originalScale: 1,
          isHovered: false,
          isSelected: false,
          isHighlighted: false,
          meridianCode: meridianCode
        };

        scene.add(coreMesh);
        acupointMeshes.push({ mesh: coreMesh, data: acupointInfo || {code: acupoint.code, name: acupoint.name} });

        if (!meridianGroups[meridianCode]) {
          meridianGroups[meridianCode] = [];
        }
        meridianGroups[meridianCode].push({ mesh: coreMesh, data: acupointInfo || {code: acupoint.code, name: acupoint.name} });
      });
    });
  }

  // ==========================================================================
  // 经络线条
  // ==========================================================================

  /**
   * 创建经络线条
   */
  function createMeridianLines() {
    var THREE = getTHREE();

    Object.keys(MERIDIAN_3D_PATHS).forEach(function (meridianCode) {
      var pathCoords = MERIDIAN_3D_PATHS[meridianCode];
      if (!pathCoords || pathCoords.length < 2) return;

      var points = pathCoords.map(function (coord) {
        return new THREE.Vector3(coord[0], coord[1], coord[2]);
      });

      var curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0);
      var curvePoints = curve.getPoints(points.length * 4);
      var color = MERIDIAN_COLORS[meridianCode] || 0xffffff;

      var geometry = new THREE.BufferGeometry().setFromPoints(curvePoints);
      var material = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.85,
        depthWrite: false
      });
      var coreLine = new THREE.Line(geometry, material);
      coreLine.userData = { meridianCode: meridianCode, type: 'core' };
      scene.add(coreLine);

      meridianLines[meridianCode] = {
        core: coreLine,
        curve: curve,
        curvePoints: curvePoints,
        colorPhase: 0
      };
    });
  }

  /**
   * 补充董氏奇穴的路径数据（按分组排列）
   */
  function buildDongPaths() {
    // 董氏奇穴按部位分组，每组内按编号排序
    var dongPoints = allAcupointsData.filter(function (p) { return p.meridian === 'DONG'; });
    dongPoints.sort(function (a, b) {
      // 按code中的数字排序
      return parseAcupointNumber(a.code) - parseAcupointNumber(b.code);
    });

    MERIDIAN_PATHS.DONG = dongPoints.map(function (p) { return p.code; });

    // 如果有足够的点，创建线条
    if (dongPoints.length >= 2) {
      var THREE = getTHREE();
      var points = dongPoints
        .filter(function (p) { return p.position_3d && p.position_3d.length >= 3; })
        .map(function (p) {
          return new THREE.Vector3(p.position_3d[0], p.position_3d[1], p.position_3d[2]);
        });

      if (points.length >= 2) {
        var curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
        var curvePoints = curve.getPoints(points.length * 5);
        var geometry = new THREE.BufferGeometry().setFromPoints(curvePoints);
        var material = new THREE.LineBasicMaterial({
          color: MERIDIAN_COLORS.DONG,
          linewidth: MERIDIAN_LINE_WIDTH,
          transparent: true,
          opacity: MERIDIAN_LINE_OPACITY
        });
        var line = new THREE.Line(geometry, material);
        line.userData = { meridianCode: 'DONG' };
        scene.add(line);
        meridianLines['DONG'] = line;
      }
    }
  }

  // ==========================================================================
  // 交互功能
  // ==========================================================================

  /**
   * 鼠标移动处理 - 穴位悬停检测
   */
  function onMouseMove(event, container) {
    var rect = container.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    // 获取所有穴位球体
    var meshes = acupointMeshes.map(function (item) { return item.mesh; });
    var intersects = raycaster.intersectObjects(meshes, false);

    // 恢复之前悬停的球体
    if (hoveredMesh && hoveredMesh !== selectedMesh) {
      resetMeshAppearance(hoveredMesh);
    }

    if (intersects.length > 0) {
      var mesh = intersects[0].object;
      if (mesh.userData.acupointData) {
        hoveredMesh = mesh;
        highlightMeshHover(mesh);
        container.style.cursor = 'pointer';
      }
    } else {
      hoveredMesh = null;
      container.style.cursor = 'default';
    }
  }

  /**
   * 鼠标点击处理 - 选中穴位
   */
  function onMouseClick(event, container) {
    var rect = container.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    var meshes = acupointMeshes.map(function (item) { return item.mesh; });
    var intersects = raycaster.intersectObjects(meshes, false);

    // 恢复之前选中的球体
    if (selectedMesh) {
      resetMeshAppearance(selectedMesh);
      selectedMesh.userData.isSelected = false;
      selectedMesh = null;
    }

    if (intersects.length > 0) {
      var mesh = intersects[0].object;
      if (mesh.userData.acupointData) {
        selectedMesh = mesh;
        mesh.userData.isSelected = true;
        highlightMeshSelected(mesh);
        showDetailPanel(mesh.userData.acupointData);
        if (window.EventBus && typeof window.EventBus.emit === 'function') {
          window.EventBus.emit('tcm:acupoint-clicked', mesh.userData.acupointData);
        }
      }
    } else {
      hideDetailPanel();
    }
  }

  /**
   * 高亮球体（悬停状态）
   */
  function highlightMeshHover(mesh) {
    var THREE = getTHREE();
    mesh.material.color.setHex(HIGHLIGHT_COLOR);
    if (mesh.material.emissive) mesh.material.emissive.setHex(HIGHLIGHT_COLOR);
    if (mesh.material.emissiveIntensity !== undefined) mesh.material.emissiveIntensity = 0.5;
    mesh.material.opacity = 1.0;
    mesh.scale.setScalar(1.5);
  }

  /**
   * 高亮球体（选中状态）
   */
  function highlightMeshSelected(mesh) {
    var THREE = getTHREE();
    mesh.material.color.setHex(0x00ff00);
    if (mesh.material.emissive) mesh.material.emissive.setHex(0x00ff00);
    if (mesh.material.emissiveIntensity !== undefined) mesh.material.emissiveIntensity = 0.6;
    mesh.material.opacity = 1.0;
    mesh.scale.setScalar(2.0);
  }

  /**
   * 恢复球体默认外观
   */
  function resetMeshAppearance(mesh) {
    if (mesh.userData.isHighlighted) return; // 保持高亮状态
    mesh.material.color.setHex(mesh.userData.originalColor);
    mesh.material.emissive.setHex(mesh.userData.originalColor);
    mesh.material.emissiveIntensity = 0.2;
    mesh.material.opacity = mesh.userData.originalOpacity;
    mesh.scale.setScalar(mesh.userData.originalScale);
  }

  /**
   * 显示穴位详情面板
   */
  function showDetailPanel(data) {
    if (!detailPanel) return;

    var meridianColor = '#' + (MERIDIAN_COLORS[data.meridian] || 0xffffff).toString(16).padStart(6, '0');
    var meridianName = MERIDIAN_NAMES[data.meridian] || data.meridian;

    detailPanel.innerHTML = [
      '<span class="close-btn" onclick="document.getElementById(\'tcm3d-detail-panel\').style.display=\'none\'">&times;</span>',
      '<div class="tcm3d-detail-title">' + escapeHtml(data.name) + '</div>',
      '<div class="tcm3d-detail-code">' + escapeHtml(data.code) + '</div>',
      '<div class="tcm3d-detail-meridian" style="background:' + meridianColor + '22;color:' + meridianColor + ';border:1px solid ' + meridianColor + '44">',
      escapeHtml(meridianName),
      '</div>',
      '<div class="tcm3d-detail-section">',
      '<div class="tcm3d-detail-section-title">定位</div>',
      '<div class="tcm3d-detail-section-content">' + escapeHtml(data.location) + '</div>',
      '</div>',
      '<div class="tcm3d-detail-section">',
      '<div class="tcm3d-detail-section-title">主治</div>',
      '<div class="tcm3d-detail-section-content">' + escapeHtml(data.indications) + '</div>',
      '</div>',
      '<div class="tcm3d-detail-section">',
      '<div class="tcm3d-detail-section-title">针刺方法</div>',
      '<div class="tcm3d-detail-section-content">' + escapeHtml(data.needling_method) + '</div>',
      '</div>',
      (data.contraindications ? '<div class="tcm3d-detail-section"><div class="tcm3d-detail-section-title">禁忌</div><div class="tcm3d-detail-section-content">' + escapeHtml(data.contraindications) + '</div></div>' : ''),
      (data.ni_comment ? '<div class="tcm3d-detail-ni"><div class="ni-label">倪海厦注解</div><div class="ni-content">' + escapeHtml(data.ni_comment) + '</div></div>' : '')
    ].join('\n');

    detailPanel.style.display = 'block';
  }

  /**
   * 隐藏详情面板
   */
  function hideDetailPanel() {
    if (detailPanel) detailPanel.style.display = 'none';
  }

  /**
   * HTML转义
   */
  function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ==========================================================================
  // 搜索功能
  // ==========================================================================

  /**
   * 搜索输入处理
   */
  function onSearchInput() {
    var query = searchInput.value.trim();
    var resultsDiv = document.getElementById('tcm3d-search-results');
    if (!resultsDiv) return;

    if (!query) {
      resultsDiv.classList.remove('active');
      resultsDiv.innerHTML = '';
      return;
    }

    // 搜索匹配（名称或编码）
    var queryLower = query.toLowerCase();
    var matches = allAcupointsData.filter(function (point) {
      return point.code.toLowerCase().indexOf(queryLower) !== -1 ||
             point.name.indexOf(query) !== -1;
    }).slice(0, 20); // 最多显示20条

    if (matches.length === 0) {
      resultsDiv.classList.remove('active');
      resultsDiv.innerHTML = '';
      return;
    }

    resultsDiv.innerHTML = '';
    matches.forEach(function (point) {
      var meridianName = MERIDIAN_NAMES[point.meridian] || point.meridian;
      var item = createElement('div', {
        className: 'tcm3d-search-result-item',
        innerHTML: '<span class="code">' + escapeHtml(point.code) + '</span>' +
                   escapeHtml(point.name) +
                   '<span class="meridian">' + escapeHtml(meridianName) + '</span>',
        onClick: function () {
          focusOnAcupoint(point.code);
          resultsDiv.classList.remove('active');
          searchInput.value = point.code + ' ' + point.name;
        }
      });
      resultsDiv.appendChild(item);
    });

    resultsDiv.classList.add('active');
  }

  /**
   * 聚焦到指定穴位
   */
  function focusOnAcupoint(code) {
    var data = acupointDataMap[code];
    if (!data || !data.position_3d) return;

    // 找到对应的球体
    var target = acupointMeshes.find(function (item) {
      return item.data.code === code;
    });
    if (!target) return;

    // 清除之前的选中
    if (selectedMesh) {
      resetMeshAppearance(selectedMesh);
      selectedMesh.userData.isSelected = false;
    }

    // 高亮目标穴位
    selectedMesh = target.mesh;
    selectedMesh.userData.isSelected = true;
    highlightMeshSelected(selectedMesh);

    // 显示详情
    showDetailPanel(data);

    // 平滑移动相机到穴位附近
    var pos = data.position_3d;
    var targetPos = new (getTHREE().Vector3)(pos[0], pos[1], pos[2]);
    animateCameraTo(targetPos);
  }

  /**
   * 平滑移动相机到目标位置
   */
  function animateCameraTo(targetPos) {
    var THREE = getTHREE();
    var startTarget = controls.target.clone();
    var endTarget = targetPos.clone();
    var duration = 800; // 毫秒
    var startTime = Date.now();

    function animate() {
      var elapsed = Date.now() - startTime;
      var t = Math.min(elapsed / duration, 1);
      // 缓动函数
      t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      controls.target.lerpVectors(startTarget, endTarget, t);
      controls.update();

      if (t < 1) {
        requestAnimationFrame(animate);
      }
    }
    animate();
  }

  // ==========================================================================
  // 经络筛选
  // ==========================================================================

  /**
   * 经络筛选变更处理
   */
  function onMeridianFilterChange() {
    var selectedMeridian = meridianSelect.value;

    if (selectedMeridian === 'ALL') {
      // 显示所有经络和穴位
      showAllMeridians();
      showAllAcupoints();
    } else {
      // 只显示选中经络
      hideAllMeridians();
      hideAllAcupoints();
      showMeridian(selectedMeridian);
      showAcupointsByMeridian(selectedMeridian);
    }
  }

  /**
   * 显示所有经络线条
   */
  function showAllMeridians() {
    Object.keys(meridianLines).forEach(function (code) {
      setMeridianVisible(code, true);
    });
  }

  /**
   * 隐藏所有经络线条
   */
  function hideAllMeridians() {
    Object.keys(meridianLines).forEach(function (code) {
      setMeridianVisible(code, false);
    });
  }

  /**
   * 显示指定经络线条
   */
  function showMeridian(code) {
    setMeridianVisible(code, true);
  }

  /**
   * 显示所有穴位
   */
  function showAllAcupoints() {
    acupointMeshes.forEach(function (item) {
      item.mesh.visible = true;
    });
  }

  /**
   * 隐藏所有穴位
   */
  function hideAllAcupoints() {
    acupointMeshes.forEach(function (item) {
      item.mesh.visible = false;
    });
  }

  /**
   * 显示指定经络的穴位
   */
  function showAcupointsByMeridian(code) {
    var group = meridianGroups[code];
    if (!group) return;
    group.forEach(function (item) {
      item.mesh.visible = true;
    });
  }

  // ==========================================================================
  // 待机模式（呼吸动画）
  // ==========================================================================

  /**
   * 进入待机模式
   */
  function enterStandbyMode() {
    isStandbyMode = true;
    // 降低所有穴位亮度
    acupointMeshes.forEach(function (item) {
      if (!item.mesh.userData.isSelected && !item.mesh.userData.isHighlighted) {
        item.mesh.material.emissiveIntensity = 0.05;
        item.mesh.material.opacity = 0.3;
      }
    });
    // 降低经络线条亮度
    Object.keys(meridianLines).forEach(function (code) {
      setMeridianOpacity(code, 0.2);
    });
  }

  /**
   * 退出待机模式
   */
  function exitStandbyMode() {
    isStandbyMode = false;
    // 恢复所有穴位亮度
    acupointMeshes.forEach(function (item) {
      if (!item.mesh.userData.isSelected && !item.mesh.userData.isHighlighted) {
        item.mesh.material.emissiveIntensity = 0.2;
        item.mesh.material.opacity = ACUPOINT_OPACITY;
      }
    });
    // 恢复经络线条亮度
    Object.keys(meridianLines).forEach(function (code) {
      setMeridianOpacity(code, MERIDIAN_LINE_OPACITY);
    });
  }

  /**
   * 检查是否应进入待机模式（30秒无操作）
   */
  function checkStandbyMode() {
    if (!isStandbyMode && Date.now() - lastInteractionTime > 30000) {
      enterStandbyMode();
    }
  }

  // ==========================================================================
  // 动画循环
  // ==========================================================================

  /**
   * 呼吸动画更新
   */
  function updateBreathingAnimation(time) {
    if (!isStandbyMode) return;

    var scale = BREATHING_MIN_SCALE +
      (BREATHING_MAX_SCALE - BREATHING_MIN_SCALE) *
      (0.5 + 0.5 * Math.sin(time * BREATHING_SPEED));

    acupointMeshes.forEach(function (item) {
      if (!item.mesh.userData.isSelected && !item.mesh.userData.isHighlighted) {
        item.mesh.scale.setScalar(scale);
        // 呼吸时透明度也微变
        item.mesh.material.opacity = 0.2 + 0.15 * (0.5 + 0.5 * Math.sin(time * BREATHING_SPEED));
      }
    });
  }

  /**
   * 主动画循环
   */
  function animate() {
    animationId = requestAnimationFrame(animate);

    var time = Date.now();

    // 更新轨道控制器
    if (controls) controls.update();

    // 呼吸动画
    updateBreathingAnimation(time);

    // 待机模式检查
    checkStandbyMode();

    // 渲染
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  /**
   * 黄白旋转柱流动动画：通过偏移vertexColors实现旋转效果
   */
  function updateSignalAnimation(time) {
    var dt = 0.016;
    Object.keys(meridianLines).forEach(function (code) {
      var ml = meridianLines[code];
      if (!ml || !ml.core || !ml.core.geometry) return;

      ml.colorPhase = (ml.colorPhase + SIGNAL_SPEED * dt) % 1.0;
      var offset = Math.floor(ml.colorPhase * ml.segLen * 2);

      var colorAttr = ml.core.geometry.attributes.color;
      if (!colorAttr) return;

      for (var i = 0; i < colorAttr.count; i++) {
        var segIdx = Math.floor((i + offset) / ml.segLen) % 2;
        if (segIdx === 0) {
          colorAttr.setXYZ(i, 1.0, 0.95, 0.3); // 黄色
        } else {
          colorAttr.setXYZ(i, 1.0, 1.0, 1.0); // 白色
        }
      }
      colorAttr.needsUpdate = true;
    });
  }

  /**
   * 设置经络可见性（兼容glow+core+signal结构）
   */
  function setMeridianVisible(code, visible) {
    var ml = meridianLines[code];
    if (!ml) return;
    if (ml.glow) ml.glow.visible = visible;
    if (ml.core) ml.core.visible = visible;
    if (ml.signalMeshes) ml.signalMeshes.forEach(function(s) { s.visible = visible; });
    if (ml.tube) ml.tube.visible = visible;
    if (ml.signal) ml.signal.visible = visible;
  }

  /**
   * 设置经络透明度（兼容glow+core结构）
   */
  function setMeridianOpacity(code, opacity) {
    var ml = meridianLines[code];
    if (!ml) return;
    if (ml.glow && ml.glow.material) ml.glow.material.opacity = opacity * 0.2;
    if (ml.core && ml.core.material) ml.core.material.opacity = opacity;
    if (ml.tube && ml.tube.material) ml.tube.material.opacity = opacity;
    if (ml.signal && ml.signal.material) ml.signal.material.opacity = Math.min(opacity + 0.3, 1.0);
  }

  // ==========================================================================
  // 辨证联动
  // ==========================================================================

  /**
   * 显示辨证结果（高亮病变经络和治疗穴位）
   * @param {Object} data - 辨证结果数据
   * @param {string[]} data.pathogenic_meridians - 病变经络代码数组
   * @param {string[]} data.treatment_acupoints - 治疗穴位代码数组
   * @param {string}   data.syndrome_name       - 证候名称
   */
  function showDiagnosisResult(data) {
    if (!data) return;

    // 先清除所有高亮
    clearAllHighlights();

    // 高亮病变经络（经络线条变亮），淡化非病变经络
    var pathogenicSet = {};
    if (data.pathogenic_meridians && Array.isArray(data.pathogenic_meridians)) {
      data.pathogenic_meridians.forEach(function (code) {
        pathogenicSet[code] = true;
        setMeridianOpacity(code, 1.0);
      });
    }
    // 淡化非病变经络
    Object.keys(meridianLines).forEach(function (key) {
      if (!pathogenicSet[key]) {
        setMeridianOpacity(key, 0.15);
      }
    });

    // 高亮治疗穴位
    if (data.treatment_acupoints && Array.isArray(data.treatment_acupoints)) {
      data.treatment_acupoints.forEach(function (code) {
        var target = acupointMeshes.find(function (item) {
          return item.data.code === code;
        });
        if (target) {
          target.mesh.userData.isHighlighted = true;
          target.mesh.material.color.setHex(0x00ff00);
          target.mesh.material.emissive.setHex(0x00ff00);
          target.mesh.material.emissiveIntensity = 0.8;
          target.mesh.material.opacity = 1.0;
          target.mesh.scale.setScalar(2.0);
        }
      });
    }

    // 退出待机模式
    if (isStandbyMode) exitStandbyMode();
  }

  /**
   * 清除所有高亮
   */
  function clearAllHighlights() {
    acupointMeshes.forEach(function (item) {
      item.mesh.userData.isHighlighted = false;
      resetMeshAppearance(item.mesh);
    });

    // 恢复经络线条
    Object.keys(meridianLines).forEach(function (code) {
      setMeridianOpacity(code, MERIDIAN_LINE_OPACITY);
    });
  }

  // ==========================================================================
  // 公共接口实现
  // ==========================================================================

  /**
   * 高亮指定经络
   * @param {string} code - 经络代码（如 'LU', 'ST', 'REN' 等）
   */
  function highlightMeridian(code) {
    if (!code) return;

    // 支持数组参数
    if (Array.isArray(code)) {
      code.forEach(function(c) { highlightMeridian(c); });
      return;
    }

    // 清除之前的高亮
    clearAllHighlights();

    // 隐藏其他经络
    hideAllMeridians();
    hideAllAcupoints();

    // 显示目标经络
    showMeridian(code);
    showAcupointsByMeridian(code);

    // 高亮经络线条
    setMeridianOpacity(code, 1.0);

    // 高亮该经络上的穴位
    var group = meridianGroups[code];
    if (group) {
      group.forEach(function (item) {
        item.mesh.userData.isHighlighted = true;
        var meridianColor = MERIDIAN_COLORS[code] || ACUPOINT_COLOR;
        item.mesh.material.color.setHex(meridianColor);
        item.mesh.material.emissive.setHex(meridianColor);
        item.mesh.material.emissiveIntensity = 0.6;
        item.mesh.material.opacity = 1.0;
        item.mesh.scale.setScalar(1.5);
      });
    }

    // 更新下拉框
    if (meridianSelect) meridianSelect.value = code;

    // 退出待机模式
    if (isStandbyMode) exitStandbyMode();
  }

  /**
   * 高亮指定穴位
   * @param {string} id - 穴位代码（如 'LU5', 'ST36' 等）
   */
  function highlightAcupoint(id) {
    if (!id) return;
    if (Array.isArray(id)) {
      id.forEach(function(i) { highlightAcupoint(i); });
      return;
    }
    focusOnAcupoint(id);
  }

  /**
   * 复位视图
   */
  function resetView() {
    // 恢复相机位置
    var THREE = getTHREE();
    var startPos = camera.position.clone();
    var endPos = new THREE.Vector3(0, 0.857, 1.8);
    var startTarget = controls.target.clone();
    var endTarget = new THREE.Vector3(0, 0.857, 0.134);
    var duration = 600;
    var startTime = Date.now();

    function animateReset() {
      var elapsed = Date.now() - startTime;
      var t = Math.min(elapsed / duration, 1);
      t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      camera.position.lerpVectors(startPos, endPos, t);
      controls.target.lerpVectors(startTarget, endTarget, t);
      controls.update();

      if (t < 1) {
        requestAnimationFrame(animateReset);
      }
    }
    animateReset();

    // 清除选中和高亮
    if (selectedMesh) {
      resetMeshAppearance(selectedMesh);
      selectedMesh.userData.isSelected = false;
      selectedMesh = null;
    }
    clearAllHighlights();
    hideDetailPanel();

    // 恢复经络筛选
    if (meridianSelect) meridianSelect.value = 'ALL';
    showAllMeridians();
    showAllAcupoints();

    // 清空搜索
    if (searchInput) searchInput.value = '';
    var resultsDiv = document.getElementById('tcm3d-search-results');
    if (resultsDiv) {
      resultsDiv.classList.remove('active');
      resultsDiv.innerHTML = '';
    }
  }

  /**
   * 搜索穴位
   * @param {string} query - 搜索关键词（穴位名称或编码）
   */
  function searchAcupoint(query) {
    if (!query) return;

    // 设置搜索框值
    if (searchInput) {
      searchInput.value = query;
      onSearchInput();
    }

    // 尝试精确匹配
    var exactMatch = allAcupointsData.find(function (p) {
      return p.code === query || p.name === query;
    });

    if (exactMatch) {
      focusOnAcupoint(exactMatch.code);
    }
  }

  /**
   * 设置待机模式
   */
  function setStandbyMode() {
    lastInteractionTime = 0; // 立即触发待机
    enterStandbyMode();
  }

  /**
   * 销毁场景，释放资源
   */
  function dispose() {
    // 停止动画
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    // 清除定时器
    if (standbyTimer) {
      clearTimeout(standbyTimer);
      standbyTimer = null;
    }

    // 移除事件监听
    if (_onResize) {
      window.removeEventListener('resize', _onResize);
      _onResize = null;
    }

    // 释放Three.js资源
    if (scene) {
      scene.traverse(function (object) {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(function (m) { m.dispose(); });
          } else {
            object.material.dispose();
          }
        }
      });
    }

    if (renderer) {
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    }

    if (controls) controls.dispose();

    // 清除状态
    scene = null;
    camera = null;
    renderer = null;
    controls = null;
    humanModel = null;
    acupointMeshes = [];
    meridianLines = {};
    meridianGroups = {};
    acupointDataMap = {};
    allAcupointsData = [];
    hoveredMesh = null;
    selectedMesh = null;
    isStandbyMode = false;
    containerEl = null;

    // 移除样式
    var style = document.getElementById('tcm3d-styles');
    if (style) style.parentNode.removeChild(style);
  }

  // ==========================================================================
  // 初始化入口
  // ==========================================================================

  /**
   * 初始化3D场景
   * @param {HTMLElement|string} container - 容器元素或选择器
   * @returns {Promise} 初始化完成Promise
   */
  function init(container) {
    // 获取容器元素
    if (typeof container === 'string') {
      containerEl = document.querySelector(container);
    } else {
      containerEl = container;
    }

    if (!containerEl) {
      return Promise.reject(new Error('3D容器元素不存在'));
    }

    // 添加容器样式类
    containerEl.classList.add('tcm3d-container');
    containerEl.style.position = 'relative';

    // 记录初始交互时间
    lastInteractionTime = Date.now();

    // 创建UI
    createUI(containerEl);

    // 初始化Three.js场景
    initScene(containerEl);

    // 加载模型和穴位数据
    return loadHumanModel()
      .then(function () {
        return loadAcupoints();
      })
      .then(function () {
        // 隐藏加载遮罩
        var overlay = document.getElementById('tcm3d-loading-overlay');
        if (overlay) {
          overlay.style.opacity = '0';
          overlay.style.transition = 'opacity 0.5s';
          setTimeout(function () {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          }, 500);
        }
        // 同时隐藏index.html中的原始loading
        var modelLoading = document.getElementById('modelLoading');
        if (modelLoading) {
          modelLoading.style.display = 'none';
        }

        // 启动动画循环
        animate();

        console.log('[TCM 3D] 初始化完成 - 共加载 ' + allAcupointsData.length + ' 个穴位');
      })
      .catch(function (error) {
        console.error('[TCM 3D] 初始化失败:', error);
        var overlay = document.getElementById('tcm3d-loading-overlay');
        if (overlay) {
          var loadingText = overlay.querySelector('.tcm3d-loading-text');
          if (loadingText) loadingText.textContent = '加载失败: ' + error.message;
          setTimeout(function () {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          }, 3000);
        }
        throw error;
      });
  }

  // ==========================================================================
  // 全局暴露接口
  // ==========================================================================

  window.TCM_3D = {
    init: init,
    highlightMeridian: highlightMeridian,
    highlightAcupoint: highlightAcupoint,
    showDiagnosisResult: showDiagnosisResult,
    resetView: resetView,
    searchAcupoint: searchAcupoint,
    setStandbyMode: setStandbyMode,
    clearAllHighlights: clearAllHighlights,
    dispose: dispose,
    /** 清理loading遮罩（供外部调用） */
    hideLoading: function() {
      var overlay = document.getElementById('tcm3d-loading-overlay');
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
  };

})();
