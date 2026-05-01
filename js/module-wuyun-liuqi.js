/* ==========================================================================
 * 五运六气 · 运气推算模块
 * WuYunLiuQi
 * 基于《黄帝内经·素问》运气七篇
 * ========================================================================== */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * 基础常量
   * -------------------------------------------------------------------------- */
  var TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var DIZHI   = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

  /* 五行 */
  var WUXING = ['木', '火', '土', '金', '水'];

  /* 五音 */
  var WUYIN = ['角', '徵', '宫', '商', '羽'];

  /* 五音对应五行索引: 角→木, 徵→火, 宫→土, 商→金, 羽→水 */
  var YIN_TO_WUXING = { '角': 0, '徵': 1, '宫': 2, '商': 3, '羽': 4 };
  var WUXING_TO_YIN  = { '木': '角', '火': '徵', '土': '宫', '金': '商', '水': '羽' };

  /* 五行相生：木→火→土→金→水→木 */
  var WUXING_SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var WUXING_SHENG_IDX = [1, 2, 3, 4, 0]; // 木(0)→火(1), 火(1)→土(2), ...

  /* 五行相克：木→土→水→火→金→木 */
  var WUXING_KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  /* --------------------------------------------------------------------------
   * 天干化五运数据
   * 口诀：甲己土运，乙庚金运，丙辛水运，丁壬木运，戊癸火运
   * 阳干为太过（太），阴干为不及（少）
   * -------------------------------------------------------------------------- */
  var GAN_TO_YUN = {
    '甲': { wuxing: '土', yinyang: '阳', taiShao: '太', guoJi: '太过', yin: '宫', fullName: '土运太过(太宫)' },
    '乙': { wuxing: '金', yinyang: '阴', taiShao: '少', guoJi: '不及', yin: '商', fullName: '金运不及(少商)' },
    '丙': { wuxing: '水', yinyang: '阳', taiShao: '太', guoJi: '太过', yin: '羽', fullName: '水运太过(太羽)' },
    '丁': { wuxing: '木', yinyang: '阴', taiShao: '少', guoJi: '不及', yin: '角', fullName: '木运不及(少角)' },
    '戊': { wuxing: '火', yinyang: '阳', taiShao: '太', guoJi: '太过', yin: '徵', fullName: '火运太过(太徵)' },
    '己': { wuxing: '土', yinyang: '阴', taiShao: '少', guoJi: '不及', yin: '宫', fullName: '土运不及(少宫)' },
    '庚': { wuxing: '金', yinyang: '阳', taiShao: '太', guoJi: '太过', yin: '商', fullName: '金运太过(太商)' },
    '辛': { wuxing: '水', yinyang: '阴', taiShao: '少', guoJi: '不及', yin: '羽', fullName: '水运不及(少羽)' },
    '壬': { wuxing: '木', yinyang: '阳', taiShao: '太', guoJi: '太过', yin: '角', fullName: '木运太过(太角)' },
    '癸': { wuxing: '火', yinyang: '阴', taiShao: '少', guoJi: '不及', yin: '徵', fullName: '火运不及(少徵)' }
  };

  /* --------------------------------------------------------------------------
   * 地支化六气（司天在泉）
   * -------------------------------------------------------------------------- */
  var ZHI_TO_LIUQI = {
    '子': { siTian: '少阴君火', zaiQuan: '阳明燥金' },
    '午': { siTian: '少阴君火', zaiQuan: '阳明燥金' },
    '丑': { siTian: '太阴湿土', zaiQuan: '太阳寒水' },
    '未': { siTian: '太阴湿土', zaiQuan: '太阳寒水' },
    '寅': { siTian: '少阳相火', zaiQuan: '厥阴风木' },
    '申': { siTian: '少阳相火', zaiQuan: '厥阴风木' },
    '卯': { siTian: '阳明燥金', zaiQuan: '少阴君火' },
    '酉': { siTian: '阳明燥金', zaiQuan: '少阴君火' },
    '辰': { siTian: '太阳寒水', zaiQuan: '太阴湿土' },
    '戌': { siTian: '太阳寒水', zaiQuan: '太阴湿土' },
    '巳': { siTian: '厥阴风木', zaiQuan: '少阳相火' },
    '亥': { siTian: '厥阴风木', zaiQuan: '少阳相火' }
  };

  /* --------------------------------------------------------------------------
   * 太少相生序列（10步循环）
   * 太角→少徵→太宫→少商→太羽→少角→太徵→少宫→太商→少羽→(回到太角)
   * -------------------------------------------------------------------------- */
  var TAI_SHAO_SEQ = [
    { taiShao: '太', yin: '角', wuxing: '木' },
    { taiShao: '少', yin: '徵', wuxing: '火' },
    { taiShao: '太', yin: '宫', wuxing: '土' },
    { taiShao: '少', yin: '商', wuxing: '金' },
    { taiShao: '太', yin: '羽', wuxing: '水' },
    { taiShao: '少', yin: '角', wuxing: '木' },
    { taiShao: '太', yin: '徵', wuxing: '火' },
    { taiShao: '少', yin: '宫', wuxing: '土' },
    { taiShao: '太', yin: '商', wuxing: '金' },
    { taiShao: '少', yin: '羽', wuxing: '水' }
  ];

  /* --------------------------------------------------------------------------
   * 主运（固定五步）
   * 初运木(角)→二运火(徵)→三运土(宫)→四运金(商)→终运水(羽)
   * -------------------------------------------------------------------------- */
  var ZHU_YUN = [
    { step: '初运', wuxing: '木', yin: '角' },
    { step: '二运', wuxing: '火', yin: '徵' },
    { step: '三运', wuxing: '土', yin: '宫' },
    { step: '四运', wuxing: '金', yin: '商' },
    { step: '终运', wuxing: '水', yin: '羽' }
  ];

  /* --------------------------------------------------------------------------
   * 主气（固定六步）
   * 初之气厥阴风木→二之气少阴君火→三之气少阳相火→四之气太阴湿土
   * →五之气阳明燥金→终之气太阳寒水
   * -------------------------------------------------------------------------- */
  var ZHU_QI = [
    { step: '初之气', qi: '厥阴风木' },
    { step: '二之气', qi: '少阴君火' },
    { step: '三之气', qi: '少阳相火' },
    { step: '四之气', qi: '太阴湿土' },
    { step: '五之气', qi: '阳明燥金' },
    { step: '终之气', qi: '太阳寒水' }
  ];

  /* --------------------------------------------------------------------------
   * 客气轮转次序
   * 厥阴风木→少阴君火→太阴湿土→少阳相火→阳明燥金→太阳寒水
   * -------------------------------------------------------------------------- */
  var KE_QI_ORDER = ['厥阴风木', '少阴君火', '太阴湿土', '少阳相火', '阳明燥金', '太阳寒水'];

  /* --------------------------------------------------------------------------
   * 五运与脏腑对应
   * -------------------------------------------------------------------------- */
  var YUN_ORGAN = {
    '木': { organ: '肝', fu: '胆' },
    '火': { organ: '心', fu: '小肠' },
    '土': { organ: '脾', fu: '胃' },
    '金': { organ: '肺', fu: '大肠' },
    '水': { organ: '肾', fu: '膀胱' }
  };

  /* --------------------------------------------------------------------------
   * 六气与脏腑对应
   * -------------------------------------------------------------------------- */
  var QI_ORGAN = {
    '厥阴风木': { organ: '肝', fu: '心包' },
    '少阴君火': { organ: '心', fu: '肾' },
    '太阴湿土': { organ: '脾', fu: '肺' },
    '少阳相火': { organ: '三焦', fu: '胆' },
    '阳明燥金': { organ: '大肠', fu: '胃' },
    '太阳寒水': { organ: '膀胱', fu: '小肠' }
  };

  /* --------------------------------------------------------------------------
   * 六气对应五行
   * -------------------------------------------------------------------------- */
  var QI_TO_WUXING = {
    '厥阴风木': '木',
    '少阴君火': '火',
    '太阴湿土': '土',
    '少阳相火': '火',
    '阳明燥金': '金',
    '太阳寒水': '水'
  };

  /* --------------------------------------------------------------------------
   * 节气时间（近似值，月/日）
   * -------------------------------------------------------------------------- */
  var YUN_DATES = [
    { month: 1, day: 20 },   // 初运：大寒
    { month: 4, day: 2 },    // 二运：春分后13日
    { month: 6, day: 15 },   // 三运：芒种后10日
    { month: 8, day: 30 },   // 四运：处暑后7日
    { month: 11, day: 12 }   // 终运：立冬后4日
  ];

  var QI_DATES = [
    { month: 1, day: 20 },   // 初之气：大寒
    { month: 3, day: 21 },   // 二之气：春分
    { month: 5, day: 21 },   // 三之气：小满
    { month: 7, day: 23 },   // 四之气：大暑
    { month: 9, day: 23 },   // 五之气：秋分
    { month: 11, day: 22 }   // 终之气：小雪
  ];

  /* --------------------------------------------------------------------------
   * 临床参考数据
   * -------------------------------------------------------------------------- */
  var CLINICAL_DATA = {
    '木太过': {
      xieXing: '风邪',
      bingZang: '肝、脾',
      zhengZhuang: ['头晕目眩', '胁肋胀痛', '易怒', '脾虚泄泻', '肢体震颤', '筋脉拘急']
    },
    '木不及': {
      xieXing: '风邪、燥邪',
      bingZang: '肝、肺',
      zhengZhuang: ['胁肋隐痛', '眩晕', '肢软无力', '中气清冷', '善悲善忧']
    },
    '火太过': {
      xieXing: '火邪、热邪',
      bingZang: '心、肺',
      zhengZhuang: ['发热', '心烦失眠', '口舌生疮', '咳血', '谵语', '疮疡']
    },
    '火不及': {
      xieXing: '寒邪、湿邪',
      bingZang: '心、肾',
      zhengZhuang: ['胸痹心痛', '畏寒肢冷', '精神不振', '面色晦暗']
    },
    '土太过': {
      xieXing: '湿邪',
      bingZang: '脾、肾',
      zhengZhuang: ['腹满', '四肢沉重', '肌肉酸痛', '水肿', '泄泻', '嗜卧']
    },
    '土不及': {
      xieXing: '风邪、木邪',
      bingZang: '脾、肝',
      zhengZhuang: ['腹满泄泻', '食欲不振', '四肢乏力', '肠鸣', '善饥']
    },
    '金太过': {
      xieXing: '燥邪',
      bingZang: '肺、肝',
      zhengZhuang: ['咳嗽气喘', '胸满', '胁痛', '鼻干', '皮肤干燥', '便结']
    },
    '金不及': {
      xieXing: '火邪',
      bingZang: '肺、心',
      zhengZhuang: ['咳逆', '气短', '便血', '皮肤疮疡', '发热']
    },
    '水太过': {
      xieXing: '寒邪',
      bingZang: '肾、心',
      zhengZhuang: ['水肿', '腹胀', '腰痛', '畏寒', '手足厥冷', '心悸']
    },
    '水不及': {
      xieXing: '湿邪、燥邪',
      bingZang: '肾、脾',
      zhengZhuang: ['腰膝酸软', '消渴', '小便不利', '虚劳', '骨蒸潮热']
    }
  };

  /* 六气临床数据 */
  var QI_CLINICAL = {
    '厥阴风木': {
      xieXing: '风邪',
      zhengZhuang: ['筋脉拘急', '肢体震颤', '头痛眩晕', '胁肋胀痛']
    },
    '少阴君火': {
      xieXing: '热邪',
      zhengZhuang: ['发热心烦', '口舌生疮', '咽喉肿痛', '失眠']
    },
    '太阴湿土': {
      xieXing: '湿邪',
      zhengZhuang: ['身重乏力', '腹胀泄泻', '水肿', '关节酸痛']
    },
    '少阳相火': {
      xieXing: '火邪',
      zhengZhuang: ['寒热往来', '口苦咽干', '目眩耳聋', '胸胁苦满']
    },
    '阳明燥金': {
      xieXing: '燥邪',
      zhengZhuang: ['干咳无痰', '皮肤干燥', '口鼻干燥', '便结']
    },
    '太阳寒水': {
      xieXing: '寒邪',
      zhengZhuang: ['恶寒发热', '头项强痛', '骨节疼痛', '无汗']
    }
  };

  /* --------------------------------------------------------------------------
   * 核心推算函数
   * -------------------------------------------------------------------------- */

  /**
   * 年份转干支
   * 以公元4年为甲子年基准
   */
  function yearToGanZhi(year) {
    var offset = year - 4;
    var ganIdx = ((offset % 10) + 10) % 10;
    var zhiIdx = ((offset % 12) + 12) % 12;
    return {
      gan: TIANGAN[ganIdx],
      zhi: DIZHI[zhiIdx],
      ganZhi: TIANGAN[ganIdx] + DIZHI[zhiIdx]
    };
  }

  /**
   * 获取岁运信息
   */
  function getSuiYun(year) {
    var gz = yearToGanZhi(year);
    var yun = GAN_TO_YUN[gz.gan];
    return {
      gan: gz.gan,
      wuxing: yun.wuxing,
      level: yun.guoJi,
      name: yun.wuxing + '运' + yun.guoJi,
      yinyang: yun.yinyang,
      taiShao: yun.taiShao,
      guoJi: yun.guoJi,
      yin: yun.yin,
      fullName: yun.fullName
    };
  }

  /**
   * 获取司天在泉
   */
  function getSiTianZaiQuan(year) {
    var gz = yearToGanZhi(year);
    var lq = ZHI_TO_LIUQI[gz.zhi];
    return {
      zhi: gz.zhi,
      siTian: lq.siTian,
      zaiQuan: lq.zaiQuan
    };
  }

  /**
   * 返回固定主气六步数组
   */
  function getZhuQiSixSteps() {
    return ZHU_QI.slice();
  }

  /**
   * 推算客气六步
   * 司天在三之气，按轮转次序排列
   */
  function getKeQiSixSteps(year) {
    var szq = getSiTianZaiQuan(year);
    var siTianIdx = KE_QI_ORDER.indexOf(szq.siTian);
    var steps = [];
    for (var i = 0; i < 6; i++) {
      var idx = ((siTianIdx - 2 + i) % 6 + 6) % 6;
      steps.push({
        step: ZHU_QI[i].step,
        qi: KE_QI_ORDER[idx]
      });
    }
    return steps;
  }

  /**
   * 推算主运五步的太过不及
   * 从岁运上推至角音，确定初运的太少
   */
  function getZhuYunFiveSteps(year) {
    var sy = getSuiYun(year);
    var yunYin = sy.taiShao + sy.yin; // 如 "太角"、"少商"

    // 在太少相生序列中找到岁运的位置
    var yunIdx = -1;
    for (var i = 0; i < TAI_SHAO_SEQ.length; i++) {
      if (TAI_SHAO_SEQ[i].taiShao === sy.taiShao && TAI_SHAO_SEQ[i].yin === sy.yin) {
        yunIdx = i;
        break;
      }
    }

    // 岁运在五步中的位置：甲己年岁运为土(宫)→三运，乙庚年岁运为金(商)→四运
    // 丙辛年岁运为水(羽)→终运，丁壬年岁运为木(角)→初运，戊癸年岁运为火(徵)→二运
    var yunStepMap = { '木': 0, '火': 1, '土': 2, '金': 3, '水': 4 };
    var yunStep = yunStepMap[sy.wuxing];

    // 从岁运位置回推到角音（初运）的位置
    // 在太少相生序列中，从 yunIdx 往前推 yunStep 步
    var jiaoIdx = ((yunIdx - yunStep) % 10 + 10) % 10;

    var steps = [];
    for (var j = 0; j < 5; j++) {
      var seqIdx = (jiaoIdx + j) % 10;
      steps.push({
        step: ZHU_YUN[j].step,
        wuxing: ZHU_YUN[j].wuxing,
        yin: ZHU_YUN[j].yin,
        taiShao: TAI_SHAO_SEQ[seqIdx].taiShao,
        guoJi: TAI_SHAO_SEQ[seqIdx].taiShao === '太' ? '太过' : '不及',
        fullName: ZHU_YUN[j].wuxing + '运' + (TAI_SHAO_SEQ[seqIdx].taiShao === '太' ? '太过' : '不及') + '(' + TAI_SHAO_SEQ[seqIdx].taiShao + TAI_SHAO_SEQ[seqIdx].yin + ')'
      });
    }
    return steps;
  }

  /**
   * 推算客运五步
   * 以岁运为初运，按五行相生排列，太少交替
   */
  function getKeYunFiveSteps(year) {
    var sy = getSuiYun(year);
    var steps = [];
    var currentWuxing = sy.wuxing;
    var currentTaiShao = sy.taiShao;

    for (var i = 0; i < 5; i++) {
      steps.push({
        step: ZHU_YUN[i].step,
        wuxing: currentWuxing,
        yin: WUXING_TO_YIN[currentWuxing],
        taiShao: currentTaiShao,
        guoJi: currentTaiShao === '太' ? '太过' : '不及',
        fullName: currentWuxing + '运' + (currentTaiShao === '太' ? '太过' : '不及') + '(' + currentTaiShao + WUXING_TO_YIN[currentWuxing] + ')'
      });
      // 五行相生
      currentWuxing = WUXING_SHENG[currentWuxing];
      // 太少交替
      currentTaiShao = currentTaiShao === '太' ? '少' : '太';
    }
    return steps;
  }

  /**
   * 根据日期判断当前处于哪一步运和哪一步气
   */
  function getCurrentQiInfo(year, month, day) {
    // 判断五运
    var yunStep = 0;
    for (var i = YUN_DATES.length - 1; i >= 0; i--) {
      if (month > YUN_DATES[i].month || (month === YUN_DATES[i].month && day >= YUN_DATES[i].day)) {
        yunStep = i;
        break;
      }
    }

    // 判断六气
    var qiStep = 0;
    for (var j = QI_DATES.length - 1; j >= 0; j--) {
      if (month > QI_DATES[j].month || (month === QI_DATES[j].month && day >= QI_DATES[j].day)) {
        qiStep = j;
        break;
      }
    }

    return {
      yunStep: yunStep,
      qiStep: qiStep,
      zhuYun: ZHU_YUN[yunStep],
      keYun: getKeYunFiveSteps(year)[yunStep],
      zhuYunDetail: getZhuYunFiveSteps(year)[yunStep],
      zhuQi: ZHU_QI[qiStep],
      keQi: getKeQiSixSteps(year)[qiStep]
    };
  }

  /**
   * 判断运气同化
   * 天符：岁运与司天同气
   * 岁会：岁运与年支五行相同
   * 同天符：阳干太过之年，岁运与在泉同气
   * 同岁会：阴干不及之年，岁运与在泉同气
   * 太乙天符：既是天符又是岁会
   */
  function getYunQiTongHua(year) {
    var sy = getSuiYun(year);
    var szq = getSiTianZaiQuan(year);
    var gz = yearToGanZhi(year);
    var results = [];

    // 司天/在泉对应五行
    var siTianWx = QI_TO_WUXING[szq.siTian];
    var zaiQuanWx = QI_TO_WUXING[szq.zaiQuan];

    // 年支对应五行
    var zhiWuxingMap = { '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火', '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水' };
    var zhiWx = zhiWuxingMap[gz.zhi];

    var isTianFu = false;
    var isSuiHui = false;

    // 天符：岁运五行与司天五行相同
    if (sy.wuxing === siTianWx) {
      isTianFu = true;
      results.push({ type: '天符', desc: '岁运与司天同气，天气与运化相合，变化剧烈' });
    }

    // 岁会：岁运五行与年支五行相同
    if (sy.wuxing === zhiWx) {
      isSuiHui = true;
      results.push({ type: '岁会', desc: '岁运与年支五行相同，气运平和' });
    }

    // 同天符：阳干太过之年，岁运与在泉同气
    if (sy.yinyang === '阳' && sy.guoJi === '太过' && sy.wuxing === zaiQuanWx) {
      results.push({ type: '同天符', desc: '阳干太过之年，岁运与在泉同气' });
    }

    // 同岁会：阴干不及之年，岁运与在泉同气
    if (sy.yinyang === '阴' && sy.guoJi === '不及' && sy.wuxing === zaiQuanWx) {
      results.push({ type: '同岁会', desc: '阴干不及之年，岁运与在泉同气' });
    }

    // 太乙天符：既是天符又是岁会
    if (isTianFu && isSuiHui) {
      results.push({ type: '太乙天符', desc: '天符与岁会并见，运气变化最为剧烈' });
    }

    return results;
  }

  /**
   * 客主加临判断
   * 君臣顺逆：客生主为顺，主生客为逆，客克主为淫，主克客为害
   */
  function getKeZhuRelation(keQi, zhuQi) {
    var keWx = QI_TO_WUXING[keQi];
    var zhuWx = QI_TO_WUXING[zhuQi];

    if (keWx === zhuWx) {
      return { type: '相得', level: '同气', desc: '客气与主气同气，气化相同' };
    }

    // 客生主：顺
    if (WUXING_SHENG[keWx] === zhuWx) {
      return { type: '相得', level: '顺', desc: '客气生主气，为顺（客生主）' };
    }

    // 主生客：逆
    if (WUXING_SHENG[zhuWx] === keWx) {
      return { type: '相得', level: '逆', desc: '主气生客气，为逆（主生客）' };
    }

    // 客克主：淫（大逆）
    if (WUXING_KE[keWx] === zhuWx) {
      return { type: '不相得', level: '淫（大逆）', desc: '客气克主气，为不相得，病甚' };
    }

    // 主克客：害（小逆）
    if (WUXING_KE[zhuWx] === keWx) {
      return { type: '不相得', level: '害（小逆）', desc: '主气克客气，为不相得，病微' };
    }

    return { type: '未知', level: '未知', desc: '' };
  }

  /**
   * 返回当年的临床参考建议
   */
  function getClinicalAdvice(year) {
    var sy = getSuiYun(year);
    var szq = getSiTianZaiQuan(year);
    var tongHua = getYunQiTongHua(year);

    var yunKey = sy.wuxing + sy.guoJi;
    var yunClinical = CLINICAL_DATA[yunKey] || {};
    var siTianClinical = QI_CLINICAL[szq.siTian] || {};
    var zaiQuanClinical = QI_CLINICAL[szq.zaiQuan] || {};

    // 合并症状
    var allSymptoms = [];
    if (yunClinical.zhengZhuang) {
      allSymptoms = allSymptoms.concat(yunClinical.zhengZhuang);
    }
    if (siTianClinical.zhengZhuang) {
      allSymptoms = allSymptoms.concat(siTianClinical.zhengZhuang);
    }
    // 去重
    allSymptoms = allSymptoms.filter(function (v, i, a) { return a.indexOf(v) === i; });

    // 受病脏腑
    var organs = [];
    if (yunClinical.bingZang) organs.push(yunClinical.bingZang);
    var siTianOrgans = QI_ORGAN[szq.siTian];
    if (siTianOrgans) organs.push(siTianOrgans.organ + '/' + siTianOrgans.fu);
    organs = organs.filter(function (v, i, a) { return a.indexOf(v) === i; });

    // 主要病邪
    var xieXing = [];
    if (yunClinical.xieXing) xieXing.push(yunClinical.xieXing);
    if (siTianClinical.xieXing && xieXing.indexOf(siTianClinical.xieXing) === -1) {
      xieXing.push(siTianClinical.xieXing);
    }

    // 运气同化提示
    var tongHuaDesc = '';
    if (tongHua.length > 0) {
      tongHuaDesc = tongHua.map(function (t) { return t.type + '：' + t.desc; }).join('；');
    }

    return {
      suiYun: sy,
      siTianZaiQuan: szq,
      tongHua: tongHua,
      tongHuaDesc: tongHuaDesc,
      xieXing: xieXing,
      bingZang: organs,
      zhengZhuang: allSymptoms,
      yunClinical: yunClinical,
      siTianClinical: siTianClinical,
      zaiQuanClinical: zaiQuanClinical
    };
  }

  /* --------------------------------------------------------------------------
   * 出生日期排算函数
   * -------------------------------------------------------------------------- */

  /**
   * 体质分析辅助：根据岁运分析体质影响
   */
  function getBirthSuiYunAnalysis(suiYun) {
    var wuxing = suiYun.wuxing;
    var guoJi = suiYun.guoJi;
    var organ = YUN_ORGAN[wuxing];
    var yunKey = wuxing + guoJi;
    var clinical = CLINICAL_DATA[yunKey] || {};

    var analysis = {};

    if (guoJi === '太过') {
      analysis.title = wuxing + '运太过体质倾向';
      analysis.desc = '出生年' + wuxing + '运太过，先天禀赋中' + wuxing + '气偏盛。' +
        organ.organ + '气有余，易化' + (wuxing === '木' ? '风' : wuxing === '火' ? '火热' : wuxing === '土' ? '湿' : wuxing === '金' ? '燥' : '寒') + '为患。' +
        organ.organ + '太过则易乘' + WUXING_KE[wuxing] + '（' + YUN_ORGAN[WUXING_KE[wuxing]].organ + '），' +
        '需注意' + organ.organ + '与' + YUN_ORGAN[WUXING_KE[wuxing]].organ + '的平衡调养。';
      analysis.tendency = '偏盛体质（' + wuxing + '偏旺）';
      analysis.advice = '宜平' + wuxing + '泻' + organ.organ + '，兼扶' + YUN_ORGAN[WUXING_KE[wuxing]].organ + '。' +
        '日常调养宜清淡，避免' + (wuxing === '木' ? '辛辣助火、情志过激' : wuxing === '火' ? '温燥厚味、熬夜动火' : wuxing === '土' ? '肥甘厚腻、生冷寒凉' : wuxing === '金' ? '辛燥伤津、过度发散' : '寒凉生冷、伤阳之品') + '。';
    } else {
      analysis.title = wuxing + '运不及体质倾向';
      analysis.desc = '出生年' + wuxing + '运不及，先天禀赋中' + wuxing + '气偏弱。' +
        organ.organ + '气不足，易受' + WUXING_SHENG[WUXING_KE[wuxing]] + '之邪侵袭。' +
        '母脏（' + YUN_ORGAN[WUXING_SHENG[wuxing]].organ + '）来乘，' +
        '子脏（' + YUN_ORGAN[WUXING_SHENG[wuxing]].organ + '）反侮，' +
        '需注重' + organ.organ + '的培补。';
      analysis.tendency = '偏弱体质（' + wuxing + '偏虚）';
      analysis.advice = '宜补' + wuxing + '养' + organ.organ + '，兼顾' + YUN_ORGAN[WUXING_SHENG[wuxing]].organ + '。' +
        '日常调养宜温补，适当食用' + (wuxing === '木' ? '酸甘化阴、养血柔肝之品' : wuxing === '火' ? '温补心阳、安神定志之品' : wuxing === '土' ? '健脾益气、温中和胃之品' : wuxing === '金' ? '滋阴润肺、益气固表之品' : '温补肾阳、填精益髓之品') + '。';
    }

    if (clinical.zhengZhuang) {
      analysis.symptoms = clinical.zhengZhuang;
    }
    if (clinical.bingZang) {
      analysis.bingZang = clinical.bingZang;
    }
    if (clinical.xieXing) {
      analysis.xieXing = clinical.xieXing;
    }

    return analysis;
  }

  /**
   * 体质分析辅助：根据司天在泉分析体质影响
   */
  function getBirthSiTianAnalysis(siTianZaiQuan) {
    var siTian = siTianZaiQuan.siTian;
    var zaiQuan = siTianZaiQuan.zaiQuan;
    var stOrgan = QI_ORGAN[siTian] || {};
    var zqOrgan = QI_ORGAN[zaiQuan] || {};
    var stClinical = QI_CLINICAL[siTian] || {};
    var zqClinical = QI_CLINICAL[zaiQuan] || {};

    var analysis = {};
    analysis.title = '司天在泉体质影响';
    analysis.desc = '出生年司天为' + siTian + '，在泉为' + zaiQuan + '。' +
      '司天通主上半年，在泉通主下半年。' +
      '出生时司天之气' + siTian + '主令，' +
      (stOrgan.organ ? '与' + stOrgan.organ + '（' + stOrgan.fu + '）相应，' : '') +
      '先天受此气化影响较深。' +
      (zqOrgan.organ ? '在泉' + zaiQuan + '影响' + zqOrgan.organ + '（' + zqOrgan.fu + '），亦不可忽视。' : '');

    // 判断司天在泉的五行关系
    var stWx = QI_TO_WUXING[siTian] || '';
    var zqWx = QI_TO_WUXING[zaiQuan] || '';
    if (stWx && zqWx) {
      if (WUXING_SHENG[stWx] === zqWx) {
        analysis.relation = '司天生在泉，上下相生，气化协调';
      } else if (WUXING_KE[stWx] === zqWx) {
        analysis.relation = '司天克在泉，上下相克，气化不调';
      } else if (WUXING_SHENG[zqWx] === stWx) {
        analysis.relation = '在泉生司天，下生上，气化偏升';
      } else if (WUXING_KE[zqWx] === stWx) {
        analysis.relation = '在泉克司天，下克上，气化偏降';
      } else {
        analysis.relation = '司天在泉五行关系：' + stWx + '与' + zqWx;
      }
    }

    var symptoms = [];
    if (stClinical.zhengZhuang) symptoms = symptoms.concat(stClinical.zhengZhuang);
    if (zqClinical.zhengZhuang) symptoms = symptoms.concat(zqClinical.zhengZhuang);
    analysis.symptoms = symptoms.filter(function (v, i, a) { return a.indexOf(v) === i; });

    var xieXing = [];
    if (stClinical.xieXing) xieXing.push(stClinical.xieXing);
    if (zqClinical.xieXing && xieXing.indexOf(zqClinical.xieXing) === -1) {
      xieXing.push(zqClinical.xieXing);
    }
    analysis.xieXing = xieXing;

    return analysis;
  }

  /**
   * 体质分析辅助：根据出生时六气分析体质影响
   */
  function getBirthQiAnalysis(qiInfo) {
    var zhuQi = qiInfo.zhuQi;
    var keQi = qiInfo.keQi;
    var relation = getKeZhuRelation(keQi.qi, zhuQi.qi);

    var analysis = {};
    analysis.title = '出生时六气体质影响';
    analysis.desc = '出生时处于' + zhuQi.step + '，主气为' + zhuQi.qi + '，客气为' + keQi.qi + '。' +
      '客主加临关系为"' + relation.level + '"，' + relation.desc + '。';

    if (relation.type === '相得') {
      analysis.desc += '客主相得，出生时天地气交较为平和，先天禀赋受时气干扰较小。';
    } else {
      analysis.desc += '客主不相得，出生时天地气交有所乖戾，先天禀赋可能受到时气的一定影响，需注意调养。';
    }

    var keOrgan = QI_ORGAN[keQi.qi] || {};
    var zhuOrgan = QI_ORGAN[zhuQi.qi] || {};
    analysis.keQi = keQi.qi;
    analysis.zhuQi = zhuQi.qi;
    analysis.relation = relation;

    if (keOrgan.organ) {
      analysis.keOrgan = keOrgan.organ + '（' + keOrgan.fu + '）';
    }
    if (zhuOrgan.organ) {
      analysis.zhuOrgan = zhuOrgan.organ + '（' + zhuOrgan.fu + '）';
    }

    return analysis;
  }

  /**
   * 综合体质判断
   */
  function getComprehensiveAnalysis(suiYunAnalysis, siTianAnalysis, qiAnalysis, tongHua) {
    var result = {};
    result.title = '综合体质判断与调养建议';

    // 判断总体体质倾向
    var wuxingCount = {};
    var guoJiType = suiYunAnalysis.tendency || '';

    // 收集所有涉及的五行
    var allWuxing = [];
    if (suiYunAnalysis.title) allWuxing.push(suiYunAnalysis.title.charAt(0));
    if (siTianAnalysis.title) {
      var stWx = QI_TO_WUXING[Object.keys(QI_ORGAN).find(function (k) {
        return QI_ORGAN[k].organ && siTianAnalysis.desc.indexOf(QI_ORGAN[k].organ) !== -1;
      }) || ''];
      if (stWx) allWuxing.push(stWx);
    }
    if (qiAnalysis.keQi) {
      var keWx = QI_TO_WUXING[qiAnalysis.keQi];
      if (keWx) allWuxing.push(keWx);
    }

    // 体质判断
    var constitution = '';
    var wuxing = suiYunAnalysis.title ? suiYunAnalysis.title.charAt(0) : '';
    if (wuxing) {
      if (suiYunAnalysis.tendency && suiYunAnalysis.tendency.indexOf('偏盛') !== -1) {
        constitution = wuxing + '旺体质';
      } else {
        constitution = wuxing + '虚体质';
      }
    }

    // 运气同化特殊说明
    var tongHuaNote = '';
    if (tongHua.length > 0) {
      tongHuaNote = '此年出生为' + tongHua.map(function (t) { return t.type; }).join('、') + '之年，' +
        '运气相合，气化较为特殊。' +
        tongHua.map(function (t) { return t.desc; }).join('；') + '。' +
        '先天禀赋受此特殊运气影响，体质特征更为明显，调养时需格外注意。';
    }

    result.constitution = constitution;
    result.tongHuaNote = tongHuaNote;

    // 综合建议
    var advice = [];
    if (suiYunAnalysis.advice) advice.push(suiYunAnalysis.advice);
    if (qiAnalysis.relation && qiAnalysis.relation.type === '不相得') {
      advice.push('出生时客主不相得，先天受时气影响，建议定期调理，顺应四时变化。');
    }
    if (tongHuaNote) {
      advice.push('运气同化之年出生，体质特征显著，建议在相应节气前后加强调养。');
    }
    result.advice = advice;

    return result;
  }

  /**
   * 渲染出生日期排算结果
   */
  function renderBirthdayResult(year, month, day) {
    var resultEl = document.getElementById('wylq-birthday-result');
    if (!resultEl) return;

    var gz = yearToGanZhi(year);
    var suiYun = getSuiYun(year);
    var siTianZaiQuan = getSiTianZaiQuan(year);
    var qiInfo = getCurrentQiInfo(year, month, day);
    var tongHua = getYunQiTongHua(year);

    // 各项分析
    var suiYunAnalysis = getBirthSuiYunAnalysis(suiYun);
    var siTianAnalysis = getBirthSiTianAnalysis(siTianZaiQuan);
    var qiAnalysis = getBirthQiAnalysis(qiInfo);
    var comprehensive = getComprehensiveAnalysis(suiYunAnalysis, siTianAnalysis, qiAnalysis, tongHua);

    var html = '';

    // 基本信息卡片
    html += '<div class="wylq-birth-grid">';

    html += '<div class="wylq-birth-card">';
    html += '<div class="wylq-birth-card-title">出生年干支</div>';
    html += '<div class="wylq-birth-card-value">' + year + '年 ' + gz.ganZhi + '年</div>';
    html += '<div class="wylq-birth-card-sub">天干' + gz.gan + '（' + (GAN_TO_YUN[gz.gan].yinyang === '阳' ? '阳干' : '阴干') + '），地支' + gz.zhi + '</div>';
    html += '</div>';

    html += '<div class="wylq-birth-card">';
    html += '<div class="wylq-birth-card-title">出生年岁运</div>';
    html += '<div class="wylq-birth-card-value">' + suiYun.fullName + '</div>';
    html += '<div class="wylq-birth-card-sub">' + suiYun.wuxing + '运' + suiYun.guoJi + '，五音' + suiYun.yin + '</div>';
    html += '</div>';

    html += '<div class="wylq-birth-card">';
    html += '<div class="wylq-birth-card-title">出生年司天在泉</div>';
    html += '<div class="wylq-birth-card-value">' + siTianZaiQuan.siTian + '</div>';
    html += '<div class="wylq-birth-card-sub">司天' + siTianZaiQuan.siTian + '，在泉' + siTianZaiQuan.zaiQuan + '</div>';
    html += '</div>';

    html += '<div class="wylq-birth-card">';
    html += '<div class="wylq-birth-card-title">出生时主气客气</div>';
    html += '<div class="wylq-birth-card-value">' + qiInfo.keQi.qi + '</div>';
    html += '<div class="wylq-birth-card-sub">主气' + qiInfo.zhuQi.qi + '，客气' + qiInfo.keQi.qi + '（' + qiInfo.zhuQi.step + '）</div>';
    html += '</div>';

    html += '</div>';

    // 中运（岁运）体质分析
    html += '<div class="wylq-birth-analysis">';
    html += '<div class="wylq-birth-analysis-title">' + suiYunAnalysis.title + '</div>';
    html += '<div class="wylq-birth-analysis-tag">' + suiYunAnalysis.tendency + '</div>';
    html += '<div class="wylq-birth-analysis-desc">' + suiYunAnalysis.desc + '</div>';
    if (suiYunAnalysis.symptoms && suiYunAnalysis.symptoms.length > 0) {
      html += '<div class="wylq-birth-analysis-symptoms">';
      html += '<span class="wylq-birth-analysis-label">易感症状：</span>';
      suiYunAnalysis.symptoms.forEach(function (s) {
        html += '<span class="wylq-birth-symptom-tag">' + s + '</span>';
      });
      html += '</div>';
    }
    if (suiYunAnalysis.advice) {
      html += '<div class="wylq-birth-analysis-advice"><span class="wylq-birth-analysis-label">调养建议：</span>' + suiYunAnalysis.advice + '</div>';
    }
    html += '</div>';

    // 司天在泉体质分析
    html += '<div class="wylq-birth-analysis">';
    html += '<div class="wylq-birth-analysis-title">' + siTianAnalysis.title + '</div>';
    if (siTianAnalysis.relation) {
      html += '<div class="wylq-birth-analysis-tag">' + siTianAnalysis.relation + '</div>';
    }
    html += '<div class="wylq-birth-analysis-desc">' + siTianAnalysis.desc + '</div>';
    if (siTianAnalysis.symptoms && siTianAnalysis.symptoms.length > 0) {
      html += '<div class="wylq-birth-analysis-symptoms">';
      html += '<span class="wylq-birth-analysis-label">相关症状：</span>';
      siTianAnalysis.symptoms.forEach(function (s) {
        html += '<span class="wylq-birth-symptom-tag">' + s + '</span>';
      });
      html += '</div>';
    }
    if (siTianAnalysis.xieXing && siTianAnalysis.xieXing.length > 0) {
      html += '<div class="wylq-birth-analysis-advice"><span class="wylq-birth-analysis-label">注意病邪：</span>' + siTianAnalysis.xieXing.join('、') + '</div>';
    }
    html += '</div>';

    // 出生时六气体质分析
    html += '<div class="wylq-birth-analysis">';
    html += '<div class="wylq-birth-analysis-title">' + qiAnalysis.title + '</div>';
    var relClass = qiAnalysis.relation.type === '相得' ? 'wylq-tag-xiangde' : 'wylq-tag-buxiangde';
    html += '<div class="wylq-birth-analysis-tag ' + relClass + '">客主加临：' + qiAnalysis.relation.level + '</div>';
    html += '<div class="wylq-birth-analysis-desc">' + qiAnalysis.desc + '</div>';
    if (qiAnalysis.keOrgan) {
      html += '<div class="wylq-birth-analysis-advice"><span class="wylq-birth-analysis-label">客气相关脏腑：</span>' + qiAnalysis.keOrgan + '</div>';
    }
    if (qiAnalysis.zhuOrgan) {
      html += '<div class="wylq-birth-analysis-advice"><span class="wylq-birth-analysis-label">主气相关脏腑：</span>' + qiAnalysis.zhuOrgan + '</div>';
    }
    html += '</div>';

    // 运气同化分析
    if (tongHua.length > 0) {
      html += '<div class="wylq-birth-analysis wylq-birth-tonghua">';
      html += '<div class="wylq-birth-analysis-title">运气同化分析</div>';
      tongHua.forEach(function (t) {
        html += '<div class="wylq-birth-tonghua-item">';
        html += '<span class="wylq-tonghua-tag">' + t.type + '</span>';
        html += '<span class="wylq-birth-tonghua-desc">' + t.desc + '</span>';
        html += '</div>';
      });
      html += '</div>';
    }

    // 综合体质判断
    html += '<div class="wylq-birth-analysis wylq-birth-comprehensive">';
    html += '<div class="wylq-birth-analysis-title">' + comprehensive.title + '</div>';
    if (comprehensive.constitution) {
      html += '<div class="wylq-birth-constitution">' + comprehensive.constitution + '</div>';
    }
    if (comprehensive.tongHuaNote) {
      html += '<div class="wylq-birth-analysis-desc">' + comprehensive.tongHuaNote + '</div>';
    }
    if (comprehensive.advice && comprehensive.advice.length > 0) {
      html += '<div class="wylq-birth-advice-list">';
      comprehensive.advice.forEach(function (a) {
        html += '<div class="wylq-birth-advice-item">' + a + '</div>';
      });
      html += '</div>';
    }
    html += '</div>';

    // 免责声明
    html += '<div class="wylq-birth-disclaimer">';
    html += '以上分析基于《黄帝内经·素问》运气七篇理论，仅供参考，不作为医疗诊断依据。';
    html += '个体体质受多种因素影响，如有健康问题请咨询专业中医师。';
    html += '</div>';

    resultEl.innerHTML = html;
  }

  /* --------------------------------------------------------------------------
   * 渲染函数
   * -------------------------------------------------------------------------- */
  function render(container) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;

    var currentYear = new Date().getFullYear();
    var now = new Date();

    // 注入样式
    var styleId = 'wuyun-liuqi-style';
    if (!document.getElementById(styleId)) {
      var style = document.createElement('style');
      style.id = styleId;
      style.textContent = getStyles();
      document.head.appendChild(style);
    }

    // 构建HTML
    var html = '<div class="wylq-root">';
    html += '<div class="wylq-header">';
    html += '  <h2 class="wylq-title">五运六气</h2>';
    html += '  <p class="wylq-subtitle">基于《黄帝内经·素问》运气七篇</p>';
    html += '</div>';

    // 年份选择器
    html += '<div class="wylq-year-selector">';
    html += '  <button class="wylq-year-btn" id="wylq-prev">&larr;</button>';
    html += '  <input type="number" class="wylq-year-input" id="wylq-year-input" min="1" max="9999" />';
    html += '  <button class="wylq-year-btn" id="wylq-next">&rarr;</button>';
    html += '</div>';

    // 年度总览卡片
    html += '<div class="wylq-overview" id="wylq-overview"></div>';

    // 五行相生相克可视化（倪海厦风格）
    html += '<div class="wylq-canvas-wrap">';
    html += '  <canvas id="wylq-wuxing-canvas" width="400" height="420" style="width:400px;height:420px;"></canvas>';
    html += '</div>';

    // 五运表格
    html += '<div class="wylq-section">';
    html += '  <h3 class="wylq-section-title">五运推算</h3>';
    html += '  <div class="wylq-table-wrap" id="wylq-yun-table"></div>';
    html += '</div>';

    // 六气表格
    html += '<div class="wylq-section">';
    html += '  <h3 class="wylq-section-title">六气推算</h3>';
    html += '  <div class="wylq-table-wrap" id="wylq-qi-table"></div>';
    html += '</div>';

    // 当前运气状态
    html += '<div class="wylq-section">';
    html += '  <h3 class="wylq-section-title">当前运气状态</h3>';
    html += '  <div class="wylq-current" id="wylq-current"></div>';
    html += '</div>';

    // 临床参考
    html += '<div class="wylq-section">';
    html += '  <h3 class="wylq-section-title">临床参考</h3>';
    html += '  <div class="wylq-clinical" id="wylq-clinical"></div>';
    html += '</div>';

    // 出生日期排算
    html += '<div class="wylq-section">';
    html += '  <h3 class="wylq-section-title">\uD83D\uDCC5 出生日期排算</h3>';
    html += '  <div class="wylq-birthday-panel">';
    html += '    <div class="wylq-birthday-input">';
    html += '      <label>出生日期：</label>';
    html += '      <input type="date" id="wylq-birthday" />';
    html += '      <button id="wylq-birthday-btn" class="wylq-year-btn">排算</button>';
    html += '    </div>';
    html += '    <div id="wylq-birthday-result"></div>';
    html += '  </div>';
    html += '</div>';

    html += '</div>';

    el.innerHTML = html;

    // 更新函数
    function drawWuxingChart(year) {
      var canvas = document.getElementById('wylq-wuxing-canvas');
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      var dpr = window.devicePixelRatio || 1;
      var W = 400, H = 420;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.scale(dpr, dpr);

      var cx = W / 2, cy = H / 2 - 10, R = 130;

      // 倪海厦五行图：木在上，火在右下，土在中下，金在左下，水在上左
      // 相生顺序：木→火→土→金→水→木（顺时针）
      // 相克顺序：木→土→水→火→金→木（五角星）
      var nodes = [
        { wx: '木', organ: '肝', organ2: '胆', color: '#4caf50', bg: '#e8f5e9',
          x: cx, y: cy - R, // 上
          sheng: '生火', ke: '克土', desc: '主疏泄·主筋·开窍于目' },
        { wx: '火', organ: '心', organ2: '小肠', color: '#f44336', bg: '#ffebee',
          x: cx + R * Math.sin(72 * Math.PI / 180), y: cy - R * Math.cos(72 * Math.PI / 180), // 右上
          sheng: '生土', ke: '克金', desc: '主血脉·主神明·开窍于舌' },
        { wx: '土', organ: '脾', organ2: '胃', color: '#ff9800', bg: '#fff3e0',
          x: cx + R * Math.sin(36 * Math.PI / 180), y: cy + R * Math.cos(36 * Math.PI / 180), // 右下
          sheng: '生金', ke: '克水', desc: '主运化·主肌肉·开窍于口' },
        { wx: '金', organ: '肺', organ2: '大肠', color: '#ffc107', bg: '#fffde7',
          x: cx - R * Math.sin(36 * Math.PI / 180), y: cy + R * Math.cos(36 * Math.PI / 180), // 左下
          sheng: '生水', ke: '克木', desc: '主气·主皮毛·开窍于鼻' },
        { wx: '水', organ: '肾', organ2: '膀胱', color: '#2196f3', bg: '#e3f2fd',
          x: cx - R * Math.sin(72 * Math.PI / 180), y: cy - R * Math.cos(72 * Math.PI / 180), // 左上
          sheng: '生木', ke: '克火', desc: '主水·主骨·开窍于耳' }
      ];

      // 获取当前年岁运
      var sy = getSuiYun(year);
      var currentIdx = -1;
      for (var w = 0; w < nodes.length; w++) {
        if (nodes[w].wx === sy.wuxing) { currentIdx = w; break; }
      }

      ctx.clearRect(0, 0, W, H);

      // ── 绘制相生连线（外圈，实线箭头）──
      // 木→火→土→金→水→木
      var shengOrder = [0, 1, 2, 3, 4];
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(201,169,110,0.5)';
      for (var s = 0; s < 5; s++) {
        var from = nodes[shengOrder[s]];
        var to = nodes[shengOrder[(s + 1) % 5]];
        drawArrow(ctx, from.x, from.y, to.x, to.y, 28, true, 'rgba(201,169,110,0.5)');
      }

      // ── 绘制相克连线（内圈，虚线箭头）──
      // 木→土→水→火→金→木
      var keOrder = [0, 2, 4, 1, 3];
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = 'rgba(239,83,80,0.35)';
      for (var k = 0; k < 5; k++) {
        var kf = nodes[keOrder[k]];
        var kt = nodes[keOrder[(k + 1) % 5]];
        drawArrow(ctx, kf.x, kf.y, kt.x, kt.y, 28, false, 'rgba(239,83,80,0.35)');
      }
      ctx.setLineDash([]);

      // ── 绘制五行节点 ──
      for (var n = 0; n < nodes.length; n++) {
        var nd = nodes[n];
        var isCurrent = (n === currentIdx);
        var nr = isCurrent ? 34 : 30;

        // 当前岁运发光
        if (isCurrent) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(nd.x, nd.y, nr + 10, 0, Math.PI * 2);
          ctx.fillStyle = nd.color;
          ctx.globalAlpha = 0.12;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.restore();
        }

        // 外圈
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, nr, 0, Math.PI * 2);
        ctx.fillStyle = nd.bg;
        ctx.fill();
        ctx.strokeStyle = nd.color;
        ctx.lineWidth = isCurrent ? 3 : 2;
        ctx.stroke();

        // 五行名（大字）
        ctx.fillStyle = nd.color;
        ctx.font = 'bold 18px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nd.wx, nd.x, nd.y - 8);

        // 脏腑名（小字）
        ctx.fillStyle = nd.color;
        ctx.globalAlpha = 0.8;
        ctx.font = '13px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
        ctx.fillText(nd.organ, nd.x, nd.y + 10);
        ctx.globalAlpha = 1;
      }

      // ── 中心信息 ──
      // 中心圆
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201,169,110,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,169,110,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(201,169,110,0.85)';
      ctx.font = 'bold 14px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(year + '年', cx, cy - 14);
      ctx.font = '12px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillText(sy.wuxing + '运 · ' + sy.guoJi, cx, cy + 6);

      // ── 底部图例 ──
      var ly = H - 18;
      ctx.font = '11px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center';

      // 相生图例
      ctx.beginPath();
      ctx.moveTo(cx - 80, ly);
      ctx.lineTo(cx - 50, ly);
      ctx.strokeStyle = 'rgba(201,169,110,0.5)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.fillStyle = 'rgba(201,169,110,0.6)';
      ctx.textAlign = 'left';
      ctx.fillText('相生', cx - 45, ly + 4);

      // 相克图例
      ctx.beginPath();
      ctx.moveTo(cx + 20, ly);
      ctx.lineTo(cx + 50, ly);
      ctx.strokeStyle = 'rgba(239,83,80,0.35)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(239,83,80,0.5)';
      ctx.textAlign = 'left';
      ctx.fillText('相克', cx + 55, ly + 4);
    }

    // 绘制箭头辅助函数
    function drawArrow(ctx, x1, y1, x2, y2, offset, solid, color) {
      var dx = x2 - x1, dy = y2 - y1;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1) return;
      var ux = dx / len, uy = dy / len;
      var sx = x1 + ux * offset, sy = y1 + uy * offset;
      var ex = x2 - ux * offset, ey = y2 - uy * offset;

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = color;
      ctx.stroke();

      // 箭头
      var arrowLen = 10, arrowAngle = Math.PI / 6;
      var angle = Math.atan2(ey - sy, ex - sx);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - arrowLen * Math.cos(angle - arrowAngle), ey - arrowLen * Math.sin(angle - arrowAngle));
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - arrowLen * Math.cos(angle + arrowAngle), ey - arrowLen * Math.sin(angle + arrowAngle));
      ctx.strokeStyle = color;
      ctx.lineWidth = solid ? 2.5 : 1.8;
      ctx.stroke();
    }

    function updateView(year) {
      var gz = yearToGanZhi(year);
      var wuxingColors = { '木': '#66bb6a', '火': '#ef5350', '土': '#ffca28', '金': '#ffa726', '水': '#42a5f5' };
      var sy = getSuiYun(year);
      var szq = getSiTianZaiQuan(year);
      var tongHua = getYunQiTongHua(year);
      var zhuYunSteps = getZhuYunFiveSteps(year);
      var keYunSteps = getKeYunFiveSteps(year);
      var keQiSteps = getKeQiSixSteps(year);
      var currentInfo = getCurrentQiInfo(year, now.getMonth() + 1, now.getDate());
      var clinical = getClinicalAdvice(year);

      // 年份显示
      document.getElementById('wylq-year-input').value = year;
      document.getElementById('wylq-year-input').title = year + '年 ' + gz.ganZhi + '年';

      // 年度总览
      var ovHtml = '<div class="wylq-ov-grid">';
      ovHtml += '<div class="wylq-ov-card"><div class="wylq-ov-label">干支</div><div class="wylq-ov-value">' + gz.ganZhi + '</div></div>';
      var syColor = wuxingColors[sy.wuxing] || 'var(--wylq-accent)';
      ovHtml += '<div class="wylq-ov-card" style="border-top:2px solid ' + syColor + '"><div class="wylq-ov-label">岁运</div><div class="wylq-ov-value" style="color:' + syColor + '">' + sy.fullName + '</div></div>';
      ovHtml += '<div class="wylq-ov-card"><div class="wylq-ov-label">司天</div><div class="wylq-ov-value">' + szq.siTian + '</div></div>';
      ovHtml += '<div class="wylq-ov-card"><div class="wylq-ov-label">在泉</div><div class="wylq-ov-value">' + szq.zaiQuan + '</div></div>';
      ovHtml += '</div>';

      if (tongHua.length > 0) {
        ovHtml += '<div class="wylq-tonghua">';
        ovHtml += '<span class="wylq-tonghua-label">运气同化：</span>';
        tongHua.forEach(function (t) {
          ovHtml += '<span class="wylq-tonghua-tag">' + t.type + '</span>';
          ovHtml += '<span class="wylq-tonghua-desc">' + t.desc + '</span>';
        });
        ovHtml += '</div>';
      }

      document.getElementById('wylq-overview').innerHTML = ovHtml;

      // 绘制五行相生相克图
      drawWuxingChart(year);

      // 五运表格
      var yunHtml = '<table class="wylq-table"><thead><tr>';
      yunHtml += '<th>步</th><th>主运</th><th>太过/不及</th><th>客运</th><th>太过/不及</th>';
      yunHtml += '</tr></thead><tbody>';
      for (var i = 0; i < 5; i++) {
        var zy = zhuYunSteps[i];
        var ky = keYunSteps[i];
        var isCurrentYun = (currentInfo.yunStep === i);
        yunHtml += '<tr' + (isCurrentYun ? ' class="wylq-row-current"' : '') + '>';
        yunHtml += '<td>' + zy.step + '</td>';
        var zyColor = wuxingColors[zy.wuxing] || 'inherit';
        yunHtml += '<td style="color:' + zyColor + '">' + zy.wuxing + '运(' + zy.yin + ')</td>';
        yunHtml += '<td><span class="wylq-tag ' + (zy.taiShao === '太' ? 'wylq-tag-tai' : 'wylq-tag-shao') + '">' + zy.guoJi + '</span></td>';
        var kyColor = wuxingColors[ky.wuxing] || 'inherit';
        yunHtml += '<td style="color:' + kyColor + '">' + ky.wuxing + '运(' + ky.yin + ')</td>';
        yunHtml += '<td><span class="wylq-tag ' + (ky.taiShao === '太' ? 'wylq-tag-tai' : 'wylq-tag-shao') + '">' + ky.guoJi + '</span></td>';
        yunHtml += '</tr>';
      }
      yunHtml += '</tbody></table>';
      document.getElementById('wylq-yun-table').innerHTML = yunHtml;

      // 六气表格
      var qiHtml = '<table class="wylq-table"><thead><tr>';
      qiHtml += '<th>步</th><th>主气</th><th>客气</th><th>客主加临</th>';
      qiHtml += '</tr></thead><tbody>';
      for (var j = 0; j < 6; j++) {
        var zq = ZHU_QI[j];
        var kq = keQiSteps[j];
        var relation = getKeZhuRelation(kq.qi, zq.qi);
        var isCurrentQi = (currentInfo.qiStep === j);
        var relClass = relation.type === '相得' ? 'wylq-tag-xiangde' : 'wylq-tag-buxiangde';
        qiHtml += '<tr' + (isCurrentQi ? ' class="wylq-row-current"' : '') + '>';
        qiHtml += '<td>' + zq.step + '</td>';
        qiHtml += '<td>' + zq.qi + '</td>';
        qiHtml += '<td>' + kq.qi + '</td>';
        qiHtml += '<td><span class="wylq-tag ' + relClass + '">' + relation.level + '</span></td>';
        qiHtml += '</tr>';
      }
      qiHtml += '</tbody></table>';
      document.getElementById('wylq-qi-table').innerHTML = qiHtml;

      // 当前运气状态
      var curYunRel = getKeZhuRelation(currentInfo.keYun.wuxing === currentInfo.zhuYun.wuxing ? currentInfo.zhuQi.qi : '厥阴风木', currentInfo.zhuQi.qi);
      var curHtml = '<div class="wylq-current-grid">';
      var curYunColor = wuxingColors[currentInfo.zhuYun.wuxing] || 'var(--wylq-accent)';
      curHtml += '<div class="wylq-current-card" style="border-left:3px solid ' + curYunColor + '">';
      curHtml += '<div class="wylq-current-label">当前运（第' + (currentInfo.yunStep + 1) + '步）</div>';
      curHtml += '<div class="wylq-current-main">主运：' + currentInfo.zhuYunDetail.fullName + '</div>';
      curHtml += '<div class="wylq-current-sub">客运：' + currentInfo.keYun.fullName + '</div>';
      curHtml += '</div>';
      var curQiWuxing = QI_TO_WUXING[currentInfo.keQi.qi] || '土';
      var curQiColor = wuxingColors[curQiWuxing] || 'var(--wylq-accent)';
      curHtml += '<div class="wylq-current-card" style="border-left:3px solid ' + curQiColor + '">';
      curHtml += '<div class="wylq-current-label">当前气（第' + (currentInfo.qiStep + 1) + '步）</div>';
      var qiRelation = getKeZhuRelation(currentInfo.keQi.qi, currentInfo.zhuQi.qi);
      curHtml += '<div class="wylq-current-main">主气：' + currentInfo.zhuQi.qi + '</div>';
      curHtml += '<div class="wylq-current-sub">客气：' + currentInfo.keQi.qi + '（' + qiRelation.level + '）</div>';
      curHtml += '</div>';
      curHtml += '</div>';
      document.getElementById('wylq-current').innerHTML = curHtml;

      // 临床参考
      var clHtml = '';
      if (clinical.xieXing.length > 0) {
        clHtml += '<div class="wylq-cl-item"><span class="wylq-cl-label">主要病邪：</span>';
        clHtml += clinical.xieXing.map(function (x) { return '<span class="wylq-cl-tag">' + x + '</span>'; }).join('');
        clHtml += '</div>';
      }
      if (clinical.bingZang.length > 0) {
        clHtml += '<div class="wylq-cl-item"><span class="wylq-cl-label">受病脏腑：</span>';
        clHtml += clinical.bingZang.map(function (b) { return '<span class="wylq-cl-tag">' + b + '</span>'; }).join('');
        clHtml += '</div>';
      }
      if (clinical.zhengZhuang.length > 0) {
        clHtml += '<div class="wylq-cl-item"><span class="wylq-cl-label">常见症状：</span>';
        clHtml += '<div class="wylq-cl-symptoms">';
        clinical.zhengZhuang.forEach(function (s) {
          clHtml += '<span class="wylq-cl-symptom">' + s + '</span>';
        });
        clHtml += '</div></div>';
      }
      if (clinical.tongHuaDesc) {
        clHtml += '<div class="wylq-cl-item wylq-cl-tonghua"><span class="wylq-cl-label">运气同化提示：</span>';
        clHtml += '<span class="wylq-cl-desc">' + clinical.tongHuaDesc + '</span></div>';
      }
      document.getElementById('wylq-clinical').innerHTML = clHtml;
    }

    // 初始化
    updateView(currentYear);

    // 事件绑定
    document.getElementById('wylq-prev').addEventListener('click', function () {
      currentYear--;
      updateView(currentYear);
    });
    document.getElementById('wylq-next').addEventListener('click', function () {
      currentYear++;
      updateView(currentYear);
    });
    document.getElementById('wylq-year-input').addEventListener('change', function () {
      var val = parseInt(this.value, 10);
      if (!isNaN(val) && val >= 1 && val <= 9999) {
        currentYear = val;
        updateView(currentYear);
      } else {
        this.value = currentYear;
      }
    });
    document.getElementById('wylq-year-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        this.blur();
      }
    });

    // 出生日期排算
    var bdayBtn = document.getElementById('wylq-birthday-btn');
    var bdayInput = document.getElementById('wylq-birthday');
    if (bdayBtn && bdayInput) {
      bdayBtn.addEventListener('click', function () {
        if (!bdayInput.value) return;
        var parts = bdayInput.value.split('-');
        var by = parseInt(parts[0]);
        var bm = parseInt(parts[1]);
        var bd = parseInt(parts[2]);
        renderBirthdayResult(by, bm, bd);
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 样式
   * -------------------------------------------------------------------------- */
  function getStyles() {
    return [
      '.wylq-root {',
      '  --wylq-bg: var(--bg-primary, #0a0a0f);',
      '  --wylq-card: var(--bg-card, rgba(22,27,34,0.9));',
      '  --wylq-border: var(--border-primary, rgba(255,255,255,0.06));',
      '  --wylq-text: var(--text-primary, #e8e6e3);',
      '  --wylq-text-dim: var(--text-secondary, rgba(255,255,255,0.5));',
      '  --wylq-accent: var(--accent-gold, #c9a96e);',
      '  --wylq-accent-dim: var(--accent-gold-subtle, rgba(201,169,110,0.1));',
      '  --wylq-tai: #e53935;',
      '  --wylq-shao: #42a5f5;',
      '  --wylq-xiangde: #66bb6a;',
      '  --wylq-buxiangde: #ef5350;',
      '  --wylq-current: var(--accent-gold-subtle, rgba(201,169,110,0.1));',
      '  max-width: 960px;',
      '  margin: 0 auto;',
      '  padding: 28px 20px;',
      '  color: var(--wylq-text);',
      '  font-family: "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif;',
      '}',

      '.wylq-header { text-align: center; margin-bottom: 28px; padding-bottom: 16px; position: relative; }',
      '.wylq-header::after {',
      '  content: "";',
      '  position: absolute;',
      '  bottom: 0;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  width: 80px;',
      '  height: 2px;',
      '  background: linear-gradient(90deg, transparent, #c9a96e, transparent);',
      '}',
      '.wylq-title {',
      '  font-size: 28px;',
      '  font-weight: 700;',
      '  background: linear-gradient(135deg, #c9a96e, #e8d5a8);',
      '  -webkit-background-clip: text;',
      '  -webkit-text-fill-color: transparent;',
      '  background-clip: text;',
      '  margin: 0 0 6px 0;',
      '  letter-spacing: 4px;',
      '}',
      '.wylq-subtitle {',
      '  font-size: 13px;',
      '  color: var(--wylq-text-dim);',
      '  margin: 0;',
      '}',

      '.wylq-year-selector {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 20px;',
      '  margin-bottom: 24px;',
      '}',
      '.wylq-year-btn {',
      '  width: 36px; height: 36px;',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 8px;',
      '  background: var(--wylq-card);',
      '  color: var(--wylq-text);',
      '  font-size: 16px;',
      '  cursor: pointer;',
      '  display: flex; align-items: center; justify-content: center;',
      '  transition: all 0.2s;',
      '}',
      '.wylq-year-btn:hover { border-color: var(--wylq-accent); color: var(--wylq-accent); }',
      '.wylq-year-input {',
      '  width: 100px;',
      '  text-align: center;',
      '  font-size: 20px;',
      '  font-weight: 600;',
      '  color: var(--wylq-accent);',
      '  background: transparent;',
      '  border: 1px solid transparent;',
      '  border-radius: 8px;',
      '  padding: 4px 8px;',
      '  outline: none;',
      '  -moz-appearance: textfield;',
      '}',
      '.wylq-year-input::-webkit-inner-spin-button,',
      '.wylq-year-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }',
      '.wylq-year-input:focus { border-color: var(--wylq-accent); background: var(--wylq-card); }',

      '.wylq-overview {',
      '  background: var(--wylq-card);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 12px;',
      '  padding: 20px;',
      '  margin-bottom: 24px;',
      '}',
      '.wylq-ov-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));',
      '  gap: 12px;',
      '}',
      '.wylq-ov-card {',
      '  text-align: center;',
      '  padding: 12px 8px;',
      '  border-radius: 8px;',
      '  background: rgba(255,255,255,0.02);',
      '  transition: all 0.2s;',
      '  cursor: default;',
      '}',
      '.wylq-ov-card:hover {',
      '  background: rgba(255,255,255,0.05);',
      '  transform: translateY(-1px);',
      '}',
      '.wylq-ov-label { font-size: 12px; color: var(--wylq-text-dim); margin-bottom: 4px; }',
      '.wylq-ov-value { font-size: 16px; font-weight: 600; color: var(--wylq-accent); }',

      '.wylq-tonghua {',
      '  margin-top: 16px;',
      '  padding-top: 12px;',
      '  border-top: 1px solid var(--wylq-border);',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '.wylq-tonghua-label { font-size: 13px; font-weight: 600; color: var(--wylq-accent); }',
      '.wylq-tonghua-tag {',
      '  display: inline-block;',
      '  padding: 2px 10px;',
      '  border-radius: 10px;',
      '  background: var(--wylq-accent-dim);',
      '  color: var(--wylq-accent);',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '}',
      '.wylq-tonghua-desc { font-size: 12px; color: var(--wylq-text-dim); }',

      '.wylq-section { margin-bottom: 24px; }',
      '.wylq-section-title {',
      '  font-size: 16px;',
      '  font-weight: 600;',
      '  color: var(--wylq-text);',
      '  margin: 0 0 12px 0;',
      '  padding-left: 12px;',
      '  border-left: 3px solid var(--wylq-accent);',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '.wylq-section-title::before {',
      '  content: "";',
      '  display: inline-block;',
      '  width: 4px;',
      '  height: 4px;',
      '  border-radius: 50%;',
      '  background: var(--wylq-accent);',
      '  opacity: 0.6;',
      '}',

      '.wylq-table-wrap { overflow-x: auto; }',
      '.wylq-table {',
      '  width: 100%;',
      '  border-collapse: collapse;',
      '  font-size: 14px;',
      '  border-radius: 10px;',
      '  overflow: hidden;',
      '}',
      '.wylq-table th, .wylq-table td {',
      '  padding: 10px 12px;',
      '  text-align: center;',
      '  border-bottom: 1px solid var(--wylq-border);',
      '  white-space: nowrap;',
      '}',
      '.wylq-table th {',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: var(--wylq-text-dim);',
      '  text-transform: uppercase;',
      '  letter-spacing: 1px;',
      '  background: rgba(255,255,255,0.03);',
      '}',
      '.wylq-table td:first-child { color: var(--wylq-accent); font-weight: 600; }',
      '.wylq-row-current { background: var(--wylq-current); }',

      '.wylq-tag {',
      '  display: inline-block;',
      '  padding: 2px 8px;',
      '  border-radius: 8px;',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '}',
      '.wylq-tag-tai { background: rgba(229,57,53,0.15); color: #e53935; }',
      '.wylq-tag-shao { background: rgba(66,165,245,0.15); color: #42a5f5; }',
      '.wylq-tag-xiangde { background: rgba(102,187,106,0.15); color: #66bb6a; }',
      '.wylq-tag-buxiangde { background: rgba(239,83,80,0.15); color: #ef5350; }',

      '.wylq-current-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));',
      '  gap: 12px;',
      '}',
      '.wylq-current-card {',
      '  background: var(--wylq-card);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 10px;',
      '  padding: 16px;',
      '  border-left: 3px solid var(--wylq-accent);',
      '}',
      '.wylq-current-label { font-size: 12px; color: var(--wylq-text-dim); margin-bottom: 8px; }',
      '.wylq-current-main { font-size: 15px; font-weight: 600; color: var(--wylq-text); margin-bottom: 4px; }',
      '.wylq-current-sub { font-size: 13px; color: var(--wylq-text-dim); }',

      '.wylq-clinical {',
      '  background: var(--wylq-card);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 10px;',
      '  padding: 16px;',
      '}',
      '.wylq-cl-item { margin-bottom: 12px; }',
      '.wylq-cl-item:last-child { margin-bottom: 0; }',
      '.wylq-cl-label { font-size: 13px; font-weight: 600; color: var(--wylq-accent); margin-right: 8px; }',
      '.wylq-cl-tag {',
      '  display: inline-block;',
      '  padding: 2px 10px;',
      '  border-radius: 10px;',
      '  background: rgba(255,255,255,0.05);',
      '  color: var(--wylq-text);',
      '  font-size: 13px;',
      '  margin-right: 6px;',
      '  transition: all 0.2s;',
      '}',
      '.wylq-cl-tag:hover {',
      '  background: rgba(255,255,255,0.1);',
      '  transform: translateY(-1px);',
      '}',
      '.wylq-cl-symptoms { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }',
      '.wylq-cl-symptom {',
      '  display: inline-block;',
      '  padding: 3px 10px;',
      '  border-radius: 10px;',
      '  background: rgba(255,255,255,0.04);',
      '  color: var(--wylq-text-dim);',
      '  font-size: 12px;',
      '}',
      '.wylq-cl-tonghua { padding-top: 12px; border-top: 1px solid var(--wylq-border); }',
      '.wylq-cl-desc { font-size: 12px; color: var(--wylq-text-dim); line-height: 1.6; }',

      '@media (max-width: 600px) {',
      '  .wylq-root { padding: 16px 10px; }',
      '  .wylq-title { font-size: 22px; }',
      '  .wylq-ov-grid { grid-template-columns: repeat(2, 1fr); }',
      '  .wylq-current-grid { grid-template-columns: 1fr; }',
      '  .wylq-table { font-size: 12px; }',
      '  .wylq-table th, .wylq-table td { padding: 8px 6px; }',
      '  .wylq-birth-grid { grid-template-columns: 1fr; }',
      '  .wylq-birthday-input { flex-direction: column; align-items: stretch; }',
      '  .wylq-canvas-wrap canvas { max-width: 100%; height: auto !important; }',
      '}',

      /* 出生日期排算样式 */
      '.wylq-birthday-panel {',
      '  background: var(--wylq-card);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 12px;',
      '  padding: 20px;',
      '}',
      '.wylq-birthday-input {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.wylq-birthday-input label {',
      '  font-size: 14px;',
      '  color: var(--wylq-text);',
      '  white-space: nowrap;',
      '}',
      '#wylq-birthday {',
      '  flex: 1;',
      '  max-width: 220px;',
      '  padding: 6px 12px;',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 8px;',
      '  background: rgba(255,255,255,0.04);',
      '  color: var(--wylq-text);',
      '  font-size: 14px;',
      '  font-family: inherit;',
      '  outline: none;',
      '  transition: border-color 0.2s;',
      '  color-scheme: dark;',
      '}',
      '#wylq-birthday:focus { border-color: var(--wylq-accent); }',
      '#wylq-birthday::-webkit-calendar-picker-indicator { filter: invert(0.7); cursor: pointer; }',

      '.wylq-birth-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, 1fr);',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.wylq-birth-card {',
      '  background: rgba(255,255,255,0.02);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 10px;',
      '  padding: 14px;',
      '  text-align: center;',
      '}',
      '.wylq-birth-card-title {',
      '  font-size: 12px;',
      '  color: var(--wylq-text-dim);',
      '  margin-bottom: 6px;',
      '}',
      '.wylq-birth-card-value {',
      '  font-size: 18px;',
      '  font-weight: 700;',
      '  color: var(--wylq-accent);',
      '  margin-bottom: 4px;',
      '}',
      '.wylq-birth-card-sub {',
      '  font-size: 12px;',
      '  color: var(--wylq-text-dim);',
      '  line-height: 1.5;',
      '}',

      '.wylq-birth-analysis {',
      '  background: rgba(255,255,255,0.02);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 10px;',
      '  padding: 16px;',
      '  margin-bottom: 12px;',
      '}',
      '.wylq-birth-analysis:last-of-type { margin-bottom: 0; }',
      '.wylq-birth-analysis-title {',
      '  font-size: 15px;',
      '  font-weight: 600;',
      '  color: var(--wylq-text);',
      '  margin-bottom: 8px;',
      '  padding-left: 8px;',
      '  border-left: 3px solid var(--wylq-accent);',
      '}',
      '.wylq-birth-analysis-tag {',
      '  display: inline-block;',
      '  padding: 3px 12px;',
      '  border-radius: 12px;',
      '  background: var(--wylq-accent-dim);',
      '  color: var(--wylq-accent);',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  margin-bottom: 8px;',
      '}',
      '.wylq-birth-analysis-desc {',
      '  font-size: 13px;',
      '  color: var(--wylq-text-dim);',
      '  line-height: 1.8;',
      '  margin-bottom: 8px;',
      '}',
      '.wylq-birth-analysis-label {',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: var(--wylq-accent);',
      '  margin-right: 6px;',
      '}',
      '.wylq-birth-analysis-symptoms {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  margin-bottom: 8px;',
      '}',
      '.wylq-birth-symptom-tag {',
      '  display: inline-block;',
      '  padding: 2px 10px;',
      '  border-radius: 10px;',
      '  background: rgba(255,255,255,0.05);',
      '  color: var(--wylq-text);',
      '  font-size: 12px;',
      '}',
      '.wylq-birth-analysis-advice {',
      '  font-size: 13px;',
      '  color: var(--wylq-text-dim);',
      '  line-height: 1.7;',
      '}',

      '.wylq-birth-tonghua {',
      '  border-color: var(--wylq-accent-dim);',
      '  background: rgba(201,169,110,0.03);',
      '}',
      '.wylq-birth-tonghua-item {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  margin-bottom: 6px;',
      '}',
      '.wylq-birth-tonghua-item:last-child { margin-bottom: 0; }',
      '.wylq-birth-tonghua-desc {',
      '  font-size: 12px;',
      '  color: var(--wylq-text-dim);',
      '}',

      '.wylq-birth-comprehensive {',
      '  border-color: var(--wylq-accent);',
      '  background: rgba(201,169,110,0.05);',
      '}',
      '.wylq-birth-constitution {',
      '  display: inline-block;',
      '  padding: 4px 16px;',
      '  border-radius: 14px;',
      '  background: var(--wylq-accent);',
      '  color: #0a0a0f;',
      '  font-size: 15px;',
      '  font-weight: 700;',
      '  margin-bottom: 10px;',
      '}',
      '.wylq-birth-advice-list {',
      '  margin-top: 10px;',
      '}',
      '.wylq-birth-advice-item {',
      '  position: relative;',
      '  padding-left: 16px;',
      '  font-size: 13px;',
      '  color: var(--wylq-text-dim);',
      '  line-height: 1.7;',
      '  margin-bottom: 4px;',
      '}',
      '.wylq-birth-advice-item::before {',
      '  content: "";',
      '  position: absolute;',
      '  left: 0;',
      '  top: 8px;',
      '  width: 6px;',
      '  height: 6px;',
      '  border-radius: 50%;',
      '  background: var(--wylq-accent);',
      '}',

      '.wylq-birth-disclaimer {',
      '  margin-top: 16px;',
      '  padding: 12px;',
      '  border-radius: 8px;',
      '  background: rgba(255,255,255,0.02);',
      '  font-size: 11px;',
      '  color: var(--wylq-text-dim);',
      '  line-height: 1.6;',
      '  text-align: center;',
      '}',

      /* 五行颜色 */
      '.wylq-wx-mu { color: #66bb6a; }',
      '.wylq-wx-huo { color: #ef5350; }',
      '.wylq-wx-tu { color: #ffca28; }',
      '.wylq-wx-jin { color: #ffa726; }',
      '.wylq-wx-shui { color: #42a5f5; }',
      '.wylq-wx-bg-mu { background: rgba(102,187,106,0.12); }',
      '.wylq-wx-bg-huo { background: rgba(239,83,80,0.12); }',
      '.wylq-wx-bg-tu { background: rgba(255,202,40,0.12); }',
      '.wylq-wx-bg-jin { background: rgba(255,167,38,0.12); }',
      '.wylq-wx-bg-shui { background: rgba(66,165,245,0.12); }',

      /* Canvas 容器 */
      '.wylq-canvas-wrap {',
      '  display: flex;',
      '  justify-content: center;',
      '  margin-bottom: 24px;',
      '  padding: 20px;',
      '  background: var(--wylq-card);',
      '  border: 1px solid var(--wylq-border);',
      '  border-radius: 12px;',
      '}',

      /* 五行图例 */
      '.wylq-wx-legend {',
      '  display: flex;',
      '  justify-content: center;',
      '  gap: 16px;',
      '  margin-top: 12px;',
      '  flex-wrap: wrap;',
      '}',
      '.wylq-wx-legend-item {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  font-size: 12px;',
      '  color: var(--wylq-text-dim);',
      '}',
      '.wylq-wx-legend-dot {',
      '  width: 10px; height: 10px;',
      '  border-radius: 50%;',
      '}'
    ].join('\n');
  }

  /* --------------------------------------------------------------------------
   * 暴露全局对象
   * -------------------------------------------------------------------------- */
  window.WuYunLiuQi = {
    // 数据常量
    TIANGAN: TIANGAN,
    DIZHI: DIZHI,
    WUXING: WUXING,
    WUYIN: WUYIN,
    GAN_TO_YUN: GAN_TO_YUN,
    ZHI_TO_LIUQI: ZHI_TO_LIUQI,
    TAI_SHAO_SEQ: TAI_SHAO_SEQ,
    ZHU_YUN: ZHU_YUN,
    ZHU_QI: ZHU_QI,
    KE_QI_ORDER: KE_QI_ORDER,
    YUN_ORGAN: YUN_ORGAN,
    QI_ORGAN: QI_ORGAN,
    QI_TO_WUXING: QI_TO_WUXING,
    WUXING_SHENG: WUXING_SHENG,
    WUXING_KE: WUXING_KE,
    CLINICAL_DATA: CLINICAL_DATA,
    QI_CLINICAL: QI_CLINICAL,
    YUN_DATES: YUN_DATES,
    QI_DATES: QI_DATES,

    // 核心推算函数
    yearToGanZhi: yearToGanZhi,
    getSuiYun: getSuiYun,
    getSiTianZaiQuan: getSiTianZaiQuan,
    getZhuQiSixSteps: getZhuQiSixSteps,
    getKeQiSixSteps: getKeQiSixSteps,
    getZhuYunFiveSteps: getZhuYunFiveSteps,
    getKeYunFiveSteps: getKeYunFiveSteps,
    getCurrentQiInfo: getCurrentQiInfo,
    getYunQiTongHua: getYunQiTongHua,
    getKeZhuRelation: getKeZhuRelation,
    getClinicalAdvice: getClinicalAdvice,

    // 渲染函数
    render: render
  };

})();
