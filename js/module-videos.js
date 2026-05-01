/**
 * 中医教学视频模块 (TCM Teaching Videos Module)
 * IIFE 模式，暴露 window.TCM_Videos
 * 优先引用倪海厦老师的教学视频，包含中药炮制、针灸操作、经络腧穴、方剂学、舌诊脉诊五大分类共26个视频
 */
;(function (global) {
  'use strict';

  /* ========== 视频分类数据库（倪海厦教学视频优先） ========== */
  var CATEGORIES = [
    {
      id: 'paozhi',
      name: '中药炮制',
      icon: '\uD83E\uDDEA',
      videos: [
        {
          title: '倪海厦老师【人纪大合集】字幕完整版——神农本草经篇',
          category: '中药炮制',
          description: '倪海厦人纪全套课程合集，神农本草经部分系统讲解中药材性味归经与炮制方法',
          duration: '10527:49',
          bvid: 'BV1Eb421Y7Cz'
        },
        {
          title: '倪海厦【人纪】视频讲座完整版——神农本草经中药炮制',
          category: '中药炮制',
          description: '倪海厦人纪完整版，神农本草经篇系统讲解中药材的炮制与配伍',
          duration: '10311:29',
          bvid: 'BV1DW421R7py'
        },
        {
          title: '倪海厦：对肾脏最好的一味中药——覆盆子',
          category: '中药炮制',
          description: '倪海厦讲解覆盆子的中药功效与临床应用',
          duration: '1:40',
          bvid: 'BV1ac411v7q4'
        },
        {
          title: '倪海厦详解经典药方《肾气丸》《附桂八味丸》《六味地黄丸》',
          category: '中药炮制',
          description: '倪海厦详解经典中药方剂中各味药材的配伍与功效',
          duration: '6:45',
          bvid: 'BV15G4y1h7sT'
        },
        {
          title: '倪海厦详解经典药方《龙骨牡蛎汤》遗精早泄梦遗用药',
          category: '中药炮制',
          description: '倪海厦讲解龙骨牡蛎汤的药材组成与临床应用',
          duration: '1:33',
          bvid: 'BV1YR4y1Q7st'
        },
        {
          title: '倪海厦：一直不敢公开的方子（建议收藏）',
          category: '中药炮制',
          description: '倪海厦分享珍贵中药方子，涉及中药材配伍知识',
          duration: '0:54',
          bvid: 'BV14E4teUE3r'
        }
      ]
    },
    {
      id: 'zhenjiu',
      name: '针灸操作',
      icon: '\uD83E\uDDE9',
      videos: [
        {
          title: '【针灸】倪海厦人纪针灸篇——带字幕有穴位图',
          category: '针灸操作',
          description: '倪海厦人纪针灸篇，带字幕和穴位图标注，系统讲解针灸操作方法与穴位定位',
          duration: '1170:25',
          bvid: 'BV1zg41137BY'
        },
        {
          title: '倪海厦针灸大成合集（完整版）',
          category: '针灸操作',
          description: '倪海厦针灸大成完整合集，系统讲解针灸理论与实操技法',
          duration: '2202:09',
          bvid: 'BV1wS4y1m75n'
        },
        {
          title: '倪海厦针灸大成——高清字幕版（78集全）',
          category: '针灸操作',
          description: '倪海厦针灸大成高清字幕版全集78集，包含经络腧穴与针刺手法教学',
          duration: '2180:27',
          bvid: 'BV1aM411a7Bu'
        },
        {
          title: '倪海厦：退烧发烧攻略合集（含针灸穴位与儿童退烧按摩）',
          category: '针灸操作',
          description: '倪海厦讲解针灸退烧方法，包含下针操作与儿童退烧按摩手法',
          duration: '7:29',
          bvid: 'BV1hg411479A'
        },
        {
          title: '倪海厦：鼻塞失去味觉的针法（抗疫特供）',
          category: '针灸操作',
          description: '倪海厦讲解针灸治疗鼻塞的方法，包含具体穴位与操作手法',
          duration: '4:37',
          bvid: 'BV1QV4y1c7cb'
        },
        {
          title: '倪海厦针灸大成：想学好中医，做梦都要记住这个图！',
          category: '针灸操作',
          description: '倪海厦针灸大成核心知识点，针灸学习必备图表',
          duration: '1:32',
          bvid: 'BV1R34y1V7Pd'
        }
      ]
    },
    {
      id: 'jingluo',
      name: '经络腧穴',
      icon: '\uD83E\uDDE7',
      videos: [
        {
          title: '倪海厦讲解——咽炎喉咙痛常按一个穴位好转',
          category: '经络腧穴',
          description: '倪海厦讲解穴位按压治疗咽炎喉咙痛的具体方法与穴位定位',
          duration: '8:37',
          bvid: 'BV1WW4y1s7uR'
        },
        {
          title: '倪海厦：女人肝郁老的快，一个穴位疏肝解郁',
          category: '经络腧穴',
          description: '倪海厦讲解疏肝解郁的穴位按摩方法，涉及经络腧穴理论',
          duration: '12:29',
          bvid: 'BV1ZaYTzJEty'
        },
        {
          title: '倪海厦：避免肺炎怎么强肺（强肺强心穴位方剂）',
          category: '经络腧穴',
          description: '倪海厦讲解强肺穴位与方剂，涉及经络腧穴定位与功效',
          duration: '8:16',
          bvid: 'BV1Hv4y1z7AW'
        },
        {
          title: '倪海厦：会变漂亮的穴位——合谷穴祛痘美容',
          category: '经络腧穴',
          description: '倪海厦讲解合谷穴的定位方法与功效，属于经络腧穴教学',
          duration: '4:15',
          bvid: 'BV1zc411A7nH'
        },
        {
          title: '倪海厦：身上有炎症瘀血积块，这个穴位一按就疼',
          category: '经络腧穴',
          description: '倪海厦讲解通过穴位按压诊断体内炎症瘀血的方法',
          duration: '1:08',
          bvid: 'BV1sN411c751'
        },
        {
          title: '倪海厦：一个穴位让你无湿一身轻！（袪痰+导痰）',
          category: '经络腧穴',
          description: '倪海厦讲解袪痰导痰的穴位，涉及经络腧穴理论',
          duration: '1:01',
          bvid: 'BV1Hg411a74A'
        }
      ]
    },
    {
      id: 'fangji',
      name: '方剂学',
      icon: '\uD83D\uDC8A',
      videos: [
        {
          title: '金匮要略——倪海厦详解字幕版全集（1-243集）',
          category: '方剂学',
          description: '倪海厦详解《金匮要略》全集，系统讲解经方方剂学，方剂学核心课程',
          duration: '1506:54',
          bvid: 'BV1aX4y1j7ex'
        },
        {
          title: '倪海厦解读《伤寒论》全集',
          category: '方剂学',
          description: '倪海厦解读伤寒论全集，系统讲解六经辨证与经方方剂',
          duration: '1716:35',
          bvid: 'BV18x411k7yc'
        },
        {
          title: '倪海厦伤寒论——高清重置版全集（1-66集）',
          category: '方剂学',
          description: '倪海厦伤寒论高清重置版，方剂学经典课程，方证对应实战讲解',
          duration: '1725:30',
          bvid: 'BV1aD4y1e7yg'
        },
        {
          title: '倪海厦经典方剂——教你怎么祛湿气',
          category: '方剂学',
          description: '倪海厦讲解经典祛湿方剂的组成与应用',
          duration: '3:24',
          bvid: 'BV19V4y137YW'
        }
      ]
    },
    {
      id: 'shemai',
      name: '舌诊脉诊',
      icon: '\uD83D\uDC40',
      videos: [
        {
          title: '五行脏腑派之基础舌诊——林大栋（倪海厦弟子）',
          category: '舌诊脉诊',
          description: '倪海厦弟子林大栋讲解基础舌诊，系统传授倪师舌诊诊断方法',
          duration: '59:32',
          bvid: 'BV1he411D7Gg'
        },
        {
          title: '林大栋谈倪师的舌诊有多厉害',
          category: '舌诊脉诊',
          description: '倪海厦弟子林大栋介绍倪师舌诊的诊断功力与临床经验',
          duration: '0:51',
          bvid: 'BV1bAUVBBE3H'
        },
        {
          title: '倪海厦：淤血定生死，舌头边缘有这个痕迹就是肿瘤前兆',
          category: '舌诊脉诊',
          description: '倪海厦讲解通过舌诊判断体内淤血的方法，舌诊诊断教学',
          duration: '25:32',
          bvid: 'BV1e5fdB4EMo'
        },
        {
          title: '倪海厦：什么样是胃癌舌苔，怎么通过舌苔看胃气',
          category: '舌诊脉诊',
          description: '倪海厦讲解通过舌苔诊断胃癌与胃气的方法，舌诊教学',
          duration: '1:45',
          bvid: 'BV1Ny4y1F7wh'
        }
      ]
    }
  ];

  /* ========== 工具函数 ========== */
  function getAllVideos() {
    var all = [];
    CATEGORIES.forEach(function (cat) {
      cat.videos.forEach(function (v) {
        all.push(Object.assign({}, v, { categoryId: cat.id, categoryIcon: cat.icon }));
      });
    });
    return all;
  }

  function getEmbedUrl(bvid) {
    return 'https://player.bilibili.com/player.html?bvid=' + bvid + '&high_quality=1&autoplay=0';
  }

  /* ========== 样式注入 ========== */
  var styleId = 'tcm-videos-style';
  function injectStyles() {
    if (document.getElementById(styleId)) return;
    var style = document.createElement('style');
    style.id = styleId;
    style.textContent = [
      /* ===== 容器布局 ===== */
      '.tcm-videos{display:flex;flex-direction:column;height:100%;background:var(--bg-primary);color:var(--text-primary);font-family:"PingFang SC","Microsoft YaHei",sans-serif;}',

      /* ===== 顶部标题栏 ===== */
      '.tcm-videos-header{display:flex;align-items:center;justify-content:space-between;padding:16px 20px 12px;border-bottom:1px solid var(--border-color,rgba(201,169,110,0.15));flex-shrink:0;}',
      '.tcm-videos-header h2{font-size:18px;font-weight:600;color:var(--accent-gold);margin:0;letter-spacing:1px;}',
      '.tcm-videos-search{position:relative;width:240px;}',
      '.tcm-videos-search input{width:100%;padding:7px 12px 7px 32px;border:1px solid var(--border-color,rgba(201,169,110,0.2));border-radius:6px;background:var(--bg-secondary,rgba(255,255,255,0.04));color:var(--text-primary);font-size:13px;outline:none;transition:border-color .2s;}',
      '.tcm-videos-search input:focus{border-color:var(--accent-gold);}',
      '.tcm-videos-search input::placeholder{color:var(--text-muted,rgba(255,255,255,0.35));}',
      '.tcm-videos-search-icon{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--text-muted,rgba(255,255,255,0.35));font-size:13px;pointer-events:none;}',

      /* ===== 主体区域 ===== */
      '.tcm-videos-body{display:flex;flex:1;overflow:hidden;}',

      /* ===== 左侧分类导航 ===== */
      '.tcm-videos-sidebar{width:180px;flex-shrink:0;border-right:1px solid var(--border-color,rgba(201,169,110,0.12));overflow-y:auto;padding:8px 0;background:var(--bg-secondary,rgba(255,255,255,0.02));}',
      '.tcm-videos-cat{display:flex;align-items:center;padding:10px 16px;cursor:pointer;transition:all .2s;border-left:3px solid transparent;font-size:13px;color:var(--text-secondary,rgba(255,255,255,0.7));}',
      '.tcm-videos-cat:hover{background:rgba(201,169,110,0.06);color:var(--text-primary);}',
      '.tcm-videos-cat.active{background:rgba(201,169,110,0.1);color:var(--accent-gold);border-left-color:var(--accent-gold);font-weight:500;}',
      '.tcm-videos-cat-icon{margin-right:8px;font-size:15px;flex-shrink:0;}',
      '.tcm-videos-cat-name{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.tcm-videos-cat-count{font-size:11px;background:rgba(201,169,110,0.15);color:var(--accent-gold);padding:1px 6px;border-radius:10px;margin-left:6px;}',

      /* ===== 右侧视频网格 ===== */
      '.tcm-videos-grid{flex:1;overflow-y:auto;padding:16px 20px;}',
      '.tcm-videos-grid-inner{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;}',

      /* ===== 视频卡片 ===== */
      '.tcm-videos-card{background:var(--bg-secondary,rgba(255,255,255,0.04));border:1px solid var(--border-color,rgba(201,169,110,0.1));border-radius:8px;overflow:hidden;cursor:pointer;transition:all .25s ease;}',
      '.tcm-videos-card:hover{transform:translateY(-2px);border-color:rgba(201,169,110,0.3);box-shadow:0 8px 24px rgba(0,0,0,0.3);}',

      /* ===== 封面区域 ===== */
      '.tcm-videos-cover{position:relative;width:100%;padding-top:56.25%;background:linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%);overflow:hidden;}',
      '.tcm-videos-cover-play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:48px;height:48px;border-radius:50%;background:rgba(201,169,110,0.85);display:flex;align-items:center;justify-content:center;transition:all .25s;}',
      '.tcm-videos-cover-play::after{content:"";display:block;width:0;height:0;border-style:solid;border-width:9px 0 9px 16px;border-color:transparent transparent transparent #fff;margin-left:3px;}',
      '.tcm-videos-card:hover .tcm-videos-cover-play{background:var(--accent-gold);transform:translate(-50%,-50%) scale(1.1);}',
      '.tcm-videos-cover-duration{position:absolute;bottom:6px;right:8px;background:rgba(0,0,0,0.75);color:#fff;font-size:11px;padding:2px 6px;border-radius:3px;font-family:monospace;}',

      /* ===== 卡片信息 ===== */
      '.tcm-videos-info{padding:10px 12px 12px;}',
      '.tcm-videos-title{font-size:13px;font-weight:500;color:var(--text-primary);margin:0 0 6px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
      '.tcm-videos-desc{font-size:11px;color:var(--text-muted,rgba(255,255,255,0.45));margin:0 0 8px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
      '.tcm-videos-tag{display:inline-block;font-size:10px;padding:2px 8px;border-radius:3px;background:rgba(201,169,110,0.12);color:var(--accent-gold);border:1px solid rgba(201,169,110,0.2);}',

      /* ===== 空状态 ===== */
      '.tcm-videos-empty{text-align:center;padding:60px 20px;color:var(--text-muted,rgba(255,255,255,0.4));}',
      '.tcm-videos-empty-icon{font-size:48px;margin-bottom:12px;opacity:.5;}',
      '.tcm-videos-empty-text{font-size:14px;}',

      /* ===== 模态框 ===== */
      '.tcm-videos-modal-overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.75);z-index:10000;display:flex;align-items:center;justify-content:center;animation:tcm-modal-fadeIn .2s ease;}',
      '.tcm-videos-modal{position:relative;width:90%;max-width:860px;background:var(--bg-primary);border:1px solid var(--border-color,rgba(201,169,110,0.2));border-radius:10px;overflow:hidden;animation:tcm-modal-slideIn .25s ease;}',
      '.tcm-videos-modal-header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--border-color,rgba(201,169,110,0.15));}',
      '.tcm-videos-modal-title{font-size:15px;font-weight:500;color:var(--text-primary);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-right:12px;}',
      '.tcm-videos-modal-close{width:32px;height:32px;border:none;background:rgba(255,255,255,0.06);color:var(--text-secondary,rgba(255,255,255,0.6));border-radius:6px;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0;}',
      '.tcm-videos-modal-close:hover{background:rgba(255,80,80,0.15);color:#ff6b6b;}',
      '.tcm-videos-modal-body{position:relative;width:100%;padding-top:56.25%;background:#000;}',
      '.tcm-videos-modal-body iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:none;}',
      '.tcm-videos-modal-body .tcm-videos-error{position:absolute;top:0;left:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--text-muted,rgba(255,255,255,0.5));font-size:14px;text-align:center;padding:20px;}',

      /* ===== 动画 ===== */
      '@keyframes tcm-modal-fadeIn{from{opacity:0}to{opacity:1}}',
      '@keyframes tcm-modal-slideIn{from{opacity:0;transform:scale(.95) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}',

      /* ===== 响应式 ===== */
      '@media(max-width:768px){',
      '  .tcm-videos-body{flex-direction:column;}',
      '  .tcm-videos-sidebar{width:100%;border-right:none;border-bottom:1px solid var(--border-color,rgba(201,169,110,0.12));display:flex;overflow-x:auto;overflow-y:hidden;padding:0;flex-shrink:0;}',
      '  .tcm-videos-cat{white-space:nowrap;border-left:none;border-bottom:2px solid transparent;padding:8px 14px;}',
      '  .tcm-videos-cat.active{border-left-color:transparent;border-bottom-color:var(--accent-gold);}',
      '  .tcm-videos-grid-inner{grid-template-columns:1fr;}',
      '  .tcm-videos-header{flex-direction:column;gap:10px;align-items:flex-start;}',
      '  .tcm-videos-search{width:100%;}',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ========== 渲染函数 ========== */
  function render(container) {
    injectStyles();

    var state = {
      activeCategory: 'all',
      searchKeyword: ''
    };

    // 构建DOM
    container.innerHTML = '';

    var wrapper = document.createElement('div');
    wrapper.className = 'tcm-videos';

    // -- 顶部标题栏 --
    var header = document.createElement('div');
    header.className = 'tcm-videos-header';

    var h2 = document.createElement('h2');
    h2.textContent = '\uD83C\uDFAC 中医教学视频';

    var searchBox = document.createElement('div');
    searchBox.className = 'tcm-videos-search';
    var searchIcon = document.createElement('span');
    searchIcon.className = 'tcm-videos-search-icon';
    searchIcon.textContent = '\uD83D\uDD0D';
    var searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = '搜索视频...';
    searchInput.setAttribute('aria-label', '搜索视频');
    searchBox.appendChild(searchIcon);
    searchBox.appendChild(searchInput);

    header.appendChild(h2);
    header.appendChild(searchBox);

    // -- 主体 --
    var body = document.createElement('div');
    body.className = 'tcm-videos-body';

    // -- 左侧分类导航 --
    var sidebar = document.createElement('div');
    sidebar.className = 'tcm-videos-sidebar';

    // "全部"分类
    var totalVideos = getAllVideos().length;
    var allCat = document.createElement('div');
    allCat.className = 'tcm-videos-cat active';
    allCat.setAttribute('data-cat', 'all');
    allCat.innerHTML = '<span class="tcm-videos-cat-icon">\uD83D\uDCCB</span><span class="tcm-videos-cat-name">全部视频</span><span class="tcm-videos-cat-count">' + totalVideos + '</span>';
    sidebar.appendChild(allCat);

    CATEGORIES.forEach(function (cat) {
      var catEl = document.createElement('div');
      catEl.className = 'tcm-videos-cat';
      catEl.setAttribute('data-cat', cat.id);
      catEl.innerHTML = '<span class="tcm-videos-cat-icon">' + cat.icon + '</span><span class="tcm-videos-cat-name">' + cat.name + '</span><span class="tcm-videos-cat-count">' + cat.videos.length + '</span>';
      sidebar.appendChild(catEl);
    });

    // -- 右侧视频网格 --
    var grid = document.createElement('div');
    grid.className = 'tcm-videos-grid';
    var gridInner = document.createElement('div');
    gridInner.className = 'tcm-videos-grid-inner';
    grid.appendChild(gridInner);

    body.appendChild(sidebar);
    body.appendChild(grid);
    wrapper.appendChild(header);
    wrapper.appendChild(body);
    container.appendChild(wrapper);

    // -- 渲染视频卡片 --
    function renderCards() {
      var videos = getAllVideos();

      // 分类筛选
      if (state.activeCategory !== 'all') {
        videos = videos.filter(function (v) { return v.categoryId === state.activeCategory; });
      }

      // 搜索筛选
      if (state.searchKeyword) {
        var kw = state.searchKeyword.toLowerCase();
        videos = videos.filter(function (v) {
          return v.title.toLowerCase().indexOf(kw) !== -1 ||
                 v.description.toLowerCase().indexOf(kw) !== -1 ||
                 v.category.toLowerCase().indexOf(kw) !== -1;
        });
      }

      gridInner.innerHTML = '';

      if (videos.length === 0) {
        gridInner.innerHTML = '<div class="tcm-videos-empty"><div class="tcm-videos-empty-icon">\uD83C\uDFAC</div><div class="tcm-videos-empty-text">没有找到匹配的视频</div></div>';
        return;
      }

      videos.forEach(function (video) {
        var card = document.createElement('div');
        card.className = 'tcm-videos-card';
        card.setAttribute('data-bvid', video.bvid);
        card.innerHTML =
          '<div class="tcm-videos-cover">' +
            '<div class="tcm-videos-cover-play"></div>' +
            '<span class="tcm-videos-cover-duration">' + video.duration + '</span>' +
          '</div>' +
          '<div class="tcm-videos-info">' +
            '<div class="tcm-videos-title">' + video.title + '</div>' +
            '<div class="tcm-videos-desc">' + video.description + '</div>' +
            '<span class="tcm-videos-tag">' + video.categoryIcon + ' ' + video.category + '</span>' +
          '</div>';
        card.addEventListener('click', function () {
          openModal(video);
        });
        gridInner.appendChild(card);
      });
    }

    // -- 分类切换 --
    sidebar.addEventListener('click', function (e) {
      var catEl = e.target.closest('.tcm-videos-cat');
      if (!catEl) return;
      var catId = catEl.getAttribute('data-cat');
      state.activeCategory = catId;

      sidebar.querySelectorAll('.tcm-videos-cat').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-cat') === catId);
      });

      renderCards();
    });

    // -- 搜索 --
    var searchTimer = null;
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.searchKeyword = searchInput.value.trim();
        renderCards();
      }, 250);
    });

    // -- 模态框 --
    function openModal(video) {
      var overlay = document.createElement('div');
      overlay.className = 'tcm-videos-modal-overlay';

      var modal = document.createElement('div');
      modal.className = 'tcm-videos-modal';

      var modalHeader = document.createElement('div');
      modalHeader.className = 'tcm-videos-modal-header';

      var modalTitle = document.createElement('div');
      modalTitle.className = 'tcm-videos-modal-title';
      modalTitle.textContent = video.title;

      var closeBtn = document.createElement('button');
      closeBtn.className = 'tcm-videos-modal-close';
      closeBtn.innerHTML = '&times;';
      closeBtn.setAttribute('aria-label', '关闭');

      modalHeader.appendChild(modalTitle);
      modalHeader.appendChild(closeBtn);

      var modalBody = document.createElement('div');
      modalBody.className = 'tcm-videos-modal-body';

      var iframe = document.createElement('iframe');
      iframe.src = getEmbedUrl(video.bvid);
      iframe.setAttribute('allowfullscreen', 'true');
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
      iframe.setAttribute('loading', 'lazy');

      // 错误处理：iframe加载失败时显示提示
      var errorDiv = document.createElement('div');
      errorDiv.className = 'tcm-videos-error';
      errorDiv.style.display = 'none';
      errorDiv.innerHTML = '<div style="font-size:36px;margin-bottom:12px;opacity:.5;">\u26A0\uFE0F</div><div>视频加载失败，请前往B站搜索相关内容</div>';

      iframe.addEventListener('error', function () {
        iframe.style.display = 'none';
        errorDiv.style.display = 'flex';
      });

      // 超时检测：5秒后如果iframe仍无响应则显示提示
      var loadTimeout = setTimeout(function () {
        errorDiv.style.display = 'flex';
      }, 5000);

      iframe.addEventListener('load', function () {
        clearTimeout(loadTimeout);
      });

      modalBody.appendChild(iframe);
      modalBody.appendChild(errorDiv);

      modal.appendChild(modalHeader);
      modal.appendChild(modalBody);
      overlay.appendChild(modal);

      // 关闭逻辑
      function closeModal() {
        overlay.style.animation = 'tcm-modal-fadeIn .15s ease reverse';
        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          iframe.src = '';
        }, 150);
      }

      closeBtn.addEventListener('click', closeModal);
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeModal();
      });
      document.addEventListener('keydown', function handler(e) {
        if (e.key === 'Escape') {
          closeModal();
          document.removeEventListener('keydown', handler);
        }
      });

      document.body.appendChild(overlay);
    }

    // 初始渲染
    renderCards();
  }

  /* ========== 暴露到全局 ========== */
  global.TCM_Videos = { render: render };

})(window);
