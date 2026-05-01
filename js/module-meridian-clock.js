/* ==========================================================================
 * 子午流注 · 经络当令时钟模块
 * TCM_MeridianClock
 * ========================================================================== */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * 十二时辰经络数据
   * -------------------------------------------------------------------------- */
  var MERIDIAN_DATA = [
    {
      shichen: '子时', branch: '子', time: '23:00-01:00', hour: 23,
      meridian: '胆经', fullName: '足少阳胆经',
      color: '#4fc3f7',
      points: ['风池', '肩井', '环跳', '阳陵泉', '悬钟', '足临泣', '侠溪'],
      indications: ['偏头痛', '口苦', '目眩', '胁痛', '失眠', '惊悸'],
      treatment: '子时为胆经当令，宜疏肝利胆、安神定志。可针刺风池、阳陵泉，用泻法清胆热；艾灸足临泣温胆通络。失眠者可按揉涌泉穴引火归元。',
      health: '子时宜入睡，养胆气。切忌熬夜，否则胆气虚损，出现决策力下降、面色萎黄。睡前可饮温牛奶，温水泡脚。',
      dongPoints: ['木斗穴', '木枝穴', '九里穴', '中九里穴']
    },
    {
      shichen: '丑时', branch: '丑', time: '01:00-03:00', hour: 1,
      meridian: '肝经', fullName: '足厥阴肝经',
      color: '#66bb6a',
      points: ['太冲', '行间', '期门', '曲泉', '蠡沟', '中都'],
      indications: ['胁痛', '头痛', '眩晕', '月经不调', '易怒', '目赤'],
      treatment: '丑时肝经当令，宜疏肝理气、养血柔肝。太冲为肝经原穴，平肝潜阳要穴；配合三阴交调经养血。肝郁化火者加行间泻热。',
      health: '丑时熟睡养肝血。此时应深度睡眠，让血液回流肝脏解毒。长期丑时未睡者易生肝火，出现口苦咽干、急躁易怒。',
      dongPoints: ['火主穴', '火硬穴', '火昌穴', '木黄穴']
    },
    {
      shichen: '寅时', branch: '寅', time: '03:00-05:00', hour: 3,
      meridian: '肺经', fullName: '手太阴肺经',
      color: '#ef5350',
      points: ['太渊', '列缺', '尺泽', '孔最', '鱼际', '少商', '中府'],
      indications: ['咳嗽', '气喘', '胸闷', '咽喉肿痛', '鼻塞', '皮肤问题'],
      treatment: '寅时肺经当令，宜宣肺止咳、益气固表。太渊为肺经原穴，补肺益气；列缺通任脉，治咳嗽咽喉痛。肺气虚者可艾灸肺俞、膏肓。',
      health: '寅时肺经分配气血，深度睡眠中完成。此时若醒多为肺气不足，可练习深呼吸。有肺疾者此时症状易加重。',
      dongPoints: ['重子穴', '重仙穴', '大白穴', '灵骨穴']
    },
    {
      shichen: '卯时', branch: '卯', time: '05:00-07:00', hour: 5,
      meridian: '大肠经', fullName: '手阳明大肠经',
      color: '#ffa726',
      points: ['合谷', '曲池', '迎香', '偏历', '温溜', '手三里', '肩髃'],
      indications: ['便秘', '腹泻', '牙痛', '咽喉肿痛', '鼻衄', '发热'],
      treatment: '卯时大肠经当令，宜通腑泄热、润肠通便。合谷为大肠经原穴，镇痛要穴；曲池清热疏风；迎香通鼻窍。便秘者可按揉天枢、支沟。',
      health: '卯时宜排便排毒，此时大肠蠕动最旺。晨起饮一杯温水，配合腹部顺时针按摩，养成定时排便习惯。',
      dongPoints: ['其门穴', '其正穴', '四花上穴', '四花中穴']
    },
    {
      shichen: '辰时', branch: '辰', time: '07:00-09:00', hour: 7,
      meridian: '胃经', fullName: '足阳明胃经',
      color: '#ffca28',
      points: ['足三里', '天枢', '梁丘', '犊鼻', '丰隆', '内庭', '下关'],
      indications: ['胃痛', '腹胀', '呕吐', '面瘫', '牙痛', '下肢痿痹'],
      treatment: '辰时胃经当令，宜健脾和胃、降逆止呕。足三里为胃经合穴，补脾胃第一要穴；天枢调理肠胃；丰隆化痰要穴。胃寒者可艾灸中脘、足三里。',
      health: '辰时必须吃早餐，此时胃经最旺，消化吸收最好。不吃早餐易致胃病、胆结石。早餐宜温热，忌生冷。',
      dongPoints: ['土胃穴', '土昌穴', '门金穴']
    },
    {
      shichen: '巳时', branch: '巳', time: '09:00-11:00', hour: 9,
      meridian: '脾经', fullName: '足太阴脾经',
      color: '#ab47bc',
      points: ['三阴交', '血海', '阴陵泉', '太白', '公孙', '地机'],
      indications: ['腹胀', '便溏', '水肿', '月经不调', '乏力', '食欲不振'],
      treatment: '巳时脾经当令，宜健脾益气、运化水湿。三阴交为肝脾肾三经交会，妇科要穴；血海理血调经；阴陵泉健脾利湿。脾虚者可艾灸脾俞、中脘。',
      health: '巳时脾经运化水谷精微，工作效率最高。此时宜专注工作学习，适当饮水。过度思虑伤脾，应保持心情舒畅。',
      dongPoints: ['脾肿穴', '火枝穴', '妇科穴']
    },
    {
      shichen: '午时', branch: '午', time: '11:00-13:00', hour: 11,
      meridian: '心经', fullName: '手少阴心经',
      color: '#e53935',
      points: ['神门', '少海', '通里', '阴郄', '极泉', '少府'],
      indications: ['心悸', '失眠', '健忘', '心痛', '口舌生疮', '烦躁'],
      treatment: '午时心经当令，宜养心安神、清心泻火。神门为心经原穴，安神定悸要穴；少海清心火；通里通心络。心火旺者可针刺少府、少冲放血。',
      health: '午时宜小憩片刻（午睡），养心神。午睡不宜超过30分钟，否则影响夜间睡眠。饭后百步走有助脾胃运化。',
      dongPoints: ['心门穴', '心灵穴']
    },
    {
      shichen: '未时', branch: '未', time: '13:00-15:00', hour: 13,
      meridian: '小肠经', fullName: '手太阳小肠经',
      color: '#ff7043',
      points: ['后溪', '天宗', '听宫', '小海', '腕骨', '支正'],
      indications: ['肩背痛', '耳鸣', '耳聋', '目赤', '腹痛', '落枕'],
      treatment: '未时小肠经当令，宜清热化湿、通络止痛。后溪为八脉交会穴通督脉，治颈肩腰背痛；天宗治肩背痛；听宫聪耳。落枕可取后溪、天宗。',
      health: '未时小肠分清泌浊，午餐后食物开始被小肠吸收。此时宜适量活动，促进消化。避免剧烈运动。',
      dongPoints: ['肠门穴', '肝门穴']
    },
    {
      shichen: '申时', branch: '申', time: '15:00-17:00', hour: 15,
      meridian: '膀胱经', fullName: '足太阳膀胱经',
      color: '#5c6bc0',
      points: ['委中', '承山', '昆仑', '睛明', '攒竹', '风门', '肾俞', '至阴'],
      indications: ['腰背痛', '头痛', '目疾', '下肢后侧痛', '遗尿', '鼻塞'],
      treatment: '申时膀胱经当令，宜通阳化气、舒筋活络。委中为四总穴之一，腰背委中求；承山治小腿抽筋；睛明治目疾。腰痛可取委中、肾俞、昆仑。',
      health: '申时人体代谢最旺，适合运动锻炼、学习记忆。膀胱经为人体最长经络，多喝水有助于排毒。此时工作效率第二高峰。',
      dongPoints: ['正筋穴', '正宗穴', '搏球穴']
    },
    {
      shichen: '酉时', branch: '酉', time: '17:00-19:00', hour: 17,
      meridian: '肾经', fullName: '足少阴肾经',
      color: '#26a69a',
      points: ['涌泉', '太溪', '照海', '复溜', '阴谷', '俞府'],
      indications: ['腰膝酸软', '耳鸣', '遗精', '水肿', '咽喉干', '足跟痛'],
      treatment: '酉时肾经当令，宜补肾固精、滋阴降火。太溪为肾经原穴，补肾第一要穴；涌泉为肾经井穴，引火归元、滋阴安神；照海通阴跷脉。肾虚者可艾灸命门、关元。',
      health: '酉时肾经最旺，宜休息养肾。此时不宜过度劳累。晚餐宜清淡，七分饱。睡前可搓涌泉穴100次，有助睡眠和补肾。',
      dongPoints: ['水曲穴', '水相穴', '水仙穴']
    },
    {
      shichen: '戌时', branch: '戌', time: '19:00-21:00', hour: 19,
      meridian: '心包经', fullName: '手厥阴心包经',
      color: '#ec407a',
      points: ['内关', '大陵', '间使', '曲泽', '郄门', '劳宫'],
      indications: ['心悸', '胸闷', '胃痛', '呕吐', '失眠', '手心热'],
      treatment: '戌时心包经当令，宜宽胸理气、宁心安神。内关为心包经络穴，八脉交会穴通阴维脉，治心胸胃疾要穴；大陵治心悸；劳宫清心火。胸闷心悸可取内关、膻中。',
      health: '戌时宜放松心情，与家人交流。心包代心受邪，此时保持心情愉快可护心。可按揉内关穴缓解一天的疲劳。',
      dongPoints: ['妇科穴', '还巢穴']
    },
    {
      shichen: '亥时', branch: '亥', time: '21:00-23:00', hour: 21,
      meridian: '三焦经', fullName: '手少阳三焦经',
      color: '#78909c',
      points: ['外关', '支沟', '翳风', '阳池', '肩髎', '丝竹空'],
      indications: ['耳鸣', '耳聋', '偏头痛', '胁痛', '水肿', '目赤'],
      treatment: '亥时三焦经当令，宜通调三焦、疏利气机。外关为八脉交会穴通阳维脉，治头面五官疾患；支沟通便要穴；翳风聪耳。三焦不畅者可艾灸关元、气海。',
      health: '亥时百脉皆通，宜安眠养生。此时应准备入睡，泡脚放松。三焦通则百病不生，睡前可按揉外关、阳池穴。',
      dongPoints: ['消渴穴', '上消穴', '中消穴', '下消穴']
    }
  ];

  /* --------------------------------------------------------------------------
   * 北京时间（UTC+8），避免浏览器时区不一致
   * -------------------------------------------------------------------------- */
  function getBeijingTime() {
      var now = new Date();
      var utc = now.getTime() + now.getTimezoneOffset() * 60000;
      return new Date(utc + 8 * 3600000);
    }

  /* --------------------------------------------------------------------------
   * 主类
   * -------------------------------------------------------------------------- */
  function MeridianClock(container) {
    this._container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this._container) return;

    this._data = MERIDIAN_DATA;
    this._hoveredIndex = -1;
    this._isDark = true;
    this._canvas = null;
    this._ctx = null;
    this._tooltip = null;
    this._animFrame = null;
    this._currentTime = getBeijingTime();

    this._init();
  }

  /* --------------------------------------------------------------------------
   * 初始化
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._init = function () {
    var self = this;

    // 容器
    this._container.style.position = 'relative';
    this._container.style.overflow = 'hidden';

    // Canvas
    this._canvas = document.createElement('canvas');
    this._canvas.style.display = 'block';
    this._canvas.style.width = '100%';
    this._canvas.style.height = '100%';
    this._container.appendChild(this._canvas);

    this._ctx = this._canvas.getContext('2d');

    // 缩放
    this._scale = 1.0;
    this._minScale = 0.3;
    this._maxScale = 2.5;

    // 缩放控制按钮
    this._zoomBar = document.createElement('div');
    this._zoomBar.style.cssText = 'position:absolute;bottom:12px;right:12px;z-index:50;display:flex;gap:6px;align-items:center;';
    this._zoomBar.innerHTML = '<button class="mc-zoom-btn" data-action="out" style="width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.5);color:#fff;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;">−</button>'
      + '<span class="mc-zoom-label" style="color:rgba(255,255,255,0.6);font-size:11px;min-width:36px;text-align:center;">100%</span>'
      + '<button class="mc-zoom-btn" data-action="in" style="width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.5);color:#fff;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;">+</button>'
      + '<button class="mc-zoom-btn" data-action="reset" style="width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.5);color:#fff;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;">↺</button>';
    this._container.appendChild(this._zoomBar);

    // 缩放按钮事件
    this._zoomBar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      if (action === 'in') self._zoomBy(0.1);
      else if (action === 'out') self._zoomBy(-0.1);
      else if (action === 'reset') self._setScale(1.0);
    });

    // 鼠标滚轮缩放
    this._canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var delta = e.deltaY > 0 ? -0.08 : 0.08;
      self._zoomBy(delta);
    }, { passive: false });

    // Tooltip
    this._tooltip = document.createElement('div');
    this._tooltip.className = 'mc-tooltip';
    this._tooltip.style.cssText = [
      'position:absolute', 'pointer-events:none', 'opacity:0',
      'transition:opacity 0.2s', 'z-index:100', 'width:320px',
      'max-width:340px', 'max-height:70vh', 'overflow-y:auto',
      'font-size:13px', 'line-height:1.6', 'border-radius:12px',
      'padding:16px 18px', 'box-shadow:0 8px 32px rgba(0,0,0,0.4)',
      'border:1px solid rgba(255,255,255,0.08)'
    ].join(';');
    // Tooltip 挂载到 body，避免被容器 overflow:hidden 裁切
    document.body.appendChild(this._tooltip);

    // 事件
    this._canvas.addEventListener('mousemove', function (e) { self._onMouseMove(e); });
    this._canvas.addEventListener('mouseleave', function () { self._onMouseLeave(); });
    this._canvas.addEventListener('click', function (e) { self._onClick(e); });

    // 窗口缩放
    this._resizeObserver = new ResizeObserver(function () { self._resize(); });
    this._resizeObserver.observe(this._container);

    // 标签页重新激活时刷新
    this._visibilityHandler = function () {
      if (!document.hidden) self._resize();
    };
    document.addEventListener('visibilitychange', this._visibilityHandler);

    this._resize();
    // 延迟再次 resize（tab 可能初始隐藏）
    setTimeout(function () { self._resize(); }, 500);
    setTimeout(function () { self._resize(); }, 2000);
    this._startAnimation();
  };

  /* --------------------------------------------------------------------------
   * 尺寸
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._resize = function () {
    var dpr = window.devicePixelRatio || 1;
    var w, h;
    // 用容器自身尺寸
    var rect = this._container.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    // 如果容器尺寸不对，向上查找
    if (!w || w < 100 || !h || h < 100) {
      var parent = this._container.parentElement;
      while (parent) {
        var pr = parent.getBoundingClientRect();
        if (pr.width > 100 && pr.height > 100) {
          if (pr.width > w) w = pr.width;
          if (pr.height > h) h = pr.height;
          break;
        }
        parent = parent.parentElement;
      }
    }
    // 最终 fallback：使用视口尺寸
    if (!w || w < 100) w = window.innerWidth;
    if (!h || h < 100) h = window.innerHeight - 60;
    this._w = w;
    this._h = h;
    this._canvas.width = w * dpr;
    this._canvas.height = h * dpr;
    this._canvas.style.width = w + 'px';
    this._canvas.style.height = h + 'px';
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 始终居中
    this._cx = w / 2;
    this._cy = h / 2;
    this._radius = Math.min(w, h) * 0.32;
    this._dirty = true;
  };

  /* --------------------------------------------------------------------------
   * 动画循环
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._startAnimation = function () {
    var self = this;
    function loop() {
      self._draw();
      self._animFrame = requestAnimationFrame(loop);
    }
    loop();
    // 每秒强制刷新一次，确保时间实时更新（防止浏览器标签页不活跃时 rAF 被节流）
    this._timerInterval = setInterval(function () {
      self._dirty = true;
      self._draw();
    }, 1000);
  };

  MeridianClock.prototype.destroy = function () {
    if (this._animFrame) cancelAnimationFrame(this._animFrame);
    if (this._timerInterval) clearInterval(this._timerInterval);
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this._visibilityHandler) document.removeEventListener('visibilitychange', this._visibilityHandler);
    if (this._tooltip && this._tooltip.parentNode) this._tooltip.parentNode.removeChild(this._tooltip);
  };

  /* --------------------------------------------------------------------------
   * 缩放
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._zoomBy = function (delta) {
    this._setScale(this._scale + delta);
  };

  MeridianClock.prototype._setScale = function (s) {
    this._scale = Math.max(this._minScale, Math.min(this._maxScale, s));
    this._dirty = true;
    // 更新缩放标签
    var label = this._zoomBar.querySelector('.mc-zoom-label');
    if (label) label.textContent = Math.round(this._scale * 100) + '%';
  };

  /* --------------------------------------------------------------------------
   * 绘制 — 专业精致版
   * 设计理念：外圈经络名水平排列，内圈地支+时间沿径向但角度克制
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._draw = function () {
    var ctx = this._ctx;
    var cx = this._cx;
    var cy = this._cy;
    var R = this._radius * this._scale;
    var w = this._w;
    var h = this._h;
    var data = this._data;
    var now = getBeijingTime();
    var currentHour = now.getHours();
    var isDark = this._isDark;

    // 配色
    var bg = isDark ? '#0c1018' : '#f4f5f7';
    var textMuted = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.30)';
    var textSub = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.50)';
    var textMain = isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.80)';
    var lineMuted = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    var goldColor = isDark ? 'rgba(212,168,67,0.75)' : 'rgba(180,130,20,0.75)';

    // 背景
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 微妙径向渐变
    var bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
    bgGlow.addColorStop(0, isDark ? 'rgba(60,120,180,0.03)' : 'rgba(60,120,180,0.04)');
    bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    var sliceAngle = (Math.PI * 2) / 12;
    var startOffset = -Math.PI / 2;

    // 布局
    var innerR = R * 0.28;
    var outerR = R * 0.92;
    var meridianR = R * 0.78;  // 经络名圈
    var branchR = R * 0.58;    // 地支圈
    var timeR = R * 0.42;      // 时间圈

    // ── 绘制12个扇区 ──
    for (var i = 0; i < 12; i++) {
      var d = data[i];
      var a1 = startOffset + i * sliceAngle;
      var a2 = startOffset + (i + 1) * sliceAngle;
      var aMid = (a1 + a2) / 2;
      var isCurrent = (currentHour === d.hour) || (currentHour === (d.hour + 1) % 24);
      var isHovered = (this._hoveredIndex === i);

      // 扇区弧线（不填充，用弧线代替扇区背景）
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, a1 + 0.01, a2 - 0.01);
      ctx.strokeStyle = isCurrent ? d.color : (isHovered ? this._hexToRgba(d.color, 0.5) : lineMuted);
      ctx.lineWidth = isCurrent ? 2.5 : (isHovered ? 1.5 : 0.8);
      ctx.stroke();

      // 当前时辰：扇区弧线发光
      if (isCurrent) {
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, a1 + 0.01, a2 - 0.01);
        ctx.shadowColor = d.color;
        ctx.shadowBlur = 10;
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 内侧淡色填充
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a1) * innerR, cy + Math.sin(a1) * innerR);
        ctx.arc(cx, cy, outerR, a1, a2);
        ctx.arc(cx, cy, innerR, a2, a1, true);
        ctx.closePath();
        ctx.fillStyle = this._hexToRgba(d.color, 0.06);
        ctx.fill();
      }

      // ── 经络名称（外圈）— 始终水平 ──
      var mx2 = cx + Math.cos(aMid) * meridianR;
      var my2 = cy + Math.sin(aMid) * meridianR;
      ctx.save();
      ctx.translate(mx2, my2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var mSize = Math.max(12, R * 0.078);
      if (isCurrent) {
        ctx.font = '600 ' + (mSize + 2) + 'px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
        ctx.fillStyle = d.color;
      } else if (isHovered) {
        ctx.font = '500 ' + (mSize + 1) + 'px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
        ctx.fillStyle = d.color;
      } else {
        ctx.font = '400 ' + mSize + 'px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
        ctx.fillStyle = textSub;
      }
      ctx.fillText(d.meridian, 0, 0);
      ctx.restore();

      // ── 地支（中圈）— 始终水平，单字 ──
      var bx2 = cx + Math.cos(aMid) * branchR;
      var by2 = cy + Math.sin(aMid) * branchR;
      ctx.save();
      ctx.translate(bx2, by2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var bSize = Math.max(16, R * 0.1);
      ctx.font = '700 ' + (isCurrent ? bSize + 3 : bSize) + 'px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
      ctx.fillStyle = isCurrent ? d.color : textMain;
      ctx.fillText(d.branch, 0, 0);
      ctx.restore();

      // ── 时间（内圈）— 始终水平，简化格式 ──
      var tx2 = cx + Math.cos(aMid) * timeR;
      var ty2 = cy + Math.sin(aMid) * timeR;
      ctx.save();
      ctx.translate(tx2, ty2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var tSize = Math.max(9, R * 0.05);
      ctx.font = '400 ' + tSize + 'px "SF Mono","Menlo","Consolas",monospace';
      ctx.fillStyle = isCurrent ? this._hexToRgba(d.color, 0.65) : textMuted;
      var timeShort = d.hour.toString().padStart(2, '0') + '-' + ((d.hour + 2) % 24).toString().padStart(2, '0');
      ctx.fillText(timeShort, 0, 0);
      ctx.restore();

      // ── 当前时辰外圈指示点 ──
      if (isCurrent) {
        var dotX2 = cx + Math.cos(aMid) * (outerR + R * 0.03);
        var dotY2 = cy + Math.sin(aMid) * (outerR + R * 0.03);
        ctx.beginPath();
        ctx.arc(dotX2, dotY2, Math.max(3, R * 0.018), 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.fill();
      }

      // ── 刻度线（每个时辰边界） ──
      var lx1 = cx + Math.cos(a1) * (innerR + R * 0.02);
      var ly1 = cy + Math.sin(a1) * (innerR + R * 0.02);
      var lx2 = cx + Math.cos(a1) * (outerR - R * 0.01);
      var ly2 = cy + Math.sin(a1) * (outerR - R * 0.01);
      ctx.beginPath();
      ctx.moveTo(lx1, ly1);
      ctx.lineTo(lx2, ly2);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // ── 装饰圆环 ──
    [innerR, timeR - R * 0.05, (timeR + branchR) / 2, (branchR + meridianR) / 2, meridianR + R * 0.05, outerR].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });

    // ── 中心圆 ──
    var cGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, innerR);
    cGrad.addColorStop(0, isDark ? 'rgba(16,20,28,0.97)' : 'rgba(255,255,255,0.97)');
    cGrad.addColorStop(1, isDark ? 'rgba(12,16,24,0.92)' : 'rgba(244,245,247,0.92)');
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = cGrad;
    ctx.fill();
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // ── 中心文字 ──
    var titleSize = Math.max(15, R * 0.09);
    var subSize = Math.max(10, R * 0.06);
    var clockSize = Math.max(11, R * 0.065);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 标题
    ctx.font = '700 ' + titleSize + 'px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = textMain;
    ctx.fillText('子午流注', cx, cy - titleSize * 1.5);

    // 当前时辰
    var currentData = data[this._getCurrentIndex()];
    if (currentData) {
      ctx.font = '500 ' + subSize + 'px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
      ctx.fillStyle = currentData.color;
      ctx.fillText(currentData.shichen + ' · ' + currentData.meridian, cx, cy + subSize * 0.2);
    }

    // 实时时钟
    var hrs = now.getHours().toString().padStart(2, '0');
    var mins = now.getMinutes().toString().padStart(2, '0');
    var secs = now.getSeconds().toString().padStart(2, '0');
    var blink = now.getMilliseconds() < 500 ? ':' : ' ';
    ctx.font = '600 ' + clockSize + 'px "SF Mono","Menlo","Consolas",monospace';
    ctx.fillStyle = goldColor;
    ctx.fillText(hrs + blink + mins + blink + secs, cx, cy + subSize * 1.8);
  };

  /* --------------------------------------------------------------------------
   * 背景粒子
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._bgParticles = [];
  MeridianClock.prototype._drawBgParticles = function (ctx, w, h, now) {
    var isDark = this._isDark;
    if (this._bgParticles.length === 0) {
      for (var i = 0; i < 40; i++) {
        this._bgParticles.push({
          x: Math.random() * 2000,
          y: Math.random() * 2000,
          r: Math.random() * 1.5 + 0.5,
          speed: Math.random() * 0.3 + 0.1,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    var t = now.getTime() / 1000;
    for (var j = 0; j < this._bgParticles.length; j++) {
      var p = this._bgParticles[j];
      var alpha = (Math.sin(t * p.speed + p.phase) * 0.3 + 0.4);
      ctx.beginPath();
      ctx.arc(p.x % w, p.y % h, p.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(100,180,255,' + (alpha * 0.15).toFixed(3) + ')' : 'rgba(100,140,200,' + (alpha * 0.08).toFixed(3) + ')';
      ctx.fill();
    }
  };

  /* --------------------------------------------------------------------------
   * 获取当前时辰索引
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._getCurrentIndex = function () {
    var h = getBeijingTime().getHours();
    for (var i = 0; i < this._data.length; i++) {
      if (h === this._data[i].hour || h === (this._data[i].hour + 1) % 24) return i;
    }
    return 0;
  };

  /* --------------------------------------------------------------------------
   * 鼠标交互
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._hitTest = function (mx, my) {
    var dx = mx - this._cx;
    var dy = my - this._cy;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var R = this._radius * this._scale;
    if (dist < R * 0.3 || dist > R * 1.05) return -1;

    var angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    var sliceAngle = (Math.PI * 2) / 12;
    var index = Math.floor(angle / sliceAngle);
    return index >= 0 && index < 12 ? index : -1;
  };

  MeridianClock.prototype._onMouseMove = function (e) {
    var rect = this._canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left;
    var my = e.clientY - rect.top;
    var idx = this._hitTest(mx, my);

    if (idx !== this._hoveredIndex) {
      this._hoveredIndex = idx;
      this._canvas.style.cursor = idx >= 0 ? 'pointer' : 'default';
    }

    if (idx >= 0) {
      this._showTooltip(idx, e.clientX, e.clientY);
    } else {
      this._tooltip.style.opacity = '0';
    }
  };

  MeridianClock.prototype._onMouseLeave = function () {
    this._hoveredIndex = -1;
    this._tooltip.style.opacity = '0';
  };

  MeridianClock.prototype._onClick = function (e) {
    var rect = this._canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left;
    var my = e.clientY - rect.top;
    var idx = this._hitTest(mx, my);
    if (idx >= 0) {
      this._hoveredIndex = idx;
      this._showTooltip(idx, e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  /* --------------------------------------------------------------------------
   * Tooltip
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._showTooltip = function (idx, mx, my) {
    var d = this._data[idx];
    var isDark = this._isDark;
    var isCurrent = idx === this._getCurrentIndex();

    var html = '<div style="margin-bottom:8px">';
    html += '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + d.color + ';margin-right:6px;vertical-align:middle"></span>';
    html += '<span style="font-size:16px;font-weight:700;color:' + d.color + '">' + d.shichen + '</span>';
    html += '<span style="font-size:13px;color:' + (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)') + ';margin-left:8px">' + d.time + '</span>';
    if (isCurrent) html += '<span style="font-size:11px;background:' + d.color + ';color:#fff;padding:1px 6px;border-radius:8px;margin-left:6px">当令</span>';
    html += '</div>';

    html += '<div style="font-size:14px;font-weight:600;margin-bottom:6px;color:' + (isDark ? '#e2e8f0' : '#1a1a2e') + '">' + d.fullName + '</div>';

    // 主治
    html += '<div style="margin-bottom:8px">';
    html += '<div style="font-size:11px;font-weight:600;color:' + d.color + ';margin-bottom:3px;text-transform:uppercase;letter-spacing:1px">主治病症</div>';
    html += '<div style="display:flex;flex-wrap:wrap;gap:4px">';
    d.indications.forEach(function (s) {
      html += '<span style="font-size:12px;padding:2px 8px;border-radius:10px;background:' + (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)') + ';color:' + (isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)') + '">' + s + '</span>';
    });
    html += '</div></div>';

    // 常用穴位
    html += '<div style="margin-bottom:8px">';
    html += '<div style="font-size:11px;font-weight:600;color:' + d.color + ';margin-bottom:3px;text-transform:uppercase;letter-spacing:1px">常用穴位</div>';
    html += '<div style="display:flex;flex-wrap:wrap;gap:4px">';
    d.points.forEach(function (s) {
      html += '<span style="font-size:12px;padding:2px 8px;border-radius:10px;background:' + this._hexToRgba(d.color, 0.12) + ';color:' + d.color + '">' + s + '</span>';
    }.bind(this));
    html += '</div></div>';

    // 董氏奇穴
    if (d.dongPoints && d.dongPoints.length > 0) {
      html += '<div style="margin-bottom:8px">';
      html += '<div style="font-size:11px;font-weight:600;color:#ec407a;margin-bottom:3px;text-transform:uppercase;letter-spacing:1px">董氏奇穴</div>';
      html += '<div style="display:flex;flex-wrap:wrap;gap:4px">';
      d.dongPoints.forEach(function (s) {
        html += '<span style="font-size:12px;padding:2px 8px;border-radius:10px;background:rgba(236,64,122,0.1);color:#ec407a">' + s + '</span>';
      });
      html += '</div></div>';
    }

    // 针灸治疗
    html += '<div style="margin-bottom:8px">';
    html += '<div style="font-size:11px;font-weight:600;color:' + d.color + ';margin-bottom:3px;text-transform:uppercase;letter-spacing:1px">针灸治疗</div>';
    html += '<div style="font-size:12px;line-height:1.7;color:' + (isDark ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.65)') + '">' + d.treatment + '</div>';
    html += '</div>';

    // 养生建议
    html += '<div>';
    html += '<div style="font-size:11px;font-weight:600;color:#66bb6a;margin-bottom:3px;text-transform:uppercase;letter-spacing:1px">养生建议</div>';
    html += '<div style="font-size:12px;line-height:1.7;color:' + (isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)') + '">' + d.health + '</div>';
    html += '</div>';

    this._tooltip.innerHTML = html;
    this._tooltip.style.background = isDark ? 'rgba(18,22,30,0.96)' : 'rgba(255,255,255,0.97)';
    this._tooltip.style.color = isDark ? '#e2e8f0' : '#333';

    // 定位（使用视口坐标，tooltip 挂载在 body 上）
    var tw = this._tooltip.offsetWidth || 320;
    var th = this._tooltip.offsetHeight || 300;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var left = mx + 20;
    var top = my - 20;
    // 防止超出右边界
    if (left + tw > vw - 10) left = mx - tw - 20;
    // 防止超出左边界
    if (left < 10) left = 10;
    // 防止超出下边界
    if (top + th > vh - 10) top = vh - th - 10;
    // 防止超出上边界
    if (top < 10) top = 10;

    this._tooltip.style.left = left + 'px';
    this._tooltip.style.top = top + 'px';
    this._tooltip.style.position = 'fixed';
    this._tooltip.style.opacity = '1';
  };

  /* --------------------------------------------------------------------------
   * 工具
   * -------------------------------------------------------------------------- */
  MeridianClock.prototype._hexToRgba = function (hex, alpha) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  };

  MeridianClock.prototype.setDark = function (isDark) {
    this._isDark = isDark;
  };

  MeridianClock.prototype.refresh = function () {
    this._resize();
  };

  // 暴露到全局
  window.TCM_MeridianClock = MeridianClock;

})();
