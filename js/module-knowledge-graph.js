/**
 * ============================================================================
 * 倪海厦中医辨证问诊针灸系统 - 知识图谱可视化模块 (Canvas 4D版)
 * ============================================================================
 *
 * 4D效果 = 3D空间 + 时间动画
 * 使用 Canvas 2D API 手动透视投影实现3D效果，不依赖 D3.js 或 Three.js
 *
 * 支持两种可视化模式：
 *   1. 神经网络模式 (Neural Network) - 3D力导向布局，深色星空背景，发光节点
 *   2. 思维导图模式 (Mind Map) - 3D层级辐射，浅色网格背景，圆角矩形卡片
 *
 * 数据: data/knowledge_graph.json
 *
 * @module TCM_KnowledgeGraph
 * @version 4.0.0
 */

;(function (global) {
  'use strict';

  /* =========================================================================
   * 3D 数学工具函数
   * ========================================================================= */

  /* =========================================================================
   * Sin/Cos 查表（消除每帧 sin/cos 调用）
   * ========================================================================= */
  var _SIN_TABLE = new Float64Array(3600); // 0.1° 精度
  var _COS_TABLE = new Float64Array(3600);
  for (var _ti = 0; _ti < 3600; _ti++) {
    var _trad = _ti * 0.1 * Math.PI / 180;
    _SIN_TABLE[_ti] = Math.sin(_trad);
    _COS_TABLE[_ti] = Math.cos(_trad);
  }
  function fastSin(rad) {
    var deg = ((rad * 180 / Math.PI) % 360 + 360) % 360;
    return _SIN_TABLE[Math.round(deg * 10) % 3600];
  }
  function fastCos(rad) {
    var deg = ((rad * 180 / Math.PI) % 360 + 360) % 360;
    return _COS_TABLE[Math.round(deg * 10) % 3600];
  }

  /* =========================================================================
   * 3D 数学工具函数（使用查表加速）
   * ========================================================================= */

  function rotateX(point, angle) {
    var cos = fastCos(angle), sin = fastSin(angle);
    return { x: point.x, y: point.y * cos - point.z * sin, z: point.y * sin + point.z * cos };
  }

  function rotateY(point, angle) {
    var cos = fastCos(angle), sin = fastSin(angle);
    return { x: point.x * cos + point.z * sin, y: point.y, z: -point.x * sin + point.z * cos };
  }

  function rotateZ(point, angle) {
    var cos = fastCos(angle), sin = fastSin(angle);
    return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos, z: point.z };
  }

  function project3D(point, camera, cx, cy) {
    var p = rotateX(point, camera.rotX);
    p = rotateY(p, camera.rotY);
    p = rotateZ(p, camera.rotZ);

    var depth = p.z + 500;
    var scale = camera.fov / (camera.fov + depth);
    scale = Math.max(0.01, scale);

    return {
      x: cx + (p.x + camera.panX) * scale * camera.zoom,
      y: cy + (p.y + camera.panY) * scale * camera.zoom,
      scale: scale * camera.zoom,
      z: p.z
    };
  }

  /* =========================================================================
   * 辅助函数
   * ========================================================================= */

  function lightenColor(hex, percent) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    r = Math.min(255, r + Math.round((255 - r) * percent / 100));
    g = Math.min(255, g + Math.round((255 - g) * percent / 100));
    b = Math.min(255, b + Math.round((255 - b) * percent / 100));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function darkenColor(hex, percent) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    r = Math.max(0, Math.round(r * (100 - percent) / 100));
    g = Math.max(0, Math.round(g * (100 - percent) / 100));
    b = Math.max(0, Math.round(b * (100 - percent) / 100));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function hexToRgba(hex, alpha) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen) + '\u2026' : str;
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  /* =========================================================================
   * 常量与配置
   * ========================================================================= */

  var NODE_COLORS = {
    symptom:       '#E74C3C',
    syndrome:      '#E67E22',
    six_meridian:  '#F1C40F',
    formula:       '#2ECC71',
    herb:          '#27AE60',
    meridian:      '#3498DB',
    acupoint:      '#9B59B6',
    dong_acupoint: '#00D4AA',
    classic_text:  '#95A5A6',
    ni_comment:    '#C9A96E',
    custom:        '#1ABC9C',
    shennong_classic: '#E8A87C',
  };

  // 预计算颜色缓存（避免每帧字符串解析）
  var _colorCache = {};
  function getCachedColor(hex) {
    if (_colorCache[hex]) return _colorCache[hex];
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    _colorCache[hex] = {
      r: r, g: g, b: b,
      rgba085: 'rgba(' + r + ',' + g + ',' + b + ',0.85)',
      rgba05: 'rgba(' + r + ',' + g + ',' + b + ',0.5)',
      rgba03: 'rgba(' + r + ',' + g + ',' + b + ',0.3)',
      light: lightenColor(hex, 30),
      dark: darkenColor(hex, 20),
    };
    return _colorCache[hex];
  }

  var NODE_TYPE_LABELS = {
    symptom:       '\u75c7\u72b6',
    syndrome:      '\u8bc1\u578b',
    six_meridian:  '\u516d\u7ecf',
    formula:       '\u7ecf\u65b9',
    herb:          '\u4e2d\u836f',
    meridian:      '\u7ecf\u7edc',
    acupoint:      '\u7a74\u4f4d',
    dong_acupoint: '\u8463\u6c0f\u5947\u7a74',
    classic_text:  '\u7ecf\u5178\u539f\u6587',
    ni_comment:    '\u502a\u5e08\u6ce8\u89e3',
    custom:        '\u81ea\u5b9a\u4e49',
    shennong_classic: '\u795e\u519c\u672c\u8349\u7ecf',
  };

  var NODE_SIZES = {
    six_meridian:  { r: 38, fontSize: 14 },
    syndrome:      { r: 32, fontSize: 13 },
    formula:       { r: 30, fontSize: 12 },
    classic_text:  { r: 28, fontSize: 12 },
    meridian:      { r: 26, fontSize: 12 },
    symptom:       { r: 24, fontSize: 11 },
    herb:          { r: 22, fontSize: 11 },
    acupoint:      { r: 22, fontSize: 11 },
    dong_acupoint: { r: 22, fontSize: 11 },
    ni_comment:    { r: 26, fontSize: 11 },
    custom:        { r: 24, fontSize: 11 },
    shennong_classic: { r: 26, fontSize: 11 },
  };

  /* =========================================================================
   * KnowledgeGraph 主类
   * ========================================================================= */

  function KnowledgeGraph() {
    this._container = null;
    this._canvas = null;
    this._ctx = null;
    this._width = 0;
    this._height = 0;

    this._mode = 'neural';

    this._rawData = null;
    this._nodes = [];
    this._edges = [];
    this._nodeMap = {};

    this._camera = {
      rotX: 0.3,
      rotY: 0,
      rotZ: 0,
      zoom: 1,
      panX: 0,
      panY: 0,
      fov: 800,
      autoRotate: false,
      autoRotateSpeed: 0.0006,
    };

    this._hoveredNode = null;
    this._selectedNode = null;
    this._searchResults = [];
    this._highlightPathIds = [];
    this._diagnosisHighlightIds = null;
    this._standbyMode = true;

    this._isDragging = false;
    this._lastMouse = null;
    this._autoRotateTimer = null;

    this._stars = null;
    this._edgeParticles = [];

    this._hierarchyLevels = [];

    this._listeners = {};
    this._tooltip = null;
    this._contextMenu = null;
    this._searchInput = null;
    this._searchDropdown = null;
    this._modeSwitcher = null;
    this._modeStyleEl = null;

    this._animFrameId = null;
    this._resizeObserver = null;
    this._customCount = 0;

    this._pathHighlightTimer = null;

    // 投影缓存（避免每帧重新计算3D投影）
    this._projCacheKey = '';
    this._projCacheResult = null;

    // 交互状态追踪
    this._isInteracting = false;
    this._interactTimer = null;

    // 星空离屏缓存（含闪烁）
    this._starCacheCanvas = null;
    this._starCacheTime = 0;
    this._ripples = []; // 涟漪效果数组

    // 双缓冲离屏canvas（快速缩放时直接缩放画面，避免重绘所有节点）
    this._doubleBuffer = null;
    this._doubleBufferW = 0;
    this._doubleBufferH = 0;
    this._doubleBufferZoom = 0;
    this._doubleBufferValid = false;
    this._lastZoomRenderTime = 0;

    // FPS 监控
    this._fpsFrames = 0;
    this._fpsTime = 0;
    this._fpsDisplay = 0;
    this._fpsEl = null;
  }

  /* --------------------------------------------------------------------------
   * 初始化
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype.init = function (container, options) {
    var self = this;
    options = options || {};

    if (typeof container === 'string') {
      this._container = document.querySelector(container);
    } else {
      this._container = container;
    }
    if (!this._container) {
      console.error('[TCM_KnowledgeGraph] \u5bb9\u5668\u5143\u7d20\u4e0d\u5b58\u5728');
      return;
    }

    this._container.style.position = 'relative';
    this._container.style.overflow = 'hidden';
    this._container.style.background = '#0a0a0f';
    this._container.style.fontFamily = "'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif";

    this._width = this._container.clientWidth;
    this._height = this._container.clientHeight;

    // 创建 Canvas
    var dpr = window.devicePixelRatio || 1;
    this._canvas = document.createElement('canvas');
    this._canvas.width = this._width * dpr;
    this._canvas.height = this._height * dpr;
    this._canvas.style.width = this._width + 'px';
    this._canvas.style.height = this._height + 'px';
    this._canvas.style.display = 'block';
    this._canvas.style.cursor = 'grab';
    this._canvas.style.willChange = 'transform';
    this._canvas.style.imageRendering = 'auto';
    this._ctx = this._canvas.getContext('2d', { alpha: false });
    this._container.appendChild(this._canvas);

    // 加载数据
    if (options.data && options.data.nodes) {
      this._processData(options.data);
      this._initialLayout();
      this._buildHierarchy();
      this._initParticles();
      this._prerenderNodeSprites(); // 预渲染节点文字精灵
      this._startRenderLoop();
      this._emit('dataLoaded', options.data);
    } else {
      this._loadData();
    }

    // 创建 UI
    this._createSearchBox();
    this._createModeSwitcher();
    this._createLegend();
    this._createTooltip();
    this._createContextMenu();

    // 绑定事件
    this._bindEvents();
    this._listenExternalEvents();

    // ResizeObserver
    this._resizeObserver = new ResizeObserver(function () {
      self._onResize();
    });
    this._resizeObserver.observe(this._container);

    this._emit('init');
  };

  /* --------------------------------------------------------------------------
   * 数据加载与处理
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._loadData = function () {
    var self = this;
    fetch('data/knowledge_graph.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        self._rawData = data;
        self._processData(data);
        self._initialLayout();
        self._buildHierarchy();
        self._initParticles();
        self._startRenderLoop();
        self._emit('dataLoaded', data);
      })
      .catch(function (err) {
        console.error('[TCM_KnowledgeGraph] \u6570\u636e\u52a0\u8f7d\u5931\u8d25:', err);
        self._rawData = { nodes: [], edges: [] };
        self._processData(self._rawData);
        self._startRenderLoop();
      });
  };

  KnowledgeGraph.prototype._processData = function (data) {
    var self = this;

    this._nodes = (data.nodes || []).map(function (n) {
      var size = NODE_SIZES[n.type] || NODE_SIZES.custom;
      return {
        id:          n.id,
        name:        n.name,
        type:        n.type || 'custom',
        description: n.description || '',
        category:    n.category || '',
        properties:  n.properties || '',
        code:        n.code || '',
        location:    n.location || '',
        functions:   n.functions || '',
        key_point:   n.key_point || '',
        author:      n.author || '',
        dynasty:     n.dynasty || '',
        english_name: n.english_name || '',
        pinyin:      n.pinyin || '',
        english:     n.english || '',
        formula_id:  n.formula_id || null,
        six_meridian: n.six_meridian || null,
        meridians:   n.meridians || [],
        // 3D 坐标
        x3d: 0, y3d: 0, z3d: 0,
        vx: 0, vy: 0, vz: 0,
        // 显示属性
        r: size.r,
        fontSize: size.fontSize,
        // 动画属性
        _floatPhase: Math.random() * Math.PI * 2,
        _floatSpeedX: 0.8 + Math.random() * 2.0,
        _floatSpeedY: 0.8 + Math.random() * 2.0,
        _floatX: 0,
        _floatY: 0,
        _projected: null,
        _dragging: false,
        _searched: false,
        _searchPulse: 0,
        // 思维导图
        _treeLevel: -1,
        _treeChildren: [],
        _treeParent: null,
        _treeCollapsed: false,
        // 原始数据
        _raw: n,
      };
    });

    this._nodeMap = {};
    this._nodes.forEach(function (n) {
      self._nodeMap[n.id] = n;
    });

    this._edges = (data.edges || []).map(function (e) {
      return {
        _sourceId: e.source,
        _targetId: e.target,
        relation: e.relation || e.type || 'relates_to',
        _raw: e,
      };
    }).filter(function (e) {
      return self._nodeMap[e._sourceId] && self._nodeMap[e._targetId];
    });
  };

  /* --------------------------------------------------------------------------
   * 初始布局
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._initialLayout = function () {
    if (this._mode === 'neural') {
      this._layoutNeural();
    } else {
      this._layoutMindmap();
    }
  };

  /* --------------------------------------------------------------------------
   * 神经网络模式 - 3D力导向布局
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._layoutNeural = function () {
    var nodes = this._nodes;

    nodes.forEach(function (n) {
      // 初始位置在外围环形区域
      var angle = Math.random() * Math.PI * 2;
      var radius = 200 + Math.random() * 300;
      n.x3d = Math.cos(angle) * radius;
      n.y3d = Math.sin(angle) * radius;
      n.z3d = (Math.random() - 0.5) * 200;
      n.vx = 0;
      n.vy = 0;
      n.vz = 0;
    });

    this._simulateForces(500);
  };

  KnowledgeGraph.prototype._simulateForces = function (iterations) {
    var nodes = this._nodes;
    var edges = this._edges;
    var nodeMap = this._nodeMap;
    var i, j, iter;

    for (iter = 0; iter < iterations; iter++) {
      // 斥力
      for (i = 0; i < nodes.length; i++) {
        for (j = i + 1; j < nodes.length; j++) {
          var dx = nodes[j].x3d - nodes[i].x3d;
          var dy = nodes[j].y3d - nodes[i].y3d;
          var dz = nodes[j].z3d - nodes[i].z3d;
          var dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          var force = -5000 / (dist * dist);
          var fx = dx / dist * force;
          var fy = dy / dist * force;
          var fz = dz / dist * force;
          nodes[i].vx += fx; nodes[i].vy += fy; nodes[i].vz += fz;
          nodes[j].vx -= fx; nodes[j].vy -= fy; nodes[j].vz -= fz;
        }
      }

      // 引力（连线）
      for (i = 0; i < edges.length; i++) {
        var e = edges[i];
        var s = nodeMap[e._sourceId];
        var t = nodeMap[e._targetId];
        if (!s || !t) continue;
        var edx = t.x3d - s.x3d;
        var edy = t.y3d - s.y3d;
        var edz = t.z3d - s.z3d;
        var edist = Math.sqrt(edx * edx + edy * edy + edz * edz) || 1;
        var eforce = (edist - 200) * 0.008;
        var efx = edx / edist * eforce;
        var efy = edy / edist * eforce;
        var efz = edz / edist * eforce;
        s.vx += efx; s.vy += efy; s.vz += efz;
        t.vx -= efx; t.vy -= efy; t.vz -= efz;
      }

      // 中心排斥力（镂空中心，节点分散在周围）
      for (i = 0; i < nodes.length; i++) {
        var cx = nodes[i].x3d;
        var cy = nodes[i].y3d;
        var cz = nodes[i].z3d;
        var cdist = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
        // 距离中心越近，排斥力越大
        var repel = 8000 / (cdist * cdist + 100);
        nodes[i].vx += (cx / cdist) * repel;
        nodes[i].vy += (cy / cdist) * repel;
        nodes[i].vz += (cz / cdist) * repel;
      }

      // 更新位置
      for (i = 0; i < nodes.length; i++) {
        nodes[i].vx *= 0.9;
        nodes[i].vy *= 0.9;
        nodes[i].vz *= 0.9;
        nodes[i].x3d += nodes[i].vx;
        nodes[i].y3d += nodes[i].vy;
        nodes[i].z3d += nodes[i].vz;
      }
    }
  };

  /* --------------------------------------------------------------------------
   * 思维导图层级构建
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._buildHierarchy = function () {
    var self = this;
    var nodeMap = {};
    this._nodes.forEach(function (n) { nodeMap[n.id] = n; });

    // 重置
    this._nodes.forEach(function (n) {
      n._treeLevel = -1;
      n._treeChildren = [];
      n._treeParent = null;
      n._treeCollapsed = false;
    });

    // 找根节点（没有 belongs_to 入边的节点）
    var childIds = {};
    this._edges.forEach(function (e) {
      var rel = e.relation || 'relates_to';
      if (rel === 'belongs_to') {
        // source belongs_to target => target 是父节点，source 是子节点
        // 所以 childIds 应该记录 source（子节点）
        childIds[e._sourceId] = true;
      }
    });

    var roots = this._nodes.filter(function (n) {
      return !childIds[n.id] && (n.type === 'six_meridian' || n.type === 'syndrome');
    });

    if (roots.length === 0) {
      roots = this._nodes.filter(function (n) { return n.type === 'six_meridian'; });
    }
    if (roots.length === 0) {
      roots = this._nodes.filter(function (n) { return n.type === 'syndrome'; });
    }
    if (roots.length === 0) {
      roots = [this._nodes[0]];
    }

    // BFS 构建层级
    var visited = {};
    var queue = roots.map(function (r) { return { node: r, level: 0, parent: null }; });

    while (queue.length > 0) {
      var item = queue.shift();
      if (visited[item.node.id]) continue;
      visited[item.node.id] = true;

      item.node._treeLevel = item.level;
      item.node._treeParent = item.parent;

      if (item.parent) {
        item.parent._treeChildren.push(item.node);
      }

      // 找所有子节点：遍历边，找 target === item.node.id 的边，
      // 其 source 就是子节点
      self._edges.forEach(function (e) {
        var sid = e._sourceId;
        var tid = e._targetId;

        if (tid === item.node.id && !visited[sid]) {
          var child = nodeMap[sid];
          if (child) {
            queue.push({ node: child, level: item.level + 1, parent: item.node });
          }
        }
      });
    }

    // 处理孤立节点
    this._nodes.forEach(function (n) {
      if (n._treeLevel === -1) {
        n._treeLevel = 1;
      }
    });

    // 构建层级数组
    var levels = {};
    this._nodes.forEach(function (n) {
      if (!levels[n._treeLevel]) levels[n._treeLevel] = [];
      levels[n._treeLevel].push(n);
    });

    this._hierarchyLevels = [];
    Object.keys(levels).sort(function (a, b) { return +a - +b; }).forEach(function (key) {
      self._hierarchyLevels.push(levels[key]);
    });
  };

  /* --------------------------------------------------------------------------
   * 思维导图模式 - 中心辐射布局（类似 boardmix/XMind）
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._layoutMindmap = function () {
    var self = this;

    // 找根节点
    var roots = this._hierarchyLevels.length > 0 ? this._hierarchyLevels[0] : [this._nodes[0]];
    if (!roots || roots.length === 0) roots = [this._nodes[0]];

    // 计算每个节点的子树叶子数
    function countLeaves(node) {
      if (!node._treeChildren || node._treeChildren.length === 0) {
        node._leafCount = 1;
        return 1;
      }
      var count = 0;
      node._treeChildren.forEach(function (c) { count += countLeaves(c); });
      node._leafCount = count;
      return count;
    }
    roots.forEach(function (r) { countLeaves(r); });

    // 布局参数
    var hGap = 200;  // 水平层级间距
    var vGap = 36;   // 垂直节点间距

    // 根节点在中心
    roots.forEach(function (r, ri) {
      r.x3d = 0;
      r.y3d = (ri - (roots.length - 1) / 2) * 60;
      r.z3d = 0;
    });

    // 将一级子节点分配到左右两侧（均匀分布）
    roots.forEach(function (root) {
      if (!root._treeChildren || root._treeChildren.length === 0) return;
      var children = root._treeChildren;
      var half = Math.ceil(children.length / 2);

      // 右侧子节点
      var rightChildren = children.slice(0, half);
      // 左侧子节点（倒序，这样上下对称）
      var leftChildren = children.slice(half).reverse();

      function layoutBranch(childNodes, direction) {
        // direction: 1=右, -1=左
        var totalLeaves = 0;
        childNodes.forEach(function (c) { totalLeaves += c._leafCount; });
        var totalH = totalLeaves * vGap;
        var yStart = -totalH / 2;
        var cy = yStart;

        childNodes.forEach(function (child) {
          var childH = child._leafCount * vGap;
          layoutSubtree(child, direction * hGap, cy, cy + childH, direction);
          cy += childH;
        });
      }

      function layoutSubtree(node, x, yStart, yEnd, direction) {
        node.x3d = x;
        node.y3d = (yStart + yEnd) / 2;
        node.z3d = 0;
        node._branchDir = direction;

        if (node._treeChildren && node._treeChildren.length > 0) {
          var totalLeaves = node._leafCount;
          var totalH = totalLeaves * vGap;
          var cy = (yStart + yEnd) / 2 - totalH / 2;

          node._treeChildren.forEach(function (child) {
            var childH = child._leafCount * vGap;
            layoutSubtree(child, x + direction * hGap, cy, cy + childH, direction);
            cy += childH;
          });
        }
      }

      layoutBranch(rightChildren, 1);
      layoutBranch(leftChildren, -1);
    });
  };

  /* --------------------------------------------------------------------------
   * 粒子系统
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._initParticles = function () {
    var self = this;
    this._edgeParticles = [];

    if (this._mode !== 'neural') return;

    this._edges.forEach(function (e) {
      if (Math.random() > 0.15) return;
      self._edgeParticles.push({
        edge: e,
        t: Math.random(),
        speed: 0.003 + Math.random() * 0.004,
      });
    });
  };

  /* --------------------------------------------------------------------------
   * 预渲染节点文字精灵（核心性能优化：消除每帧fillText）
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._prerenderNodeSprites = function () {
    var self = this;
    this._nodeSprites = {}; // key: "nodeId|mode" -> {canvas, w, h}

    this._nodes.forEach(function (node) {
      var colorHex = NODE_COLORS[node.type] || '#666';
      var cc = getCachedColor(colorHex);
      var fontSize = node.fontSize || 13;

      // 预渲染普通状态精灵（neural模式）
      var fontStr = '600 ' + fontSize + 'px sans-serif';
      var tw = 0;

      // 测量文字宽度
      var mc = document.createElement('canvas').getContext('2d');
      mc.font = fontStr;
      tw = mc.measureText(node.name).width;
      var pad = 8;
      var sw = Math.ceil(tw + pad * 2);
      var sh = Math.ceil(fontSize + pad * 2);

      // Neural普通状态
      var nc = document.createElement('canvas');
      nc.width = sw; nc.height = sh;
      var nctx = nc.getContext('2d');
      nctx.font = fontStr;
      nctx.textAlign = 'center';
      nctx.textBaseline = 'middle';
      nctx.fillStyle = cc.rgba085;
      nctx.fillText(node.name, sw / 2, sh / 2);
      self._nodeSprites[node.id + '|neural'] = { canvas: nc, w: sw, h: sh };

      // Neural hover状态（白色+发光）
      var hc = document.createElement('canvas');
      hc.width = sw + 24; hc.height = sh + 24;
      var hctx = hc.getContext('2d');
      hctx.font = fontStr;
      hctx.textAlign = 'center';
      hctx.textBaseline = 'middle';
      var cx = (sw + 24) / 2, cy = (sh + 24) / 2;
      hctx.globalAlpha = 0.2;
      hctx.fillStyle = colorHex;
      hctx.fillText(node.name, cx, cy);
      hctx.globalAlpha = 0.3;
      hctx.fillText(node.name, cx, cy);
      hctx.globalAlpha = 1;
      hctx.fillStyle = '#ffffff';
      hctx.fillText(node.name, cx, cy);
      self._nodeSprites[node.id + '|neural_hover'] = { canvas: hc, w: sw + 24, h: sh + 24 };

      // Mindmap普通状态
      var mc2 = document.createElement('canvas');
      mc2.width = sw; mc2.height = sh;
      var mctx = mc2.getContext('2d');
      mctx.font = fontStr;
      mctx.textAlign = 'center';
      mctx.textBaseline = 'middle';
      mctx.fillStyle = 'rgba(' + cc.r + ',' + cc.g + ',' + cc.b + ',0.9)';
      mctx.fillText(node.name, sw / 2, sh / 2);
      self._nodeSprites[node.id + '|mindmap'] = { canvas: mc2, w: sw, h: sh };

      // Mindmap hover状态
      var hc2 = document.createElement('canvas');
      hc2.width = sw + 24; hc2.height = sh + 24;
      var hctx2 = hc2.getContext('2d');
      hctx2.font = fontStr;
      hctx2.textAlign = 'center';
      hctx2.textBaseline = 'middle';
      var cx2 = (sw + 24) / 2, cy2 = (sh + 24) / 2;
      hctx2.globalAlpha = 0.2;
      hctx2.fillStyle = colorHex;
      hctx2.fillText(node.name, cx2, cy2);
      hctx2.globalAlpha = 0.3;
      hctx2.fillText(node.name, cx2, cy2);
      hctx2.globalAlpha = 1;
      hctx2.fillStyle = cc.dark;
      hctx2.fillText(node.name, cx2, cy2);
      self._nodeSprites[node.id + '|mindmap_hover'] = { canvas: hc2, w: sw + 24, h: sh + 24 };

      // 缓存文字宽度供hover检测
      node._textWidth = tw;
      node._textHeight = fontSize;
    });
  };

  /* --------------------------------------------------------------------------
   * Canvas 渲染循环
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._startRenderLoop = function () {
    var self = this;
    var lastTime = performance.now();
    this._dirty = true;
    this._idleFrames = 0;

    if (this._animFrameId) {
      cancelAnimationFrame(this._animFrameId);
    }

    // 预分配复用对象（避免每帧 GC）
    this._renderNodeMap = {};
    this._projected = new Array(this._nodes.length);
    for (var ni = 0; ni < this._nodes.length; ni++) {
      this._projected[ni] = { node: this._nodes[ni], p: { x: 0, y: 0, scale: 0, z: 0 } };
    }

    // FPS 计数器
    this._fpsFrames = 0;
    this._fpsTime = performance.now();
    if (!this._fpsEl) {
      this._fpsEl = document.createElement('div');
      this._fpsEl.style.cssText = 'position:fixed;top:60px;right:20px;color:#0f0;font:bold 14px monospace;z-index:99999;pointer-events:none;text-shadow:0 0 6px #000,0 0 12px #000;';
        document.body.appendChild(this._fpsEl);
    }

    function render(now) {
      self._animFrameId = requestAnimationFrame(render);

      // FPS 计算
      self._fpsFrames++;
      if (now - self._fpsTime >= 1000) {
        self._fpsDisplay = self._fpsFrames;
        self._fpsFrames = 0;
        self._fpsTime = now;
        self._fpsEl.textContent = self._fpsDisplay + ' FPS';
      }

      var dt = (now - lastTime) / 1000;
      lastTime = now;
      if (dt > 0.1) dt = 0.016;

      // 自动旋转时标记脏（防止被空闲降帧跳过）
      if (self._camera.autoRotate) {
        self._dirty = true;
      }

      // 空闲降帧（有动画/交互时完全不降帧）
      self._idleFrames++;
      if (self._dirty || self._hoveredNode || self._selectedNode || self._isInteracting || self._camera.autoRotate || self._ripples.length > 0) {
        // 有活动，不降帧，保持60fps
      } else {
        if (self._idleFrames > 120) {
          if (self._idleFrames % 4 !== 0) return;
        }
        if (self._idleFrames > 60) return;
      }
      self._dirty = false;

      var ctx = self._ctx;
      var w = self._width;
      var h = self._height;
      var dpr = window.devicePixelRatio || 1;

      // 自动旋转
      if (self._camera.autoRotate) {
        self._camera.rotY += self._camera.autoRotateSpeed;
      }

      // 漂浮动画（仅非交互时）
      if (!self._isInteracting) {
        for (var fi = 0; fi < self._nodes.length; fi++) {
          var n = self._nodes[fi];
          if (n._dragging) continue;
          n._floatPhase += dt * 0.3;
          n._floatX = 0;
          n._floatY = 0;
        }
      }

      // ======== 直接渲染到主 canvas（无双缓冲，无闪烁） ========
      ctx.clearRect(0, 0, w * dpr, h * dpr);
      ctx.save();
      ctx.scale(dpr, dpr);

      // 背景
      self._drawBackgroundCached(ctx, w, h, now, self._isInteracting);

      // 投影（使用缓存）
      var cam = self._camera;
      var projected;

      if (self._mode === 'mindmap') {
        // 思维导图：2D 平面投影（无旋转，无透视）
        projected = self._projected;
        for (var pi = 0; pi < self._nodes.length; pi++) {
          var pn = self._nodes[pi];
          var pp = projected[pi].p;
          pp.x = w / 2 + (pn.x3d + cam.panX) * cam.zoom;
          pp.y = h / 2 + (pn.y3d + cam.panY) * cam.zoom;
          pp.scale = cam.zoom;
          pp.z = 0;
          pn._projected = pp;
        }
        projected.sort(function (a, b) { return a.node._treeLevel - b.node._treeLevel; });
        projected.length = self._nodes.length;
        self._projCacheKey = '';
        self._projCacheResult = projected;
      } else {
        // 神经网络：3D 透视投影
        var projKey = cam.rotX.toFixed(4) + '|' + cam.rotY.toFixed(4) + '|' + cam.rotZ.toFixed(4) + '|' + cam.zoom.toFixed(4) + '|' + cam.panX.toFixed(1) + '|' + cam.panY.toFixed(1);
        if (self._projCacheKey === projKey && self._projCacheResult) {
          projected = self._projCacheResult;
        } else {
          projected = self._projected;
          for (var pi = 0; pi < self._nodes.length; pi++) {
            var pn = self._nodes[pi];
            var pp = projected[pi].p;
            var raw = project3D(
              { x: pn.x3d + (pn._floatX || 0), y: pn.y3d + (pn._floatY || 0), z: pn.z3d },
              cam, w / 2, h / 2
            );
            pp.x = raw.x; pp.y = raw.y; pp.scale = raw.scale; pp.z = raw.z;
            pn._projected = pp;
          }
          projected.sort(function (a, b) { return a.p.z - b.p.z; });
          projected.length = self._nodes.length;
          self._projCacheKey = projKey;
          self._projCacheResult = projected;
        }
      }

      // 构建 nodeMap（复用对象）
      var nodeMap = self._renderNodeMap;
      for (var key in nodeMap) { delete nodeMap[key]; }
      for (var mi = 0; mi < projected.length; mi++) {
        nodeMap[projected[mi].node.id] = projected[mi];
      }

      // hover 关联
      var relatedIds = self._hoveredNode ? self._hoveredRelatedIds : null;

      // 高亮 Set
      var pathSet = null;
      if (self._highlightPathIds && self._highlightPathIds.length > 0) {
        pathSet = new Set(self._highlightPathIds);
      }

      // 连线
      self._drawEdges(ctx, projected, relatedIds, pathSet);

      // 粒子（交互时跳过）
      if (self._mode === 'neural' && !self._isInteracting && self._idleFrames > 10) {
        // 粒子（已关闭）
        // self._updateAndDrawParticles(ctx, projected, dt);
      }

      // 节点（视口裁剪）
      var margin = 100;
      for (var j = 0; j < projected.length; j++) {
        var item = projected[j];
        if (item.p.x < -margin || item.p.x > w + margin || item.p.y < -margin || item.p.y > h + margin) continue;
        var isRelated = relatedIds ? relatedIds.has(item.node.id) : true;
        self._drawNodeSprite(ctx, item.node, item.p, isRelated, pathSet);
      }

      // 涟漪效果
      if (self._ripples.length > 0) {
        self._updateAndDrawRipples(ctx, projected, dt);
      }

      ctx.restore();
    }

    this._animFrameId = requestAnimationFrame(render);
  };

  /* --------------------------------------------------------------------------
   * 绘制背景（带离屏缓存）
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._drawBackgroundCached = function (ctx, w, h, now, isInteracting) {
    if (this._mode === 'neural') {
      // 使用离屏canvas缓存渐变背景
      if (!this._bgCacheCanvas || this._bgCacheW !== w || this._bgCacheH !== h) {
        this._bgCacheCanvas = document.createElement('canvas');
        this._bgCacheCanvas.width = w;
        this._bgCacheCanvas.height = h;
        var bgCtx = this._bgCacheCanvas.getContext('2d');
        var grad = bgCtx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
        grad.addColorStop(0, '#111318');
        grad.addColorStop(1, '#0a0a0f');
        bgCtx.fillStyle = grad;
        bgCtx.fillRect(0, 0, w, h);
        this._bgCacheW = w;
        this._bgCacheH = h;
      }
      ctx.drawImage(this._bgCacheCanvas, 0, 0);

      // 星空闪烁（已关闭）
      if (false) {
        if (!this._stars) {
          this._stars = [];
          for (var i = 0; i < 50; i++) {
            this._stars.push({
              x: Math.random() * w,
              y: Math.random() * h,
              r: Math.random() * 1.2 + 0.3,
              a: Math.random() * 0.4 + 0.1,
              speed: Math.random() * 0.5 + 0.1,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }

        // 每100ms更新星空离屏缓存
        var starInterval = 100;
        if (!this._starCacheCanvas || this._starCacheW !== w || this._starCacheH !== h) {
          this._starCacheCanvas = document.createElement('canvas');
          this._starCacheCanvas.width = w;
          this._starCacheCanvas.height = h;
          this._starCacheW = w;
          this._starCacheH = h;
          this._starCacheTime = 0;
        }
        if (now - this._starCacheTime > starInterval) {
          this._starCacheTime = now;
          var sctx = this._starCacheCanvas.getContext('2d');
          // 不用 clearRect！直接重绘所有星星（位置固定，只变透明度）
          // 避免清空和重绘之间的间隙导致主canvas读取到空白帧
          var t = now * 0.001;
          for (var j = 0; j < this._stars.length; j++) {
            var s = this._stars[j];
            var twinkle = 0.5 + 0.5 * fastSin(t * s.speed + s.phase);
            sctx.fillStyle = 'rgba(180,200,255,' + (s.a * twinkle).toFixed(2) + ')';
            sctx.beginPath();
            sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            sctx.fill();
          }
        }
        ctx.drawImage(this._starCacheCanvas, 0, 0);
      }
    } else {
      // 浅色背景使用离屏缓存
      if (!this._bgCacheCanvas || this._bgCacheW !== w || this._bgCacheH !== h) {
        this._bgCacheCanvas = document.createElement('canvas');
        this._bgCacheCanvas.width = w;
        this._bgCacheCanvas.height = h;
        var bgCtx2 = this._bgCacheCanvas.getContext('2d');
        bgCtx2.fillStyle = '#f5f6f8';
        bgCtx2.fillRect(0, 0, w, h);
        bgCtx2.strokeStyle = 'rgba(0,0,0,0.04)';
        bgCtx2.lineWidth = 1;
        bgCtx2.beginPath();
        for (var x = 0; x < w; x += 40) {
          bgCtx2.moveTo(x, 0);
          bgCtx2.lineTo(x, h);
        }
        for (var y = 0; y < h; y += 40) {
          bgCtx2.moveTo(0, y);
          bgCtx2.lineTo(w, y);
        }
        bgCtx2.stroke();
        this._bgCacheW = w;
        this._bgCacheH = h;
      }
      ctx.drawImage(this._bgCacheCanvas, 0, 0);
    }
  };

  /* --------------------------------------------------------------------------
   * 绘制连线
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._drawEdges = function (ctx, projected, relatedIds, pathSet) {
    var self = this;
    var nodeMap = this._renderNodeMap;

    // 批量绘制：neural模式分两组批量stroke减少draw call
    if (self._mode === 'neural') {
      // 第一组：非关联线（低透明度）— 无hover/选中时所有边都是淡的
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (var i = 0; i < self._edges.length; i++) {
        var e = self._edges[i];
        var s = nodeMap[e._sourceId];
        var t = nodeMap[e._targetId];
        if (!s || !t) continue;
        var isRel = false;
        if (relatedIds) isRel = relatedIds.has(e._sourceId) && relatedIds.has(e._targetId);
        if (pathSet) isRel = pathSet.has(e._sourceId) && pathSet.has(e._targetId);
        if (self._diagnosisHighlightIds) isRel = self._diagnosisHighlightIds.has(e._sourceId) && self._diagnosisHighlightIds.has(e._targetId);
        if (self._typeHighlightIds) isRel = self._typeHighlightIds.has(e._sourceId) && self._typeHighlightIds.has(e._targetId);
        if (!isRel) {
          ctx.moveTo(s.p.x, s.p.y);
          ctx.lineTo(t.p.x, t.p.y);
        }
      }
      ctx.stroke();

      // 第二组：关联线（hover/选中时高亮）
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var j = 0; j < self._edges.length; j++) {
        var e2 = self._edges[j];
        var s2 = nodeMap[e2._sourceId];
        var t2 = nodeMap[e2._targetId];
        if (!s2 || !t2) continue;
        var isRel2 = false;
        if (relatedIds) isRel2 = relatedIds.has(e2._sourceId) && relatedIds.has(e2._targetId);
        if (pathSet) isRel2 = pathSet.has(e2._sourceId) && pathSet.has(e2._targetId);
        if (self._diagnosisHighlightIds) isRel2 = self._diagnosisHighlightIds.has(e2._sourceId) && self._diagnosisHighlightIds.has(e2._targetId);
        if (self._typeHighlightIds) isRel2 = self._typeHighlightIds.has(e2._sourceId) && self._typeHighlightIds.has(e2._targetId);
        if (isRel2) {
          ctx.moveTo(s2.p.x, s2.p.y);
          ctx.lineTo(t2.p.x, t2.p.y);
        }
      }
      ctx.stroke();
    } else {
      // mindmap模式：贝塞尔曲线连接父子节点，按分支颜色着色
      for (var j = 0; j < self._edges.length; j++) {
        var e2 = self._edges[j];
        if (e2.relation !== 'belongs_to') continue;
        var s2 = nodeMap[e2._sourceId]; // 子节点
        var t2 = nodeMap[e2._targetId]; // 父节点
        if (!s2 || !t2) continue;

        var isRelated2 = false;
        if (relatedIds) isRelated2 = relatedIds.has(e2._sourceId) && relatedIds.has(e2._targetId);
        if (pathSet) isRelated2 = pathSet.has(e2._sourceId) && pathSet.has(e2._targetId);
        if (self._diagnosisHighlightIds) isRelated2 = self._diagnosisHighlightIds.has(e2._sourceId) && self._diagnosisHighlightIds.has(e2._targetId);
        if (self._typeHighlightIds) isRelated2 = self._typeHighlightIds.has(e2._sourceId) && self._typeHighlightIds.has(e2._targetId);

        var branchColor = NODE_COLORS[s2.node.type] || '#888';
        var alpha = isRelated2 ? 0.7 : 0.3;
        var lw = isRelated2 ? 2.5 : 1.5;

        // 根据分支方向决定曲线方向
        var dir = s2.node._branchDir || 1;
        var px = t2.p.x;  // 父
        var py = t2.p.y;
        var cx = s2.p.x;  // 子
        var cy = s2.p.y;
        var cpx = (px + cx) / 2;

        ctx.beginPath();
        ctx.strokeStyle = branchColor;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lw;
        ctx.moveTo(px, py);
        ctx.bezierCurveTo(cpx, py, cpx, cy, cx, cy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };

  /* --------------------------------------------------------------------------
   * 绘制神经网络节点
   * -------------------------------------------------------------------------- */

  /* --------------------------------------------------------------------------
   * 绘制节点精灵（使用预渲染离屏canvas，零fillText调用）
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._drawNodeSprite = function (ctx, node, p, isRelated, pathSet) {
    var isHovered = this._hoveredNode && this._hoveredNode.id === node.id;
    var isSelected = this._selectedNode && this._selectedNode.id === node.id;
    var baseAlpha = Math.max(0.2, Math.min(1, 0.35 + p.scale * 0.65));
    var alpha = baseAlpha;

    // 淡化逻辑：只在 hover 且未选中节点时轻微淡化，单击选中后不淡化
    if (this._hoveredNode && !this._selectedNode && !isRelated && !isHovered) alpha *= 0.5;
    if (pathSet && !pathSet.has(node.id)) alpha *= 0.5;
    if (this._diagnosisHighlightIds && !this._diagnosisHighlightIds.has(node.id)) alpha *= 0.5;
    if (this._typeHighlightIds && !this._typeHighlightIds.has(node.id)) alpha *= 0.5;

    // 选择精灵
    var mode = this._mode;
    var key = node.id + '|' + mode + (isHovered || isSelected ? '_hover' : '');
    var sprite = this._nodeSprites[key];
    if (!sprite) return;

    // 缩放精灵
    var scale = p.scale;
    var sw = sprite.w * scale;
    var sh = sprite.h * scale;

    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite.canvas, p.x - sw / 2, p.y - sh / 2, sw, sh);
    ctx.globalAlpha = 1;
  };

  KnowledgeGraph.prototype._drawNeuralNode = function (ctx, node, p, isRelated, dt, pathSet) {
    var colorHex = NODE_COLORS[node.type] || '#666';
    var cc = getCachedColor(colorHex);
    var isHovered = this._hoveredNode && this._hoveredNode.id === node.id;
    var isSelected = this._selectedNode && this._selectedNode.id === node.id;
    var baseAlpha = Math.max(0.2, Math.min(1, 0.35 + p.scale * 0.65));
    var alpha = baseAlpha;

    // 淡化：hover 且未选中时轻微淡化，单击选中后不淡化
    if (this._hoveredNode && !this._selectedNode && !isRelated && !isHovered) {
      alpha *= 0.5;
    }
    if (pathSet) {
      if (!pathSet.has(node.id)) alpha *= 0.5;
    }
    if (this._diagnosisHighlightIds) {
      if (!this._diagnosisHighlightIds.has(node.id)) alpha *= 0.5;
    }
    if (this._typeHighlightIds) {
      if (!this._typeHighlightIds.has(node.id)) alpha *= 0.5;
    }

    // 计算文字尺寸（使用缓存）
    var fontSize = Math.max(9, (node.fontSize || 13) * p.scale);
    var fontKey = fontSize.toFixed(1);
    if (node._cachedFontKey !== fontKey) {
      node._cachedFontKey = fontKey;
      node._cachedFont = '600 ' + fontSize + 'px sans-serif';
      ctx.font = node._cachedFont;
      node._cachedTextWidth = ctx.measureText(node.name).width;
    }
    var tw = node._cachedTextWidth;
    node._textWidth = tw;
    node._textHeight = fontSize;

    // 搜索脉冲
    if (node._searched) {
      node._searchPulse = (node._searchPulse || 0) + dt * 3;
      ctx.font = node._cachedFont;
      var pulseW = tw / 2 + Math.sin(node._searchPulse) * 6 + 10;
      ctx.strokeStyle = cc.rgba05.replace('0.5', (0.5 * alpha).toFixed(2));
      ctx.lineWidth = 2;
      roundRect(ctx, p.x - pulseW, p.y - fontSize * 0.7, pulseW * 2, fontSize * 1.4, 4);
      ctx.stroke();
    }

    ctx.font = node._cachedFont;
    ctx.globalAlpha = alpha;

    // hover / 选中发光效果（使用预渲染发光纹理，避免shadowBlur）
    if (isHovered || isSelected) {
      // 使用离屏canvas预渲染发光文字
      var glowKey = node.name + '|' + colorHex + '|' + isHovered;
      if (!self._glowCache) self._glowCache = {};
      var glowImg = self._glowCache[glowKey];
      if (!glowImg) {
        var tw2 = node._cachedTextWidth;
        var fs2 = fontSize;
        var pad = 20;
        var gc = document.createElement('canvas');
        gc.width = Math.ceil(tw2 + pad * 2);
        gc.height = Math.ceil(fs2 + pad * 2);
        var gctx = gc.getContext('2d');
        gctx.font = node._cachedFont;
        gctx.textAlign = 'center';
        gctx.textBaseline = 'middle';
        // 发光层（模糊效果用多层半透明模拟）
        gctx.globalAlpha = 0.15;
        gctx.fillStyle = colorHex;
        gctx.fillText(node.name, gc.width / 2, gc.height / 2);
        gctx.globalAlpha = 0.25;
        gctx.fillText(node.name, gc.width / 2, gc.height / 2);
        // 主文字
        gctx.globalAlpha = 1;
        gctx.fillStyle = isHovered ? '#ffffff' : cc.light;
        gctx.fillText(node.name, gc.width / 2, gc.height / 2);
        glowImg = gc;
        self._glowCache[glowKey] = glowImg;
        // 限制缓存大小
        var keys = Object.keys(self._glowCache);
        if (keys.length > 50) delete self._glowCache[keys[0]];
      }
      ctx.drawImage(glowImg, p.x - glowImg.width / 2, p.y - glowImg.height / 2);
    } else {
      // 普通状态：纯文字，使用缓存颜色
      ctx.fillStyle = cc.rgba085;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.name, p.x, p.y);
    }

    ctx.globalAlpha = 1;
  };

  /* --------------------------------------------------------------------------
   * 绘制思维导图节点（圆角矩形卡片）
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._drawMindmapNode = function (ctx, node, p, isRelated, dt, pathSet) {
    var self = this;
    var colorHex = NODE_COLORS[node.type] || '#666';
    var cc = getCachedColor(colorHex);
    var isHovered = this._hoveredNode && this._hoveredNode.id === node.id;
    var isSelected = this._selectedNode && this._selectedNode.id === node.id;
    var level = node._treeLevel || 0;
    var baseAlpha = Math.max(0.4, 1 - level * 0.1);
    var alpha = baseAlpha;

    // 淡化：hover 且未选中时轻微淡化，单击选中后不淡化
    if (this._hoveredNode && !this._selectedNode && !isRelated && !isHovered) {
      alpha *= 0.5;
    }
    if (pathSet) {
      if (!pathSet.has(node.id)) alpha *= 0.5;
    }
    if (this._diagnosisHighlightIds) {
      if (!this._diagnosisHighlightIds.has(node.id)) alpha *= 0.5;
    }
    if (this._typeHighlightIds) {
      if (!this._typeHighlightIds.has(node.id)) alpha *= 0.5;
    }

    // 计算文字尺寸
    var fontSize = level === 0 ? 15 : (level === 1 ? 13 : 12);
    var fontKey = fontSize.toFixed(1);
    if (node._cachedFontKey !== fontKey) {
      node._cachedFontKey = fontKey;
      node._cachedFont = '600 ' + fontSize + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.font = node._cachedFont;
      node._cachedTextWidth = ctx.measureText(node.name).width;
    }
    var tw = node._cachedTextWidth;
    var padX = 14;
    var padY = 8;
    var boxW = tw + padX * 2;
    var boxH = fontSize + padY * 2;
    var rx = 8; // 圆角半径

    ctx.globalAlpha = alpha;

    // 绘制圆角矩形背景
    if (level === 0) {
      // 根节点：实心填充
      ctx.fillStyle = colorHex;
      roundRect(ctx, p.x - boxW / 2, p.y - boxH / 2, boxW, boxH, rx);
      ctx.fill();
      // 文字白色
      ctx.fillStyle = '#ffffff';
    } else if (level === 1) {
      // 一级节点：彩色边框 + 深色背景
      ctx.fillStyle = 'rgba(20,20,30,0.85)';
      roundRect(ctx, p.x - boxW / 2, p.y - boxH / 2, boxW, boxH, rx);
      ctx.fill();
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 2;
      roundRect(ctx, p.x - boxW / 2, p.y - boxH / 2, boxW, boxH, rx);
      ctx.stroke();
      ctx.fillStyle = colorHex;
    } else {
      // 叶子节点：浅色背景 + 细边框
      ctx.fillStyle = 'rgba(30,30,40,0.6)';
      roundRect(ctx, p.x - boxW / 2, p.y - boxH / 2, boxW, boxH, rx);
      ctx.fill();
      ctx.strokeStyle = colorHex;
      ctx.globalAlpha = alpha * 0.4;
      ctx.lineWidth = 1;
      roundRect(ctx, p.x - boxW / 2, p.y - boxH / 2, boxW, boxH, rx);
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(' + cc.r + ',' + cc.g + ',' + cc.b + ',0.9)';
    }

    // hover/选中高亮
    if (isHovered || isSelected) {
      ctx.shadowColor = colorHex;
      ctx.shadowBlur = 15;
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 2;
      roundRect(ctx, p.x - boxW / 2, p.y - boxH / 2, boxW, boxH, rx);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // 绘制文字
    ctx.font = node._cachedFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.name, p.x, p.y);

    // 搜索脉冲
    if (node._searched) {
      node._searchPulse = (node._searchPulse || 0) + dt * 3;
      var pulseR = Math.sin(node._searchPulse) * 4 + 6;
      ctx.strokeStyle = colorHex;
      ctx.globalAlpha = 0.5 * alpha;
      ctx.lineWidth = 2;
      roundRect(ctx, p.x - boxW / 2 - pulseR, p.y - boxH / 2 - pulseR, boxW + pulseR * 2, boxH + pulseR * 2, rx + 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  };

  /* --------------------------------------------------------------------------
   * 粒子绘制
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._updateAndDrawParticles = function (ctx, projected, dt) {
    var self = this;
    var nodeMap = this._renderNodeMap;

    // 预渲染粒子到离屏canvas
    if (!this._particleCanvas) {
      this._particleCanvas = document.createElement('canvas');
      this._particleCanvas.width = 14;
      this._particleCanvas.height = 14;
      var pc = this._particleCanvas.getContext('2d');
      var glow = pc.createRadialGradient(7, 7, 0, 7, 7, 7);
      glow.addColorStop(0, 'rgba(100,180,255,0.8)');
      glow.addColorStop(1, 'rgba(100,180,255,0)');
      pc.fillStyle = glow;
      pc.fillRect(0, 0, 14, 14);
      pc.fillStyle = 'rgba(200,220,255,0.9)';
      pc.beginPath();
      pc.arc(7, 7, 2, 0, Math.PI * 2);
      pc.fill();
    }

    for (var i = 0; i < this._edgeParticles.length; i++) {
      var pt = this._edgeParticles[i];
      pt.t += pt.speed;
      if (pt.t > 1) pt.t -= 1;

      var s = nodeMap[pt.edge._sourceId];
      var t = nodeMap[pt.edge._targetId];
      if (!s || !t) continue;

      var x = s.p.x + (t.p.x - s.p.x) * pt.t;
      var y = s.p.y + (t.p.y - s.p.y) * pt.t;
      var alpha = Math.min(s.p.scale, t.p.scale);
      if (alpha < 0.05) continue;

      ctx.globalAlpha = alpha;
      ctx.drawImage(this._particleCanvas, x - 7, y - 7);
    }
    ctx.globalAlpha = 1;
  };

  /* --------------------------------------------------------------------------
   * 涟漪效果
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._addRipple = function (node) {
    var colorHex = NODE_COLORS[node.type] || '#fff';
    this._ripples.push({
      nodeId: node.id,
      x3d: node.x3d,
      y3d: node.y3d,
      z3d: node.z3d,
      color: colorHex,
      radius: 0,
      maxRadius: 120,
      alpha: 0.6,
      speed: 120, // px/s
    });
    this._dirty = true;
  };

  KnowledgeGraph.prototype._updateAndDrawRipples = function (ctx, projected, dt) {
    var nodeMap = this._renderNodeMap;
    var i = this._ripples.length;
    while (i--) {
      var r = this._ripples[i];
      r.radius += r.speed * dt;
      r.alpha = 0.6 * (1 - r.radius / r.maxRadius);
      if (r.alpha <= 0) {
        this._ripples.splice(i, 1);
        continue;
      }
      // 找到节点的屏幕坐标
      var pn = nodeMap[r.nodeId];
      if (!pn) { this._ripples.splice(i, 1); continue; }
      var x = pn.p.x;
      var y = pn.p.y;
      var rad = Math.max(1, r.radius);

      // 绘制涟漪圆环
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = 2;
      ctx.stroke();

      // 第二圈（延迟效果）
      if (r.radius > 20) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, rad * 0.6), 0, Math.PI * 2);
        ctx.globalAlpha = r.alpha * 0.4;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };

  /* --------------------------------------------------------------------------
   * 鼠标交互
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._bindEvents = function () {
    var self = this;

    // 设置交互状态的辅助函数
    function setInteracting() {
      self._isInteracting = true;
      self._projCacheKey = ''; // 强制投影重算
      clearTimeout(self._interactTimer);
      self._interactTimer = setTimeout(function () {
        self._isInteracting = false;
        self._projCacheKey = ''; // 交互结束后重算一次
        self._dirty = true;
      }, 150);
    }

    // 鼠标按下 - 拖拽旋转
    this._canvas.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      self._isDragging = true;
      self._dragStartPos = { x: e.clientX, y: e.clientY };
      self._lastMouse = { x: e.clientX, y: e.clientY };
      self._canvas.style.cursor = 'grabbing';
      self._dirty = true;
      self._idleFrames = 0;
      setInteracting();
    });

    // 鼠标移动
    var _hoverThrottle = 0;
    this._canvas.addEventListener('mousemove', function (e) {
      self._idleFrames = 0; // 任何鼠标活动重置空闲计数
      if (self._isDragging) {
        // 累积拖拽距离，超过阈值才开始（防止点击时微移改变视角）
        var ddx = e.clientX - self._dragStartPos.x;
        var ddy = e.clientY - self._dragStartPos.y;
        if (Math.sqrt(ddx * ddx + ddy * ddy) < 5) return;
        // 真正开始拖拽，关闭自动旋转
        if (self._camera.autoRotate) {
          self._camera.autoRotate = false;
        }
        var dx = e.clientX - self._lastMouse.x;
        var dy = e.clientY - self._lastMouse.y;
        if (self._mode === 'mindmap') {
          // 思维导图：平移
          self._camera.panX += dx / self._camera.zoom;
          self._camera.panY += dy / self._camera.zoom;
        } else {
          // 神经网络：旋转
          self._camera.rotY += dx * 0.008;
          self._camera.rotX += dy * 0.008;
          self._camera.rotX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, self._camera.rotX));
        }
        self._lastMouse = { x: e.clientX, y: e.clientY };
        self._dirty = true;
        setInteracting();
      } else {
        // hover 检测节流（交互时降低频率，避免阻塞主线程）
        var now = performance.now();
        if (self._isInteracting) {
          if (now - _hoverThrottle < 50) return; // 交互时50ms检测一次
        } else {
          if (now - _hoverThrottle < 16) return; // 正常时16ms
        }
        _hoverThrottle = now;
        self._checkHover(e);
        self._updateTooltipPosition(e);
      }
    });

    // 鼠标释放
    this._canvas.addEventListener('mouseup', function (e) {
      if (e.button !== 0) return;
      self._isDragging = false;
      self._canvas.style.cursor = self._hoveredNode ? 'pointer' : 'grab';
      self._dirty = true;
    });

    // 鼠标离开画布
    this._canvas.addEventListener('mouseleave', function () {
      self._isDragging = false;
      self._hoveredNode = null;
      self._hoveredRelatedIds = null;
      self._hideTooltip();
      self._canvas.style.cursor = 'grab';
      self._dirty = true;
    });

    // 滚轮缩放（使用requestAnimationFrame同步，消除节流延迟）
    var _pendingZoom = null;
    this._canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var factor = e.deltaY > 0 ? 0.80 : 1.20;
      if (_pendingZoom === null) {
        _pendingZoom = factor;
        requestAnimationFrame(function () {
          if (_pendingZoom !== null) {
            self._camera.zoom *= _pendingZoom;
            self._camera.zoom = Math.max(0.3, Math.min(3, self._camera.zoom));
            _pendingZoom = null;
            self._dirty = true;
            self._idleFrames = 0;
            setInteracting();
          }
        });
      } else {
        // 合并连续的缩放事件
        _pendingZoom *= factor;
      }
    }, { passive: false });

    // 点击（延迟区分单击/双击）
    var _clickTimer = null;
    this._canvas.addEventListener('click', function (e) {
      if (_clickTimer) { clearTimeout(_clickTimer); _clickTimer = null; return; }
      _clickTimer = setTimeout(function () {
        _clickTimer = null;
        if (self._hoveredNode) {
          var node = self._hoveredNode;
          if (self._selectedNode && self._selectedNode.id === node.id) {
            self._selectedNode = null;
          } else {
            self._selectedNode = node;
            self._emit('nodeClick', node);
            self._addRipple(node);
          }
        } else {
          self._selectedNode = null;
          self._clearSearchHighlight();
        }
      }, 250);
    });

    // 双击聚焦
    this._canvas.addEventListener('dblclick', function (e) {
      if (_clickTimer) { clearTimeout(_clickTimer); _clickTimer = null; }
      if (self._hoveredNode) {
        self.focusNode(self._hoveredNode.id);
        self._emit('nodeDblClick', self._hoveredNode);
      }
    });

    // 右键菜单
    this._canvas.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      if (self._hoveredNode) {
        self._showContextMenu(e, self._hoveredNode);
      } else {
        self._promptAddCustomNode(null);
      }
    });

    // 键盘事件
    this._onKeydown = function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        if (self._searchInput) self._searchInput.focus();
      }
      if (e.key === 'Escape') {
        self.resetView();
      }
    };
    document.addEventListener('keydown', this._onKeydown);
  };

  /* --------------------------------------------------------------------------
   * hover 检测
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._checkHover = function (e) {
    var rect = this._canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left;
    var my = e.clientY - rect.top;

    var hovered = null;
    var minDist = Infinity;
    var nodes = this._nodes;
    var len = nodes.length;

    for (var i = 0; i < len; i++) {
      var n = nodes[i];
      if (!n._projected) continue;
      var dx = mx - n._projected.x;
      var dy = my - n._projected.y;
      var hitW = (n._textWidth || 40) / 2 + 6;
      var hitH = (n._textHeight || 14) / 2 + 4;
      if (dx > -hitW && dx < hitW && dy > -hitH && dy < hitH) {
        var dist = dx * dx + dy * dy; // 避免sqrt
        if (dist < minDist) {
          minDist = dist;
          hovered = n;
        }
      }
    }

    if (hovered !== this._hoveredNode) {
      this._hoveredNode = hovered;
      this._canvas.style.cursor = hovered ? 'pointer' : 'grab';

      // 预计算hover关联节点（避免每帧在渲染循环中重复计算）
      if (hovered) {
        var relatedIds = new Set();
        relatedIds.add(hovered.id);
        for (var i = 0; i < this._edges.length; i++) {
          var e = this._edges[i];
          if (e._sourceId === hovered.id) relatedIds.add(e._targetId);
          if (e._targetId === hovered.id) relatedIds.add(e._sourceId);
        }
        this._hoveredRelatedIds = relatedIds;
        this._showTooltipContent(hovered);
        this._tooltip.style.opacity = '1';
      } else if (self._selectedNode) {
        // 单击选中节点后，tooltip 跟随鼠标
        this._hoveredRelatedIds = null;
        this._showTooltipContent(self._selectedNode);
        this._tooltip.style.opacity = '1';
      } else {
        this._hoveredRelatedIds = null;
        this._hideTooltip();
      }
    }
  };

  /* --------------------------------------------------------------------------
   * Tooltip
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._createTooltip = function () {
    this._tooltip = document.createElement('div');
    this._tooltip.className = 'kg-tooltip';
    this._tooltip.style.cssText = [
      'position: absolute',
      'pointer-events: none',
      'background: rgba(20, 20, 30, 0.95)',
      'backdrop-filter: blur(8px)',
      'border: 1px solid rgba(255,255,255,0.1)',
      'border-radius: 8px',
      'padding: 10px 14px',
      'color: #e2e8f0',
      'font-size: 12px',
      'line-height: 1.5',
      'max-width: 280px',
      'z-index: 1000',
      'opacity: 0',
      'transition: opacity 0.15s',
      'box-shadow: 0 4px 20px rgba(0,0,0,0.5)',
    ].join(';');
    this._container.appendChild(this._tooltip);
  };

  KnowledgeGraph.prototype._showTooltipContent = function (d) {
    var typeLabel = NODE_TYPE_LABELS[d.type] || d.type;
    var color = NODE_COLORS[d.type] || '#666';
    var isDark = this._mode === 'neural';
    var nameColor = isDark ? '#fff' : '#222';
    var subTextColor = isDark ? '#94a3b8' : '#666';
    var mutedTextColor = isDark ? '#64748b' : '#999';
    var dimTextColor = isDark ? '#475569' : '#aaa';
    var borderColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    var keyPointColor = isDark ? '#C9A96E' : '#8B6914';

    var html = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">' +
      '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + color + ';box-shadow:0 0 6px ' + color + ';"></span>' +
      '<span style="font-weight:600;font-size:14px;color:' + nameColor + ';">' + d.name + '</span>' +
      '<span style="font-size:11px;padding:2px 8px;border-radius:10px;background:' + hexToRgba(color, 0.2) + ';color:' + color + ';">' + typeLabel + '</span>' +
      '</div>';

    if (d.description) {
      html += '<div style="color:' + subTextColor + ';margin-bottom:4px;">' + d.description + '</div>';
    }
    if (d.category) {
      html += '<div style="color:' + mutedTextColor + ';font-size:12px;">\u5206\u7c7b: ' + d.category + '</div>';
    }
    if (d.properties) {
      html += '<div style="color:' + mutedTextColor + ';font-size:12px;">\u6027\u5473: ' + d.properties + '</div>';
    }
    if (d.code) {
      html += '<div style="color:' + mutedTextColor + ';font-size:12px;">\u7f16\u7801: ' + d.code + '</div>';
    }
    if (d.location) {
      html += '<div style="color:' + mutedTextColor + ';font-size:12px;">\u4f4d\u7f6e: ' + d.location + '</div>';
    }
    if (d.functions) {
      html += '<div style="color:' + mutedTextColor + ';font-size:12px;">\u529f\u6548: ' + d.functions + '</div>';
    }
    if (d.key_point) {
      html += '<div style="color:' + keyPointColor + ';font-size:12px;margin-top:4px;">' + d.key_point + '</div>';
    }
    if (d.author) {
      html += '<div style="color:' + mutedTextColor + ';font-size:12px;">\u4f5c\u8005: ' + d.author + (d.dynasty ? ' (' + d.dynasty + ')' : '') + '</div>';
    }
    if (d.english_name) {
      html += '<div style="color:' + dimTextColor + ';font-size:11px;font-style:italic;">' + d.english_name + '</div>';
    }

    var connCount = 0;
    this._edges.forEach(function (e) {
      if (e._sourceId === d.id || e._targetId === d.id) connCount++;
    });
    html += '<div style="color:' + dimTextColor + ';font-size:11px;margin-top:6px;border-top:1px solid ' + borderColor + ';padding-top:6px;">\u5173\u8054\u8282\u70b9: ' + connCount + ' \u4e2a</div>';

    this._tooltip.innerHTML = html;
  };

  KnowledgeGraph.prototype._updateTooltipPosition = function (e) {
    if (!this._hoveredNode) return;
    var rect = this._container.getBoundingClientRect();
    var x = e.clientX - rect.left + 16;
    var y = e.clientY - rect.top - 10;

    var tw = this._tooltip.offsetWidth;
    var th = this._tooltip.offsetHeight;
    if (x + tw > rect.width - 10) x = e.clientX - rect.left - tw - 16;
    if (y + th > rect.height - 10) y = rect.height - th - 10;
    if (y < 10) y = 10;

    this._tooltip.style.left = x + 'px';
    this._tooltip.style.top = y + 'px';
  };

  KnowledgeGraph.prototype._hideTooltip = function () {
    if (this._tooltip) {
      this._tooltip.style.opacity = '0';
    }
  };

  /* --------------------------------------------------------------------------
   * 右键菜单
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._createContextMenu = function () {
    var self = this;
    this._contextMenu = document.createElement('div');
    this._contextMenu.className = 'kg-context-menu';
    this._contextMenu.style.cssText = [
      'position: absolute',
      'display: none',
      'background: rgba(20, 20, 30, 0.97)',
      'backdrop-filter: blur(8px)',
      'border: 1px solid rgba(255,255,255,0.08)',
      'border-radius: 8px',
      'padding: 6px 0',
      'min-width: 180px',
      'z-index: 2000',
      'box-shadow: 0 4px 20px rgba(0,0,0,0.5)',
      'font-size: 13px',
    ].join(';');

    var items = [
      { label: '\u5c55\u5f00\u5173\u8054\u8282\u70b9', action: 'expand' },
      { label: '\u805a\u7126\u6b64\u8282\u70b9', action: 'focus' },
      { label: '\u6dfb\u52a0\u81ea\u5b9a\u4e49\u8282\u70b9', action: 'addCustom' },
      { label: '\u590d\u5236\u8282\u70b9\u4fe1\u606f', action: 'copy' },
    ];

    items.forEach(function (item) {
      var el = document.createElement('div');
      el.style.cssText = 'padding:8px 16px;cursor:pointer;color:#cbd5e1;transition:background 0.15s;';
      el.textContent = item.label;
      el.addEventListener('mouseenter', function () {
        this.style.background = 'rgba(255,255,255,0.08)';
        this.style.color = '#fff';
      });
      el.addEventListener('mouseleave', function () {
        this.style.background = 'transparent';
        this.style.color = '#cbd5e1';
      });
      el.addEventListener('click', function () {
        self._hideContextMenu();
        self._handleContextAction(item.action, self._contextMenuTarget);
      });
      self._contextMenu.appendChild(el);
    });

    this._container.appendChild(this._contextMenu);

    document.addEventListener('click', function () {
      self._hideContextMenu();
    });
  };

  KnowledgeGraph.prototype._showContextMenu = function (event, d) {
    this._contextMenuTarget = d;
    var rect = this._container.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;

    this._contextMenu.style.display = 'block';
    this._contextMenu.style.left = x + 'px';
    this._contextMenu.style.top = y + 'px';

    var mw = this._contextMenu.offsetWidth;
    var mh = this._contextMenu.offsetHeight;
    if (x + mw > rect.width) this._contextMenu.style.left = (x - mw) + 'px';
    if (y + mh > rect.height) this._contextMenu.style.top = (y - mh) + 'px';
  };

  KnowledgeGraph.prototype._hideContextMenu = function () {
    if (this._contextMenu) {
      this._contextMenu.style.display = 'none';
    }
  };

  KnowledgeGraph.prototype._handleContextAction = function (action, node) {
    if (!node) return;
    switch (action) {
      case 'expand':
        this.expandNode(node.id);
        break;
      case 'focus':
        this.focusNode(node.id);
        break;
      case 'addCustom':
        this._promptAddCustomNode(node);
        break;
      case 'copy':
        this._copyNodeInfo(node);
        break;
    }
  };

  KnowledgeGraph.prototype._copyNodeInfo = function (node) {
    var info = node.name + ' (' + (NODE_TYPE_LABELS[node.type] || node.type) + ')';
    if (node.description) info += '\n' + node.description;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(info);
    }
  };

  KnowledgeGraph.prototype._promptAddCustomNode = function (relatedNode) {
    var self = this;
    var isDark = this._mode === 'neural';

    var modal = document.createElement('div');
    modal.style.cssText = [
      'position: absolute',
      'top: 50%', 'left: 50%',
      'transform: translate(-50%, -50%)',
      'background: ' + (isDark ? 'rgba(20, 20, 30, 0.98)' : 'rgba(255,255,255,0.98)'),
      'backdrop-filter: blur(16px)',
      'border: 1px solid ' + (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'),
      'border-radius: 12px',
      'padding: 24px',
      'z-index: 3000',
      'min-width: 320px',
      'box-shadow: 0 8px 40px ' + (isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.15)'),
    ].join(';');

    var textColor = isDark ? '#fff' : '#333';
    var labelColor = isDark ? '#94a3b8' : '#666';
    var inputBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
    var inputBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)';
    var inputColor = isDark ? '#fff' : '#333';
    var cancelColor = isDark ? '#94a3b8' : '#888';
    var cancelBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
    var cancelBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)';

    modal.innerHTML =
      '<div style="color:' + textColor + ';font-size:16px;font-weight:600;margin-bottom:16px;">\u6dfb\u52a0\u81ea\u5b9a\u4e49\u77e5\u8bc6\u70b9</div>' +
      '<div style="margin-bottom:12px;">' +
        '<label style="color:' + labelColor + ';font-size:12px;display:block;margin-bottom:4px;">\u540d\u79f0</label>' +
        '<input id="kg-custom-name" type="text" placeholder="\u8f93\u5165\u77e5\u8bc6\u70b9\u540d\u79f0" style="width:100%;padding:8px 12px;background:' + inputBg + ';border:1px solid ' + inputBorder + ';border-radius:8px;color:' + inputColor + ';font-size:14px;outline:none;" />' +
      '</div>' +
      '<div style="margin-bottom:12px;">' +
        '<label style="color:' + labelColor + ';font-size:12px;display:block;margin-bottom:4px;">\u63cf\u8ff0</label>' +
        '<textarea id="kg-custom-desc" placeholder="\u8f93\u5165\u63cf\u8ff0\uff08\u53ef\u9009\uff09" rows="2" style="width:100%;padding:8px 12px;background:' + inputBg + ';border:1px solid ' + inputBorder + ';border-radius:8px;color:' + inputColor + ';font-size:14px;outline:none;resize:vertical;"></textarea>' +
      '</div>' +
      '<div style="margin-bottom:16px;">' +
        '<label style="color:' + labelColor + ';font-size:12px;display:block;margin-bottom:4px;">\u7c7b\u578b</label>' +
        '<select id="kg-custom-type" style="width:100%;padding:8px 12px;background:' + inputBg + ';border:1px solid ' + inputBorder + ';border-radius:8px;color:' + inputColor + ';font-size:14px;outline:none;">' +
          '<option value="custom">\u81ea\u5b9a\u4e49</option>' +
          '<option value="symptom">\u75c7\u72b6</option>' +
          '<option value="syndrome">\u8bc1\u578b</option>' +
          '<option value="formula">\u7ecf\u65b9</option>' +
          '<option value="herb">\u4e2d\u836f</option>' +
          '<option value="acupoint">\u7a74\u4f4d</option>' +
          '<option value="ni_comment">\u6ce8\u89e3</option>' +
        '</select>' +
      '</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
        '<button id="kg-custom-cancel" style="padding:8px 16px;background:' + cancelBg + ';border:1px solid ' + cancelBorder + ';border-radius:8px;color:' + cancelColor + ';cursor:pointer;font-size:13px;">\u53d6\u6d88</button>' +
        '<button id="kg-custom-confirm" style="padding:8px 16px;background:#3b82f6;border:none;border-radius:8px;color:#fff;cursor:pointer;font-size:13px;">\u786e\u8ba4\u6dfb\u52a0</button>' +
      '</div>';

    this._container.appendChild(modal);

    setTimeout(function () {
      document.getElementById('kg-custom-name').focus();
    }, 100);

    document.getElementById('kg-custom-cancel').addEventListener('click', function () {
      if (modal.parentNode) self._container.removeChild(modal);
    });

    document.getElementById('kg-custom-confirm').addEventListener('click', function () {
      var name = document.getElementById('kg-custom-name').value.trim();
      var desc = document.getElementById('kg-custom-desc').value.trim();
      var type = document.getElementById('kg-custom-type').value;

      if (!name) return;

      self.addCustomNode({
        name: name,
        description: desc,
        type: type,
        relateTo: relatedNode ? relatedNode.id : null,
      });

      if (modal.parentNode) self._container.removeChild(modal);
    });

    var escHandler = function (e) {
      if (e.key === 'Escape' && modal.parentNode) {
        self._container.removeChild(modal);
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  };

  /* --------------------------------------------------------------------------
   * 搜索功能
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._createSearchBox = function () {
    var self = this;

    var wrapper = document.createElement('div');
    wrapper.style.cssText = [
      'position: absolute',
      'top: 12px', 'right: 12px',
      'z-index: 500',
    ].join(';');

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '\u641c\u7d22...';
    input.className = 'kg-search-input';
    input.style.cssText = [
      'width: 200px',
      'height: 32px',
      'padding: 0 12px 0 32px',
      'background: rgba(255,255,255,0.06)',
      'border: 1px solid rgba(255,255,255,0.08)',
      'border-radius: 16px',
      'color: #fff',
      'font-size: 12px',
      'outline: none',
      'transition: all 0.2s',
      'box-sizing: border-box',
    ].join(';');

    var icon = document.createElement('span');
    icon.innerHTML = '&#x1F50D;';
    icon.style.cssText = [
      'position: absolute',
      'left: 10px', 'top: 50%',
      'transform: translateY(-50%)',
      'font-size: 12px',
      'opacity: 0.4',
      'pointer-events: none',
    ].join(';');

    var dropdown = document.createElement('div');
    dropdown.className = 'kg-search-dropdown';
    dropdown.style.cssText = [
      'position: absolute',
      'top: 100%', 'right: 0',
      'margin-top: 6px',
      'background: rgba(20, 20, 30, 0.97)',
      'backdrop-filter: blur(8px)',
      'border: 1px solid rgba(255,255,255,0.08)',
      'border-radius: 8px',
      'min-width: 200px',
      'max-height: 300px',
      'overflow-y: auto',
      'display: none',
      'z-index: 501',
    ].join(';');

    wrapper.appendChild(icon);
    wrapper.appendChild(input);
    wrapper.appendChild(dropdown);
    this._container.appendChild(wrapper);

    this._searchInput = input;
    this._searchDropdown = dropdown;

    var searchTimer = null;
    input.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        var query = input.value.trim();
        if (query.length === 0) {
          dropdown.style.display = 'none';
          self._clearSearchHighlight();
          return;
        }
        var results = self.searchNodes(query);
        self._showSearchResults(results, query);
      }, 200);
    });

    input.addEventListener('focus', function () {
      if (self._mode === 'neural') {
        input.style.borderColor = 'rgba(255,255,255,0.2)';
        input.style.background = 'rgba(255,255,255,0.08)';
      } else {
        input.style.borderColor = 'rgba(0,0,0,0.15)';
        input.style.background = 'rgba(0,0,0,0.06)';
      }
    });

    input.addEventListener('blur', function () {
      if (self._mode === 'neural') {
        input.style.borderColor = 'rgba(255,255,255,0.08)';
        input.style.background = 'rgba(255,255,255,0.06)';
      } else {
        input.style.borderColor = 'rgba(0,0,0,0.1)';
        input.style.background = 'rgba(0,0,0,0.04)';
      }
      setTimeout(function () {
        dropdown.style.display = 'none';
      }, 200);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        input.value = '';
        dropdown.style.display = 'none';
        self._clearSearchHighlight();
        input.blur();
      }
    });
  };

  KnowledgeGraph.prototype._showSearchResults = function (results, query) {
    var self = this;
    var dropdown = this._searchDropdown;
    var isDark = this._mode === 'neural';

    if (results.length === 0) {
      dropdown.innerHTML = '<div style="padding:10px 14px;color:' + (isDark ? '#64748b' : '#999') + ';font-size:12px;">\u672a\u627e\u5230\u5339\u914d\u7ed3\u679c</div>';
      dropdown.style.display = 'block';
      return;
    }

    dropdown.innerHTML = '';
    var nameColor = isDark ? '#e2e8f0' : '#333';
    var typeColor = isDark ? '#64748b' : '#999';
    var hoverBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
    var highlightColor = isDark ? '#60a5fa' : '#2563eb';

    results.slice(0, 10).forEach(function (node) {
      var item = document.createElement('div');
      item.style.cssText = [
        'padding: 8px 14px',
        'cursor: pointer',
        'display: flex',
        'align-items: center',
        'gap: 8px',
        'transition: background 0.15s',
      ].join(';');

      var color = NODE_COLORS[node.type] || '#666';
      var typeLabel = NODE_TYPE_LABELS[node.type] || node.type;

      var nameHtml = node.name.replace(
        new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'),
        '<span style="color:' + highlightColor + ';font-weight:600;">$1</span>'
      );

      item.innerHTML =
        '<span style="width:8px;height:8px;border-radius:50%;background:' + color + ';flex-shrink:0;"></span>' +
        '<span style="color:' + nameColor + ';font-size:12px;flex:1;">' + nameHtml + '</span>' +
        '<span style="color:' + typeColor + ';font-size:11px;">' + typeLabel + '</span>';

      item.addEventListener('mouseenter', function () {
        this.style.background = hoverBg;
      });
      item.addEventListener('mouseleave', function () {
        this.style.background = 'transparent';
      });
      item.addEventListener('click', function () {
        self.focusNode(node.id);
        self._nodes.forEach(function (n) { n._searched = false; n._searchPulse = 0; });
        node._searched = true;
        node._searchPulse = 0;
        dropdown.style.display = 'none';
        self._searchInput.blur();
      });

      dropdown.appendChild(item);
    });

    dropdown.style.display = 'block';
  };

  KnowledgeGraph.prototype._clearSearchHighlight = function () {
    this._nodes.forEach(function (n) {
      n._searched = false;
      n._searchPulse = 0;
    });
  };

  /* --------------------------------------------------------------------------
   * 图例
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._createLegend = function () {
    var self = this;
    var legend = document.createElement('div');
    legend.className = 'kg-legend';
    legend.style.cssText = [
      'position: absolute',
      'bottom: 12px', 'left: 12px',
      'background: rgba(10, 10, 15, 0.8)',
      'backdrop-filter: blur(4px)',
      'border: 1px solid rgba(255,255,255,0.06)',
      'border-radius: 8px',
      'padding: 8px 12px',
      'z-index: 500',
      'font-size: 11px',
      'transition: all 0.3s ease',
    ].join(';');

    var title = document.createElement('div');
    title.className = 'kg-legend-title';
    title.style.cssText = 'color:#64748b;font-size:10px;margin-bottom:6px;font-weight:600;transition: color 0.3s ease;';
    title.textContent = '\u8282\u70b9\u7c7b\u578b';
    legend.appendChild(title);

    var grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;';

    Object.keys(NODE_TYPE_LABELS).forEach(function (type) {
      if (type === 'custom') return;
      var item = document.createElement('div');
      item.style.cssText = 'display:flex;align-items:center;gap:6px;cursor:pointer;padding:2px 0;transition:opacity 0.15s;';
      item.innerHTML =
        '<span style="width:8px;height:8px;border-radius:50%;background:' + NODE_COLORS[type] + ';flex-shrink:0;"></span>' +
        '<span class="kg-legend-label" style="color:#94a3b8;transition: color 0.3s ease;">' + NODE_TYPE_LABELS[type] + '</span>';

      item.addEventListener('click', function () {
        self._highlightByType(type);
      });
      item.addEventListener('mouseenter', function () {
        this.style.opacity = '0.7';
      });
      item.addEventListener('mouseleave', function () {
        this.style.opacity = '1';
      });

      grid.appendChild(item);
    });

    legend.appendChild(grid);
    this._container.appendChild(legend);
  };

  KnowledgeGraph.prototype._highlightByType = function (type) {
    var self = this;
    this._highlightPathIds = [];

    var typeHighlightIds = new Set();
    this._nodes.forEach(function (n) {
      if (n.type === type) typeHighlightIds.add(n.id);
    });

    // 使用独立的 _typeHighlightIds 避免与诊断高亮冲突
    this._typeHighlightIds = typeHighlightIds;

    if (this._typeHighlightTimer) clearTimeout(this._typeHighlightTimer);
    this._typeHighlightTimer = setTimeout(function () {
      self._typeHighlightIds = null;
      self._typeHighlightTimer = null;
    }, 3000);
  };

  /* --------------------------------------------------------------------------
   * 模式切换器
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._createModeSwitcher = function () {
    var self = this;
    var switcher = document.createElement('div');
    switcher.className = 'kg-mode-switcher';
    switcher.style.cssText = [
      'position: absolute',
      'top: 52px',
      'right: 12px',
      'display: flex',
      'gap: 4px',
      'z-index: 500',
    ].join(';');

    var neuralBtn = document.createElement('button');
    neuralBtn.className = 'kg-mode-btn kg-mode-active kg-mode-neural';
    neuralBtn.setAttribute('data-mode', 'neural');
    neuralBtn.textContent = '\uD83E\uDDE0 \u795e\u7ecf\u7f51\u7edc';

    var mindmapBtn = document.createElement('button');
    mindmapBtn.className = 'kg-mode-btn kg-mode-mindmap';
    mindmapBtn.setAttribute('data-mode', 'mindmap');
    mindmapBtn.textContent = '\uD83D\uDCC2 \u601d\u7ef4\u5bfc\u56fe';

    switcher.appendChild(neuralBtn);
    switcher.appendChild(mindmapBtn);
    this._container.appendChild(switcher);
    this._modeSwitcher = switcher;

    // 创建样式
    this._modeStyleEl = document.createElement('style');
    this._modeStyleEl.textContent = this._getModeSwitcherCSS();
    document.head.appendChild(this._modeStyleEl);

    // 绑定事件
    neuralBtn.addEventListener('click', function () {
      self.switchMode('neural');
    });
    mindmapBtn.addEventListener('click', function () {
      self.switchMode('mindmap');
    });
  };

  KnowledgeGraph.prototype._getModeSwitcherCSS = function () {
    return [
      '.kg-mode-btn {',
      '  padding: 4px 10px;',
      '  font-size: 11px;',
      '  border-radius: 12px;',
      '  border: 1px solid rgba(128,128,128,0.3);',
      '  background: transparent;',
      '  color: #999;',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '  font-family: inherit;',
      '  white-space: nowrap;',
      '}',
      '.kg-mode-btn:hover { background: rgba(128,128,128,0.1); }',
      '.kg-mode-btn.kg-mode-active.kg-mode-neural {',
      '  background: rgba(100,150,255,0.15);',
      '  color: #6496ff;',
      '  border-color: rgba(100,150,255,0.4);',
      '}',
      '.kg-mode-btn.kg-mode-active.kg-mode-mindmap {',
      '  background: rgba(80,180,120,0.15);',
      '  color: #50b478;',
      '  border-color: rgba(80,180,120,0.4);',
      '}',
      '.kg-mode-switcher.kg-switcher-light .kg-mode-btn {',
      '  border-color: rgba(0,0,0,0.12);',
      '  color: #888;',
      '}',
      '.kg-mode-switcher.kg-switcher-light .kg-mode-btn:hover {',
      '  background: rgba(0,0,0,0.04);',
      '}',
      '.kg-mode-switcher.kg-switcher-light .kg-mode-btn.kg-mode-active.kg-mode-neural {',
      '  background: rgba(100,150,255,0.1);',
      '  color: #4a7ae0;',
      '  border-color: rgba(100,150,255,0.3);',
      '}',
      '.kg-mode-switcher.kg-switcher-light .kg-mode-btn.kg-mode-active.kg-mode-mindmap {',
      '  background: rgba(80,180,120,0.1);',
      '  color: #3a9a60;',
      '  border-color: rgba(80,180,120,0.3);',
      '}',
    ].join('\n');
  };

  KnowledgeGraph.prototype._updateModeSwitcherUI = function (mode) {
    var self = this;
    if (!this._modeSwitcher) return;

    var buttons = this._modeSwitcher.querySelectorAll('.kg-mode-btn');
    buttons.forEach(function (btn) {
      var m = btn.getAttribute('data-mode');
      if (m === mode) {
        btn.classList.add('kg-mode-active');
      } else {
        btn.classList.remove('kg-mode-active');
      }
    });
  };

  KnowledgeGraph.prototype._updateUIForMode = function (mode) {
    var isDark = mode === 'neural';

    if (this._modeSwitcher) {
      if (isDark) {
        this._modeSwitcher.classList.remove('kg-switcher-light');
      } else {
        this._modeSwitcher.classList.add('kg-switcher-light');
      }
    }

    if (this._searchInput) {
      this._searchInput.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
      this._searchInput.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)';
      this._searchInput.style.color = isDark ? '#fff' : '#333';
    }

    if (this._searchDropdown) {
      this._searchDropdown.style.background = isDark ? 'rgba(20, 20, 30, 0.97)' : 'rgba(255,255,255,0.97)';
      this._searchDropdown.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      this._searchDropdown.style.boxShadow = isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.1)';
    }

    if (this._tooltip) {
      this._tooltip.style.background = isDark ? 'rgba(20, 20, 30, 0.95)' : 'rgba(255,255,255,0.97)';
      this._tooltip.style.borderColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
      this._tooltip.style.color = isDark ? '#e2e8f0' : '#333';
      this._tooltip.style.boxShadow = isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.1)';
    }

    if (this._contextMenu) {
      this._contextMenu.style.background = isDark ? 'rgba(20, 20, 30, 0.97)' : 'rgba(255,255,255,0.97)';
      this._contextMenu.style.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      this._contextMenu.style.boxShadow = isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.1)';
    }

    // 图例
    var legend = this._container.querySelector('.kg-legend');
    if (legend) {
      if (isDark) {
        legend.style.background = 'rgba(10, 10, 15, 0.8)';
        legend.style.borderColor = 'rgba(255,255,255,0.06)';
        legend.style.boxShadow = 'none';
      } else {
        legend.style.background = 'rgba(255,255,255,0.9)';
        legend.style.borderColor = 'rgba(0,0,0,0.06)';
        legend.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
      }
    }
  };

  /* --------------------------------------------------------------------------
   * 模式切换
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype.switchMode = function (mode) {
    if (mode === this._mode) return;
    var oldMode = this._mode;
    this._mode = mode;

    // 不启用自动旋转（会导致闪烁）
    this._camera.autoRotate = false;

    // 重新布局
    if (mode === 'neural') {
      this._layoutNeural();
    } else {
      this._buildHierarchy();
      this._layoutMindmap();
    }

    // 重新初始化粒子
    if (mode === 'neural') {
      this._initParticles();
    } else {
      this._edgeParticles = [];
    }

    // 更新背景
    this._container.style.transition = 'background 0.8s ease';
    this._container.style.background = mode === 'neural' ? '#0a0a0f' : '#f5f6f8';

    // 更新UI
    this._updateModeSwitcherUI(mode);
    this._updateUIForMode(mode);

    // 清除星空缓存
    this._stars = null;
    this._bgCacheCanvas = null; // 清除背景缓存

    this._emit('modeSwitch', { from: oldMode, to: mode });
  };

  /* --------------------------------------------------------------------------
   * 窗口大小变化
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._onResize = function () {
    var dpr = window.devicePixelRatio || 1;
    this._width = this._container.clientWidth;
    this._height = this._container.clientHeight;
    this._canvas.width = this._width * dpr;
    this._canvas.height = this._height * dpr;
    this._canvas.style.width = this._width + 'px';
    this._canvas.style.height = this._height + 'px';

    // 重建星空
    this._stars = null;

    // 思维导图模式重新布局
    if (this._mode === 'mindmap') {
      this._layoutMindmap();
    }
  };

  /* --------------------------------------------------------------------------
   * 外部事件监听
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype._listenExternalEvents = function () {
    var self = this;

    this._onDiagnosisResult = function (e) {
      if (e.detail) self.showDiagnosisResult(e.detail);
    };
    this._onFocusNode = function (e) {
      if (e.detail && e.detail.nodeId) self.focusNode(e.detail.nodeId);
    };
    this._onHighlightPath = function (e) {
      if (e.detail && e.detail.nodeIds) self.highlightPath(e.detail.nodeIds);
    };

    window.addEventListener('tcm:diagnosis-result', this._onDiagnosisResult);
    window.addEventListener('tcm:focus-node', this._onFocusNode);
    window.addEventListener('tcm:highlight-path', this._onHighlightPath);
  };

  /* --------------------------------------------------------------------------
   * 公共 API
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype.focusNode = function (nodeId) {
    var node = this._nodeMap[nodeId];
    if (!node) {
      console.warn('[TCM_KnowledgeGraph] \u8282\u70b9\u4e0d\u5b58\u5728:', nodeId);
      return;
    }

    // 调整相机使节点居中
    this._camera.panX = -node.x3d;
    this._camera.panY = -node.y3d;
    this._camera.zoom = 1.5;

    // 搜索脉冲
    this._clearSearchHighlight();
    node._searched = true;
    node._searchPulse = 0;

    // 暂停自动旋转（聚焦节点时）
      this._camera.autoRotate = false;
    clearTimeout(this._autoRotateTimer);

    this._emit('focusNode', node);
  };

  KnowledgeGraph.prototype.expandNode = function (nodeId) {
    var node = this._nodeMap[nodeId];
    if (!node) return;

    if (this._mode === 'mindmap') {
      if (node._treeCollapsed) {
        node._treeCollapsed = false;
        this._layoutMindmap();
      }
    }

    // 搜索脉冲
    this._clearSearchHighlight();
    node._searched = true;
    node._searchPulse = 0;

    this._emit('nodeExpand', node);
  };

  KnowledgeGraph.prototype.highlightPath = function (nodeIds) {
    var self = this;
    this._highlightPathIds = nodeIds || [];

    clearTimeout(this._pathHighlightTimer);
    this._pathHighlightTimer = setTimeout(function () {
      self._highlightPathIds = [];
    }, 5000);

    this._emit('highlightPath', nodeIds);
  };

  KnowledgeGraph.prototype.showDiagnosisResult = function (data) {
    var self = this;
    var highlightIds = new Set();

    if (data) {
      if (data.symptoms) data.symptoms.forEach(function (id) { highlightIds.add(id); });
      if (data.syndrome) highlightIds.add(data.syndrome);
      if (data.formula) highlightIds.add(data.formula);
      if (data.herbs) data.herbs.forEach(function (id) { highlightIds.add(id); });
      if (data.acupoints) data.acupoints.forEach(function (id) { highlightIds.add(id); });
    }

    this._diagnosisHighlightIds = highlightIds;

    // 聚焦到相关节点区域
    if (highlightIds.size > 0) {
      var cx = 0, cy = 0, cz = 0, count = 0;
      this._nodes.forEach(function (n) {
        if (highlightIds.has(n.id)) {
          cx += n.x3d; cy += n.y3d; cz += n.z3d; count++;
        }
      });
      if (count > 0) {
        this._camera.panX = -cx / count;
        this._camera.panY = -cy / count;
        this._camera.zoom = 1.3;
      }
    }

    this._emit('showDiagnosisResult', data);
  };

  KnowledgeGraph.prototype.searchNodes = function (query) {
    if (!query || query.trim().length === 0) return [];

    var q = query.trim().toLowerCase();
    var results = [];

    this._nodes.forEach(function (n) {
      var nameMatch = n.name.toLowerCase().indexOf(q) !== -1;
      var descMatch = n.description && n.description.toLowerCase().indexOf(q) !== -1;
      var propMatch = n.properties && n.properties.toLowerCase().indexOf(q) !== -1;
      var codeMatch = n.code && n.code.toLowerCase().indexOf(q) !== -1;

      if (nameMatch || descMatch || propMatch || codeMatch) {
        results.push(n);
      }
    });

    results.sort(function (a, b) {
      var aExact = a.name.toLowerCase() === q ? 0 : 1;
      var bExact = b.name.toLowerCase() === q ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      var aStarts = a.name.toLowerCase().indexOf(q) === 0 ? 0 : 1;
      var bStarts = b.name.toLowerCase().indexOf(q) === 0 ? 0 : 1;
      return aStarts - bStarts;
    });

    this._searchResults = results;
    this._emit('searchNodes', { query: query, results: results });
    return results;
  };

  KnowledgeGraph.prototype.addCustomNode = function (data) {
    var self = this;
    this._customCount++;

    var id = 'CUSTOM_' + Date.now() + '_' + this._customCount;
    var type = data.type || 'custom';
    var size = NODE_SIZES[type] || NODE_SIZES.custom;

    var x3d, y3d, z3d;
    if (data.relateTo && this._nodeMap[data.relateTo]) {
      var related = this._nodeMap[data.relateTo];
      x3d = related.x3d + (Math.random() - 0.5) * 150;
      y3d = related.y3d + (Math.random() - 0.5) * 150;
      z3d = related.z3d + (Math.random() - 0.5) * 50;
    } else {
      x3d = (Math.random() - 0.5) * 200;
      y3d = (Math.random() - 0.5) * 200;
      z3d = (Math.random() - 0.5) * 100;
    }

    var node = {
      id:          id,
      name:        data.name,
      type:        type,
      description: data.description || '',
      category:    '',
      properties:  '',
      code:        '',
      location:    '',
      functions:   '',
      key_point:   '',
      author:      '',
      dynasty:     '',
      english_name: '',
      pinyin:      '',
      english:     '',
      formula_id:  null,
      six_meridian: null,
      meridians:   [],
      x3d: x3d, y3d: y3d, z3d: z3d,
      vx: 0, vy: 0, vz: 0,
      r: size.r,
      fontSize: size.fontSize,
      _floatPhase: Math.random() * Math.PI * 2,
      _floatSpeedX: 0.8 + Math.random() * 2.0,
        _floatSpeedY: 0.8 + Math.random() * 2.0,
      _floatX: 0,
      _floatY: 0,
      _projected: null,
      _dragging: false,
      _searched: false,
      _searchPulse: 0,
      _treeLevel: 1,
      _treeChildren: [],
      _treeParent: data.relateTo ? this._nodeMap[data.relateTo] : null,
      _treeCollapsed: false,
      _raw: { id: id, name: data.name, type: type, description: data.description || '' },
    };

    this._nodes.push(node);
    this._nodeMap[id] = node;

    if (data.relateTo && this._nodeMap[data.relateTo]) {
      var parent = this._nodeMap[data.relateTo];
      parent._treeChildren.push(node);

      this._edges.push({
        _sourceId: id,
        _targetId: data.relateTo,
        relation: 'custom',
        _raw: { source: id, target: data.relateTo, type: 'custom' },
      });
    }

    // 重新构建层级和布局
    this._buildHierarchy();
    if (this._mode === 'neural') {
      this._layoutNeural();
    } else {
      this._layoutMindmap();
    }
    this._initParticles();

    setTimeout(function () {
      self.focusNode(id);
    }, 100);

    this._emit('addCustomNode', node);
    return node;
  };

  KnowledgeGraph.prototype.resetView = function () {
    this._camera.rotX = 0.3;
    this._camera.rotY = 0;
    this._camera.rotZ = 0;
    this._camera.zoom = 1;
    this._camera.panX = 0;
    this._camera.panY = 0;
    this._camera.autoRotate = false;

    this._clearSearchHighlight();
    this._highlightPathIds = [];
    this._diagnosisHighlightIds = null;
    this._selectedNode = null;

    this._emit('resetView');
  };

  KnowledgeGraph.prototype.setStandbyMode = function () {
    this._standbyMode = true;
  };

  KnowledgeGraph.prototype.dispose = function () {
    if (this._animFrameId) {
      cancelAnimationFrame(this._animFrameId);
      this._animFrameId = null;
    }

    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }

    window.removeEventListener('tcm:diagnosis-result', this._onDiagnosisResult);
    window.removeEventListener('tcm:focus-node', this._onFocusNode);
    window.removeEventListener('tcm:highlight-path', this._onHighlightPath);

    if (this._onKeydown) {
      document.removeEventListener('keydown', this._onKeydown);
    }

    if (this._canvas && this._canvas.parentNode) {
      this._canvas.parentNode.removeChild(this._canvas);
    }
    if (this._tooltip && this._tooltip.parentNode) {
      this._tooltip.parentNode.removeChild(this._tooltip);
    }
    if (this._contextMenu && this._contextMenu.parentNode) {
      this._contextMenu.parentNode.removeChild(this._contextMenu);
    }
    if (this._searchInput && this._searchInput.parentNode) {
      this._searchInput.parentNode.removeChild(this._searchInput.parentNode);
    }
    if (this._modeSwitcher && this._modeSwitcher.parentNode) {
      this._modeSwitcher.parentNode.removeChild(this._modeSwitcher);
    }
    if (this._modeStyleEl && this._modeStyleEl.parentNode) {
      this._modeStyleEl.parentNode.removeChild(this._modeStyleEl);
    }

    this._nodes = [];
    this._edges = [];
    this._nodeMap = {};
    this._rawData = null;
    this._edgeParticles = [];
    this._stars = null;

    this._emit('dispose');
  };

  /* --------------------------------------------------------------------------
   * 事件系统
   * -------------------------------------------------------------------------- */

  KnowledgeGraph.prototype.on = function (event, callback) {
    if (!this._listeners[event]) {
      this._listeners[event] = [];
    }
    this._listeners[event].push(callback);
    return this;
  };

  KnowledgeGraph.prototype.off = function (event, callback) {
    if (!this._listeners[event]) return;
    if (!callback) {
      delete this._listeners[event];
    } else {
      this._listeners[event] = this._listeners[event].filter(function (fn) {
        return fn !== callback;
      });
    }
    return this;
  };

  KnowledgeGraph.prototype._emit = function (event, data) {
    if (!this._listeners[event]) return;
    this._listeners[event].forEach(function (fn) {
      try { fn(data); } catch (e) { console.error('[TCM_KnowledgeGraph] \u4e8b\u4ef6\u56de\u8c03\u9519\u8bef:', e); }
    });
  };

  /* =========================================================================
   * 暴露全局接口
   * ========================================================================= */

  var instance = new KnowledgeGraph();

  global.TCM_KnowledgeGraph = {
    init: function (container, options) {
      instance.init(container, options);
      return this;
    },

    focusNode: function (nodeId) {
      instance.focusNode(nodeId);
      return this;
    },

    expandNode: function (nodeId) {
      instance.expandNode(nodeId);
      return this;
    },

    highlightPath: function (nodeIds) {
      instance.highlightPath(nodeIds);
      return this;
    },

    showDiagnosisResult: function (data) {
      instance.showDiagnosisResult(data);
      return this;
    },

    searchNodes: function (query) {
      return instance.searchNodes(query);
    },

    addCustomNode: function (data) {
      return instance.addCustomNode(data);
    },

    resetView: function () {
      instance.resetView();
      return this;
    },

    setStandbyMode: function () {
      instance.setStandbyMode();
      return this;
    },

    dispose: function () {
      instance.dispose();
      return this;
    },

    on: function (event, callback) {
      instance.on(event, callback);
      return this;
    },

    off: function (event, callback) {
      instance.off(event, callback);
      return this;
    },

    _getInstance: function () {
      return instance;
    },
  };

})(window);
