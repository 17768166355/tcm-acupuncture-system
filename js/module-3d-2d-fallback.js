/**
 * 预渲染3D模型查看器 - WebGL失败时的回退方案
 * 使用 moderngl (Python) 预渲染的26个角度高清 PNG
 */
(function () {
  'use strict';

  var REN_ACUPOINTS = [
    { code: 'REN2', name: '曲骨', pos: [0.0, 0.8272, 0.0755] },
    { code: 'REN3', name: '中极', pos: [0.0, 0.8608, 0.1146] },
    { code: 'REN4', name: '关元', pos: [0.0, 0.9264, 0.1306] },
    { code: 'REN5', name: '石门', pos: [0.0, 0.952, 0.1325] },
    { code: 'REN6', name: '气海', pos: [0.0, 1.0197, 0.1375] },
    { code: 'REN7', name: '阴交', pos: [0.0, 1.0433, 0.1364] },
    { code: 'REN8', name: '神阙', pos: [0.0, 1.1092, 0.1358] },
    { code: 'REN9', name: '水分', pos: [0.0, 1.163, 0.1394] },
    { code: 'REN10', name: '下脘', pos: [0.0, 1.1923, 0.1394] },
    { code: 'REN11', name: '建里', pos: [0.0, 1.2214, 0.1392] },
    { code: 'REN12', name: '中脘', pos: [0.0, 1.271, 0.1305] },
    { code: 'REN13', name: '上脘', pos: [0.0, 1.3118, 0.1214] },
    { code: 'REN14', name: '巨阙', pos: [0.0, 1.3467, 0.1091] },
    { code: 'REN15', name: '鸠尾', pos: [0.0, 1.3757, 0.0947] },
    { code: 'REN16', name: '中庭', pos: [0.0, 1.4469, 0.082] },
    { code: 'REN17', name: '膻中', pos: [0.0, 1.5066, 0.1505] },
    { code: 'REN18', name: '玉堂', pos: [0.0, 1.5385, 0.1592] },
    { code: 'REN19', name: '紫宫', pos: [0.0, 1.555, 0.1613] },
    { code: 'REN20', name: '华盖', pos: [0.0, 1.5817, 0.1601] },
    { code: 'REN21', name: '璇玑', pos: [0.0, 1.6077, 0.1487] },
    { code: 'REN22', name: '天突', pos: [0.0, 1.6282, 0.1523] },
    { code: 'REN23', name: '廉泉', pos: [0.0, 1.6516, 0.1477] },
    { code: 'REN24', name: '承浆', pos: [0.0, 1.6878, 0.1262] }
  ];

  var REN_LINE = [
    [0.0,0.8272,0.0755],[0.0,0.8415,0.0989],[0.0,0.8608,0.1146],[0.0,0.8817,0.1232],[0.0,0.904,0.1273],[0.0,0.9264,0.1306],
    [0.0,0.952,0.1325],[0.0,0.983,0.1347],[0.0,1.0132,0.1365],[0.0,1.0326,0.136],[0.0,1.0627,0.1332],[0.0,1.0861,0.1329],
    [0.0,1.1091,0.1345],[0.0,1.1351,0.1373],[0.0,1.163,0.1394],[0.0,1.1914,0.1392],[0.0,1.2214,0.1392],[0.0,1.2436,0.1376],
    [0.0,1.259,0.1331],[0.0,1.271,0.1305],[0.0,1.2855,0.1266],[0.0,1.3118,0.1214],[0.0,1.3283,0.1158],[0.0,1.3467,0.1091],
    [0.0,1.3621,0.1018],[0.0,1.3881,0.0872],[0.0,1.3996,0.0804],[0.0,1.4106,0.0761],[0.0,1.4223,0.0756],[0.0,1.4342,0.0778],
    [0.0,1.4469,0.082],[0.0,1.4595,0.0869],[0.0,1.473,0.0884],[0.0,1.4849,0.0946],[0.0,1.4877,0.1069],[0.0,1.4898,0.1237],
    [0.0,1.4928,0.1391],[0.0,1.4972,0.1451],[0.0,1.5008,0.1486],[0.0,1.5066,0.1505],[0.0,1.5116,0.1508],[0.0,1.5165,0.15],
    [0.0,1.5192,0.1509],[0.0,1.523,0.1563],[0.0,1.5264,0.1575],[0.0,1.5294,0.1576],[0.0,1.532,0.1572],[0.0,1.5385,0.1592],
    [0.0,1.5443,0.1615],[0.0,1.549,0.1577],[0.0,1.555,0.1571],[0.0,1.5597,0.1613],[0.0,1.5623,0.1668],[0.0,1.5646,0.1677],
    [0.0,1.5667,0.1679],[0.0,1.569,0.1672],[0.0,1.5745,0.1648],[0.0,1.5783,0.1621],[0.0,1.5817,0.1601],[0.0,1.5861,0.157],
    [0.0,1.591,0.1536],[0.0,1.5951,0.151],[0.0,1.5986,0.1495],[0.0,1.602,0.1486],[0.0,1.6077,0.1487],[0.0,1.6114,0.1496],
    [0.0,1.6165,0.151],[0.0,1.6226,0.1522],[0.0,1.6282,0.1523],[0.0,1.6341,0.1518],[0.0,1.6405,0.1506],[0.0,1.6462,0.1492],
    [0.0,1.6516,0.1477],[0.0,1.6566,0.1459],[0.0,1.6621,0.1434],[0.0,1.6687,0.14],[0.0,1.6768,0.1343],[0.0,1.6878,0.1262]
  ];

  var VIEWS = [];
  for (var vi = 0; vi < 24; vi++) {
    var ay = vi * (2 * Math.PI / 24);
    var vn = vi===0?'front':vi===6?'left':vi===12?'back':vi===18?'right':'angle_'+vi;
    VIEWS.push({ name: vn, angleY: ay, angleX: 0, label: Math.round(ay*180/Math.PI)+'°', file: vn+'.png' });
  }
  VIEWS.push({ name:'top', angleY:0, angleX:-0.4, label:'俯视', file:'top.png' });
  VIEWS.push({ name:'bottom', angleY:0, angleX:0.3, label:'仰视', file:'bottom.png' });

  var RENDERED_DIR = 'assets/rendered-views/';
  var BG_COLOR = '#0a0a1a';
  var MERIDIAN_YELLOW = '#FFD700';
  var MERIDIAN_WHITE = '#FFFFFF';
  var ACUPOINT_COLOR = '#ff4444';

  var canvas, ctx, canvasWidth, canvasHeight;
  var animOffset = 0, animFrameId = null;
  var currentAngleY = 0, currentAngleX = 0;
  var isDragging = false, lastMouseX = 0, lastMouseY = 0, zoom = 1.0;
  var modelCenterY = 0.857;
  var viewImages = {}, allImagesLoaded = false;
  var mappedLinePoints = [], mappedAcupoints = [];
  var hoveredPoint = null, selectedPoint = null, detailPanel = null, acupointDB = {};

  // 离屏缓存
  var modelLayer = null, modelLayerCtx = null;
  var meridianLayer = null, meridianLayerCtx = null;
  var lastViewIdx = -1, modelDirty = true;
  var frameCount = 0, idleTimer = null, isAnimating = true;

  function rotate3D(x, y, z) {
    var cosY = Math.cos(currentAngleY), sinY = Math.sin(currentAngleY);
    var x1 = x*cosY - z*sinY, z1 = x*sinY + z*cosY;
    var cosX = Math.cos(currentAngleX), sinX = Math.sin(currentAngleX);
    return [x1, y*cosX - z1*sinX, y*sinX + z1*cosX];
  }

  function project(x, y, z) {
    var dist = 3.0 + z; if (dist < 0.1) dist = 0.1;
    var scale = (canvasHeight * 0.5 * zoom) / dist;
    return { x: canvasWidth/2 + x*scale, y: canvasHeight*0.5 - (y - modelCenterY)*scale };
  }

  function mapTo2D(x, y, z) {
    var r = rotate3D(x, y, z || 0);
    var p = project(r[0], r[1], r[2]);
    return { x: p.x, y: p.y };
  }

  function findClosestView(angleY, angleX) {
    var bestIdx = 0, bestDist = Infinity;
    for (var i = 0; i < VIEWS.length; i++) {
      var dy = Math.abs(VIEWS[i].angleY - angleY);
      if (dy > Math.PI) dy = 2*Math.PI - dy;
      var dx = Math.abs(VIEWS[i].angleX - angleX);
      var dist = dy*dy + dx*dx*4;
      if (dist < bestDist) { bestDist = dist; bestIdx = i; }
    }
    return bestIdx;
  }

  function loadViewImages() {
    return new Promise(function(resolve) {
      var loaded = 0, total = VIEWS.length;
      VIEWS.forEach(function(view) {
        var img = new Image();
        img.onload = function() { viewImages[view.name] = img; loaded++; if (loaded >= total) { allImagesLoaded = true; resolve(); } };
        img.onerror = function() { loaded++; if (loaded >= total) { allImagesLoaded = true; resolve(); } };
        img.src = RENDERED_DIR + view.file;
      });
      setTimeout(function() { if (!allImagesLoaded) { allImagesLoaded = true; resolve(); } }, 10000);
    });
  }

  function drawModelTo(tc) {
    if (!allImagesLoaded) return;
    var view = VIEWS[findClosestView(currentAngleY, currentAngleX)];
    var img = viewImages[view.name];
    if (!img) return;
    var ia = img.width/img.height, ca = canvasWidth/canvasHeight, dw, dh;
    if (ca > ia) { dh = canvasHeight*0.95; dw = dh*ia; } else { dw = canvasWidth*0.95; dh = dw/ia; }
    tc.drawImage(img, (canvasWidth-dw)/2, (canvasHeight-dh)/2, dw, dh);
  }

  function drawMeridianLineTo(tc) {
    if (mappedLinePoints.length < 2) return;
    tc.save(); tc.lineWidth = 3.5; tc.lineCap = 'round'; tc.lineJoin = 'round';
    var segLens = [], totalLen = 0;
    for (var i = 1; i < mappedLinePoints.length; i++) {
      var dx = mappedLinePoints[i].x-mappedLinePoints[i-1].x, dy = mappedLinePoints[i].y-mappedLinePoints[i-1].y;
      segLens.push(Math.sqrt(dx*dx+dy*dy)); totalLen += segLens[segLens.length-1];
    }
    var segSize = 10, offset = animOffset%(segSize*2), accumLen = 0;
    for (var i = 1; i < mappedLinePoints.length; i++) {
      var p0 = mappedLinePoints[i-1], p1 = mappedLinePoints[i], sl = segLens[i-1];
      var steps = Math.max(1, Math.ceil(sl/2));
      for (var s = 0; s < steps; s++) {
        var t0 = s/steps, t1 = (s+1)/steps;
        var sx = p0.x+(p1.x-p0.x)*t0, sy = p0.y+(p1.y-p0.y)*t0;
        var ex = p0.x+(p1.x-p0.x)*t1, ey = p0.y+(p1.y-p0.y)*t1;
        var midDist = accumLen + sl*(t0+t1)/2;
        tc.strokeStyle = Math.floor((midDist+offset)/segSize)%2 === 0 ? MERIDIAN_YELLOW : MERIDIAN_WHITE;
        tc.beginPath(); tc.moveTo(sx,sy); tc.lineTo(ex,ey); tc.stroke();
      }
      accumLen += sl;
    }
    tc.restore();
  }

  function drawAcupointsTo(tc) {
    tc.save();
    for (var i = 0; i < mappedAcupoints.length; i++) {
      var ap = mappedAcupoints[i];
      tc.beginPath(); tc.arc(ap.x, ap.y, 5, 0, Math.PI*2);
      tc.fillStyle = ACUPOINT_COLOR; tc.fill();
      tc.strokeStyle = 'rgba(255,255,255,0.6)'; tc.lineWidth = 1; tc.stroke();
    }
    tc.restore();
  }

  function drawHoverHighlight() {
    if (!hoveredPoint && !selectedPoint) return;
    var targets = [];
    if (hoveredPoint) targets.push(hoveredPoint);
    if (selectedPoint && selectedPoint !== hoveredPoint) targets.push(selectedPoint);
    for (var i = 0; i < targets.length; i++) {
      var ap = targets[i];
      ctx.beginPath(); ctx.arc(ap.x, ap.y, 13, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,68,68,0.3)'; ctx.fill();
      ctx.beginPath(); ctx.arc(ap.x, ap.y, 9, 0, Math.PI*2);
      ctx.fillStyle = '#FF8888'; ctx.fill();
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = 'bold 13px "Microsoft YaHei","PingFang SC",sans-serif';
      ctx.fillStyle = '#FFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(ap.name, ap.x+14, ap.y);
    }
  }

  function remapCoordinates() {
    mappedLinePoints = [];
    for (var i = 0; i < REN_LINE.length; i++) mappedLinePoints.push(mapTo2D(REN_LINE[i][0], REN_LINE[i][1], REN_LINE[i][2]));
    mappedAcupoints = [];
    for (var j = 0; j < REN_ACUPOINTS.length; j++) {
      var ap = REN_ACUPOINTS[j], p = mapTo2D(ap.pos[0], ap.pos[1], ap.pos[2]);
      mappedAcupoints.push({ code: ap.code, name: ap.name, pos: ap.pos, x: p.x, y: p.y });
    }
  }

  function ensureLayers() {
    if (!modelLayer) { modelLayer = document.createElement('canvas'); modelLayerCtx = modelLayer.getContext('2d'); }
    if (!meridianLayer) { meridianLayer = document.createElement('canvas'); meridianLayerCtx = meridianLayer.getContext('2d'); }
    if (modelLayer.width !== canvasWidth || modelLayer.height !== canvasHeight) { modelLayer.width = canvasWidth; modelLayer.height = canvasHeight; }
    if (meridianLayer.width !== canvasWidth || meridianLayer.height !== canvasHeight) { meridianLayer.width = canvasWidth; meridianLayer.height = canvasHeight; }
  }

  function rebuildModelLayer() {
    ensureLayers();
    modelLayerCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    remapCoordinates();
    drawModelTo(modelLayerCtx);
    drawAcupointsTo(modelLayerCtx);
    lastViewIdx = findClosestView(currentAngleY, currentAngleX);
    modelDirty = false;
  }

  function rebuildMeridianLayer() {
    ensureLayers();
    meridianLayerCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    drawMeridianLineTo(meridianLayerCtx);
  }

  function render() {
    if (!isAnimating) return;
    frameCount++;
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    var viewIdx = findClosestView(currentAngleY, currentAngleX);
    if (modelDirty || viewIdx !== lastViewIdx) rebuildModelLayer();
    ctx.drawImage(modelLayer, 0, 0);
    if (frameCount % 3 === 0) rebuildMeridianLayer();
    ctx.drawImage(meridianLayer, 0, 0);
    drawHoverHighlight();
    animOffset += 0.8;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function() { if (!isDragging) isAnimating = false; }, 1000);
    animFrameId = requestAnimationFrame(render);
  }

  function wakeRender() { if (!isAnimating) { isAnimating = true; animFrameId = requestAnimationFrame(render); } }

  function getMousePos(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: (e.clientX-rect.left)*(canvas.width/rect.width), y: (e.clientY-rect.top)*(canvas.height/rect.height) };
  }

  function findHoveredPoint(mx, my) {
    for (var i = mappedAcupoints.length-1; i >= 0; i--) {
      var ap = mappedAcupoints[i], dx = mx-ap.x, dy = my-ap.y;
      if (dx*dx+dy*dy <= 225) return ap;
    }
    return null;
  }

  function showDetailPanel(acupoint) {
    if (!detailPanel) {
      detailPanel = document.createElement('div');
      detailPanel.style.cssText = 'position:absolute;top:20px;right:20px;width:320px;max-height:calc(100% - 40px);overflow-y:auto;background:rgba(10,10,30,0.92);border:1px solid rgba(255,215,0,0.3);border-radius:12px;padding:20px;color:#FFF;font-family:"Microsoft YaHei","PingFang SC",sans-serif;font-size:14px;display:none;z-index:100;box-shadow:0 8px 32px rgba(0,0,0,0.5)';
      detailPanel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><span id="tcm2d-panel-title" style="font-size:18px;font-weight:bold;color:#FFD700;"></span><button id="tcm2d-panel-close" style="background:none;border:1px solid rgba(255,255,255,0.3);color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:16px;line-height:28px;text-align:center;">&times;</button></div><div id="tcm2d-panel-body"></div>';
      canvas.parentElement.appendChild(detailPanel);
      document.getElementById('tcm2d-panel-close').addEventListener('click', function() { if(detailPanel) detailPanel.style.display='none'; selectedPoint=null; });
    }
    var dbEntry = acupointDB[acupoint.code] || {};
    document.getElementById('tcm2d-panel-title').textContent = (dbEntry.name||acupoint.name)+' ('+acupoint.code+')';
    var html = '<div style="margin-bottom:12px;"><div style="color:#FFD700;font-size:12px;margin-bottom:4px;font-weight:bold;">经络</div><div style="color:#E0E0E0;font-size:13px;">任脉</div></div>';
    html += '<div style="margin-bottom:12px;"><div style="color:#FFD700;font-size:12px;margin-bottom:4px;font-weight:bold;">编码</div><div style="color:#E0E0E0;font-size:13px;">'+acupoint.code+'</div></div>';
    if (dbEntry.location) html += '<div style="margin-bottom:12px;"><div style="color:#FFD700;font-size:12px;margin-bottom:4px;font-weight:bold;">定位</div><div style="color:#E0E0E0;font-size:13px;line-height:1.6;">'+dbEntry.location+'</div></div>';
    if (dbEntry.indications) html += '<div style="margin-bottom:12px;"><div style="color:#FFD700;font-size:12px;margin-bottom:4px;font-weight:bold;">主治</div><div style="color:#E0E0E0;font-size:13px;line-height:1.6;">'+dbEntry.indications+'</div></div>';
    document.getElementById('tcm2d-panel-body').innerHTML = html;
    detailPanel.style.display = 'block';
  }

  function loadAcupointDatabase() {
    var paths = ['data/acupoints_database.json','./data/acupoints_database.json'];
    var scripts = document.querySelectorAll('script[src]');
    for (var s = 0; s < scripts.length; s++) {
      var src = scripts[s].getAttribute('src')||'';
      if (src.indexOf('module-3d') !== -1) { paths.unshift(src.substring(0,src.lastIndexOf('/')+1)+'../data/acupoints_database.json'); break; }
    }
    var idx = 0;
    function tryLoad() {
      if (idx >= paths.length) return Promise.resolve();
      return fetch(paths[idx++]).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
        if(d&&d.acupoints) for(var i=0;i<d.acupoints.length;i++){var e=d.acupoints[i];if(e.code)acupointDB[e.code]=e;}
      }).catch(function(){return tryLoad();});
    }
    return tryLoad();
  }

  function init(containerSelector) {
    return new Promise(function(resolve) {
      var container = document.querySelector(containerSelector);
      if (!container) { resolve(); return; }
      if (window.getComputedStyle(container).position === 'static') container.style.position = 'relative';
      container.style.overflow = 'hidden';

      canvas = document.createElement('canvas');
      canvas.style.cssText = 'display:block;width:100%;height:100%;cursor:grab;';
      container.appendChild(canvas);
      ctx = canvas.getContext('2d');

      var dpr = window.devicePixelRatio||1;
      var w = container.clientWidth, h = container.clientHeight;
      canvas.width = w*dpr; canvas.height = h*dpr;
      canvas.style.width = w+'px'; canvas.style.height = h+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      canvasWidth = w; canvasHeight = h;

      canvas.addEventListener('mousedown', function(e) { isDragging=false; lastMouseX=e.clientX; lastMouseY=e.clientY; });
      canvas.addEventListener('mousemove', function(e) {
        if (e.buttons===1) {
          var dx=e.clientX-lastMouseX, dy=e.clientY-lastMouseY;
          if (Math.abs(dx)>2||Math.abs(dy)>2) isDragging=true;
          currentAngleY += dx*0.01; currentAngleX += dy*0.01;
          currentAngleX = Math.max(-0.5, Math.min(0.5, currentAngleX));
          lastMouseX=e.clientX; lastMouseY=e.clientY; modelDirty=true;
        }
        var pos=getMousePos(e); hoveredPoint=findHoveredPoint(pos.x,pos.y);
        canvas.style.cursor = hoveredPoint?'pointer':(isDragging?'grabbing':'grab');
        wakeRender();
      });
      canvas.addEventListener('mouseup', function(e) {
        if (!isDragging) {
          var pos=getMousePos(e), found=findHoveredPoint(pos.x,pos.y);
          if (found) { selectedPoint=found; showDetailPanel(found); } else { if(detailPanel) detailPanel.style.display='none'; selectedPoint=null; }
        }
        isDragging=false;
      });
      canvas.addEventListener('mouseleave', function() { isDragging=false; });
      canvas.addEventListener('wheel', function(e) { e.preventDefault(); zoom *= e.deltaY>0?0.95:1.05; zoom=Math.max(0.3,Math.min(3,zoom)); modelDirty=true; wakeRender(); }, {passive:false});
      window.addEventListener('resize', function() {
        var dpr=window.devicePixelRatio||1, w=container.clientWidth, h=container.clientHeight;
        canvas.width=w*dpr; canvas.height=h*dpr; canvas.style.width=w+'px'; canvas.style.height=h+'px';
        ctx.setTransform(dpr,0,0,dpr,0,0); canvasWidth=w; canvasHeight=h; modelDirty=true; wakeRender();
      });

      Promise.all([loadViewImages(), loadAcupointDatabase()]).then(function() {
        render();
        console.log('[TCM_3D_2D] 预渲染查看器已启动 (WebGL回退模式)');
        resolve();
      });
    });
  }

  window.TCM_3D_2D = { init: init };
})();
