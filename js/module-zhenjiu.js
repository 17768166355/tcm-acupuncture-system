/**
 * 针灸穴位库模块 v2.0 - 重构版：JSON数据源 + 穴位定位图 + 进针视频 + 功效症状筛选
 * 基于 GB/T 12346-2006《腧穴名称与定位》国家标准
 * IIFE 模式，暴露 window.ZhenJiu
 * 覆盖14经脉 + 任督二脉 + 董氏奇穴，共571个穴位
 */
;(function (global) {
  'use strict';

  // ========== 经络常量 ==========
  var MERIDIANS = {
    LU:{name:'手太阴肺经',short:'肺经',group:'手三阴'},
    LI:{name:'手阳明大肠经',short:'大肠经',group:'手三阳'},
    ST:{name:'足阳明胃经',short:'胃经',group:'足三阳'},
    SP:{name:'足太阴脾经',short:'脾经',group:'足三阴'},
    HT:{name:'手少阴心经',short:'心经',group:'手三阴'},
    SI:{name:'手太阳小肠经',short:'小肠经',group:'手三阳'},
    BL:{name:'足太阳膀胱经',short:'膀胱经',group:'足三阳'},
    KI:{name:'足少阴肾经',short:'肾经',group:'足三阴'},
    PC:{name:'手厥阴心包经',short:'心包经',group:'手三阴'},
    TE:{name:'手少阳三焦经',short:'三焦经',group:'手三阳'},
    GB:{name:'足少阳胆经',short:'胆经',group:'足三阳'},
    LR:{name:'足厥阴肝经',short:'肝经',group:'足三阴'},
    RN:{name:'任脉',short:'任脉',group:'任督'},
    DU:{name:'督脉',short:'督脉',group:'任督'},
    DONG:{name:'董氏奇穴',short:'董氏奇穴',group:'董氏奇穴'}
  };

  // ========== 内部数据库 ==========
  var DB = [];
  var dataLoaded = false;
  var dataLoading = false;
  var dataCallbacks = [];

  // ========== 经络图片映射 ==========
  var meridianImageMap = {
    'LU': 'images/zhenjiu/meridian_lung.jpg',
    'LI': 'images/zhenjiu/meridian_largeintestine.jpg',
    'ST': 'images/zhenjiu/meridian_stomach.jpg',
    'SP': 'images/zhenjiu/meridian_spleen.jpg',
    'HT': 'images/zhenjiu/meridian_heart.jpg',
    'SI': 'images/zhenjiu/meridian_smallintestine.jpg',
    'BL': 'images/zhenjiu/meridian_bladder.jpg',
    'KI': 'images/zhenjiu/meridian_kidney.jpg',
    'PC': 'images/zhenjiu/meridian_pericardium.jpg',
    'TE': 'images/zhenjiu/meridian_tripleburner.jpg',
    'GB': 'images/zhenjiu/meridian_gallbladder.jpg',
    'LR': 'images/zhenjiu/meridian_liver.jpg',
    'RN': 'images/zhenjiu/meridian_ren.jpg',
    'DU': 'images/zhenjiu/meridian_du.jpg'
  };

  // ========== 穴位定位图映射（全部361个标准穴位） ==========
  var acupointImageMap = {
    // Lung Meridian (LU1-LU11)
    'LU1': 'images/zhenjiu/point_lu1.jpg',
    'LU2': 'images/zhenjiu/point_lu2.jpg',
    'LU3': 'images/zhenjiu/point_lu3.jpg',
    'LU4': 'images/zhenjiu/point_lu4.jpg',
    'LU5': 'images/zhenjiu/point_lu5.jpg',
    'LU6': 'images/zhenjiu/point_lu6.jpg',
    'LU7': 'images/zhenjiu/point_lu7.jpg',
    'LU8': 'images/zhenjiu/point_lu8.jpg',
    'LU9': 'images/zhenjiu/point_lu9.jpg',
    'LU10': 'images/zhenjiu/point_lu10.jpg',
    'LU11': 'images/zhenjiu/point_lu11.jpg',
    // Large Intestine Meridian (LI1-LI20)
    'LI1': 'images/zhenjiu/point_li1.jpg',
    'LI2': 'images/zhenjiu/point_li2.jpg',
    'LI3': 'images/zhenjiu/point_li3.jpg',
    'LI4': 'images/zhenjiu/point_li4.jpg',
    'LI5': 'images/zhenjiu/point_li5.jpg',
    'LI6': 'images/zhenjiu/point_li6.jpg',
    'LI7': 'images/zhenjiu/point_li7.jpg',
    'LI8': 'images/zhenjiu/point_li8.jpg',
    'LI9': 'images/zhenjiu/point_li9.jpg',
    'LI10': 'images/zhenjiu/point_li10.jpg',
    'LI11': 'images/zhenjiu/point_li11.jpg',
    'LI12': 'images/zhenjiu/point_li12.jpg',
    'LI13': 'images/zhenjiu/point_li13.jpg',
    'LI14': 'images/zhenjiu/point_li14.jpg',
    'LI15': 'images/zhenjiu/point_li15.jpg',
    'LI16': 'images/zhenjiu/point_li16.jpg',
    'LI17': 'images/zhenjiu/point_li17.jpg',
    'LI18': 'images/zhenjiu/point_li18.jpg',
    'LI19': 'images/zhenjiu/point_li19.jpg',
    'LI20': 'images/zhenjiu/point_li20.jpg',
    // Stomach Meridian (ST1-ST45)
    'ST1': 'images/zhenjiu/point_st1.jpg',
    'ST2': 'images/zhenjiu/point_st2.jpg',
    'ST3': 'images/zhenjiu/point_st3.jpg',
    'ST4': 'images/zhenjiu/point_st4.jpg',
    'ST5': 'images/zhenjiu/point_st5.jpg',
    'ST6': 'images/zhenjiu/point_st6.jpg',
    'ST7': 'images/zhenjiu/point_st7.jpg',
    'ST8': 'images/zhenjiu/point_st8.jpg',
    'ST9': 'images/zhenjiu/point_st9.jpg',
    'ST10': 'images/zhenjiu/point_st10.jpg',
    'ST11': 'images/zhenjiu/point_st11.jpg',
    'ST12': 'images/zhenjiu/point_st12.jpg',
    'ST13': 'images/zhenjiu/point_st13.jpg',
    'ST14': 'images/zhenjiu/point_st14.jpg',
    'ST15': 'images/zhenjiu/point_st15.jpg',
    'ST16': 'images/zhenjiu/point_st16.jpg',
    'ST17': 'images/zhenjiu/point_st17.jpg',
    'ST18': 'images/zhenjiu/point_st18.jpg',
    'ST19': 'images/zhenjiu/point_st19.jpg',
    'ST20': 'images/zhenjiu/point_st20.jpg',
    'ST21': 'images/zhenjiu/point_st21.jpg',
    'ST22': 'images/zhenjiu/point_st22.jpg',
    'ST23': 'images/zhenjiu/point_st23.jpg',
    'ST24': 'images/zhenjiu/point_st24.jpg',
    'ST25': 'images/zhenjiu/point_st25.jpg',
    'ST26': 'images/zhenjiu/point_st26.jpg',
    'ST27': 'images/zhenjiu/point_st27.jpg',
    'ST28': 'images/zhenjiu/point_st28.jpg',
    'ST29': 'images/zhenjiu/point_st29.jpg',
    'ST30': 'images/zhenjiu/point_st30.jpg',
    'ST31': 'images/zhenjiu/point_st31.jpg',
    'ST32': 'images/zhenjiu/point_st32.jpg',
    'ST33': 'images/zhenjiu/point_st33.jpg',
    'ST34': 'images/zhenjiu/point_st34.jpg',
    'ST35': 'images/zhenjiu/point_st35.jpg',
    'ST36': 'images/zhenjiu/point_st36.jpg',
    'ST37': 'images/zhenjiu/point_st37.jpg',
    'ST38': 'images/zhenjiu/point_st38.jpg',
    'ST39': 'images/zhenjiu/point_st39.jpg',
    'ST40': 'images/zhenjiu/point_st40.jpg',
    'ST41': 'images/zhenjiu/point_st41.jpg',
    'ST42': 'images/zhenjiu/point_st42.jpg',
    'ST43': 'images/zhenjiu/point_st43.jpg',
    'ST44': 'images/zhenjiu/point_st44.jpg',
    'ST45': 'images/zhenjiu/point_st45.jpg',
    // Spleen Meridian (SP1-SP21)
    'SP1': 'images/zhenjiu/point_sp1.jpg',
    'SP2': 'images/zhenjiu/point_sp2.jpg',
    'SP3': 'images/zhenjiu/point_sp3.jpg',
    'SP4': 'images/zhenjiu/point_sp4.jpg',
    'SP5': 'images/zhenjiu/point_sp5.jpg',
    'SP6': 'images/zhenjiu/point_sp6.jpg',
    'SP7': 'images/zhenjiu/point_sp7.jpg',
    'SP8': 'images/zhenjiu/point_sp8.jpg',
    'SP9': 'images/zhenjiu/point_sp9.jpg',
    'SP10': 'images/zhenjiu/point_sp10.jpg',
    'SP11': 'images/zhenjiu/point_sp11.jpg',
    'SP12': 'images/zhenjiu/point_sp12.jpg',
    'SP13': 'images/zhenjiu/point_sp13.jpg',
    'SP14': 'images/zhenjiu/point_sp14.jpg',
    'SP15': 'images/zhenjiu/point_sp15.jpg',
    'SP16': 'images/zhenjiu/point_sp16.jpg',
    'SP17': 'images/zhenjiu/point_sp17.jpg',
    'SP18': 'images/zhenjiu/point_sp18.jpg',
    'SP19': 'images/zhenjiu/point_sp19.jpg',
    'SP20': 'images/zhenjiu/point_sp20.jpg',
    'SP21': 'images/zhenjiu/point_sp21.jpg',
    // Heart Meridian (HT1-HT9)
    'HT1': 'images/zhenjiu/point_ht1.jpg',
    'HT2': 'images/zhenjiu/point_ht2.jpg',
    'HT3': 'images/zhenjiu/point_ht3.jpg',
    'HT4': 'images/zhenjiu/point_ht4.jpg',
    'HT5': 'images/zhenjiu/point_ht5.jpg',
    'HT6': 'images/zhenjiu/point_ht6.jpg',
    'HT7': 'images/zhenjiu/point_ht7.jpg',
    'HT8': 'images/zhenjiu/point_ht8.jpg',
    'HT9': 'images/zhenjiu/point_ht9.jpg',
    // Small Intestine Meridian (SI1-SI19)
    'SI1': 'images/zhenjiu/point_si1.jpg',
    'SI2': 'images/zhenjiu/point_si2.jpg',
    'SI3': 'images/zhenjiu/point_si3.jpg',
    'SI4': 'images/zhenjiu/point_si4.jpg',
    'SI5': 'images/zhenjiu/point_si5.jpg',
    'SI6': 'images/zhenjiu/point_si6.jpg',
    'SI7': 'images/zhenjiu/point_si7.jpg',
    'SI8': 'images/zhenjiu/point_si8.jpg',
    'SI9': 'images/zhenjiu/point_si9.jpg',
    'SI10': 'images/zhenjiu/point_si10.jpg',
    'SI11': 'images/zhenjiu/point_si11.jpg',
    'SI12': 'images/zhenjiu/point_si12.jpg',
    'SI13': 'images/zhenjiu/point_si13.jpg',
    'SI14': 'images/zhenjiu/point_si14.jpg',
    'SI15': 'images/zhenjiu/point_si15.jpg',
    'SI16': 'images/zhenjiu/point_si16.jpg',
    'SI17': 'images/zhenjiu/point_si17.jpg',
    'SI18': 'images/zhenjiu/point_si18.jpg',
    'SI19': 'images/zhenjiu/point_si19.jpg',
    // Bladder Meridian (BL1-BL67)
    'BL1': 'images/zhenjiu/point_bl1.jpg',
    'BL2': 'images/zhenjiu/point_bl2.jpg',
    'BL3': 'images/zhenjiu/point_bl3.jpg',
    'BL4': 'images/zhenjiu/point_bl4.jpg',
    'BL5': 'images/zhenjiu/point_bl5.jpg',
    'BL6': 'images/zhenjiu/point_bl6.jpg',
    'BL7': 'images/zhenjiu/point_bl7.jpg',
    'BL8': 'images/zhenjiu/point_bl8.jpg',
    'BL9': 'images/zhenjiu/point_bl9.jpg',
    'BL10': 'images/zhenjiu/point_bl10.jpg',
    'BL11': 'images/zhenjiu/point_bl11.jpg',
    'BL12': 'images/zhenjiu/point_bl12.jpg',
    'BL13': 'images/zhenjiu/point_bl13.jpg',
    'BL14': 'images/zhenjiu/point_bl14.jpg',
    'BL15': 'images/zhenjiu/point_bl15.jpg',
    'BL16': 'images/zhenjiu/point_bl16.jpg',
    'BL17': 'images/zhenjiu/point_bl17.jpg',
    'BL18': 'images/zhenjiu/point_bl18.jpg',
    'BL19': 'images/zhenjiu/point_bl19.jpg',
    'BL20': 'images/zhenjiu/point_bl20.jpg',
    'BL21': 'images/zhenjiu/point_bl21.jpg',
    'BL22': 'images/zhenjiu/point_bl22.jpg',
    'BL23': 'images/zhenjiu/point_bl23.jpg',
    'BL24': 'images/zhenjiu/point_bl24.jpg',
    'BL25': 'images/zhenjiu/point_bl25.jpg',
    'BL26': 'images/zhenjiu/point_bl26.jpg',
    'BL27': 'images/zhenjiu/point_bl27.jpg',
    'BL28': 'images/zhenjiu/point_bl28.jpg',
    'BL29': 'images/zhenjiu/point_bl29.jpg',
    'BL30': 'images/zhenjiu/point_bl30.jpg',
    'BL31': 'images/zhenjiu/point_bl31.jpg',
    'BL32': 'images/zhenjiu/point_bl32.jpg',
    'BL33': 'images/zhenjiu/point_bl33.jpg',
    'BL34': 'images/zhenjiu/point_bl34.jpg',
    'BL35': 'images/zhenjiu/point_bl35.jpg',
    'BL36': 'images/zhenjiu/point_bl36.jpg',
    'BL37': 'images/zhenjiu/point_bl37.jpg',
    'BL38': 'images/zhenjiu/point_bl38.jpg',
    'BL39': 'images/zhenjiu/point_bl39.jpg',
    'BL40': 'images/zhenjiu/point_bl40.jpg',
    'BL41': 'images/zhenjiu/point_bl41.jpg',
    'BL42': 'images/zhenjiu/point_bl42.jpg',
    'BL43': 'images/zhenjiu/point_bl43.jpg',
    'BL44': 'images/zhenjiu/point_bl44.jpg',
    'BL45': 'images/zhenjiu/point_bl45.jpg',
    'BL46': 'images/zhenjiu/point_bl46.jpg',
    'BL47': 'images/zhenjiu/point_bl47.jpg',
    'BL48': 'images/zhenjiu/point_bl48.jpg',
    'BL49': 'images/zhenjiu/point_bl49.jpg',
    'BL50': 'images/zhenjiu/point_bl50.jpg',
    'BL51': 'images/zhenjiu/point_bl51.jpg',
    'BL52': 'images/zhenjiu/point_bl52.jpg',
    'BL53': 'images/zhenjiu/point_bl53.jpg',
    'BL54': 'images/zhenjiu/point_bl54.jpg',
    'BL55': 'images/zhenjiu/point_bl55.jpg',
    'BL56': 'images/zhenjiu/point_bl56.jpg',
    'BL57': 'images/zhenjiu/point_bl57.jpg',
    'BL58': 'images/zhenjiu/point_bl58.jpg',
    'BL59': 'images/zhenjiu/point_bl59.jpg',
    'BL60': 'images/zhenjiu/point_bl60.jpg',
    'BL61': 'images/zhenjiu/point_bl61.jpg',
    'BL62': 'images/zhenjiu/point_bl62.jpg',
    'BL63': 'images/zhenjiu/point_bl63.jpg',
    'BL64': 'images/zhenjiu/point_bl64.jpg',
    'BL65': 'images/zhenjiu/point_bl65.jpg',
    'BL66': 'images/zhenjiu/point_bl66.jpg',
    'BL67': 'images/zhenjiu/point_bl67.jpg',
    // Kidney Meridian (KI1-KI27)
    'KI1': 'images/zhenjiu/point_ki1.jpg',
    'KI2': 'images/zhenjiu/point_ki2.jpg',
    'KI3': 'images/zhenjiu/point_ki3.jpg',
    'KI4': 'images/zhenjiu/point_ki4.jpg',
    'KI5': 'images/zhenjiu/point_ki5.jpg',
    'KI6': 'images/zhenjiu/point_ki6.jpg',
    'KI7': 'images/zhenjiu/point_ki7.jpg',
    'KI8': 'images/zhenjiu/point_ki8.jpg',
    'KI9': 'images/zhenjiu/point_ki9.jpg',
    'KI10': 'images/zhenjiu/point_ki10.jpg',
    'KI11': 'images/zhenjiu/point_ki11.jpg',
    'KI12': 'images/zhenjiu/point_ki12.jpg',
    'KI13': 'images/zhenjiu/point_ki13.jpg',
    'KI14': 'images/zhenjiu/point_ki14.jpg',
    'KI15': 'images/zhenjiu/point_ki15.jpg',
    'KI16': 'images/zhenjiu/point_ki16.jpg',
    'KI17': 'images/zhenjiu/point_ki17.jpg',
    'KI18': 'images/zhenjiu/point_ki18.jpg',
    'KI19': 'images/zhenjiu/point_ki19.jpg',
    'KI20': 'images/zhenjiu/point_ki20.jpg',
    'KI21': 'images/zhenjiu/point_ki21.jpg',
    'KI22': 'images/zhenjiu/point_ki22.jpg',
    'KI23': 'images/zhenjiu/point_ki23.jpg',
    'KI24': 'images/zhenjiu/point_ki24.jpg',
    'KI25': 'images/zhenjiu/point_ki25.jpg',
    'KI26': 'images/zhenjiu/point_ki26.jpg',
    'KI27': 'images/zhenjiu/point_ki27.jpg',
    // Pericardium Meridian (PC1-PC9)
    'PC1': 'images/zhenjiu/point_pc1.jpg',
    'PC2': 'images/zhenjiu/point_pc2.jpg',
    'PC3': 'images/zhenjiu/point_pc3.jpg',
    'PC4': 'images/zhenjiu/point_pc4.jpg',
    'PC5': 'images/zhenjiu/point_pc5.jpg',
    'PC6': 'images/zhenjiu/point_pc6.jpg',
    'PC7': 'images/zhenjiu/point_pc7.jpg',
    'PC8': 'images/zhenjiu/point_pc8.jpg',
    'PC9': 'images/zhenjiu/point_pc9.jpg',
    // Triple Burner Meridian (TE1-TE23)
    'TE1': 'images/zhenjiu/point_te1.jpg',
    'TE2': 'images/zhenjiu/point_te2.jpg',
    'TE3': 'images/zhenjiu/point_te3.jpg',
    'TE4': 'images/zhenjiu/point_te4.jpg',
    'TE5': 'images/zhenjiu/point_te5.jpg',
    'TE6': 'images/zhenjiu/point_te6.jpg',
    'TE7': 'images/zhenjiu/point_te7.jpg',
    'TE8': 'images/zhenjiu/point_te8.jpg',
    'TE9': 'images/zhenjiu/point_te9.jpg',
    'TE10': 'images/zhenjiu/point_te10.jpg',
    'TE11': 'images/zhenjiu/point_te11.jpg',
    'TE12': 'images/zhenjiu/point_te12.jpg',
    'TE13': 'images/zhenjiu/point_te13.jpg',
    'TE14': 'images/zhenjiu/point_te14.jpg',
    'TE15': 'images/zhenjiu/point_te15.jpg',
    'TE16': 'images/zhenjiu/point_te16.jpg',
    'TE17': 'images/zhenjiu/point_te17.jpg',
    'TE18': 'images/zhenjiu/point_te18.jpg',
    'TE19': 'images/zhenjiu/point_te19.jpg',
    'TE20': 'images/zhenjiu/point_te20.jpg',
    'TE21': 'images/zhenjiu/point_te21.jpg',
    'TE22': 'images/zhenjiu/point_te22.jpg',
    'TE23': 'images/zhenjiu/point_te23.jpg',
    // Gallbladder Meridian (GB1-GB44)
    'GB1': 'images/zhenjiu/point_gb1.jpg',
    'GB2': 'images/zhenjiu/point_gb2.jpg',
    'GB3': 'images/zhenjiu/point_gb3.jpg',
    'GB4': 'images/zhenjiu/point_gb4.jpg',
    'GB5': 'images/zhenjiu/point_gb5.jpg',
    'GB6': 'images/zhenjiu/point_gb6.jpg',
    'GB7': 'images/zhenjiu/point_gb7.jpg',
    'GB8': 'images/zhenjiu/point_gb8.jpg',
    'GB9': 'images/zhenjiu/point_gb9.jpg',
    'GB10': 'images/zhenjiu/point_gb10.jpg',
    'GB11': 'images/zhenjiu/point_gb11.jpg',
    'GB12': 'images/zhenjiu/point_gb12.jpg',
    'GB13': 'images/zhenjiu/point_gb13.jpg',
    'GB14': 'images/zhenjiu/point_gb14.jpg',
    'GB15': 'images/zhenjiu/point_gb15.jpg',
    'GB16': 'images/zhenjiu/point_gb16.jpg',
    'GB17': 'images/zhenjiu/point_gb17.jpg',
    'GB18': 'images/zhenjiu/point_gb18.jpg',
    'GB19': 'images/zhenjiu/point_gb19.jpg',
    'GB20': 'images/zhenjiu/point_gb20.jpg',
    'GB21': 'images/zhenjiu/point_gb21.jpg',
    'GB22': 'images/zhenjiu/point_gb22.jpg',
    'GB23': 'images/zhenjiu/point_gb23.jpg',
    'GB24': 'images/zhenjiu/point_gb24.jpg',
    'GB25': 'images/zhenjiu/point_gb25.jpg',
    'GB26': 'images/zhenjiu/point_gb26.jpg',
    'GB27': 'images/zhenjiu/point_gb27.jpg',
    'GB28': 'images/zhenjiu/point_gb28.jpg',
    'GB29': 'images/zhenjiu/point_gb29.jpg',
    'GB30': 'images/zhenjiu/point_gb30.jpg',
    'GB31': 'images/zhenjiu/point_gb31.jpg',
    'GB32': 'images/zhenjiu/point_gb32.jpg',
    'GB33': 'images/zhenjiu/point_gb33.jpg',
    'GB34': 'images/zhenjiu/point_gb34.jpg',
    'GB35': 'images/zhenjiu/point_gb35.jpg',
    'GB36': 'images/zhenjiu/point_gb36.jpg',
    'GB37': 'images/zhenjiu/point_gb37.jpg',
    'GB38': 'images/zhenjiu/point_gb38.jpg',
    'GB39': 'images/zhenjiu/point_gb39.jpg',
    'GB40': 'images/zhenjiu/point_gb40.jpg',
    'GB41': 'images/zhenjiu/point_gb41.jpg',
    'GB42': 'images/zhenjiu/point_gb42.jpg',
    'GB43': 'images/zhenjiu/point_gb43.jpg',
    'GB44': 'images/zhenjiu/point_gb44.jpg',
    // Liver Meridian (LV1-LV14)
    'LV1': 'images/zhenjiu/point_lv1.jpg',
    'LV2': 'images/zhenjiu/point_lv2.jpg',
    'LV3': 'images/zhenjiu/point_lv3.jpg',
    'LV4': 'images/zhenjiu/point_lv4.jpg',
    'LV5': 'images/zhenjiu/point_lv5.jpg',
    'LV6': 'images/zhenjiu/point_lv6.jpg',
    'LV7': 'images/zhenjiu/point_lv7.jpg',
    'LV8': 'images/zhenjiu/point_lv8.jpg',
    'LV9': 'images/zhenjiu/point_lv9.jpg',
    'LV10': 'images/zhenjiu/point_lv10.jpg',
    'LV11': 'images/zhenjiu/point_lv11.jpg',
    'LV12': 'images/zhenjiu/point_lv12.jpg',
    'LV13': 'images/zhenjiu/point_lv13.jpg',
    'LV14': 'images/zhenjiu/point_lv14.jpg',
    // Ren Meridian (REN1-REN24)
    'REN1': 'images/zhenjiu/point_ren1.jpg',
    'REN2': 'images/zhenjiu/point_ren2.jpg',
    'REN3': 'images/zhenjiu/point_ren3.jpg',
    'REN4': 'images/zhenjiu/point_ren4.jpg',
    'REN5': 'images/zhenjiu/point_ren5.jpg',
    'REN6': 'images/zhenjiu/point_ren6.jpg',
    'REN7': 'images/zhenjiu/point_ren7.jpg',
    'REN8': 'images/zhenjiu/point_ren8.jpg',
    'REN9': 'images/zhenjiu/point_ren9.jpg',
    'REN10': 'images/zhenjiu/point_ren10.jpg',
    'REN11': 'images/zhenjiu/point_ren11.jpg',
    'REN12': 'images/zhenjiu/point_ren12.jpg',
    'REN13': 'images/zhenjiu/point_ren13.jpg',
    'REN14': 'images/zhenjiu/point_ren14.jpg',
    'REN15': 'images/zhenjiu/point_ren15.jpg',
    'REN16': 'images/zhenjiu/point_ren16.jpg',
    'REN17': 'images/zhenjiu/point_ren17.jpg',
    'REN18': 'images/zhenjiu/point_ren18.jpg',
    'REN19': 'images/zhenjiu/point_ren19.jpg',
    'REN20': 'images/zhenjiu/point_ren20.jpg',
    'REN21': 'images/zhenjiu/point_ren21.jpg',
    'REN22': 'images/zhenjiu/point_ren22.jpg',
    'REN23': 'images/zhenjiu/point_ren23.jpg',
    'REN24': 'images/zhenjiu/point_ren24.jpg',
    // Du Meridian (DU1-DU28)
    'DU1': 'images/zhenjiu/point_du1.jpg',
    'DU2': 'images/zhenjiu/point_du2.jpg',
    'DU3': 'images/zhenjiu/point_du3.jpg',
    'DU4': 'images/zhenjiu/point_du4.jpg',
    'DU5': 'images/zhenjiu/point_du5.jpg',
    'DU6': 'images/zhenjiu/point_du6.jpg',
    'DU7': 'images/zhenjiu/point_du7.jpg',
    'DU8': 'images/zhenjiu/point_du8.jpg',
    'DU9': 'images/zhenjiu/point_du9.jpg',
    'DU10': 'images/zhenjiu/point_du10.jpg',
    'DU11': 'images/zhenjiu/point_du11.jpg',
    'DU12': 'images/zhenjiu/point_du12.jpg',
    'DU13': 'images/zhenjiu/point_du13.jpg',
    'DU14': 'images/zhenjiu/point_du14.jpg',
    'DU15': 'images/zhenjiu/point_du15.jpg',
    'DU16': 'images/zhenjiu/point_du16.jpg',
    'DU17': 'images/zhenjiu/point_du17.jpg',
    'DU18': 'images/zhenjiu/point_du18.jpg',
    'DU19': 'images/zhenjiu/point_du19.jpg',
    'DU20': 'images/zhenjiu/point_du20.jpg',
    'DU21': 'images/zhenjiu/point_du21.jpg',
    'DU22': 'images/zhenjiu/point_du22.jpg',
    'DU23': 'images/zhenjiu/point_du23.jpg',
    'DU24': 'images/zhenjiu/point_du24.jpg',
    'DU25': 'images/zhenjiu/point_du25.jpg',
    'DU26': 'images/zhenjiu/point_du26.jpg',
    'DU27': 'images/zhenjiu/point_du27.jpg',
    'DU28': 'images/zhenjiu/point_du28.jpg'
  };

  // ========== 穴位拼音映射（用于临床照片路径） ==========
  var acupointPinyinMap = {
    'LI4':'hegu','ST36':'zusanli','SP6':'sanyinjiao','LV3':'taichong','PC6':'neiguan',
    'LI11':'quchi','GB34':'yanglingquan','BL40':'weizhong','KI3':'taixi','DU20':'baihui',
    'GB20':'fengchi','GB21':'jianjing','REN17':'danzhong','REN6':'qihai','REN4':'guanyuan',
    'REN12':'zhongwan','DU4':'mingmen','BL23':'shenshu','BL18':'ganshu','BL20':'pishu',
    'BL15':'xinshu','BL13':'feishu','DU14':'dazhui','HT7':'shenmen','LU7':'lieque',
    'ST40':'fenglong','SP9':'yinlingquan','GB30':'huantiao','GB39':'xuanzhong','SP10':'xuehai'
  };

  // ========== 视频映射（Top 50 常用穴位 - B站真实搜索） ==========
  var acupointVideoMap = {
    'LI4':'BV12hA6eREto','ST36':'BV11Y411Z7RW','SP6':'BV1Au4m1F7yG','LV3':'BV15h4y1i71V','PC6':'BV1JxQqYGEkz',
    'LI11':'BV16c411U7QG','SP10':'BV1C84y1y735','GB34':'BV1D6HkzrENR','BL40':'BV1DpFXz7EfT','KI3':'BV1qGm1YEEh3',
    'DU20':'BV1TMnizjEu5','GB20':'BV1CZiBY5EQb','GB21':'BV1Qm42137HV','REN17':'BV1fvCFB6EYp','REN6':'BV1s7411G7AR',
    'REN4':'BV1FEydY5ERd','REN12':'BV1j54y1973k','DU4':'BV1AfRGYWEk5','BL23':'BV1nAEszAEWM','BL18':'BV1wHTyzaEKy',
    'BL20':'BV1mN411n7ix','BL15':'BV1dGEizRECD','BL13':'BV11o4y1v76u','DU14':'BV1gY411G7BE','DU26':'BV1De4y1C7zM',
    'HT7':'BV1aD4y1Y78Y','LU7':'BV1oTt7euE92','LU5':'BV1we41197H7','LU11':'BV18tQBYfEPD','LI1':'BV1n7411V7Wv',
    'LI20':'BV1US421X7LF','ST40':'BV1B34y1u7Wi','SP4':'BV17m4y1C7hd','SP3':'BV1Dg4y157Kk','SP9':'BV1T8411k7yf',
    'HT5':'BV1p7411R7f7','SI3':'BV1kX4y1r7M8','SI11':'BV1tL411T7vS','SI19':'BV1JJ4m1T7w4','BL2':'BV1TS4y1c7pz',
    'GB30':'BV1tP411d7b4','GB39':'BV1La411h74R','LV2':'BV1cqoaBqEmn','LV14':'BV1Uk4y1x7bB','LV13':'BV1kz4y1L7Mo',
    'REN3':'BV1RC4y1s72W','REN15':'BV1ywozYPEAC','DU1':'BV1KM4y1z7eh','EX-HN3':'BV1f7411C7W7'
  };

  // ========== 功效分类 ==========
  var EFFECT_CATEGORIES = [
    '止咳平喘','疏肝理气','补气养血','清热泻火','活血化瘀',
    '健脾和胃','温补肾阳','宁心安神','疏风解表','通经活络',
    '理气止痛','调经止带','利水消肿','化痰止咳','醒神开窍',
    '宽胸理气','降逆止呕','清热利湿','益肾固精','散风清热',
    '消肿止痛','舒筋活络','明目退翳','聪耳开窍','通便',
    '止血','降压','降糖','祛风除湿','强壮保健'
  ];

  // ========== 常见症状标签 ==========
  var SYMPTOM_TAGS = [
    '头痛','发热','咳嗽','失眠','胃痛','腰痛','肩痛','膝痛',
    '眩晕','便秘','腹泻','痛经','遗精','阳痿','耳鸣','鼻炎',
    '咽喉肿痛','中风','面瘫','高血压','糖尿病','心悸','水肿',
    '呕吐','呃逆','牙痛','目赤','鼻塞','颈项强痛','半身不遂',
    '月经不调','带下','遗尿','消渴','健忘','癫狂','惊风','中暑',
    '落枕','足跟痛','荨麻疹','湿疹','痔疮','疝气','黄疸','乳痈'
  ];

  // ========== 解剖数据映射 ==========
  var anatomyData = {
    'LU': { muscle: '肱桡肌腱与拇长展肌腱之间', vessel: '头静脉、桡动脉分支', nerve: '前臂外侧皮神经、桡神经浅支', layers: '皮肤→皮下组织→肱桡肌腱与拇长展肌腱之间→旋前方肌' },
    'LI': { muscle: '肱桡肌、桡侧腕伸肌', vessel: '桡动脉分支、头静脉', nerve: '桡神经浅支、前臂外侧皮神经', layers: '皮肤→皮下组织→桡侧腕长伸肌腱与桡侧腕短伸肌腱之间' },
    'ST': { muscle: '胫骨前肌、趾长伸肌', vessel: '胫前动脉、足背静脉网', nerve: '腓深神经、腓浅神经', layers: '皮肤→皮下组织→胫骨前肌→趾长伸肌' },
    'SP': { muscle: '腓肠肌、比目鱼肌', vessel: '胫后动脉、大隐静脉', nerve: '隐神经、胫神经', layers: '皮肤→皮下组织→腓肠肌→比目鱼肌' },
    'HT': { muscle: '尺侧腕屈肌腱', vessel: '尺动脉、尺静脉', nerve: '尺神经', layers: '皮肤→皮下组织→尺侧腕屈肌腱与指浅屈肌腱之间' },
    'SI': { muscle: '尺侧腕伸肌', vessel: '尺动脉分支', nerve: '尺神经手背支', layers: '皮肤→皮下组织→尺侧腕伸肌腱与小指伸肌腱之间' },
    'BL': { muscle: '竖脊肌、臀大肌', vessel: '臀上动脉、臀下动脉', nerve: '臀上皮神经、坐骨神经', layers: '皮肤→皮下组织→胸腰筋膜→竖脊肌' },
    'KI': { muscle: '趾长屈肌、胫骨后肌', vessel: '胫后动脉、足底内侧动脉', nerve: '胫神经', layers: '皮肤→皮下组织→趾长屈肌→胫骨后肌腱' },
    'PC': { muscle: '桡侧腕屈肌腱与掌长肌腱之间', vessel: '正中神经伴行动脉、桡动脉掌支', nerve: '正中神经、前臂内侧皮神经', layers: '皮肤→皮下组织→桡侧腕屈肌腱与掌长肌腱之间→指浅屈肌' },
    'TE': { muscle: '小指固有伸肌、指伸肌', vessel: '尺动脉腕背支', nerve: '尺神经手背支', layers: '皮肤→皮下组织→小指伸肌与无名指伸肌腱之间' },
    'GB': { muscle: '腓骨长肌、趾长伸肌', vessel: '胫前动脉', nerve: '腓浅神经', layers: '皮肤→皮下组织→腓骨长肌→趾长伸肌' },
    'LR': { muscle: '趾长伸肌腱外侧、拇长伸肌腱内侧', vessel: '足背静脉网、跗内侧动脉', nerve: '腓深神经', layers: '皮肤→皮下组织→拇长伸肌腱与趾长伸肌腱之间' },
    'RN': { muscle: '腹白线、腹直肌', vessel: '腹壁浅动脉、腹壁下动脉', nerve: '肋间神经前皮支', layers: '皮肤→皮下组织→腹白线→腹横筋膜→腹膜' },
    'DU': { muscle: '棘上韧带、棘间韧带', vessel: '棘间后静脉丛', nerve: '脊神经后支', layers: '皮肤→皮下组织→棘上韧带→棘间韧带→黄韧带' },
    'DONG': { muscle: '详见各穴定位', vessel: '详见各穴定位', nerve: '详见各穴定位', layers: '详见各穴定位' }
  };

  // ========== 数据加载 ==========
  function loadData(callback) {
    if (dataLoaded) {
      if (callback) callback(true);
      return;
    }
    if (dataLoading) {
      if (callback) dataCallbacks.push(callback);
      return;
    }
    dataLoading = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'data/acupoints_database.json', true);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var json = JSON.parse(xhr.responseText);
          var points = json.acupoints || [];
          DB = [];
          for (var i = 0; i < points.length; i++) {
            var p = points[i];
            var merCode = p.meridian;
            var merInfo = MERIDIANS[merCode] || { name: merCode, short: merCode, group: '董氏奇穴' };
            DB.push({
              id: p.id,
              code: p.code,
              name: p.name,
              meridian: merInfo.name,
              meridianShort: merInfo.short,
              meridianCode: merCode,
              meridianGroup: merInfo.group,
              location: p.location || '',
              indications: p.indications || '',
              needlingMethod: p.needling_method || '',
              niComment: p.ni_comment || '',
              contraindications: p.contraindications || '',
              position3d: p.position_3d || null
            });
          }
          dataLoaded = true;
          dataLoading = false;
          if (callback) callback(true);
          for (var j = 0; j < dataCallbacks.length; j++) {
            dataCallbacks[j](true);
          }
          dataCallbacks = [];
        } catch (e) {
          dataLoading = false;
          console.error('[ZhenJiu] JSON parse error:', e);
          if (callback) callback(false);
        }
      } else {
        dataLoading = false;
        console.error('[ZhenJiu] Load failed: HTTP ' + xhr.status);
        if (callback) callback(false);
      }
    };
    xhr.onerror = function () {
      dataLoading = false;
      console.error('[ZhenJiu] Network error loading data');
      if (callback) callback(false);
    };
    xhr.send();
  }

  // ========== 获取穴位图片 ==========
  function getAcupointImage(point) {
    if (acupointImageMap[point.code]) return acupointImageMap[point.code];
    if (meridianImageMap[point.meridianCode]) return meridianImageMap[point.meridianCode];
    return '';
  }

  // ========== 获取穴位视频 ==========
  function getAcupointVideo(code) {
    return acupointVideoMap[code] || null;
  }

  // ========== 灯箱功能 ==========
  function openLightbox(src, name) {
    var lbOverlay = document.createElement('div');
    lbOverlay.className = 'zj-lightbox-overlay';

    var lbContainer = document.createElement('div');
    lbContainer.className = 'zj-lightbox-container';

    var lbToolbar = document.createElement('div');
    lbToolbar.className = 'zj-lightbox-toolbar';

    var lbTitle = document.createElement('span');
    lbTitle.className = 'zj-lightbox-title';
    lbTitle.textContent = name;
    lbToolbar.appendChild(lbTitle);

    var lbZoomInfo = document.createElement('span');
    lbZoomInfo.className = 'zj-lightbox-zoom-info';
    lbZoomInfo.textContent = '100%';
    lbToolbar.appendChild(lbZoomInfo);

    var lbCloseBtn = document.createElement('button');
    lbCloseBtn.className = 'zj-lightbox-close';
    lbCloseBtn.textContent = '\u2715';
    lbCloseBtn.addEventListener('click', closeLightbox);
    lbToolbar.appendChild(lbCloseBtn);

    lbContainer.appendChild(lbToolbar);

    var lbImgWrap = document.createElement('div');
    lbImgWrap.className = 'zj-lightbox-img-wrap';

    var lbImg = document.createElement('img');
    lbImg.className = 'zj-lightbox-img';
    lbImg.src = src;
    lbImg.alt = name;
    lbImg.draggable = false;
    lbImgWrap.appendChild(lbImg);
    lbContainer.appendChild(lbImgWrap);

    var lbHint = document.createElement('div');
    lbHint.className = 'zj-lightbox-hint';
    lbHint.textContent = '\u6EDA\u8F6E\u7F29\u653E \xB7 \u62D6\u62FD\u79FB\u52A8 \xB7 ESC\u5173\u95ED';
    lbContainer.appendChild(lbHint);

    lbOverlay.appendChild(lbContainer);
    document.body.appendChild(lbOverlay);

    var scale = 1;
    var translateX = 0;
    var translateY = 0;
    var isDragging = false;
    var startX = 0;
    var startY = 0;
    var lastTx = 0;
    var lastTy = 0;

    function updateTransform() {
      lbImg.style.transform = 'translate(' + translateX + 'px, ' + translateY + 'px) scale(' + scale + ')';
      lbZoomInfo.textContent = Math.round(scale * 100) + '%';
    }

    lbImgWrap.addEventListener('wheel', function (e) {
      e.preventDefault();
      var delta = e.deltaY > 0 ? -0.15 : 0.15;
      scale = Math.max(0.3, Math.min(5, scale + delta));
      if (scale <= 1) { translateX = 0; translateY = 0; }
      updateTransform();
    }, { passive: false });

    lbImgWrap.addEventListener('mousedown', function (e) {
      if (scale <= 1) return;
      e.preventDefault();
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      lastTx = translateX;
      lastTy = translateY;
      lbImg.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      translateX = lastTx + (e.clientX - startX);
      translateY = lastTy + (e.clientY - startY);
      updateTransform();
    });

    document.addEventListener('mouseup', function () {
      if (isDragging) {
        isDragging = false;
        lbImg.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
      }
    });

    lbImg.addEventListener('dblclick', function (e) {
      e.preventDefault();
      if (scale > 1) {
        scale = 1; translateX = 0; translateY = 0;
      } else {
        scale = 2.5;
      }
      updateTransform();
      lbImg.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
    });

    function lbEscHandler(e) {
      if (e.key === 'Escape' || e.keyCode === 27) { closeLightbox(); }
    }
    document.addEventListener('keydown', lbEscHandler);

    lbOverlay.addEventListener('click', function (e) {
      if (e.target === lbOverlay || e.target === lbImgWrap) { closeLightbox(); }
    });

    function closeLightbox() {
      document.removeEventListener('keydown', lbEscHandler);
      lbOverlay.remove();
    }
  }

  // ========== 详情弹窗（五标签页版） ==========
  function openDetailModal(point) {
    var overlay = document.createElement('div');
    overlay.className = 'zj-modal-overlay';

    var modal = document.createElement('div');
    modal.className = 'zj-modal';

    var header = document.createElement('div');
    header.className = 'zj-modal-header';

    var titleArea = document.createElement('div');
    titleArea.className = 'zj-modal-title-area';

    var titleEl = document.createElement('h2');
    titleEl.className = 'zj-modal-title';
    titleEl.textContent = point.name;

    var codeEl = document.createElement('span');
    codeEl.className = 'zj-modal-code';
    codeEl.textContent = point.code;

    var merTag = document.createElement('span');
    merTag.className = 'zj-modal-mer-tag';
    merTag.textContent = point.meridianShort;
    var gc = getGroupColor(point.meridianGroup);
    merTag.style.color = gc.color;
    merTag.style.borderColor = gc.color;
    merTag.style.background = gc.bg;

    titleArea.appendChild(titleEl);
    titleArea.appendChild(codeEl);
    titleArea.appendChild(merTag);
    header.appendChild(titleArea);

    var closeBtn = document.createElement('button');
    closeBtn.className = 'zj-modal-close';
    closeBtn.textContent = '\u2715';
    closeBtn.addEventListener('click', closeModal);
    header.appendChild(closeBtn);
    modal.appendChild(header);

    // Tab bar
    var tabBar = document.createElement('div');
    tabBar.className = 'zj-modal-tabs';
    var tabDefs = [
      { key: 'locate', label: '\u5B9A\u4F4D\u53D6\u7A74' },
      { key: 'needle', label: '\u9488\u523A' },
      { key: 'anatomy', label: '\u89E3\u5256' },
      { key: 'indication', label: '\u4E3B\u6CBB\u529F\u6548' },
      { key: 'therapy', label: '\u5916\u6CBB\u6CD5' }
    ];
    var tabContents = {};
    tabDefs.forEach(function (td) {
      var tab = document.createElement('button');
      tab.className = 'zj-modal-tab' + (td.key === 'locate' ? ' active' : '');
      tab.textContent = td.label;
      tab.dataset.tab = td.key;
      tab.addEventListener('click', function () {
        tabBar.querySelectorAll('.zj-modal-tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        for (var k in tabContents) {
          if (tabContents.hasOwnProperty(k)) {
            tabContents[k].style.display = k === td.key ? 'block' : 'none';
          }
        }
        // Lazy creation
        if (!tabCreated[td.key]) {
          tabCreated[td.key] = true;
          buildTabContent(td.key, tabContents[td.key]);
        }
      });
      tabBar.appendChild(tab);
    });
    modal.appendChild(tabBar);

    // Body
    var body = document.createElement('div');
    body.className = 'zj-modal-body';

    // Create tab content containers
    tabDefs.forEach(function (td) {
      var pane = document.createElement('div');
      pane.className = 'zj-tab-content' + (td.key === 'locate' ? ' active' : '');
      pane.style.display = td.key === 'locate' ? 'block' : 'none';
      tabContents[td.key] = pane;
      body.appendChild(pane);
    });

    modal.appendChild(body);
    overlay.appendChild(modal);

    // Track which tabs have been built
    var tabCreated = { locate: false, needle: false, anatomy: false, indication: false, therapy: false };

    // ===== Helper: parse needling method into technique cards =====
    function parseNeedlingTechniques(nm) {
      var techniques = [];
      if (!nm) return techniques;
      // Match patterns like 直刺 0.5～1寸, 斜刺 0.5～0.8寸, 平刺 0.3～0.5寸
      var re = /(直刺|斜刺|平刺|向上斜刺|向下斜刺|向内斜刺|向外斜刺)\s*(\d+\.?\d*)\s*[～~\-—]\s*(\d+\.?\d*)\s*寸/g;
      var m;
      while ((m = re.exec(nm)) !== null) {
        var name = m[1];
        var angle = '90\u00B0';
        var direction = '\u5782\u76F4\u8FDB\u9488';
        if (name.indexOf('\u659C\u523A') !== -1) {
          angle = '45\u00B0';
          direction = '\u503E\u659C\u8FDB\u9488';
          if (name.indexOf('\u5411\u5916') !== -1) direction = '\u5411\u5916\u659C\u523A';
          else if (name.indexOf('\u5411\u5185') !== -1) direction = '\u5411\u5185\u659C\u523A';
          else if (name.indexOf('\u5411\u4E0A') !== -1) direction = '\u5411\u4E0A\u659C\u523A';
          else if (name.indexOf('\u5411\u4E0B') !== -1) direction = '\u5411\u4E0B\u659C\u523A';
        } else if (name.indexOf('\u5E73\u523A') !== -1) {
          angle = '15\u00B0';
          direction = '\u6C34\u5E73\u8FDB\u9488';
        }
        techniques.push({ name: name, angle: angle, depth: m[2] + '\uFF5E' + m[3] + '\u5BF8', direction: direction });
      }
      // If no match, try single depth
      if (techniques.length === 0) {
        var singleRe = /(直刺|斜刺|平刺)\s*(\d+\.?\d*)\s*寸/g;
        var sm;
        while ((sm = singleRe.exec(nm)) !== null) {
          var sn = sm[1];
          var sa = sn.indexOf('\u659C') !== -1 ? '45\u00B0' : (sn.indexOf('\u5E73') !== -1 ? '15\u00B0' : '90\u00B0');
          techniques.push({ name: sn, angle: sa, depth: sm[2] + '\u5BF8', direction: '\u5782\u76F4\u8FDB\u9488' });
        }
      }
      return techniques;
    }

    // ===== Helper: parse location into steps =====
    function parseLocationSteps(loc) {
      if (!loc) return [];
      var steps = [];
      // Split by common separators
      var parts = loc.split(/[，,；;。]/).filter(function(s) { return s.trim().length > 0; });
      if (parts.length === 1) {
        // Try splitting by more patterns
        parts = loc.split(/\s+/).filter(function(s) { return s.trim().length > 2; });
      }
      if (parts.length <= 1) {
        steps.push('\u60A3\u8005\u53D6\u9002\u5F53\u4F53\u4F4D');
        steps.push(loc.trim());
        return steps;
      }
      // Use first part as posture, middle as landmark, last as final position
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        if (p.length > 0) steps.push(p);
        if (steps.length >= 3) break;
      }
      return steps;
    }

    // ===== Helper: generate effect tags from indications =====
    function generateEffectTags(indications) {
      if (!indications) return [];
      var tags = [];
      var matched = {};
      EFFECT_CATEGORIES.forEach(function (cat) {
        if (indications.indexOf(cat) !== -1 && !matched[cat]) {
          matched[cat] = true;
          tags.push(cat);
        }
      });
      return tags.slice(0, 8);
    }

    // ===== Helper: create SVG needle animation =====
    function createNeedleSVG(point) {
      var nm = point.needlingMethod || '';
      var angle = 90, angleLabel = '\u76F4\u523A', depthMin = 0.5, depthMax = 1.0;
      var isBloodLet = nm.indexOf('\u70B9\u523A\u51FA\u8840') !== -1 || nm.indexOf('\u523A\u51FA\u8840') !== -1;
      var isMoxi = nm.indexOf('\u53EF\u7078') !== -1 || nm.indexOf('\u7078') !== -1;

      if (nm.indexOf('\u5E73\u523A') !== -1) { angle = 15; angleLabel = '\u5E73\u523A'; }
      else if (nm.indexOf('\u659C\u523A') !== -1) {
        angle = 45; angleLabel = '\u659C\u523A';
        if (nm.indexOf('\u5411\u5916') !== -1) angleLabel = '\u5411\u5916\u659C\u523A';
        else if (nm.indexOf('\u5411\u5185') !== -1) angleLabel = '\u5411\u5185\u659C\u523A';
        else if (nm.indexOf('\u5411\u4E0A') !== -1) angleLabel = '\u5411\u4E0A\u659C\u523A';
        else if (nm.indexOf('\u5411\u4E0B') !== -1) angleLabel = '\u5411\u4E0B\u659C\u523A';
      }
      else { angle = 90; angleLabel = '\u76F4\u523A'; }

      var depthMatch = nm.match(/(\d+\.?\d*)\s*[～~\-—]\s*(\d+\.?\d*)\s*寸/);
      if (depthMatch) {
        depthMin = parseFloat(depthMatch[1]);
        depthMax = parseFloat(depthMatch[2]);
      } else {
        var singleMatch = nm.match(/(\d+\.?\d*)\s*寸/);
        if (singleMatch) { depthMin = depthMax = parseFloat(singleMatch[1]); }
      }
      var depthAvg = (depthMin + depthMax) / 2;

      var bodyPart = 'arm';
      var mc = point.meridianCode || '';
      if (mc === 'ST' || mc === 'SP' || mc === 'LR' || mc === 'GB' || mc === 'KI' || mc === 'BL') bodyPart = 'leg';
      if (mc === 'RN' || mc === 'DU' || mc === 'EX-HN3') bodyPart = 'trunk';
      if (mc === 'GB' && (point.code === 'GB20' || point.code === 'GB21')) bodyPart = 'head';
      if (mc === 'DU' && point.code === 'DU20') bodyPart = 'head';
      if (mc === 'BL' && point.code === 'BL2') bodyPart = 'head';
      if (mc === 'SI' && point.code === 'SI19') bodyPart = 'head';
      if (mc === 'LI' && point.code === 'LI20') bodyPart = 'head';
      if (mc === 'ST' && point.code === 'ST2') bodyPart = 'head';

      var svgNS = 'http://www.w3.org/2000/svg';
      var svgW = 320, svgH = 280;
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', svgW);
      svg.setAttribute('height', svgH);
      svg.setAttribute('viewBox', '0 0 ' + svgW + ' ' + svgH);
      svg.style.display = 'block';
      svg.style.margin = '0 auto';
      svg.style.borderRadius = '8px';
      svg.style.background = '#0d1117';
      svg.style.border = '1px solid #2a3a5c';

      var defs = document.createElementNS(svgNS, 'defs');

      var skinGrad = document.createElementNS(svgNS, 'linearGradient');
      skinGrad.id = 'zjSkinGrad2';
      var s1 = document.createElementNS(svgNS, 'stop');
      s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', '#f5d0a9');
      var s2 = document.createElementNS(svgNS, 'stop');
      s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', '#e8b88a');
      skinGrad.appendChild(s1); skinGrad.appendChild(s2);
      defs.appendChild(skinGrad);

      var metalGrad = document.createElementNS(svgNS, 'linearGradient');
      metalGrad.id = 'zjMetalGrad2';
      var m1 = document.createElementNS(svgNS, 'stop');
      m1.setAttribute('offset', '0%'); m1.setAttribute('stop-color', '#e0e0e0');
      var m2 = document.createElementNS(svgNS, 'stop');
      m2.setAttribute('offset', '50%'); m2.setAttribute('stop-color', '#a0a0a0');
      var m3 = document.createElementNS(svgNS, 'stop');
      m3.setAttribute('offset', '100%'); m3.setAttribute('stop-color', '#c8c8c8');
      metalGrad.appendChild(m1); metalGrad.appendChild(m2); metalGrad.appendChild(m3);
      defs.appendChild(metalGrad);

      var handleGrad = document.createElementNS(svgNS, 'linearGradient');
      handleGrad.id = 'zjHandleGrad2';
      var h1 = document.createElementNS(svgNS, 'stop');
      h1.setAttribute('offset', '0%'); h1.setAttribute('stop-color', '#d0d0d0');
      var h2 = document.createElementNS(svgNS, 'stop');
      h2.setAttribute('offset', '100%'); h2.setAttribute('stop-color', '#909090');
      handleGrad.appendChild(h1); handleGrad.appendChild(h2);
      defs.appendChild(handleGrad);

      var glowFilter = document.createElementNS(svgNS, 'filter');
      glowFilter.id = 'zjGlow2';
      glowFilter.setAttribute('x', '-50%'); glowFilter.setAttribute('y', '-50%');
      glowFilter.setAttribute('width', '200%'); glowFilter.setAttribute('height', '200%');
      var feGauss = document.createElementNS(svgNS, 'feGaussianBlur');
      feGauss.setAttribute('stdDeviation', '3');
      feGauss.setAttribute('result', 'blur');
      glowFilter.appendChild(feGauss);
      var feMerge = document.createElementNS(svgNS, 'feMerge');
      var fm1 = document.createElementNS(svgNS, 'feMergeNode');
      fm1.setAttribute('in', 'blur');
      var fm2 = document.createElementNS(svgNS, 'feMergeNode');
      fm2.setAttribute('in', 'SourceGraphic');
      feMerge.appendChild(fm1); feMerge.appendChild(fm2);
      glowFilter.appendChild(feMerge);
      defs.appendChild(glowFilter);

      svg.appendChild(defs);

      var bodyGroup = document.createElementNS(svgNS, 'g');
      bodyGroup.setAttribute('class', 'zj-svg-body');

      if (bodyPart === 'arm') {
        var armShape = document.createElementNS(svgNS, 'ellipse');
        armShape.setAttribute('cx', 160); armShape.setAttribute('cy', 160);
        armShape.setAttribute('rx', 70); armShape.setAttribute('ry', 55);
        armShape.setAttribute('fill', 'url(#zjSkinGrad2)');
        armShape.setAttribute('opacity', '0.6');
        armShape.setAttribute('stroke', '#d4a574');
        armShape.setAttribute('stroke-width', '1.5');
        bodyGroup.appendChild(armShape);
        for (var li = -2; li <= 2; li++) {
          var muscleLine = document.createElementNS(svgNS, 'line');
          muscleLine.setAttribute('x1', 100); muscleLine.setAttribute('y1', 160 + li * 15);
          muscleLine.setAttribute('x2', 220); muscleLine.setAttribute('y2', 160 + li * 15);
          muscleLine.setAttribute('stroke', '#d4a574');
          muscleLine.setAttribute('stroke-width', '0.5');
          muscleLine.setAttribute('opacity', '0.3');
          bodyGroup.appendChild(muscleLine);
        }
      } else if (bodyPart === 'leg') {
        var legShape = document.createElementNS(svgNS, 'ellipse');
        legShape.setAttribute('cx', 160); legShape.setAttribute('cy', 165);
        legShape.setAttribute('rx', 80); legShape.setAttribute('ry', 65);
        legShape.setAttribute('fill', 'url(#zjSkinGrad2)');
        legShape.setAttribute('opacity', '0.6');
        legShape.setAttribute('stroke', '#d4a574');
        legShape.setAttribute('stroke-width', '1.5');
        bodyGroup.appendChild(legShape);
        for (var li2 = -2; li2 <= 2; li2++) {
          var muscleLine2 = document.createElementNS(svgNS, 'line');
          muscleLine2.setAttribute('x1', 90); muscleLine2.setAttribute('y1', 165 + li2 * 18);
          muscleLine2.setAttribute('x2', 230); muscleLine2.setAttribute('y2', 165 + li2 * 18);
          muscleLine2.setAttribute('stroke', '#d4a574');
          muscleLine2.setAttribute('stroke-width', '0.5');
          muscleLine2.setAttribute('opacity', '0.3');
          bodyGroup.appendChild(muscleLine2);
        }
      } else if (bodyPart === 'head') {
        var headShape = document.createElementNS(svgNS, 'ellipse');
        headShape.setAttribute('cx', 160); headShape.setAttribute('cy', 140);
        headShape.setAttribute('rx', 65); headShape.setAttribute('ry', 75);
        headShape.setAttribute('fill', 'url(#zjSkinGrad2)');
        headShape.setAttribute('opacity', '0.5');
        headShape.setAttribute('stroke', '#d4a574');
        headShape.setAttribute('stroke-width', '1.5');
        bodyGroup.appendChild(headShape);
      } else {
        var trunkRect = document.createElementNS(svgNS, 'rect');
        trunkRect.setAttribute('x', 70); trunkRect.setAttribute('y', 80);
        trunkRect.setAttribute('width', 180); trunkRect.setAttribute('height', 160);
        trunkRect.setAttribute('rx', 20);
        trunkRect.setAttribute('fill', 'url(#zjSkinGrad2)');
        trunkRect.setAttribute('opacity', '0.5');
        trunkRect.setAttribute('stroke', '#d4a574');
        trunkRect.setAttribute('stroke-width', '1.5');
        bodyGroup.appendChild(trunkRect);
        var centerLine = document.createElementNS(svgNS, 'line');
        centerLine.setAttribute('x1', 160); centerLine.setAttribute('y1', 90);
        centerLine.setAttribute('x2', 160); centerLine.setAttribute('y2', 230);
        centerLine.setAttribute('stroke', '#d4a574');
        centerLine.setAttribute('stroke-width', '0.8');
        centerLine.setAttribute('opacity', '0.4');
        centerLine.setAttribute('stroke-dasharray', '4,3');
        bodyGroup.appendChild(centerLine);
      }
      svg.appendChild(bodyGroup);

      var pointCx = 160, pointCy = bodyPart === 'head' ? 130 : (bodyPart === 'trunk' ? 155 : 160);
      var pointDot = document.createElementNS(svgNS, 'circle');
      pointDot.setAttribute('cx', pointCx); pointDot.setAttribute('cy', pointCy);
      pointDot.setAttribute('r', '5');
      pointDot.setAttribute('fill', '#ff4444');
      pointDot.setAttribute('filter', 'url(#zjGlow2)');
      var pulseAnim = document.createElementNS(svgNS, 'animate');
      pulseAnim.setAttribute('attributeName', 'r');
      pulseAnim.setAttribute('values', '4;7;4');
      pulseAnim.setAttribute('dur', '2s');
      pulseAnim.setAttribute('repeatCount', 'indefinite');
      pointDot.appendChild(pulseAnim);
      var pulseOpacity = document.createElementNS(svgNS, 'animate');
      pulseOpacity.setAttribute('attributeName', 'opacity');
      pulseOpacity.setAttribute('values', '0.6;1;0.6');
      pulseOpacity.setAttribute('dur', '2s');
      pulseOpacity.setAttribute('repeatCount', 'indefinite');
      pointDot.appendChild(pulseOpacity);
      svg.appendChild(pointDot);

      var deqiRipple = document.createElementNS(svgNS, 'circle');
      deqiRipple.setAttribute('cx', pointCx); deqiRipple.setAttribute('cy', pointCy);
      deqiRipple.setAttribute('r', '5');
      deqiRipple.setAttribute('fill', 'none');
      deqiRipple.setAttribute('stroke', '#4ecdc4');
      deqiRipple.setAttribute('stroke-width', '1.5');
      deqiRipple.setAttribute('opacity', '0');
      var deqiAnimR = document.createElementNS(svgNS, 'animate');
      deqiAnimR.setAttribute('attributeName', 'r');
      deqiAnimR.setAttribute('values', '5;25;5');
      deqiAnimR.setAttribute('dur', '2.5s');
      deqiAnimR.setAttribute('begin', '1.5s');
      deqiAnimR.setAttribute('repeatCount', 'indefinite');
      deqiRipple.appendChild(deqiAnimR);
      var deqiAnimO = document.createElementNS(svgNS, 'animate');
      deqiAnimO.setAttribute('attributeName', 'opacity');
      deqiAnimO.setAttribute('values', '0;0.8;0');
      deqiAnimO.setAttribute('dur', '2.5s');
      deqiAnimO.setAttribute('begin', '1.5s');
      deqiAnimO.setAttribute('repeatCount', 'indefinite');
      deqiRipple.appendChild(deqiAnimO);
      svg.appendChild(deqiRipple);

      var needleGroup = document.createElementNS(svgNS, 'g');
      needleGroup.setAttribute('class', 'zj-svg-needle-group');

      var needleLen = 80;
      var insertDepth = depthAvg * 30;
      if (insertDepth > 60) insertDepth = 60;
      if (insertDepth < 15) insertDepth = 15;

      needleGroup.setAttribute('transform', 'rotate(' + (90 - angle) + ', ' + pointCx + ', ' + pointCy + ')');

      var needleMoveAnim = document.createElementNS(svgNS, 'animateTransform');
      needleMoveAnim.setAttribute('attributeName', 'transform');
      needleMoveAnim.setAttribute('type', 'translate');
      needleMoveAnim.setAttribute('values', '0,-' + (needleLen + 10) + ';0,0;0,0;0,-' + (needleLen + 10));
      needleMoveAnim.setAttribute('dur', '4s');
      needleMoveAnim.setAttribute('repeatCount', 'indefinite');
      needleMoveAnim.setAttribute('calcMode', 'spline');
      needleMoveAnim.setAttribute('keySplines', '0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1');
      needleGroup.appendChild(needleMoveAnim);

      var handleLen = 22;
      var handleRect = document.createElementNS(svgNS, 'rect');
      handleRect.setAttribute('x', pointCx - 4);
      handleRect.setAttribute('y', pointCy - needleLen);
      handleRect.setAttribute('width', 8);
      handleRect.setAttribute('height', handleLen);
      handleRect.setAttribute('rx', 2);
      handleRect.setAttribute('fill', 'url(#zjHandleGrad2)');
      handleRect.setAttribute('stroke', '#707070');
      handleRect.setAttribute('stroke-width', '0.5');
      needleGroup.appendChild(handleRect);

      for (var hi = 0; hi < 4; hi++) {
        var spiralLine = document.createElementNS(svgNS, 'line');
        spiralLine.setAttribute('x1', pointCx - 4);
        spiralLine.setAttribute('y1', pointCy - needleLen + 4 + hi * 5);
        spiralLine.setAttribute('x2', pointCx + 4);
        spiralLine.setAttribute('y2', pointCy - needleLen + 7 + hi * 5);
        spiralLine.setAttribute('stroke', '#888');
        spiralLine.setAttribute('stroke-width', '0.8');
        needleGroup.appendChild(spiralLine);
      }

      var bodyLen = needleLen - handleLen;
      var needleBodyRect = document.createElementNS(svgNS, 'rect');
      needleBodyRect.setAttribute('x', pointCx - 1.2);
      needleBodyRect.setAttribute('y', pointCy - needleLen + handleLen);
      needleBodyRect.setAttribute('width', 2.4);
      needleBodyRect.setAttribute('height', bodyLen);
      needleBodyRect.setAttribute('fill', 'url(#zjMetalGrad2)');
      needleGroup.appendChild(needleBodyRect);

      var tipY = pointCy;
      var tip = document.createElementNS(svgNS, 'polygon');
      tip.setAttribute('points', (pointCx - 1.2) + ',' + (tipY - 4) + ' ' + (pointCx + 1.2) + ',' + (tipY - 4) + ' ' + pointCx + ',' + tipY);
      tip.setAttribute('fill', '#d0d0d0');
      needleGroup.appendChild(tip);

      svg.appendChild(needleGroup);

      var twistGroup = document.createElementNS(svgNS, 'g');
      twistGroup.setAttribute('transform-origin', pointCx + ' ' + (pointCy - needleLen + handleLen / 2));
      var twistAnim = document.createElementNS(svgNS, 'animateTransform');
      twistAnim.setAttribute('attributeName', 'transform');
      twistAnim.setAttribute('type', 'rotate');
      twistAnim.setAttribute('values', '0 ' + pointCx + ' ' + (pointCy - needleLen + handleLen/2) + ';8 ' + pointCx + ' ' + (pointCy - needleLen + handleLen/2) + ';-8 ' + pointCx + ' ' + (pointCy - needleLen + handleLen/2) + ';0 ' + pointCx + ' ' + (pointCy - needleLen + handleLen/2));
      twistAnim.setAttribute('dur', '0.8s');
      twistAnim.setAttribute('begin', '1.5s');
      twistAnim.setAttribute('repeatCount', 'indefinite');
      twistGroup.appendChild(twistAnim);
      var twistHandle = handleRect.cloneNode(true);
      twistGroup.appendChild(twistHandle);
      svg.appendChild(twistGroup);

      var angleText = document.createElementNS(svgNS, 'text');
      angleText.setAttribute('x', 15); angleText.setAttribute('y', 25);
      angleText.setAttribute('fill', '#4ecdc4');
      angleText.setAttribute('font-size', '12');
      angleText.setAttribute('font-weight', '600');
      angleText.textContent = '\u9488\u523A\u89D2\u5EA6: ' + angleLabel + ' (' + angle + '\u00B0)';
      svg.appendChild(angleText);

      var depthText = document.createElementNS(svgNS, 'text');
      depthText.setAttribute('x', 15); depthText.setAttribute('y', 45);
      depthText.setAttribute('fill', '#f7dc6f');
      depthText.setAttribute('font-size', '12');
      depthText.setAttribute('font-weight', '600');
      depthText.textContent = '\u9488\u523A\u6DF1\u5EA6: ' + depthMin + '\uFF5E' + depthMax + ' \u5BF8';
      svg.appendChild(depthText);

      var methodTags = [];
      methodTags.push(angleLabel);
      if (isBloodLet) methodTags.push('\u70B9\u523A\u51FA\u8840');
      if (isMoxi) methodTags.push('\u53EF\u7078');
      var methodText = document.createElementNS(svgNS, 'text');
      methodText.setAttribute('x', 15); methodText.setAttribute('y', 65);
      methodText.setAttribute('fill', '#bb8fce');
      methodText.setAttribute('font-size', '11');
      methodText.textContent = '\u624B\u6CD5: ' + methodTags.join(' \xB7 ');
      svg.appendChild(methodText);

      var deqiText = document.createElementNS(svgNS, 'text');
      deqiText.setAttribute('x', pointCx + 20); deqiText.setAttribute('y', pointCy - 15);
      deqiText.setAttribute('fill', '#4ecdc4');
      deqiText.setAttribute('font-size', '11');
      deqiText.setAttribute('opacity', '0');
      var deqiTextAnim = document.createElementNS(svgNS, 'animate');
      deqiTextAnim.setAttribute('attributeName', 'opacity');
      deqiTextAnim.setAttribute('values', '0;0;1;1;0');
      deqiTextAnim.setAttribute('dur', '4s');
      deqiTextAnim.setAttribute('repeatCount', 'indefinite');
      deqiText.appendChild(deqiTextAnim);
      deqiText.textContent = '\u5F97\u6C14 \u2713';
      svg.appendChild(deqiText);

      var nameText = document.createElementNS(svgNS, 'text');
      nameText.setAttribute('x', pointCx); nameText.setAttribute('y', svgH - 10);
      nameText.setAttribute('fill', '#e0e0e0');
      nameText.setAttribute('font-size', '13');
      nameText.setAttribute('font-weight', '600');
      nameText.setAttribute('text-anchor', 'middle');
      nameText.textContent = point.name + ' (' + point.code + ') \xB7 ' + point.meridianShort;
      svg.appendChild(nameText);

      if (angle !== 90) {
        var angleLine = document.createElementNS(svgNS, 'line');
        angleLine.setAttribute('x1', pointCx); angleLine.setAttribute('y1', pointCy);
        angleLine.setAttribute('x2', pointCx);
        angleLine.setAttribute('y2', pointCy - 50);
        angleLine.setAttribute('stroke', '#4ecdc4');
        angleLine.setAttribute('stroke-width', '0.8');
        angleLine.setAttribute('stroke-dasharray', '3,3');
        angleLine.setAttribute('opacity', '0.5');
        svg.appendChild(angleLine);
        var angleArc = document.createElementNS(svgNS, 'path');
        var arcR = 30;
        var startAngle = -90;
        var endAngle = -90 + (90 - angle);
        var x1 = pointCx + arcR * Math.cos(startAngle * Math.PI / 180);
        var y1 = pointCy + arcR * Math.sin(startAngle * Math.PI / 180);
        var x2 = pointCx + arcR * Math.cos(endAngle * Math.PI / 180);
        var y2 = pointCy + arcR * Math.sin(endAngle * Math.PI / 180);
        angleArc.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' A ' + arcR + ' ' + arcR + ' 0 0 1 ' + x2 + ' ' + y2);
        angleArc.setAttribute('fill', 'none');
        angleArc.setAttribute('stroke', '#4ecdc4');
        angleArc.setAttribute('stroke-width', '1');
        angleArc.setAttribute('opacity', '0.6');
        svg.appendChild(angleArc);
      }

      return svg;
    }

    // ===== Build tab content =====
    function buildTabContent(tabKey, container) {
      if (tabKey === 'locate') buildLocateTab(container);
      else if (tabKey === 'needle') buildNeedleTab(container);
      else if (tabKey === 'anatomy') buildAnatomyTab(container);
      else if (tabKey === 'indication') buildIndicationTab(container);
      else if (tabKey === 'therapy') buildTherapyTab(container);
    }

    // ===== Tab 1: 定位取穴 =====
    function buildLocateTab(container) {
      // Main image
      var py = acupointPinyinMap[point.code] || '';
      var clinicalSrc = py ? 'images/zhenjiu/clinical_' + py + '_locate.jpg' : '';
      var standardSrc = getAcupointImage(point);
      var imgWrap = document.createElement('div');
      imgWrap.className = 'zj-locate-img-wrap';
      var img = document.createElement('img');
      img.className = 'zj-locate-img';
      img.alt = point.name + ' \u5B9A\u4F4D\u56FE';
      img.loading = 'lazy';
      // Try clinical photo first
      img.onload = function() {};
      img.onerror = function() {
        if (img.src.indexOf('clinical_') !== -1 && standardSrc) {
          img.src = standardSrc;
        } else {
          imgWrap.style.display = 'none';
        }
      };
      img.src = clinicalSrc;
      img.addEventListener('click', function() {
        openLightbox(img.src, point.name + ' - \u5B9A\u4F4D\u53D6\u7A74');
      });
      imgWrap.appendChild(img);
      container.appendChild(imgWrap);

      // Step-by-step location
      var steps = parseLocationSteps(point.location);
      if (steps.length > 0) {
        var stepsDiv = document.createElement('div');
        stepsDiv.className = 'zj-locate-steps';
        var stepsTitle = document.createElement('div');
        stepsTitle.className = 'zj-locate-steps-title';
        stepsTitle.textContent = '\u5206\u6B65\u53D6\u7A74';
        stepsDiv.appendChild(stepsTitle);
        for (var i = 0; i < steps.length; i++) {
          var stepDiv = document.createElement('div');
          stepDiv.className = 'zj-locate-step';
          var badge = document.createElement('span');
          badge.className = 'zj-locate-step-badge';
          badge.textContent = (i + 1);
          var stepText = document.createElement('span');
          stepText.className = 'zj-locate-step-text';
          stepText.textContent = '\u7B2C' + (i + 1) + '\u6B65\uFF1A' + steps[i];
          stepDiv.appendChild(badge);
          stepDiv.appendChild(stepText);
          stepsDiv.appendChild(stepDiv);
        }
        container.appendChild(stepsDiv);
      }

      // National standard location
      if (point.location) {
        var stdDiv = document.createElement('div');
        stdDiv.className = 'zj-locate-standard';
        var stdTitle = document.createElement('div');
        stdTitle.className = 'zj-locate-standard-title';
        stdTitle.textContent = '\u56FD\u5BB6\u5B9A\u4F4D\u6807\u51C6\uFF08GB/T 12346-2006\uFF09';
        stdDiv.appendChild(stdTitle);
        var stdText = document.createElement('div');
        stdText.className = 'zj-locate-standard-text';
        stdText.textContent = point.location;
        stdDiv.appendChild(stdText);
        container.appendChild(stdDiv);
      }

      // Same meridian points
      var relatedPoints = DB.filter(function (p) {
        return p.meridianCode === point.meridianCode && p.code !== point.code;
      }).slice(0, 12);
      if (relatedPoints.length > 0) {
        var relSection = document.createElement('div');
        relSection.className = 'zj-modal-related';
        relSection.style.marginTop = '16px';
        var relTitle = document.createElement('div');
        relTitle.className = 'zj-modal-related-title';
        relTitle.textContent = '\u540C\u7ECF\u7A74\u4F4D';
        relSection.appendChild(relTitle);
        var relList = document.createElement('div');
        relList.className = 'zj-modal-related-list';
        relatedPoints.forEach(function (rp) {
          var relItem = document.createElement('span');
          relItem.className = 'zj-modal-related-item';
          relItem.textContent = rp.name;
          relItem.title = rp.code + ' - ' + rp.indications;
          relItem.addEventListener('click', function () {
            closeModal();
            setTimeout(function () { openDetailModal(rp); }, 200);
          });
          relList.appendChild(relItem);
        });
        relSection.appendChild(relList);
        container.appendChild(relSection);
      }
    }

    // ===== Tab 2: 针刺 =====
    function buildNeedleTab(container) {
      // Clinical needle photo
      var needlePhotoSrc = py ? 'images/zhenjiu/clinical_' + py + '_needle.jpg' : '';
      var photoWrap = document.createElement('div');
      photoWrap.className = 'zj-needle-photo';
      var photoImg = document.createElement('img');
      photoImg.alt = point.name + ' \u8FDB\u9488\u56FE';
      photoImg.loading = 'lazy';
      photoImg.onerror = function() { photoWrap.style.display = 'none'; };
      photoImg.src = needlePhotoSrc;
      photoImg.addEventListener('click', function() {
        openLightbox(photoImg.src, point.name + ' - \u9488\u523A');
      });
      photoWrap.appendChild(photoImg);
      container.appendChild(photoWrap);

      // Technique cards
      var techniques = parseNeedlingTechniques(point.needlingMethod);
      if (techniques.length > 0) {
        var techTitle = document.createElement('div');
        techTitle.className = 'zj-locate-steps-title';
        techTitle.textContent = '\u591A\u79CD\u9488\u523A\u624B\u6CD5';
        container.appendChild(techTitle);

        var techGrid = document.createElement('div');
        techGrid.className = 'zj-technique-cards';
        techniques.forEach(function (tech) {
          var card = document.createElement('div');
          card.className = 'zj-technique-card';
          var cardName = document.createElement('div');
          cardName.className = 'zj-technique-card-name';
          cardName.textContent = tech.name;
          card.appendChild(cardName);
          var rows = [
            { label: '\u89D2\u5EA6', value: tech.angle },
            { label: '\u6DF1\u5EA6', value: tech.depth },
            { label: '\u65B9\u5411', value: tech.direction }
          ];
          rows.forEach(function (r) {
            var row = document.createElement('div');
            row.className = 'zj-technique-card-row';
            var lbl = document.createElement('span');
            lbl.className = 'zj-technique-card-label';
            lbl.textContent = r.label;
            var val = document.createElement('span');
            val.className = 'zj-technique-card-value';
            val.textContent = r.value;
            row.appendChild(lbl);
            row.appendChild(val);
            card.appendChild(row);
          });
          techGrid.appendChild(card);
        });
        container.appendChild(techGrid);
      }

      // Tags
      var nm = point.needlingMethod || '';
      var hasMoxi = nm.indexOf('\u53EF\u7078') !== -1 || nm.indexOf('\u7078') !== -1;
      var hasBlood = nm.indexOf('\u70B9\u523A\u51FA\u8840') !== -1 || nm.indexOf('\u523A\u51FA\u8840') !== -1;
      if (hasMoxi || hasBlood) {
        var tagsWrap = document.createElement('div');
        tagsWrap.className = 'zj-needle-tags';
        if (hasMoxi) {
          var moxiTag = document.createElement('span');
          moxiTag.className = 'zj-needle-tag zj-needle-tag-moxi';
          moxiTag.textContent = '\u53EF\u7078';
          tagsWrap.appendChild(moxiTag);
        }
        if (hasBlood) {
          var bloodTag = document.createElement('span');
          bloodTag.className = 'zj-needle-tag zj-needle-tag-blood';
          bloodTag.textContent = '\u70B9\u523A\u51FA\u8840';
          tagsWrap.appendChild(bloodTag);
        }
        container.appendChild(tagsWrap);
      }

      // SVG animation
      var svgTitle = document.createElement('div');
      svgTitle.className = 'zj-locate-steps-title';
      svgTitle.textContent = '\u8FDB\u9488\u52A8\u753B\u793A\u610F';
      svgTitle.style.marginTop = '16px';
      container.appendChild(svgTitle);
      container.appendChild(createNeedleSVG(point));

      // Contraindications
      if (point.contraindications) {
        var warnDiv = document.createElement('div');
        warnDiv.className = 'zj-needle-warning';
        warnDiv.textContent = '\u9488\u523A\u6CE8\u610F\u4E8B\u9879\uFF1A' + point.contraindications;
        container.appendChild(warnDiv);
      }
    }

    // ===== Tab 3: 解剖 =====
    function buildAnatomyTab(container) {
      var ad = anatomyData[point.meridianCode] || anatomyData['DONG'];
      var sections = [
        { icon: '\uD83D\uDCAA', title: '\u3010\u808C\u8089\u3011Muscle', text: ad.muscle },
        { icon: '\uD83E\uDE78', title: '\u3010\u8840\u7BA1\u3011Blood Vessels', text: ad.vessel },
        { icon: '\u26A1', title: '\u3010\u795E\u7ECF\u3011Nerves', text: ad.nerve },
        { icon: '\uD83D\uDD2C', title: '\u3010\u7EC4\u7EC7\u5C42\u6B21\u3011Tissue Layers', text: ad.layers }
      ];
      var cardsDiv = document.createElement('div');
      cardsDiv.className = 'zj-anatomy-cards';
      sections.forEach(function (sec) {
        var card = document.createElement('div');
        card.className = 'zj-anatomy-card';
        var icon = document.createElement('div');
        icon.className = 'zj-anatomy-card-icon';
        icon.textContent = sec.icon;
        card.appendChild(icon);
        var title = document.createElement('div');
        title.className = 'zj-anatomy-card-title';
        title.textContent = sec.title;
        card.appendChild(title);
        var text = document.createElement('div');
        text.className = 'zj-anatomy-card-text';
        text.textContent = sec.text;
        card.appendChild(text);
        cardsDiv.appendChild(card);
      });
      container.appendChild(cardsDiv);

      // Note about meridian
      var noteDiv = document.createElement('div');
      noteDiv.className = 'zj-locate-standard';
      noteDiv.style.marginTop = '16px';
      var noteTitle = document.createElement('div');
      noteTitle.className = 'zj-locate-standard-title';
      noteTitle.textContent = '\u6CE8\uFF1A' + point.meridianShort + ' \u89E3\u5256\u53C2\u8003';
      noteDiv.appendChild(noteTitle);
      var noteText = document.createElement('div');
      noteText.className = 'zj-locate-standard-text';
      noteText.textContent = '\u4EE5\u4E0A\u89E3\u5256\u5C42\u6B21\u4E3A ' + point.meridianShort + ' \u5178\u578B\u7A74\u4F4D\u7684\u89E3\u5256\u7ED3\u6784\uFF0C\u5B9E\u9645\u5C42\u6B21\u53EF\u80FD\u56E0\u7A74\u4F4D\u4F4D\u7F6E\u4E0D\u540C\u800C\u6709\u5DEE\u5F02\u3002';
      noteDiv.appendChild(noteText);
      container.appendChild(noteDiv);
    }

    // ===== Tab 4: 主治功效 =====
    function buildIndicationTab(container) {
      // Indications list
      if (point.indications) {
        var indTitle = document.createElement('div');
        indTitle.className = 'zj-locate-steps-title';
        indTitle.textContent = '\u4E3B\u6CBB';
        container.appendChild(indTitle);

        var indParts = point.indications.split(/[，,；;]/).filter(function(s) { return s.trim().length > 0; });
        var indList = document.createElement('div');
        indList.className = 'zj-indications-list';
        indParts.forEach(function (part) {
          var item = document.createElement('div');
          item.className = 'zj-indication-item';
          var bullet = document.createElement('span');
          bullet.className = 'zj-indication-bullet';
          var text = document.createElement('span');
          text.textContent = part.trim();
          item.appendChild(bullet);
          item.appendChild(text);
          indList.appendChild(item);
        });
        container.appendChild(indList);
      }

      // Ni comment
      if (point.niComment) {
        var niBox = document.createElement('div');
        niBox.className = 'zj-ni-comment-box';
        var niTitle = document.createElement('div');
        niTitle.className = 'zj-ni-comment-title';
        niTitle.textContent = '\u502A\u6D77\u53A6\u8BC4\u8BBA';
        niBox.appendChild(niTitle);
        var niText = document.createElement('div');
        niText.className = 'zj-ni-comment-text';
        niText.textContent = point.niComment;
        niBox.appendChild(niText);
        container.appendChild(niBox);
      }

      // Effect tags
      var tags = generateEffectTags(point.indications);
      if (tags.length > 0) {
        var tagsTitle = document.createElement('div');
        tagsTitle.className = 'zj-locate-steps-title';
        tagsTitle.textContent = '\u529F\u6548\u6807\u7B7E';
        tagsTitle.style.marginTop = '16px';
        container.appendChild(tagsTitle);
        var tagsWrap = document.createElement('div');
        tagsWrap.className = 'zj-effect-tags';
        tags.forEach(function (tag) {
          var tagEl = document.createElement('span');
          tagEl.className = 'zj-effect-tag-item';
          tagEl.textContent = tag;
          tagsWrap.appendChild(tagEl);
        });
        container.appendChild(tagsWrap);
      }
    }

    // ===== Tab 5: 外治法 =====
    function buildTherapyTab(container) {
      var nm = point.needlingMethod || '';
      var hasMoxi = nm.indexOf('\u53EF\u7078') !== -1 || nm.indexOf('\u7078') !== -1;
      var techniques = parseNeedlingTechniques(nm);

      var therapies = [];

      // 1. 针刺
      therapies.push({
        icon: '\uD83E\uDEAA',
        name: '\u9488\u523A (Acupuncture)',
        items: nm ? [nm] : ['\u6682\u65E0\u9488\u523A\u6CD5\u8BB0\u5F55'],
        note: point.contraindications ? '\u7981\u5FCC\uFF1A' + point.contraindications : null
      });

      // 2. 艾灸
      if (hasMoxi) {
        therapies.push({
          icon: '\uD83D\uDD25',
          name: '\u827E\u7078 (Moxibustion)',
          items: [
            '\u827E\u7099\u7078 3\uFF5E5\u58EE',
            '\u827E\u6761\u7078 5\uFF5E10\u5206\u949F',
            '\u6E29\u9488\u7078 15\uFF5E20\u5206\u949F'
          ],
          note: null
        });
      } else {
        therapies.push({
          icon: '\uD83D\uDD25',
          name: '\u827E\u7078 (Moxibustion)',
          items: ['\u6B64\u7A74\u4E00\u822C\u4E0D\u7078'],
          note: null
        });
      }

      // 3. 按摩
      therapies.push({
        icon: '\uD83D\uDC86',
        name: '\u6309\u6469 (Massage/Tui Na)',
        items: [
          '\u6309\u63C9\u6CD5\uFF1A\u7528\u62C7\u6307\u6309\u63C93\uFF5E5\u5206\u949F',
          '\u70B9\u6309\u6CD5\uFF1A\u7528\u62C7\u6307\u5C16\u70B9\u6309\u81F3\u6709\u9178\u80C0\u611F',
          '\u63A8\u6CD5\uFF1A\u6CBF\u7ECF\u7EDC\u65B9\u5411\u63A8\u64E620\uFF5E30\u6B21'
        ],
        note: null
      });

      // 4. 刮痧
      therapies.push({
        icon: '\uD83E\uDEB8',
        name: '\u522E\u75E7 (Gua Sha)',
        items: [
          '\u7528\u522E\u75E7\u677F\u6CBF\u7ECF\u7EDC\u65B9\u5411\u522E\u62ED',
          '\u529B\u5EA6\u7531\u8F7B\u5230\u91CD\uFF0C\u4EE5\u76AE\u80A4\u5FAE\u7EA2\u4E3A\u5EA6',
          '\u6BCF\u6B21\u522E20\uFF5E30\u6B21'
        ],
        note: '\u76AE\u80A4\u7834\u635F\u5904\u7981\u522E'
      });

      // 5. 拔罐
      therapies.push({
        icon: '\uD83E\uDEB4',
        name: '\u62D4\u7F50 (Cupping)',
        items: [
          '\u7559\u7F505\uFF5E10\u5206\u949F',
          '\u95EA\u7F503\uFF5E5\u6B21',
          '\u6CE8\u610F\uFF1A\u9AA8\u9ABC\u7A81\u51FA\u5904\u4E0D\u5B9C\u62D4\u7F50'
        ],
        note: null
      });

      // 6. 砭石
      therapies.push({
        icon: '\uD83E\uDEA8',
        name: '\u7827\u77F3 (Bian Stone)',
        items: [
          '\u7528\u7827\u77F3\u522E\u64E6\u7A74\u4F4D\u5C40\u90E8',
          '\u529B\u5EA6\u8F7B\u67D4\uFF0C\u4EE5\u76AE\u80A4\u5FAE\u7EA2\u53D1\u70ED\u4E3A\u5EA6',
          '\u6BCF\u6B2110\uFF5E15\u5206\u949F'
        ],
        note: null
      });

      var cardsDiv = document.createElement('div');
      cardsDiv.className = 'zj-therapy-cards';
      therapies.forEach(function (therapy) {
        var card = document.createElement('div');
        card.className = 'zj-therapy-card';
        var cardHeader = document.createElement('div');
        cardHeader.className = 'zj-therapy-card-header';
        var icon = document.createElement('span');
        icon.className = 'zj-therapy-card-icon';
        icon.textContent = therapy.icon;
        cardHeader.appendChild(icon);
        var name = document.createElement('span');
        name.className = 'zj-therapy-card-name';
        name.textContent = therapy.name;
        cardHeader.appendChild(name);
        card.appendChild(cardHeader);

        var cardBody = document.createElement('div');
        cardBody.className = 'zj-therapy-card-body';
        therapy.items.forEach(function (item) {
          var itemEl = document.createElement('div');
          itemEl.className = 'zj-therapy-item';
          itemEl.textContent = item;
          cardBody.appendChild(itemEl);
        });
        if (therapy.note) {
          var note = document.createElement('div');
          note.className = 'zj-therapy-note';
          note.textContent = therapy.note;
          cardBody.appendChild(note);
        }
        card.appendChild(cardBody);
        cardsDiv.appendChild(card);
      });
      container.appendChild(cardsDiv);
    }

    // Build first tab immediately
    tabCreated.locate = true;
    buildTabContent('locate', tabContents['locate']);

    function closeModal() {
      document.body.style.overflow = '';
      overlay.remove();
      document.removeEventListener('keydown', escHandler);
    }

    function escHandler(e) {
      if (e.key === 'Escape' || e.keyCode === 27) { closeModal(); }
    }
    document.addEventListener('keydown', escHandler);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) { closeModal(); }
    });

    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
  }

  // ========== 辅助函数 ==========
  function getGroupColor(group) {
    var colors = {
      '\u624B\u4E09\u9634': { color: '#ff6b9d', bg: 'rgba(255,107,157,0.12)' },
      '\u624B\u4E09\u9633': { color: '#4ecdc4', bg: 'rgba(78,205,196,0.12)' },
      '\u8DB3\u4E09\u9634': { color: '#45b7a0', bg: 'rgba(69,183,160,0.12)' },
      '\u8DB3\u4E09\u9633': { color: '#f7dc6f', bg: 'rgba(247,220,111,0.12)' },
      '\u4EFB\u7763': { color: '#bb8fce', bg: 'rgba(187,143,206,0.12)' },
      '\u8463\u6C0F\u5947\u7A74': { color: '#e67e22', bg: 'rgba(230,126,34,0.12)' }
    };
    return colors[group] || { color: '#888', bg: 'rgba(136,136,136,0.1)' };
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ========== 主模块 ==========
  var ZhenJiu = {
    getAll: function () { return DB.slice(); },

    getByMeridian: function (code) {
      return DB.filter(function (p) { return p.meridianCode === code; });
    },

    search: function (keyword) {
      if (!keyword) return [];
      var kw = keyword.toLowerCase();
      var kwLen = kw.length;
      return DB.filter(function (p) {
        // 穴位名匹配
        if (p.name.indexOf(keyword) !== -1) return true;
        // 编号匹配
        if (p.code.toLowerCase().indexOf(kw) !== -1) return true;
        // 经络名匹配
        if (p.meridian.indexOf(keyword) !== -1) return true;
        if (p.meridianShort.indexOf(keyword) !== -1) return true;
        // 功效/主治匹配
        if (p.indications.indexOf(keyword) !== -1) return true;
        // 针刺方法匹配
        if (p.needlingMethod.indexOf(keyword) !== -1) return true;
        // 倪师评注匹配
        if (p.niComment && p.niComment.indexOf(keyword) !== -1) return true;
        // 定位匹配
        if (p.location && p.location.indexOf(keyword) !== -1) return true;
        // 禁忌匹配
        if (p.contraindications && p.contraindications.indexOf(keyword) !== -1) return true;
        // 症状关键词模糊匹配（至少2个字）
        if (kwLen >= 2) {
          var fields = [p.indications, p.needlingMethod, p.niComment, p.location, p.meridian].join('');
          // 检查关键词的每个字是否都在字段中出现（容错匹配）
          var allCharsFound = true;
          for (var i = 0; i < kwLen; i++) {
            if (fields.indexOf(keyword[i]) === -1) {
              allCharsFound = false;
              break;
            }
          }
          if (allCharsFound) return true;
        }
        return false;
      });
    },

    getByEffect: function (effect) {
      if (!effect) return [];
      return DB.filter(function (p) {
        // 模糊匹配：功效标签是 indications 或 needlingMethod 的子串
        var ind = (p.indications || '') + (p.needlingMethod || '') + (p.niComment || '');
        return ind.indexOf(effect) !== -1;
      });
    },

    getBySymptom: function (symptom) {
      if (!symptom) return [];
      var kw = symptom;
      return DB.map(function (p) {
        var score = 0;
        var ind = p.indications || '';
        var nm = p.needlingMethod || '';
        var ni = p.niComment || '';
        // Count occurrences
        var idx = -1;
        while ((idx = ind.indexOf(kw, idx + 1)) !== -1) { score += 2; }
        idx = -1;
        while ((idx = nm.indexOf(kw, idx + 1)) !== -1) { score += 1; }
        idx = -1;
        while ((idx = ni.indexOf(kw, idx + 1)) !== -1) { score += 1; }
        if (score > 0) return { point: p, score: score };
        return null;
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).map(function (r) { return r.point; });
    },

    getMeridians: function () {
      var result = {};
      for (var k in MERIDIANS) {
        if (MERIDIANS.hasOwnProperty(k)) {
          result[k] = { name: MERIDIANS[k].name, short: MERIDIANS[k].short, group: MERIDIANS[k].group };
        }
      }
      return result;
    },

    count: function () { return DB.length; },

    // ========== render ==========
    render: function (container) {
      if (!container) {
        console.warn('[ZhenJiu] render: container is required');
        return;
      }
      var el = typeof container === 'string' ? document.querySelector(container) : container;
      if (!el) {
        console.warn('[ZhenJiu] render: container not found');
        return;
      }

      // Inject CSS
      var style = document.createElement('style');
      style.textContent = getStyles();
      document.head.appendChild(style);

      // Show loading state
      el.innerHTML = '';
      el.className = 'zj-root';
      var loadingEl = document.createElement('div');
      loadingEl.className = 'zj-loading';
      loadingEl.textContent = '\u6B63\u5728\u52A0\u8F7D\u7A74\u4F4D\u6570\u636E\u5E93...';
      el.appendChild(loadingEl);

      loadData(function (success) {
        if (!success) {
          el.innerHTML = '';
          var errEl = document.createElement('div');
          errEl.className = 'zj-loading-error';
          errEl.textContent = '\u52A0\u8F7D\u7A74\u4F4D\u6570\u636E\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u6216\u6570\u636E\u6587\u4EF6';
          el.appendChild(errEl);
          return;
        }
        buildUI(el);
      });
    }
  };

  // ========== UI构建 ==========
  function buildUI(el) {
    el.innerHTML = '';
    el.className = 'zj-root';

    var groupColors = {
      '\u624B\u4E09\u9634': { color: '#ff6b9d', bg: 'rgba(255,107,157,0.12)' },
      '\u624B\u4E09\u9633': { color: '#4ecdc4', bg: 'rgba(78,205,196,0.12)' },
      '\u8DB3\u4E09\u9634': { color: '#45b7a0', bg: 'rgba(69,183,160,0.12)' },
      '\u8DB3\u4E09\u9633': { color: '#f7dc6f', bg: 'rgba(247,220,111,0.12)' },
      '\u4EFB\u7763': { color: '#bb8fce', bg: 'rgba(187,143,206,0.12)' },
      '\u8463\u6C0F\u5947\u7A74': { color: '#e67e22', bg: 'rgba(230,126,34,0.12)' }
    };

    var groupOrder = ['\u624B\u4E09\u9634', '\u624B\u4E09\u9633', '\u8DB3\u4E09\u9634', '\u8DB3\u4E09\u9633', '\u4EFB\u7763', '\u8463\u6C0F\u5947\u7A74'];

    // Build meridian tree
    var meridianTree = {};
    for (var mk in MERIDIANS) {
      if (!MERIDIANS.hasOwnProperty(mk)) continue;
      var m = MERIDIANS[mk];
      if (!meridianTree[m.group]) meridianTree[m.group] = [];
      meridianTree[m.group].push({ key: mk, name: m.name, short: m.short });
    }

    // State
    var currentMode = 'meridian'; // meridian | effect | symptom
    var currentFilter = { meridian: null, group: null, keyword: '', effect: '', symptom: '' };

    // ========== Sidebar ==========
    var sidebar = document.createElement('div');
    sidebar.className = 'zj-sidebar';

    // Title
    var titleEl = document.createElement('div');
    titleEl.className = 'zj-title';
    titleEl.textContent = '\u9488\u7078\u7A74\u4F4D\u5E93';
    sidebar.appendChild(titleEl);

    // Search
    var searchBox = document.createElement('input');
    searchBox.className = 'zj-search-box';
    searchBox.type = 'text';
    searchBox.placeholder = '\u641C\u7D22\u7A74\u4F4D\u3001\u7ECF\u7EDC\u3001\u529F\u6548\u3001\u75C7\u72B6\u3001\u5B9A\u4F4D...';
    searchBox.addEventListener('input', function () {
      currentFilter.keyword = this.value.trim();
      renderCards();
    });
    sidebar.appendChild(searchBox);

    // Mode tabs
    var modeTabs = document.createElement('div');
    modeTabs.className = 'zj-mode-tabs';

    var modes = [
      { key: 'meridian', label: '\u7ECF\u7EDC\u6D4F\u89C8' },
      { key: 'effect', label: '\u529F\u6548\u67E5\u627E' },
      { key: 'symptom', label: '\u75C7\u72B6\u5339\u914D' }
    ];

    modes.forEach(function (mode) {
      var tab = document.createElement('button');
      tab.className = 'zj-mode-tab' + (mode.key === currentMode ? ' active' : '');
      tab.textContent = mode.label;
      tab.dataset.mode = mode.key;
      tab.addEventListener('click', function () {
        currentMode = mode.key;
        currentFilter.meridian = null;
        currentFilter.group = null;
        currentFilter.effect = '';
        currentFilter.symptom = '';
        modeTabs.querySelectorAll('.zj-mode-tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        renderFilterSection();
        renderCards();
      });
      modeTabs.appendChild(tab);
    });
    sidebar.appendChild(modeTabs);

    // Filter section container
    var filterSection = document.createElement('div');
    filterSection.className = 'zj-filter-section';
    sidebar.appendChild(filterSection);

    // Stats
    var statsEl = document.createElement('div');
    statsEl.className = 'zj-stats';
    sidebar.appendChild(statsEl);

    // ========== Main ==========
    var main = document.createElement('div');
    main.className = 'zj-main';

    // ========== Render filter section ==========
    function renderFilterSection() {
      filterSection.innerHTML = '';

      if (currentMode === 'meridian') {
        groupOrder.forEach(function (group) {
          var groupDiv = document.createElement('div');
          groupDiv.className = 'zj-filter-group';

          var groupHeader = document.createElement('div');
          groupHeader.className = 'zj-filter-group-header';
          var gc = groupColors[group] || { color: '#888' };
          var groupDot = document.createElement('span');
          groupDot.className = 'zj-filter-group-dot';
          groupDot.style.background = gc.color;
          groupHeader.appendChild(groupDot);

          var groupLabel = document.createElement('span');
          groupLabel.className = 'zj-filter-group-label';
          groupLabel.textContent = group;
          groupHeader.appendChild(groupLabel);

          var groupCount = document.createElement('span');
          groupCount.className = 'zj-filter-group-count';
          var totalInGroup = meridianTree[group] ? meridianTree[group].reduce(function (sum, mer) {
            return sum + DB.filter(function (p) { return p.meridianCode === mer.key; }).length;
          }, 0) : 0;
          groupCount.textContent = totalInGroup;
          groupHeader.appendChild(groupCount);

          var chevron = document.createElement('span');
          chevron.className = 'zj-filter-chevron';
          chevron.textContent = '\u25B6';
          groupHeader.appendChild(chevron);

          groupDiv.appendChild(groupHeader);

          var merList = document.createElement('div');
          merList.className = 'zj-filter-mer-list';
          merList.style.display = 'none';

          var meridians = meridianTree[group] || [];
          meridians.forEach(function (mer) {
            var count = DB.filter(function (p) { return p.meridianCode === mer.key; }).length;
            var item = document.createElement('div');
            item.className = 'zj-filter-mer-item';
            if (currentFilter.meridian === mer.key) item.classList.add('active');

            var merIcon = document.createElement('span');
            merIcon.className = 'zj-filter-mer-icon';
            merIcon.textContent = mer.key;
            merIcon.style.color = gc.color;
            merIcon.style.borderColor = gc.color;
            item.appendChild(merIcon);

            var merLabel = document.createElement('span');
            merLabel.className = 'zj-filter-mer-label';
            merLabel.textContent = mer.short;
            item.appendChild(merLabel);

            var merCount = document.createElement('span');
            merCount.className = 'zj-filter-mer-count';
            merCount.textContent = count;
            item.appendChild(merCount);

            item.addEventListener('click', function () {
              currentFilter.meridian = mer.key;
              currentFilter.group = null;
              currentFilter.keyword = '';
              searchBox.value = '';
              filterSection.querySelectorAll('.zj-filter-mer-item').forEach(function (mi) { mi.classList.remove('active'); });
              item.classList.add('active');
              renderCards();
            });
            merList.appendChild(item);
          });

          groupDiv.appendChild(merList);

          groupHeader.addEventListener('click', function () {
            var isOpen = merList.style.display !== 'none';
            merList.style.display = isOpen ? 'none' : 'block';
            chevron.textContent = isOpen ? '\u25B6' : '\u25BC';
          });

          filterSection.appendChild(groupDiv);
        });

        // Default: expand first group
        var firstList = filterSection.querySelector('.zj-filter-mer-list');
        var firstChevron = filterSection.querySelector('.zj-filter-chevron');
        if (firstList) firstList.style.display = 'block';
        if (firstChevron) firstChevron.textContent = '\u25BC';

      } else if (currentMode === 'effect') {
        var effectTitle = document.createElement('div');
        effectTitle.className = 'zj-filter-section-title';
        effectTitle.textContent = '\u529F\u6548\u5206\u7C7B';
        filterSection.appendChild(effectTitle);

        var effectGrid = document.createElement('div');
        effectGrid.className = 'zj-effect-tag-grid';

        EFFECT_CATEGORIES.forEach(function (eff) {
          var tag = document.createElement('span');
          tag.className = 'zj-effect-tag';
          tag.textContent = eff;
          if (currentFilter.effect === eff) tag.classList.add('active');
          tag.addEventListener('click', function () {
            if (currentFilter.effect === eff) {
              currentFilter.effect = '';
            } else {
              currentFilter.effect = eff;
            }
            effectGrid.querySelectorAll('.zj-effect-tag').forEach(function (t) { t.classList.remove('active'); });
            if (currentFilter.effect) tag.classList.add('active');
            renderCards();
          });
          effectGrid.appendChild(tag);
        });
        filterSection.appendChild(effectGrid);

      } else if (currentMode === 'symptom') {
        var symptomTitle = document.createElement('div');
        symptomTitle.className = 'zj-filter-section-title';
        symptomTitle.textContent = '\u75C7\u72B6\u5339\u914D';
        filterSection.appendChild(symptomTitle);

        var symptomInput = document.createElement('input');
        symptomInput.className = 'zj-symptom-input';
        symptomInput.type = 'text';
        symptomInput.placeholder = '\u8F93\u5165\u75C7\u72B6\u63CF\u8FF0...';
        symptomInput.value = currentFilter.symptom;
        symptomInput.addEventListener('input', function () {
          currentFilter.symptom = this.value.trim();
          renderCards();
        });
        filterSection.appendChild(symptomInput);

        var symptomGrid = document.createElement('div');
        symptomGrid.className = 'zj-effect-tag-grid';

        SYMPTOM_TAGS.forEach(function (sym) {
          var tag = document.createElement('span');
          tag.className = 'zj-effect-tag zj-symptom-tag';
          tag.textContent = sym;
          if (currentFilter.symptom === sym) tag.classList.add('active');
          tag.addEventListener('click', function () {
            currentFilter.symptom = sym;
            symptomInput.value = sym;
            symptomGrid.querySelectorAll('.zj-effect-tag').forEach(function (t) { t.classList.remove('active'); });
            tag.classList.add('active');
            renderCards();
          });
          symptomGrid.appendChild(tag);
        });
        filterSection.appendChild(symptomGrid);
      }
    }

    // ========== Render cards ==========
    function renderCards() {
      main.innerHTML = '';

      var data = [];

      if (currentFilter.keyword) {
        data = ZhenJiu.search(currentFilter.keyword);
      } else if (currentMode === 'meridian' && currentFilter.meridian) {
        data = ZhenJiu.getByMeridian(currentFilter.meridian);
      } else if (currentMode === 'effect' && currentFilter.effect) {
        data = ZhenJiu.getByEffect(currentFilter.effect);
      } else if (currentMode === 'symptom' && currentFilter.symptom) {
        data = ZhenJiu.getBySymptom(currentFilter.symptom);
      } else if (currentMode === 'meridian') {
        // Show all
        data = DB.slice();
      } else {
        data = [];
      }

      // Update stats
      var statsLabel = '';
      if (currentFilter.keyword) {
        statsLabel = '\u641C\u7D22 "' + currentFilter.keyword + '"';
      } else if (currentMode === 'meridian' && currentFilter.meridian) {
        statsLabel = MERIDIANS[currentFilter.meridian] ? MERIDIANS[currentFilter.meridian].name : currentFilter.meridian;
      } else if (currentMode === 'effect' && currentFilter.effect) {
        statsLabel = '\u529F\u6548: ' + currentFilter.effect;
      } else if (currentMode === 'symptom' && currentFilter.symptom) {
        statsLabel = '\u75C7\u72B6: ' + currentFilter.symptom;
      } else {
        statsLabel = '\u5168\u90E8\u7A74\u4F4D';
      }
      statsEl.textContent = statsLabel + ' \u2014 ' + data.length + ' \u4E2A\u7A74\u4F4D';

      // Meridian banner
      if (currentMode === 'meridian' && currentFilter.meridian && meridianImageMap[currentFilter.meridian]) {
        var banner = document.createElement('div');
        banner.className = 'zj-meridian-banner';
        var bannerName = document.createElement('div');
        bannerName.className = 'zj-meridian-banner-name';
        bannerName.textContent = MERIDIANS[currentFilter.meridian] ? MERIDIANS[currentFilter.meridian].name : '';
        banner.appendChild(bannerName);
        var bannerImg = document.createElement('img');
        bannerImg.className = 'zj-meridian-banner-img';
        bannerImg.src = meridianImageMap[currentFilter.meridian];
        bannerImg.alt = bannerName.textContent;
        bannerImg.loading = 'lazy';
        bannerImg.onerror = function () { bannerImg.style.display = 'none'; };
        banner.appendChild(bannerImg);
        main.appendChild(banner);
      }

      if (data.length === 0) {
        var noResult = document.createElement('div');
        noResult.className = 'zj-no-result';
        noResult.innerHTML = '<div class="zj-no-result-icon">&#x2753;</div><div>\u672A\u627E\u5230\u5339\u914D\u7684\u7A74\u4F4D</div>';
        main.appendChild(noResult);
        return;
      }

      var list = document.createElement('div');
      list.className = 'zj-acupoint-list';

      data.forEach(function (point) {
        var gc = getGroupColor(point.meridianGroup);
        var card = document.createElement('div');
        card.className = 'zj-acupoint-card';

        // Card image
        var imgSrc = getAcupointImage(point);
        if (imgSrc) {
          var cardImgWrap = document.createElement('div');
          cardImgWrap.className = 'zj-card-img';
          var cardImg = document.createElement('img');
          cardImg.src = imgSrc;
          cardImg.alt = point.name;
          cardImg.loading = 'lazy';
          cardImg.onerror = function () { cardImgWrap.style.display = 'none'; };
          cardImg.addEventListener('click', function (e) {
            e.stopPropagation();
            openLightbox(imgSrc, point.name + ' - ' + point.meridianShort);
          });
          cardImgWrap.appendChild(cardImg);
          card.appendChild(cardImgWrap);
        }

        // Card body
        var cardBody = document.createElement('div');
        cardBody.className = 'zj-card-body';

        // Header
        var cardHeader = document.createElement('div');
        cardHeader.className = 'zj-card-header';

        var nameSpan = document.createElement('span');
        nameSpan.className = 'zj-card-name';
        nameSpan.textContent = point.name;
        cardHeader.appendChild(nameSpan);

        var codeSpan = document.createElement('span');
        codeSpan.className = 'zj-card-code';
        codeSpan.textContent = point.code;
        cardHeader.appendChild(codeSpan);

        var merTagSpan = document.createElement('span');
        merTagSpan.className = 'zj-card-mer-tag';
        merTagSpan.textContent = point.meridianShort;
        merTagSpan.style.color = gc.color;
        merTagSpan.style.borderColor = gc.color;
        merTagSpan.style.background = gc.bg;
        cardHeader.appendChild(merTagSpan);

        // Video button
        var bv = getAcupointVideo(point.code);
        var videoBtn = document.createElement('span');
        videoBtn.className = 'zj-video-btn';
        videoBtn.title = bv ? '\u67E5\u770B\u8FDB\u9488\u89C6\u9891' : '\u67E5\u770B\u8FDB\u9488\u52A8\u753B';
        videoBtn.innerHTML = bv ? '&#9654;' : '&#9881;';
        videoBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          openDetailModal(point);
        });
        cardHeader.appendChild(videoBtn);

        cardBody.appendChild(cardHeader);

        // Location
        if (point.location) {
          var locDiv = document.createElement('div');
          locDiv.className = 'zj-card-location';
          locDiv.innerHTML = '<span class="zj-card-label">\u5B9A\u4F4D\uFF1A</span>' + escapeHtml(point.location);
          cardBody.appendChild(locDiv);
        }

        // Needling method
        if (point.needlingMethod) {
          var methodDiv = document.createElement('div');
          methodDiv.className = 'zj-card-method';
          methodDiv.innerHTML = '<span class="zj-card-label">\u523A\u7078\u6CD5\uFF1A</span>' + escapeHtml(point.needlingMethod);
          cardBody.appendChild(methodDiv);
        }

        // Indications
        if (point.indications) {
          var indDiv = document.createElement('div');
          indDiv.className = 'zj-card-indications';
          indDiv.innerHTML = '<span class="zj-card-label">\u4E3B\u6CBB\uFF1A</span>' + escapeHtml(point.indications);
          cardBody.appendChild(indDiv);
        }

        // Ni comment
        if (point.niComment) {
          var niDiv = document.createElement('div');
          niDiv.className = 'zj-card-ni';
          niDiv.innerHTML = '<span class="zj-card-label">\u502A\u6D77\u53A6\u8BC4\u8BBA\uFF1A</span>' + escapeHtml(point.niComment);
          cardBody.appendChild(niDiv);
        }

        card.appendChild(cardBody);

        // Click to open detail modal
        card.addEventListener('click', function () {
          openDetailModal(point);
        });

        list.appendChild(card);
      });

      main.appendChild(list);
    }

    // Assemble
    el.appendChild(sidebar);
    el.appendChild(main);

    // Initial render
    renderFilterSection();
    renderCards();
  }

  // ========== CSS ==========
  function getStyles() {
    return [
      '.zj-root {',
      '  --zj-bg: #1a1a2e;',
      '  --zj-surface: #16213e;',
      '  --zj-surface2: #0f3460;',
      '  --zj-text: #e0e0e0;',
      '  --zj-text-dim: #8899aa;',
      '  --zj-border: #2a3a5c;',
      '  --zj-pink: #ff6b9d;',
      '  --zj-blue: #4ecdc4;',
      '  --zj-green: #45b7a0;',
      '  --zj-yellow: #f7dc6f;',
      '  --zj-purple: #bb8fce;',
      '  --zj-orange: #e67e22;',
      '  --zj-pink-bg: rgba(255,107,157,0.12);',
      '  --zj-blue-bg: rgba(78,205,196,0.12);',
      '  --zj-green-bg: rgba(69,183,160,0.12);',
      '  --zj-yellow-bg: rgba(247,220,111,0.12);',
      '  --zj-purple-bg: rgba(187,143,206,0.12);',
      '  --zj-orange-bg: rgba(230,126,34,0.12);',
      '  --zj-radius: 8px;',
      '  --zj-shadow: 0 2px 12px rgba(0,0,0,0.3);',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;',
      '  color: var(--zj-text);',
      '  display: flex;',
      '  height: 100%;',
      '  min-height: 600px;',
      '  background: var(--zj-bg);',
      '}',

      // Loading
      '.zj-loading {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  height: 100%;',
      '  font-size: 16px;',
      '  color: var(--zj-text-dim);',
      '}',
      '.zj-loading-error {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  height: 100%;',
      '  font-size: 16px;',
      '  color: #e74c3c;',
      '}',

      // Sidebar
      '.zj-sidebar {',
      '  width: 280px;',
      '  min-width: 280px;',
      '  background: var(--zj-surface);',
      '  border-right: 1px solid var(--zj-border);',
      '  display: flex;',
      '  flex-direction: column;',
      '  overflow: hidden;',
      '}',
      '.zj-title {',
      '  padding: 16px 16px 8px;',
      '  font-size: 20px;',
      '  font-weight: 700;',
      '  color: #fff;',
      '  letter-spacing: 2px;',
      '}',
      '.zj-search-box {',
      '  margin: 0 16px 8px;',
      '  width: calc(100% - 32px);',
      '  padding: 8px 12px;',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: var(--zj-radius);',
      '  background: var(--zj-bg);',
      '  color: var(--zj-text);',
      '  font-size: 14px;',
      '  outline: none;',
      '  box-sizing: border-box;',
      '  transition: border-color 0.2s;',
      '}',
      '.zj-search-box:focus { border-color: var(--zj-blue); }',
      '.zj-search-box::placeholder { color: var(--zj-text-dim); }',

      // Mode tabs
      '.zj-mode-tabs {',
      '  display: flex;',
      '  margin: 0 16px 8px;',
      '  border-bottom: 1px solid var(--zj-border);',
      '}',
      '.zj-mode-tab {',
      '  flex: 1;',
      '  padding: 8px 4px;',
      '  border: none;',
      '  background: transparent;',
      '  color: var(--zj-text-dim);',
      '  font-size: 12px;',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '  border-bottom: 2px solid transparent;',
      '  white-space: nowrap;',
      '}',
      '.zj-mode-tab:hover { color: var(--zj-text); }',
      '.zj-mode-tab.active {',
      '  color: var(--zj-blue);',
      '  border-bottom-color: var(--zj-blue);',
      '}',

      // Filter section
      '.zj-filter-section {',
      '  flex: 1;',
      '  overflow-y: auto;',
      '  padding: 4px 0;',
      '}',
      '.zj-filter-section::-webkit-scrollbar { width: 4px; }',
      '.zj-filter-section::-webkit-scrollbar-thumb { background: var(--zj-border); border-radius: 2px; }',

      '.zj-filter-section-title {',
      '  padding: 8px 16px 4px;',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: var(--zj-text-dim);',
      '}',

      // Meridian group tree
      '.zj-filter-group { margin-bottom: 2px; }',
      '.zj-filter-group-header {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 6px 16px;',
      '  cursor: pointer;',
      '  transition: background 0.15s;',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '}',
      '.zj-filter-group-header:hover { background: rgba(255,255,255,0.05); }',
      '.zj-filter-group-dot {',
      '  width: 8px;',
      '  height: 8px;',
      '  border-radius: 50%;',
      '  flex-shrink: 0;',
      '}',
      '.zj-filter-group-label { flex: 1; }',
      '.zj-filter-group-count {',
      '  font-size: 11px;',
      '  color: var(--zj-text-dim);',
      '}',
      '.zj-filter-chevron {',
      '  font-size: 10px;',
      '  color: var(--zj-text-dim);',
      '  transition: transform 0.2s;',
      '}',

      '.zj-filter-mer-list {',
      '  padding: 2px 0;',
      '}',
      '.zj-filter-mer-item {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  padding: 5px 16px 5px 32px;',
      '  font-size: 13px;',
      '  cursor: pointer;',
      '  transition: background 0.15s;',
      '}',
      '.zj-filter-mer-item:hover { background: rgba(255,255,255,0.05); }',
      '.zj-filter-mer-item.active { background: var(--zj-surface2); color: #fff; }',
      '.zj-filter-mer-icon {',
      '  font-size: 10px;',
      '  font-weight: 700;',
      '  padding: 1px 4px;',
      '  border-radius: 3px;',
      '  border: 1px solid;',
      '  flex-shrink: 0;',
      '  line-height: 1.4;',
      '  font-family: "Courier New", monospace;',
      '}',
      '.zj-filter-mer-label { flex: 1; }',
      '.zj-filter-mer-count {',
      '  font-size: 11px;',
      '  color: var(--zj-text-dim);',
      '}',

      // Effect/Symptom tags
      '.zj-effect-tag-grid {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  padding: 8px 16px;',
      '}',
      '.zj-effect-tag {',
      '  padding: 4px 10px;',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: 14px;',
      '  font-size: 12px;',
      '  color: var(--zj-text-dim);',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '  white-space: nowrap;',
      '}',
      '.zj-effect-tag:hover {',
      '  border-color: var(--zj-blue);',
      '  color: var(--zj-text);',
      '}',
      '.zj-effect-tag.active {',
      '  background: var(--zj-blue);',
      '  border-color: var(--zj-blue);',
      '  color: #fff;',
      '}',
      '.zj-symptom-tag.active {',
      '  background: var(--zj-pink);',
      '  border-color: var(--zj-pink);',
      '}',

      // Symptom input
      '.zj-symptom-input {',
      '  margin: 0 16px 8px;',
      '  width: calc(100% - 32px);',
      '  padding: 8px 12px;',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: var(--zj-radius);',
      '  background: var(--zj-bg);',
      '  color: var(--zj-text);',
      '  font-size: 13px;',
      '  outline: none;',
      '  box-sizing: border-box;',
      '}',
      '.zj-symptom-input:focus { border-color: var(--zj-pink); }',
      '.zj-symptom-input::placeholder { color: var(--zj-text-dim); }',

      // Stats
      '.zj-stats {',
      '  padding: 10px 16px;',
      '  border-top: 1px solid var(--zj-border);',
      '  font-size: 12px;',
      '  color: var(--zj-text-dim);',
      '}',

      // Main area
      '.zj-main {',
      '  flex: 1;',
      '  overflow-y: auto;',
      '  padding: 20px;',
      '}',
      '.zj-main::-webkit-scrollbar { width: 6px; }',
      '.zj-main::-webkit-scrollbar-thumb { background: var(--zj-border); border-radius: 3px; }',

      // Meridian banner
      '.zj-meridian-banner {',
      '  text-align: center;',
      '  margin-bottom: 20px;',
      '}',
      '.zj-meridian-banner-name {',
      '  font-size: 18px;',
      '  font-weight: 700;',
      '  color: #fff;',
      '  margin-bottom: 12px;',
      '}',
      '.zj-meridian-banner-img {',
      '  max-width: 300px;',
      '  max-height: 400px;',
      '  border-radius: 12px;',
      '  border: 2px solid var(--zj-border);',
      '  object-fit: contain;',
      '}',

      // Acupoint list
      '.zj-acupoint-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '}',

      // Acupoint card
      '.zj-acupoint-card {',
      '  display: flex;',
      '  background: var(--zj-surface);',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: var(--zj-radius);',
      '  overflow: hidden;',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '}',
      '.zj-acupoint-card:hover {',
      '  border-color: var(--zj-blue);',
      '  box-shadow: var(--zj-shadow);',
      '  transform: translateY(-1px);',
      '}',

      // Card image
      '.zj-card-img {',
      '  width: 100px;',
      '  min-width: 100px;',
      '  height: auto;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  background: var(--zj-bg);',
      '  border-right: 1px solid var(--zj-border);',
      '  overflow: hidden;',
      '}',
      '.zj-card-img img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  min-height: 120px;',
      '  transition: transform 0.2s;',
      '}',
      '.zj-card-img img:hover { transform: scale(1.05); }',

      // Card body
      '.zj-card-body {',
      '  flex: 1;',
      '  padding: 12px 16px;',
      '  overflow: hidden;',
      '}',

      // Card header
      '.zj-card-header {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  margin-bottom: 6px;',
      '  flex-wrap: wrap;',
      '}',
      '.zj-card-name {',
      '  font-size: 17px;',
      '  font-weight: 700;',
      '  color: #fff;',
      '}',
      '.zj-card-code {',
      '  font-size: 12px;',
      '  color: var(--zj-text-dim);',
      '  font-family: "Courier New", monospace;',
      '}',
      '.zj-card-mer-tag {',
      '  padding: 1px 8px;',
      '  border-radius: 10px;',
      '  font-size: 11px;',
      '  font-weight: 500;',
      '  border: 1px solid;',
      '}',

      // Video button
      '.zj-video-btn {',
      '  margin-left: auto;',
      '  width: 28px;',
      '  height: 28px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  border-radius: 50%;',
      '  background: var(--zj-surface2);',
      '  color: var(--zj-blue);',
      '  font-size: 12px;',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '  flex-shrink: 0;',
      '}',
      '.zj-video-btn:hover {',
      '  background: var(--zj-blue);',
      '  color: #fff;',
      '}',

      // Card content rows
      '.zj-card-label {',
      '  color: var(--zj-text-dim);',
      '  font-size: 12px;',
      '  margin-right: 4px;',
      '  white-space: nowrap;',
      '}',
      '.zj-card-location,',
      '.zj-card-method,',
      '.zj-card-indications {',
      '  font-size: 12px;',
      '  line-height: 1.6;',
      '  color: var(--zj-text);',
      '  margin-bottom: 4px;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '  display: -webkit-box;',
      '  -webkit-line-clamp: 2;',
      '  -webkit-box-orient: vertical;',
      '}',

      // Ni comment highlight
      '.zj-card-ni {',
      '  font-size: 12px;',
      '  line-height: 1.6;',
      '  margin-top: 6px;',
      '  padding: 6px 10px;',
      '  background: rgba(212,168,67,0.08);',
      '  border-left: 3px solid #d4a843;',
      '  border-radius: 0 4px 4px 0;',
      '  color: #d4a843;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '  display: -webkit-box;',
      '  -webkit-line-clamp: 2;',
      '  -webkit-box-orient: vertical;',
      '}',

      // No result
      '.zj-no-result {',
      '  text-align: center;',
      '  padding: 60px 20px;',
      '  color: var(--zj-text-dim);',
      '}',
      '.zj-no-result-icon {',
      '  font-size: 48px;',
      '  margin-bottom: 16px;',
      '}',

      // ========== Detail Modal ==========
      '.zj-modal-overlay {',
      '  position: fixed;',
      '  top: 0; left: 0; right: 0; bottom: 0;',
      '  background: rgba(0,0,0,0.7);',
      '  z-index: 10000;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  animation: zjFadeIn 0.2s ease;',
      '}',
      '@keyframes zjFadeIn { from { opacity: 0; } to { opacity: 1; } }',
      '.zj-modal {',
      '  background: var(--zj-surface);',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: 12px;',
      '  width: 90%;',
      '  max-width: 720px;',
      '  max-height: 85vh;',
      '  display: flex;',
      '  flex-direction: column;',
      '  box-shadow: 0 8px 32px rgba(0,0,0,0.5);',
      '  animation: zjSlideUp 0.25s ease;',
      '}',
      '@keyframes zjSlideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }',
      '.zj-modal-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  padding: 16px 20px;',
      '  border-bottom: 1px solid var(--zj-border);',
      '}',
      '.zj-modal-title-area {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 10px;',
      '}',
      '.zj-modal-title {',
      '  font-size: 22px;',
      '  font-weight: 700;',
      '  color: #fff;',
      '  margin: 0;',
      '}',
      '.zj-modal-code {',
      '  font-size: 14px;',
      '  color: var(--zj-text-dim);',
      '  font-family: "Courier New", monospace;',
      '}',
      '.zj-modal-mer-tag {',
      '  padding: 2px 10px;',
      '  border-radius: 10px;',
      '  font-size: 12px;',
      '  border: 1px solid;',
      '}',
      '.zj-modal-close {',
      '  width: 32px;',
      '  height: 32px;',
      '  border: none;',
      '  background: transparent;',
      '  color: var(--zj-text-dim);',
      '  font-size: 18px;',
      '  cursor: pointer;',
      '  border-radius: 50%;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  transition: all 0.2s;',
      '}',
      '.zj-modal-close:hover { background: rgba(255,255,255,0.1); color: #fff; }',

      '.zj-modal-body {',
      '  flex: 1;',
      '  overflow-y: auto;',
      '  padding: 20px;',
      '}',
      '.zj-modal-body::-webkit-scrollbar { width: 4px; }',
      '.zj-modal-body::-webkit-scrollbar-thumb { background: var(--zj-border); border-radius: 2px; }',

      '.zj-modal-img-section {',
      '  text-align: center;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-modal-img {',
      '  max-width: 100%;',
      '  max-height: 300px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--zj-border);',
      '  object-fit: contain;',
      '  transition: transform 0.2s;',
      '}',
      '.zj-modal-img:hover { transform: scale(1.02); }',

      '.zj-modal-info {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '}',
      '.zj-modal-row {',
      '  font-size: 14px;',
      '  line-height: 1.7;',
      '}',
      '.zj-modal-row-highlight {',
      '  padding: 10px 14px;',
      '  background: rgba(212,168,67,0.08);',
      '  border-left: 3px solid #d4a843;',
      '  border-radius: 0 6px 6px 0;',
      '}',
      '.zj-modal-label {',
      '  color: var(--zj-text-dim);',
      '  font-weight: 600;',
      '  margin-right: 6px;',
      '  white-space: nowrap;',
      '}',
      '.zj-modal-value { color: var(--zj-text); }',

      // Video section in modal
      '.zj-modal-video-section {',
      '  margin-top: 12px;',
      '}',
      '.zj-modal-video-title {',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  color: var(--zj-text-dim);',
      '  margin-bottom: 8px;',
      '}',
      '.zj-modal-video-iframe {',
      '  width: 100%;',
      '  height: 360px;',
      '  border: none;',
      '  border-radius: 8px;',
      '  background: #000;',
      '}',

      // SVG Needle Animation
      '.zj-modal-anim-section {',
      '  margin-top: 12px;',
      '}',
      '.zj-modal-anim-title {',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  color: var(--zj-text-dim);',
      '  margin-bottom: 8px;',
      '}',
      '.zj-svg-needle-group {',
      '  transition: transform 0.3s ease;',
      '}',

      // Related acupoints
      '.zj-modal-related {',
      '  margin-top: 16px;',
      '  padding-top: 12px;',
      '  border-top: 1px solid var(--zj-border);',
      '}',
      '.zj-modal-related-title {',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  color: var(--zj-text-dim);',
      '  margin-bottom: 8px;',
      '}',
      '.zj-modal-related-list {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '}',
      '.zj-modal-related-item {',
      '  padding: 3px 10px;',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: 12px;',
      '  font-size: 12px;',
      '  color: var(--zj-text-dim);',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '}',
      '.zj-modal-related-item:hover {',
      '  border-color: var(--zj-blue);',
      '  color: var(--zj-blue);',
      '  background: var(--zj-blue-bg);',
      '}',

      // ========== Lightbox ==========
      '.zj-lightbox-overlay {',
      '  position: fixed;',
      '  top: 0; left: 0; right: 0; bottom: 0;',
      '  background: rgba(0,0,0,0.85);',
      '  z-index: 20000;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  animation: zjFadeIn 0.2s ease;',
      '}',
      '.zj-lightbox-container {',
      '  width: 90%;',
      '  max-width: 900px;',
      '  max-height: 90vh;',
      '  display: flex;',
      '  flex-direction: column;',
      '  background: rgba(0,0,0,0.5);',
      '  border-radius: 8px;',
      '  overflow: hidden;',
      '}',
      '.zj-lightbox-toolbar {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  padding: 8px 16px;',
      '}',
      '.zj-lightbox-title {',
      '  color: #fff;',
      '  font-size: 14px;',
      '}',
      '.zj-lightbox-zoom-info {',
      '  color: var(--zj-text-dim);',
      '  font-size: 12px;',
      '}',
      '.zj-lightbox-close {',
      '  width: 28px;',
      '  height: 28px;',
      '  border: none;',
      '  background: transparent;',
      '  color: var(--zj-text-dim);',
      '  font-size: 16px;',
      '  cursor: pointer;',
      '  border-radius: 50%;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.zj-lightbox-close:hover { background: rgba(255,255,255,0.1); color: #fff; }',
      '.zj-lightbox-img-wrap {',
      '  flex: 1;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  overflow: hidden;',
      '  min-height: 300px;',
      '}',
      '.zj-lightbox-img {',
      '  max-width: 100%;',
      '  max-height: 100%;',
      '  object-fit: contain;',
      '  transition: transform 0.1s;',
      '  cursor: zoom-in;',
      '}',
      '.zj-lightbox-hint {',
      '  padding: 8px;',
      '  text-align: center;',
      '  font-size: 12px;',
      '  color: var(--zj-text-dim);',
      '}',

      // ========== Tabbed Detail Modal ==========
      '.zj-modal-tabs {',
      '  display: flex;',
      '  border-bottom: 1px solid var(--zj-border);',
      '  padding: 0 20px;',
      '  overflow-x: auto;',
      '  -webkit-overflow-scrolling: touch;',
      '}',
      '.zj-modal-tabs::-webkit-scrollbar { height: 0; }',
      '.zj-modal-tab {',
      '  padding: 10px 16px;',
      '  border: none;',
      '  background: transparent;',
      '  color: var(--zj-text-dim);',
      '  font-size: 13px;',
      '  font-weight: 500;',
      '  cursor: pointer;',
      '  transition: all 0.2s;',
      '  border-bottom: 2px solid transparent;',
      '  white-space: nowrap;',
      '  flex-shrink: 0;',
      '}',
      '.zj-modal-tab:hover { color: var(--zj-text); }',
      '.zj-modal-tab.active {',
      '  color: var(--zj-blue);',
      '  border-bottom-color: var(--zj-blue);',
      '}',
      '.zj-tab-content { display: none; }',
      '.zj-tab-content.active { display: block; }',

      // Tab 1: Location
      '.zj-locate-img-wrap {',
      '  text-align: center;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-locate-img {',
      '  max-width: 100%;',
      '  max-height: 300px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--zj-border);',
      '  object-fit: contain;',
      '  cursor: zoom-in;',
      '  transition: transform 0.2s;',
      '}',
      '.zj-locate-img:hover { transform: scale(1.02); }',
      '.zj-locate-steps { margin-bottom: 16px; }',
      '.zj-locate-steps-title {',
      '  font-size: 14px;',
      '  font-weight: 600;',
      '  color: #fff;',
      '  margin-bottom: 10px;',
      '  padding-bottom: 6px;',
      '  border-bottom: 1px solid var(--zj-border);',
      '}',
      '.zj-locate-step {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  gap: 10px;',
      '  margin-bottom: 10px;',
      '  padding: 8px 12px;',
      '  background: rgba(255,255,255,0.03);',
      '  border-radius: 6px;',
      '}',
      '.zj-locate-step-badge {',
      '  width: 26px;',
      '  height: 26px;',
      '  min-width: 26px;',
      '  border-radius: 50%;',
      '  background: var(--zj-blue);',
      '  color: #fff;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.zj-locate-step-text {',
      '  font-size: 13px;',
      '  line-height: 1.6;',
      '  color: var(--zj-text);',
      '  padding-top: 3px;',
      '}',
      '.zj-locate-standard {',
      '  padding: 12px 14px;',
      '  background: rgba(78,205,196,0.06);',
      '  border-left: 3px solid var(--zj-blue);',
      '  border-radius: 0 6px 6px 0;',
      '}',
      '.zj-locate-standard-title {',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: var(--zj-blue);',
      '  margin-bottom: 6px;',
      '}',
      '.zj-locate-standard-text {',
      '  font-size: 13px;',
      '  line-height: 1.7;',
      '  color: var(--zj-text);',
      '}',

      // Tab 2: Needling
      '.zj-needle-photo {',
      '  text-align: center;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-needle-photo img {',
      '  max-width: 100%;',
      '  max-height: 260px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--zj-border);',
      '  object-fit: contain;',
      '  cursor: zoom-in;',
      '}',
      '.zj-technique-cards {',
      '  display: grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 10px;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-technique-card {',
      '  padding: 12px;',
      '  background: rgba(255,255,255,0.03);',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: 8px;',
      '}',
      '.zj-technique-card-name {',
      '  font-size: 15px;',
      '  font-weight: 700;',
      '  color: var(--zj-blue);',
      '  margin-bottom: 8px;',
      '}',
      '.zj-technique-card-row {',
      '  display: flex;',
      '  justify-content: space-between;',
      '  font-size: 12px;',
      '  line-height: 1.8;',
      '}',
      '.zj-technique-card-label { color: var(--zj-text-dim); }',
      '.zj-technique-card-value { color: var(--zj-text); font-weight: 500; }',
      '.zj-needle-tags {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-needle-tag {',
      '  padding: 4px 10px;',
      '  border-radius: 12px;',
      '  font-size: 11px;',
      '  font-weight: 500;',
      '}',
      '.zj-needle-tag-moxi { background: rgba(230,126,34,0.15); color: var(--zj-orange); border: 1px solid rgba(230,126,34,0.3); }',
      '.zj-needle-tag-blood { background: rgba(231,76,60,0.15); color: #e74c3c; border: 1px solid rgba(231,76,60,0.3); }',
      '.zj-needle-warning {',
      '  padding: 10px 14px;',
      '  background: rgba(231,76,60,0.08);',
      '  border-left: 3px solid #e74c3c;',
      '  border-radius: 0 6px 6px 0;',
      '  font-size: 13px;',
      '  color: #e74c3c;',
      '}',

      // Tab 3: Anatomy
      '.zj-anatomy-cards {',
      '  display: grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 10px;',
      '}',
      '.zj-anatomy-card {',
      '  padding: 14px;',
      '  background: rgba(255,255,255,0.03);',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: 8px;',
      '}',
      '.zj-anatomy-card-icon {',
      '  font-size: 20px;',
      '  margin-bottom: 6px;',
      '}',
      '.zj-anatomy-card-title {',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: var(--zj-text-dim);',
      '  margin-bottom: 4px;',
      '}',
      '.zj-anatomy-card-text {',
      '  font-size: 13px;',
      '  line-height: 1.6;',
      '  color: var(--zj-text);',
      '}',

      // Tab 4: Indications
      '.zj-indications-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-indication-item {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  gap: 8px;',
      '  font-size: 13px;',
      '  line-height: 1.6;',
      '  color: var(--zj-text);',
      '}',
      '.zj-indication-bullet {',
      '  width: 6px;',
      '  height: 6px;',
      '  min-width: 6px;',
      '  border-radius: 50%;',
      '  background: var(--zj-blue);',
      '  margin-top: 7px;',
      '}',
      '.zj-ni-comment-box {',
      '  padding: 12px 14px;',
      '  background: rgba(212,168,67,0.08);',
      '  border-left: 3px solid #d4a843;',
      '  border-radius: 0 6px 6px 0;',
      '  margin-bottom: 16px;',
      '}',
      '.zj-ni-comment-title {',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: #d4a843;',
      '  margin-bottom: 6px;',
      '}',
      '.zj-ni-comment-text {',
      '  font-size: 13px;',
      '  line-height: 1.7;',
      '  color: #d4a843;',
      '}',
      '.zj-effect-tags {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '}',
      '.zj-effect-tag-item {',
      '  padding: 4px 10px;',
      '  border-radius: 12px;',
      '  font-size: 11px;',
      '  background: rgba(78,205,196,0.1);',
      '  color: var(--zj-blue);',
      '  border: 1px solid rgba(78,205,196,0.2);',
      '}',

      // Tab 5: External therapies
      '.zj-therapy-cards {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '}',
      '.zj-therapy-card {',
      '  padding: 14px;',
      '  background: rgba(255,255,255,0.03);',
      '  border: 1px solid var(--zj-border);',
      '  border-radius: 8px;',
      '}',
      '.zj-therapy-card-header {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  margin-bottom: 10px;',
      '}',
      '.zj-therapy-card-icon {',
      '  font-size: 18px;',
      '}',
      '.zj-therapy-card-name {',
      '  font-size: 14px;',
      '  font-weight: 600;',
      '  color: #fff;',
      '}',
      '.zj-therapy-card-body {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '}',
      '.zj-therapy-item {',
      '  font-size: 13px;',
      '  line-height: 1.6;',
      '  color: var(--zj-text);',
      '  padding-left: 12px;',
      '  position: relative;',
      '}',
      '.zj-therapy-item::before {',
      '  content: "\\2022";',
      '  position: absolute;',
      '  left: 0;',
      '  color: var(--zj-text-dim);',
      '}',
      '.zj-therapy-note {',
      '  font-size: 12px;',
      '  color: var(--zj-text-dim);',
      '  padding: 6px 10px;',
      '  background: rgba(255,255,255,0.02);',
      '  border-radius: 4px;',
      '  margin-top: 4px;',
      '}',

      // ========== Responsive ==========
      '@media (max-width: 768px) {',
      '  .zj-root { flex-direction: column; }',
      '  .zj-sidebar { width: 100%; min-width: auto; max-height: 45vh; }',
      '  .zj-acupoint-card { flex-direction: column; }',
      '  .zj-card-img { width: 100%; min-width: auto; height: 140px; border-right: none; border-bottom: 1px solid var(--zj-border); }',
      '  .zj-card-img img { min-height: 140px; }',
      '  .zj-modal { width: 95%; max-height: 90vh; }',
      '  .zj-modal-video-iframe { height: 240px; }',
      '  .zj-mode-tab { font-size: 11px; padding: 6px 2px; }',
      '  .zj-technique-cards { grid-template-columns: 1fr; }',
      '  .zj-anatomy-cards { grid-template-columns: 1fr; }',
      '  .zj-modal-tab { padding: 8px 12px; font-size: 12px; }',
      '}'
    ].join('\n');
  }

  // ========== Expose ==========
  global.ZhenJiu = ZhenJiu;

})(typeof window !== 'undefined' ? window : this);
