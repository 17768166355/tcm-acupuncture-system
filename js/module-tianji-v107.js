/* ==========================================================================
 * 天纪模块 (Tian Ji Module) - 倪海厦天纪课程
 * IIFE 模式，暴露 window.TianJi
 * 包含紫微斗数、易经六十四卦、风水基础三大板块
 * ========================================================================== */

;(function () {
  'use strict';

  /* ==========================================================================
   * 一、紫微斗数数据
   * ========================================================================== */

  /** 十二宫位 */
  var PALACES = [
    { name: '命宫', desc: '一生之根本，性格、命运、才能之总枢纽' },
    { name: '兄弟宫', desc: '兄弟姐妹之关系，合伙事业之吉凶' },
    { name: '夫妻宫', desc: '婚姻感情、配偶状况、感情生活' },
    { name: '子女宫', desc: '子女之缘、子女成就、桃花外遇' },
    { name: '财帛宫', desc: '财运、理财能力、收入来源' },
    { name: '疾厄宫', desc: '健康、疾病倾向、体质强弱' },
    { name: '迁移宫', desc: '外出运、社交能力、变动吉凶' },
    { name: '交友宫', desc: '朋友关系、下属运、人际网络' },
    { name: '官禄宫', desc: '事业、学业、工作成就、社会地位' },
    { name: '田宅宫', desc: '不动产、家庭环境、居住状况' },
    { name: '福德宫', desc: '精神生活、兴趣爱好、福分寿元' },
    { name: '父母宫', desc: '父母关系、长辈缘、家庭教育' }
  ];

  /** 十四主星 */
  var MAJOR_STARS = [
    { name: '紫微', element: '土', yinyang: '阴', nature: '帝星', miao: '庙', traits: '帝王之星，领导力强，尊贵威严，善于统御，心胸宽广，有贵人运。入命宫者天生具有领导才能，处事大方得体。' },
    { name: '天机', element: '木', yinyang: '阴', nature: '善星', miao: '利', traits: '智慧之星，聪明机敏，善于谋略，多才多艺。思维活跃，但易多虑，适合从事策划、研究类工作。' },
    { name: '太阳', element: '火', yinyang: '阳', nature: '贵星', miao: '庙旺', traits: '光明之星，热情大方，乐于助人，光明磊落。男命主贵，女命主旺夫，但需注意耗力过甚。' },
    { name: '武曲', element: '金', yinyang: '阴', nature: '财星', miao: '庙旺', traits: '财星，刚毅果决，善于理财，执行力强。性格刚直，重义气，适合从事金融、军警类工作。' },
    { name: '天同', element: '水', yinyang: '阴', nature: '福星', miao: '平', traits: '福星，温和平顺，人缘好，善于享受生活。性格温和，但缺乏进取心，需借助外力激发。' },
    { name: '廉贞', element: '火', yinyang: '阴', nature: '囚星', miao: '陷', traits: '囚星，性烈多变，感情丰富，具艺术才华。为人矛盾，善恶分明，需注意人际关系与桃花问题。' },
    { name: '天府', element: '土', yinyang: '阳', nature: '财星', miao: '庙', traits: '南斗帝星，宽厚仁慈，善于守成，财运亨通。保守稳重，有管理才能，适合从事管理、理财类工作。' },
    { name: '太阴', element: '水', yinyang: '阴', nature: '富星', miao: '庙', traits: '富星，温柔细腻，感性丰富，善于理财。女命尤佳，有艺术天赋，适合从事文艺、财务类工作。' },
    { name: '贪狼', element: '木', yinyang: '阳', nature: '桃花星', miao: '利', traits: '桃花星，多才多艺，欲望强烈，善于交际。有野心，具领导力，但需注意欲望过强之弊。' },
    { name: '巨门', element: '土', yinyang: '阴', nature: '暗星', miao: '陷', traits: '暗星，口才出众，善于分析，疑心较重。适合从事法律、学术、口才相关行业，需防口舌是非。' },
    { name: '天相', element: '水', yinyang: '阴', nature: '印星', miao: '庙', traits: '印星，正直忠厚，善于辅佐，人缘极佳。做事认真负责，适合从事幕僚、秘书、助理类工作。' },
    { name: '天梁', element: '土', yinyang: '阳', nature: '荫星', miao: '庙', traits: '荫星，慈悲为怀，善于化解，有逢凶化吉之能。适合从事医疗、教育、慈善类工作，晚年尤佳。' },
    { name: '七杀', element: '金', yinyang: '阴', nature: '将星', miao: '利', traits: '将星，威猛果敢，冲锋陷阵，开创力强。个性刚烈，做事果断，适合从事军警、创业类工作。' },
    { name: '破军', element: '水', yinyang: '阴', nature: '耗星', miao: '陷', traits: '耗星，变化多端，破坏力强，开创力足。性格冲动，不喜约束，适合从事需要变革创新的工作。' }
  ];

  /** 紫微斗数安星简表（根据农历月日简化推算） */
  var ZIWEI_RULES = {
    // 安命宫：从寅宫起正月，逆数到生月，再从该宫起子时，顺数到生时
    // 简化版：以月日推算命宫位置
    palaceOrder: ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'],
    // 安紫微星诀（简化）：以五行局和生日推算
    wuxingJu: ['水二局', '木三局', '金四局', '土五局', '火六局'],
    // 十四主星安星简化规则
    starRules: [
      { star: '紫微', method: '依五行局及生日推算，需配合紫微斗数安星诀' },
      { star: '天机', method: '紫微星逆行一位' },
      { star: '太阳', method: '紫微星逆行三位' },
      { star: '武曲', method: '紫微星逆行四位' },
      { star: '天同', method: '紫微星逆行五位' },
      { star: '廉贞', method: '与天同相对（隔六宫）' },
      { star: '天府', method: '紫微星顺行四位' },
      { star: '太阴', method: '与太阳相对（隔六宫）' },
      { star: '贪狼', method: '紫微星顺行一位' },
      { star: '巨门', method: '天同顺行两位' },
      { star: '天相', method: '天梁顺行一位' },
      { star: '天梁', method: '天府逆行一位' },
      { star: '七杀', method: '紫微星逆行六位' },
      { star: '破军', method: '紫微星顺行六位' }
    ]
  };

  /* ==========================================================================
   * 二、易经六十四卦数据
   * ========================================================================== */

  /** 八卦基础 */
  var BAGUA = [
    { name: '乾', symbol: '☰', nature: '天', desc: '刚健不息，自强不息，象征天、父、君' },
    { name: '坤', symbol: '☷', nature: '地', desc: '厚德载物，柔顺承天，象征地、母、众' },
    { name: '震', symbol: '☳', nature: '雷', desc: '动而有声，奋发有为，象征雷、长男、动' },
    { name: '巽', symbol: '☴', nature: '风', desc: '柔而入，顺而伏，象征风、长女、入' },
    { name: '坎', symbol: '☵', nature: '水', desc: '险而陷，润万物，象征水、中男、险' },
    { name: '离', symbol: '☲', nature: '火', desc: '丽而明，附于物，象征火、中女、丽' },
    { name: '艮', symbol: '☶', nature: '山', desc: '止而静，笃实稳重，象征山、少男、止' },
    { name: '兑', symbol: '☱', nature: '泽', desc: '说而悦，和乐欢喜，象征泽、少女、悦' }
  ];

  /** 六十四卦图片映射 */
  var HEXAGRAM_IMAGES = {
    1: 'images/gua/hexagram_01_乾.svg',
    2: 'images/gua/hexagram_02_坤.svg',
    3: 'images/gua/hexagram_03_屯.svg',
    4: 'images/gua/hexagram_04_蒙.svg',
    5: 'images/gua/hexagram_05_需.svg',
    6: 'images/gua/hexagram_06_讼.svg',
    7: 'images/gua/hexagram_07_师.svg',
    8: 'images/gua/hexagram_08_比.svg',
    9: 'images/gua/hexagram_09_小畜.svg',
    10: 'images/gua/hexagram_10_履.svg',
    11: 'images/gua/hexagram_11_泰.svg',
    12: 'images/gua/hexagram_12_否.svg',
    13: 'images/gua/hexagram_13_同人.svg',
    14: 'images/gua/hexagram_14_大有.svg',
    15: 'images/gua/hexagram_15_谦.svg',
    16: 'images/gua/hexagram_16_豫.svg',
    17: 'images/gua/hexagram_17_随.svg',
    18: 'images/gua/hexagram_18_蛊.svg',
    19: 'images/gua/hexagram_19_临.svg',
    20: 'images/gua/hexagram_20_观.svg',
    21: 'images/gua/hexagram_21_噬嗑.svg',
    22: 'images/gua/hexagram_22_贲.svg',
    23: 'images/gua/hexagram_23_剥.svg',
    24: 'images/gua/hexagram_24_复.svg',
    25: 'images/gua/hexagram_25_无妄.svg',
    26: 'images/gua/hexagram_26_大畜.svg',
    27: 'images/gua/hexagram_27_颐.svg',
    28: 'images/gua/hexagram_28_大过.svg',
    29: 'images/gua/hexagram_29_坎.svg',
    30: 'images/gua/hexagram_30_离.svg',
    31: 'images/gua/hexagram_31_咸.svg',
    32: 'images/gua/hexagram_32_恒.svg',
    33: 'images/gua/hexagram_33_遁.svg',
    34: 'images/gua/hexagram_34_大壮.svg',
    35: 'images/gua/hexagram_35_晋.svg',
    36: 'images/gua/hexagram_36_明夷.svg',
    37: 'images/gua/hexagram_37_家人.svg',
    38: 'images/gua/hexagram_38_睽.svg',
    39: 'images/gua/hexagram_39_蹇.svg',
    40: 'images/gua/hexagram_40_解.svg',
    41: 'images/gua/hexagram_41_损.svg',
    42: 'images/gua/hexagram_42_益.svg',
    43: 'images/gua/hexagram_43_夬.svg',
    44: 'images/gua/hexagram_44_姤.svg',
    45: 'images/gua/hexagram_45_萃.svg',
    46: 'images/gua/hexagram_46_升.svg',
    47: 'images/gua/hexagram_47_困.svg',
    48: 'images/gua/hexagram_48_井.svg',
    49: 'images/gua/hexagram_49_革.svg',
    50: 'images/gua/hexagram_50_鼎.svg',
    51: 'images/gua/hexagram_51_震.svg',
    52: 'images/gua/hexagram_52_艮.svg',
    53: 'images/gua/hexagram_53_渐.svg',
    54: 'images/gua/hexagram_54_归妹.svg',
    55: 'images/gua/hexagram_55_丰.svg',
    56: 'images/gua/hexagram_56_旅.svg',
    57: 'images/gua/hexagram_57_巽.svg',
    58: 'images/gua/hexagram_58_兑.svg',
    59: 'images/gua/hexagram_59_涣.svg',
    60: 'images/gua/hexagram_60_节.svg',
    61: 'images/gua/hexagram_61_中孚.svg',
    62: 'images/gua/hexagram_62_小过.svg',
    63: 'images/gua/hexagram_63_既济.svg',
    64: 'images/gua/hexagram_64_未济.svg'
  };

  /** 八卦图片映射 */
  var BAGUA_IMAGES = {
    '乾': 'images/gua/bagua_乾.svg',
    '坤': 'images/gua/bagua_坤.svg',
    '震': 'images/gua/bagua_震.svg',
    '巽': 'images/gua/bagua_巽.svg',
    '坎': 'images/gua/bagua_坎.svg',
    '离': 'images/gua/bagua_离.svg',
    '艮': 'images/gua/bagua_艮.svg',
    '兑': 'images/gua/bagua_兑.svg'
  };

  /** 六十四卦完整数据 */
  var HEXAGRAMS = [
    { num: 1, name: '乾', upper: '乾', lower: '乾', symbol: '☰☰', guaCi: '元亨利贞', xiangCi: '天行健，君子以自强不息', detail: '乾为天，纯阳之卦。象征刚健中正，自强不息。万事万物之始，大有可为。占得此卦，宜积极进取，刚健有为。' },
    { num: 2, name: '坤', upper: '坤', lower: '坤', symbol: '☷☷', guaCi: '元亨，利牝马之贞', xiangCi: '地势坤，君子以厚德载物', detail: '坤为地，纯阴之卦。象征柔顺包容，厚德载物。宜配合他人，以柔克刚，顺势而为。' },
    { num: 3, name: '屯', upper: '坎', lower: '震', symbol: '☵☳', guaCi: '元亨利贞，勿用有攸往，利建侯', xiangCi: '云雷屯，君子以经纶', detail: '水雷屯，万物始生而艰难。象征创业维艰，需积蓄力量，循序渐进。' },
    { num: 4, name: '蒙', upper: '艮', lower: '坎', symbol: '☶☵', guaCi: '亨，匪我求童蒙，童蒙求我', xiangCi: '山下出泉，蒙，君子以果行育德', detail: '山水蒙，启蒙教育之象。象征求知求学，虚心受教，以启蒙育德。' },
    { num: 5, name: '需', upper: '坎', lower: '乾', symbol: '☵☰', guaCi: '有孚，光亨，贞吉，利涉大川', xiangCi: '云上于天，需，君子以饮食宴乐', detail: '水天需，等待时机之象。象征需要耐心等待，守正待时，不可冒进。' },
    { num: 6, name: '讼', upper: '乾', lower: '坎', symbol: '☰☵', guaCi: '有孚窒惕，中吉，终凶，利见大人，不利涉大川', xiangCi: '天与水违行，讼，君子以作事谋始', detail: '天水讼，争讼纠纷之象。象征争端不和，宜和解退让，不宜争讼。' },
    { num: 7, name: '师', upper: '坤', lower: '坎', symbol: '☷☵', guaCi: '贞，丈人吉，无咎', xiangCi: '地中有水，师，君子以容民畜众', detail: '地水师，统率众人之象。象征军队、领导，宜以正道统众，纪律严明。' },
    { num: 8, name: '比', upper: '坎', lower: '坤', symbol: '☵☷', guaCi: '吉，原筮元永贞，无咎', xiangCi: '地上有水，比，先王以建万国，亲诸侯', detail: '水地比，亲比团结之象。象征亲近辅助，团结合作，宜择善而从。' },
    { num: 9, name: '小畜', upper: '巽', lower: '乾', symbol: '☴☰', guaCi: '亨，密云不雨，自我西郊', xiangCi: '风行天上，小畜，君子以懿文德', detail: '风天小畜，蓄养力量之象。象征力量尚微，需蓄积以待，以柔蓄刚。' },
    { num: 10, name: '履', upper: '乾', lower: '兑', symbol: '☰☱', guaCi: '履虎尾，不咥人，亨', xiangCi: '上天下泽，履，君子以辨上下，定民志', detail: '天泽履，谨慎行事之象。象征如履虎尾，需小心谨慎，循礼而行。' },
    { num: 11, name: '泰', upper: '坤', lower: '乾', symbol: '☷☰', guaCi: '小往大来，吉亨', xiangCi: '天地交泰，后以财成天地之道', detail: '地天泰，通达和顺之象。象征天地交合，万物通达，大吉大利之卦。' },
    { num: 12, name: '否', upper: '乾', lower: '坤', symbol: '☰☷', guaCi: '否之匪人，不利君子贞，大往小来', xiangCi: '天地不交，否，君子以俭德辟难，不可荣以禄', detail: '天地否，闭塞不通之象。象征天地不交，万物不通，宜隐忍退避。' },
    { num: 13, name: '同人', upper: '乾', lower: '离', symbol: '☰☲', guaCi: '同人于野，亨，利涉大川，利君子贞', xiangCi: '天与火，同人，君子以类族辨物', detail: '天火同人，团结和同之象。象征志同道合，和衷共济，宜团结众人。' },
    { num: 14, name: '大有', upper: '离', lower: '乾', symbol: '☲☰', guaCi: '元亨', xiangCi: '火在天上，大有，君子以遏恶扬善，顺天休命', detail: '火天大有，大有收获之象。象征光明普照，事业大成，富贵荣华。' },
    { num: 15, name: '谦', upper: '坤', lower: '艮', symbol: '☷☶', guaCi: '亨，君子有终', xiangCi: '地中有山，谦，君子以裒多益寡，称物平施', detail: '地山谦，谦虚谨慎之象。象征谦逊有德，卑以自牧，诸事皆吉。' },
    { num: 16, name: '豫', upper: '震', lower: '坤', symbol: '☳☷', guaCi: '利建侯行师', xiangCi: '雷出地奋，豫，先王以作乐崇德', detail: '雷地豫，欢乐和豫之象。象征喜悦安乐，宜顺势而动，未雨绸缪。' },
    { num: 17, name: '随', upper: '兑', lower: '震', symbol: '☱☳', guaCi: '元亨利贞，无咎', xiangCi: '泽中有雷，随，君子以向晦入宴息', detail: '泽雷随，随顺时势之象。象征因时而变，随机应变，宜随顺大局。' },
    { num: 18, name: '蛊', upper: '艮', lower: '巽', symbol: '☶☴', guaCi: '元亨，利涉大川', xiangCi: '山下有风，蛊，君子以振民育德', detail: '山风蛊，整治腐败之象。象征事有败坏，需积极整治，拨乱反正。' },
    { num: 19, name: '临', upper: '坤', lower: '兑', symbol: '☷☱', guaCi: '元亨利贞，至于八月有凶', xiangCi: '泽上有地，临，君子以教思无穷，容保民无疆', detail: '地泽临，居高临下之象。象征以大临小，亲临指导，宜积极行动。' },
    { num: 20, name: '观', upper: '巽', lower: '坤', symbol: '☴☷', guaCi: '盥而不荐，有孚颙若', xiangCi: '风行地上，观，先王以省方观民设教', detail: '风地观，观察省思之象。象征以道示人，仰观俯察，宜修身反省。' },
    { num: 21, name: '噬嗑', upper: '离', lower: '震', symbol: '☲☳', guaCi: '亨，利用狱', xiangCi: '雷电噬嗑，先王以明罚敕法', detail: '火雷噬嗑，明刑执法之象。象征排除障碍，果断决断，宜明辨是非。' },
    { num: 22, name: '贲', upper: '艮', lower: '离', symbol: '☶☲', guaCi: '亨，小利有攸往', xiangCi: '山下有火，贲，君子以明庶政，无敢折狱', detail: '山火贲，文饰美化之象。象征文明礼仪，外表修饰，注重实质与形式的统一。' },
    { num: 23, name: '剥', upper: '艮', lower: '坤', symbol: '☶☷', guaCi: '不利有攸往', xiangCi: '山附于地，剥，上以厚下安宅', detail: '山地剥，剥落消散之象。象征阴盛阳衰，不宜进取，宜静待时机。' },
    { num: 24, name: '复', upper: '坤', lower: '震', symbol: '☷☳', guaCi: '亨，出入无疾，朋来无咎', xiangCi: '雷在地中，复，先王以至日闭关，商旅不行', detail: '地雷复，一阳来复之象。象征否极泰来，万物复苏，宜重新开始。' },
    { num: 25, name: '无妄', upper: '乾', lower: '震', symbol: '☰☳', guaCi: '元亨利贞', xiangCi: '天下雷行物与，无妄，先王以茂对时育万物', detail: '天雷无妄，至诚不妄之象。象征出乎意料，不虚伪妄动，宜顺应天道。' },
    { num: 26, name: '大畜', upper: '艮', lower: '乾', symbol: '☶☰', guaCi: '利贞，不家食吉，利涉大川', xiangCi: '天在山中，大畜，君子以多识前言往行，以畜其德', detail: '山天大畜，大有蓄积之象。象征积蓄力量，厚积薄发，宜充实自己。' },
    { num: 27, name: '颐', upper: '艮', lower: '震', symbol: '☶☳', guaCi: '贞吉，观颐，自求口实', xiangCi: '山下有雷，颐，君子以慎言语，节饮食', detail: '山雷颐，养生之道之象。象征饮食言语，需谨慎节制，注重养生。' },
    { num: 28, name: '大过', upper: '兑', lower: '巽', symbol: '☱☴', guaCi: '栋桡，利有攸往，亨', xiangCi: '泽灭木，大过，君子以独立不惧，遁世无闷', detail: '泽风大过，过当之象。象征行动过激，需谨慎行事，非常时期用非常手段。' },
    { num: 29, name: '坎', upper: '坎', lower: '坎', symbol: '☵☵', guaCi: '有孚维心亨，行有尚', xiangCi: '水洊至，习坎，君子以常德行，习教事', detail: '坎为水，重重险阻之象。象征险难重重，需坚定信念，以诚信度过。' },
    { num: 30, name: '离', upper: '离', lower: '离', symbol: '☲☲', guaCi: '利贞，亨，畜牝牛吉', xiangCi: '明两作离，大人以继明照于四方', detail: '离为火，光明附丽之象。象征光明远大，依附正道，前途光明。' },
    { num: 31, name: '咸', upper: '兑', lower: '艮', symbol: '☱☶', guaCi: '亨利贞，取女吉', xiangCi: '山上有泽，咸，君子以虚受人', detail: '泽山咸，感应交流之象。象征相互感应，感情交流，宜真诚待人。' },
    { num: 32, name: '恒', upper: '震', lower: '巽', symbol: '☳☴', guaCi: '亨，无咎，利贞，利有攸往', xiangCi: '雷风恒，君子以立不易方', detail: '雷风恒，恒久不变之象。象征持之以恒，坚守正道，长久之道。' },
    { num: 33, name: '遁', upper: '乾', lower: '艮', symbol: '☰☶', guaCi: '亨，小利贞', xiangCi: '天下有山，遁，君子以远小人不恶而严', detail: '天山遁，退避隐遁之象。象征退让隐避，明哲保身，宜退不宜进。' },
    { num: 34, name: '大壮', upper: '震', lower: '乾', symbol: '☳☰', guaCi: '利贞', xiangCi: '雷在天上，大壮，君子以非礼弗履', detail: '雷天大壮，壮盛刚健之象。象征阳气壮盛，力量强大，宜循礼而行。' },
    { num: 35, name: '晋', upper: '离', lower: '坤', symbol: '☲☷', guaCi: '康侯用锡马蕃庶，昼日三接', xiangCi: '明出地上，晋，君子以自昭明德', detail: '火地晋，光明上进之象。象征如日东升，事业进步，宜积极进取。' },
    { num: 36, name: '明夷', upper: '坤', lower: '离', symbol: '☷☲', guaCi: '利艰贞', xiangCi: '明入地中，明夷，君子以莅众用晦而明', detail: '地火明夷，光明受损之象。象征韬光养晦，隐忍自守，宜内明外晦。' },
    { num: 37, name: '家人', upper: '巽', lower: '离', symbol: '☴☲', guaCi: '利女贞', xiangCi: '风自火出，家人，君子以言有物而行有恒', detail: '风火家人，家庭伦理之象。象征治家有道，齐家之道，宜端正家风。' },
    { num: 38, name: '睽', upper: '离', lower: '兑', symbol: '☲☱', guaCi: '小事吉', xiangCi: '上火下泽，睽，君子以同而异', detail: '火泽睽，乖违背离之象。象征意见不合，乖离对立，宜求同存异。' },
    { num: 39, name: '蹇', upper: '坎', lower: '艮', symbol: '☵☶', guaCi: '利西南，不利东北，利见大人，贞吉', xiangCi: '山上有水，蹇，君子以反身修德', detail: '水山蹇，困难险阻之象。象征前路艰难，宜退而修德，借助贵人。' },
    { num: 40, name: '解', upper: '震', lower: '坎', symbol: '☳☵', guaCi: '利西南，无所往，其来复吉，有攸往，夙吉', xiangCi: '雷雨作，解，君子以赦过宥罪', detail: '雷水解，解除困难之象。象征困难消解，危机解除，宜宽恕待人。' },
    { num: 41, name: '损', upper: '艮', lower: '兑', symbol: '☶☱', guaCi: '有孚元吉，无咎，可贞，利有攸往', xiangCi: '山下有泽，损，君子以惩忿窒欲', detail: '山泽损，减损节制之象。象征损上益下，节制欲望，宜舍小取大。' },
    { num: 42, name: '益', upper: '巽', lower: '震', symbol: '☴☳', guaCi: '利有攸往，利涉大川', xiangCi: '风雷益，君子以见善则迁，有过则改', detail: '风雷益，增益进取之象。象征损上益下，大吉大利，宜积极行动。' },
    { num: 43, name: '夬', upper: '兑', lower: '乾', symbol: '☱☰', guaCi: '扬于王庭，孚号有厉，告自邑，不利即戎，利有攸往', xiangCi: '泽上于天，夬，君子以施禄及下，居德则忌', detail: '泽天夬，决断刚毅之象。象征以刚决柔，果断行事，宜除小人。' },
    { num: 44, name: '姤', upper: '乾', lower: '巽', symbol: '☰☴', guaCi: '女壮，勿用取女', xiangCi: '天下有风，姤，后以施命诰四方', detail: '天风姤，不期而遇之象。象征偶然相遇，需防小人，宜谨慎行事。' },
    { num: 45, name: '萃', upper: '兑', lower: '坤', symbol: '☱☷', guaCi: '亨，王假有庙，利见大人，亨利贞，用大牲吉', xiangCi: '泽上于地，萃，君子以除戎器戒不虞', detail: '泽地萃，聚集汇合之象。象征众聚一堂，团结力量，宜聚集人才。' },
    { num: 46, name: '升', upper: '坤', lower: '巽', symbol: '☷☴', guaCi: '元亨，用见大人，勿恤，南征吉', xiangCi: '地中生木，升，君子以顺德，积小以高大', detail: '地风升，上升进取之象。象征积小成大，步步高升，宜顺势而上。' },
    { num: 47, name: '困', upper: '兑', lower: '坎', symbol: '☱☵', guaCi: '亨，贞大人吉，无咎，有言不信', xiangCi: '泽无水，困，君子以致命遂志', detail: '泽水困，困境穷迫之象。象征身处困境，需坚定信念，以德服人。' },
    { num: 48, name: '井', upper: '坎', lower: '巽', symbol: '☵☴', guaCi: '改邑不改井，无丧无得，往来井井', xiangCi: '木上有水，井，君子以劳民劝相', detail: '水风井，养人济物之象。象征井水不竭，利济众生，宜修身养德。' },
    { num: 49, name: '革', upper: '兑', lower: '离', symbol: '☱☲', guaCi: '巳日乃孚，元亨利贞，悔亡', xiangCi: '泽中有火，革，君子以治历明时', detail: '泽火革，变革革命之象。象征除旧布新，变革图强，宜顺天应人。' },
    { num: 50, name: '鼎', upper: '离', lower: '巽', symbol: '☲☴', guaCi: '元吉，亨', xiangCi: '木上有火，鼎，君子以正位凝命', detail: '火风鼎，革故鼎新之象。象征建立新秩序，养贤育才，宜稳重行事。' },
    { num: 51, name: '震', upper: '震', lower: '震', symbol: '☳☳', guaCi: '亨，震来虩虩，笑言哑哑', xiangCi: '洊雷震，君子以恐惧修省', detail: '震为雷，震动惊惧之象。象征临危不惧，恐惧修省，居安思危。' },
    { num: 52, name: '艮', upper: '艮', lower: '艮', symbol: '☶☶', guaCi: '艮其背，不获其身，行其庭，不见其人', xiangCi: '兼山艮，君子以思不出其位', detail: '艮为山，静止安止之象。象征当止则止，安分守己，宜静不宜动。' },
    { num: 53, name: '渐', upper: '巽', lower: '艮', symbol: '☴☶', guaCi: '女归吉，利贞', xiangCi: '山上有木，渐，君子以居贤德善俗', detail: '风山渐，循序渐进之象。象征按部就班，循序渐进，不可急躁冒进。' },
    { num: 54, name: '归妹', upper: '震', lower: '兑', symbol: '☳☱', guaCi: '征凶，无攸利', xiangCi: '泽上有雷，归妹，君子以永终知敝', detail: '雷泽归妹，婚嫁归妹之象。象征感情归宿，需守礼循分，不宜轻率。' },
    { num: 55, name: '丰', upper: '震', lower: '离', symbol: '☳☲', guaCi: '亨，王假之，勿忧宜日中', xiangCi: '雷电皆至，丰，君子以折狱致刑', detail: '雷火丰，丰盛盈满之象。象征事业鼎盛，丰收盈满，盛极当思衰。' },
    { num: 56, name: '旅', upper: '离', lower: '艮', symbol: '☲☶', guaCi: '小亨，旅贞吉', xiangCi: '山上有火，旅，君子以明慎用刑而不留狱', detail: '火山旅，旅途漂泊之象。象征在外谋生，客居他乡，宜谨慎小心。' },
    { num: 57, name: '巽', upper: '巽', lower: '巽', symbol: '☴☴', guaCi: '小亨，利有攸往，利见大人', xiangCi: '随风巽，君子以申命行事', detail: '巽为风，柔顺谦逊之象。象征柔顺进入，以柔克刚，宜谦逊行事。' },
    { num: 58, name: '兑', upper: '兑', lower: '兑', symbol: '☱☱', guaCi: '亨利贞', xiangCi: '丽泽兑，君子以朋友讲习', detail: '兑为泽，和悦欢欣之象。象征和乐相处，以诚待人，宜和衷共济。' },
    { num: 59, name: '涣', upper: '巽', lower: '坎', symbol: '☴☵', guaCi: '亨，王假有庙，利涉大川，利贞', xiangCi: '风行水上，涣，先王以享于帝立庙', detail: '风水涣，涣散离散之象。象征人心涣散，需凝聚人心，以正道聚合。' },
    { num: 60, name: '节', upper: '坎', lower: '兑', symbol: '☵☱', guaCi: '亨，苦节不可贞', xiangCi: '泽上有水，节，君子以制数度议德行', detail: '水泽节，节制约束之象。象征适可而止，量入为出，宜节约有度。' },
    { num: 61, name: '中孚', upper: '巽', lower: '兑', symbol: '☴☱', guaCi: '豚鱼吉，利涉大川，利贞', xiangCi: '泽上有风，中孚，君子以议狱缓死', detail: '风泽中孚，诚信感通之象。象征内心诚实，以信感人，宜诚信为本。' },
    { num: 62, name: '小过', upper: '震', lower: '艮', symbol: '☳☶', guaCi: '亨利贞，可小事不可大事', xiangCi: '山上有雷，小过，君子以行过乎恭，丧过乎哀，用过乎俭', detail: '雷山小过，小有过越之象。象征宜小不宜大，谦卑行事，不可好高骛远。' },
    { num: 63, name: '既济', upper: '坎', lower: '离', symbol: '☵☲', guaCi: '亨小，利贞，初吉终乱', xiangCi: '水在火上，既济，君子以思患而预防之', detail: '水火既济，功成名就之象。象征万事已成，需居安思危，防微杜渐。' },
    { num: 64, name: '未济', upper: '离', lower: '坎', symbol: '☲☵', guaCi: '亨，小狐汔济，濡其尾，无攸利', xiangCi: '火在水上，未济，君子以慎辨物居方', detail: '火水未济，尚未完成之象。象征万事未竟，仍需努力，宜审慎前行。' }
  ];

  /* ==========================================================================
   * 三、风水基础数据
   * ========================================================================== */

  /** 八宅风水 - 四吉四凶 */
  var BAZHAI = {
    auspicious: [
      { name: '生气', desc: '大吉，主生气勃勃，财运亨通，事业兴旺，健康长寿', element: '木' },
      { name: '延年', desc: '中吉，主人际和谐，感情美满，延年益寿，贵人相助', element: '火' },
      { name: '天医', desc: '次吉，主健康无恙，疾病可愈，适合疗养之地', element: '土' },
      { name: '伏位', desc: '小吉，主平稳安定，适合居住，无大吉亦无大凶', element: '木' }
    ],
    inauspicious: [
      { name: '绝命', desc: '大凶，主破财损丁，意外灾祸，最凶之方位', element: '金' },
      { name: '五鬼', desc: '次凶，主口舌是非，盗贼侵扰，精神不安', element: '火' },
      { name: '六煞', desc: '小凶，主感情纠纷，家庭不和，桃花劫', element: '水' },
      { name: '祸害', desc: '偏凶，主疾病缠身，官非诉讼，烦恼不断', element: '土' }
    ],
    /** 八宅命卦配吉凶方位 */
    mingGua: {
      '乾命': { shengQi: '东南', yanNian: '西南', tianYi: '东北', fuWei: '西北', jueMing: '正南', wuGui: '正东', liuSha: '正北', huoHai: '正西' },
      '坤命': { shengQi: '东北', yanNian: '西北', tianYi: '西南', fuWei: '西南', jueMing: '正东', wuGui: '东南', liuSha: '正北', huoHai: '正西' },
      '震命': { shengQi: '正南', yanNian: '东南', tianYi: '正东', fuWei: '正东', jueMing: '西北', wuGui: '西南', liuSha: '东北', huoHai: '正西' },
      '巽命': { shengQi: '正北', yanNian: '正南', tianYi: '东南', fuWei: '东南', jueMing: '西南', wuGui: '东北', liuSha: '西北', huoHai: '正西' },
      '坎命': { shengQi: '东南', yanNian: '正南', tianYi: '正东', fuWei: '正北', jueMing: '西南', wuGui: '东北', liuSha: '西北', huoHai: '正西' },
      '离命': { shengQi: '正东', yanNian: '正北', tianYi: '东南', fuWei: '正南', jueMing: '正西', wuGui: '西北', liuSha: '东北', huoHai: '西南' },
      '艮命': { shengQi: '西南', yanNian: '东北', tianYi: '西北', fuWei: '东北', jueMing: '正东', wuGui: '正南', liuSha: '东南', huoHai: '正北' },
      '兑命': { shengQi: '西北', yanNian: '西南', tianYi: '东北', fuWei: '正西', jueMing: '东南', wuGui: '正南', liuSha: '正北', huoHai: '正东' }
    }
  };

  /** 二十四山 */
  var MOUNTAINS_24 = [
    { name: '壬', direction: '北偏东', element: '水', palace: '坎' },
    { name: '子', direction: '正北', element: '水', palace: '坎' },
    { name: '癸', direction: '北偏西', element: '水', palace: '坎' },
    { name: '丑', direction: '北偏东', element: '土', palace: '艮' },
    { name: '艮', direction: '东北', element: '土', palace: '艮' },
    { name: '寅', direction: '东偏北', element: '木', palace: '艮' },
    { name: '甲', direction: '东偏北', element: '木', palace: '震' },
    { name: '卯', direction: '正东', element: '木', palace: '震' },
    { name: '乙', direction: '东偏南', element: '木', palace: '震' },
    { name: '辰', direction: '东南偏北', element: '土', palace: '巽' },
    { name: '巽', direction: '东南', element: '木', palace: '巽' },
    { name: '巳', direction: '南偏东', element: '火', palace: '巽' },
    { name: '丙', direction: '南偏东', element: '火', palace: '离' },
    { name: '午', direction: '正南', element: '火', palace: '离' },
    { name: '丁', direction: '南偏西', element: '火', palace: '离' },
    { name: '未', direction: '南偏西', element: '土', palace: '坤' },
    { name: '坤', direction: '西南', element: '土', palace: '坤' },
    { name: '申', direction: '西偏南', element: '金', palace: '坤' },
    { name: '庚', direction: '西偏南', element: '金', palace: '兑' },
    { name: '酉', direction: '正西', element: '金', palace: '兑' },
    { name: '辛', direction: '西偏北', element: '金', palace: '兑' },
    { name: '戌', direction: '西北偏南', element: '土', palace: '乾' },
    { name: '乾', direction: '西北', element: '金', palace: '乾' },
    { name: '亥', direction: '北偏西', element: '水', palace: '乾' }
  ];

  /** 玄空飞星简介 */
  var XUANKONG = {
    intro: '玄空飞星是风水学中最高深的理气派别之一，以洛书九宫为基础，配合三元九运，通过飞星排盘来判断吉凶。倪海厦老师在课程中特别强调玄空飞星在阳宅风水中的实际应用。',
    sanYuan: [
      { name: '上元', period: '一运至三运', years: '1864-1923', desc: '上元甲子，一白水运、二黑土运、三碧木运' },
      { name: '中元', period: '四运至六运', years: '1924-1983', desc: '中元甲子，四绿木运、五黄土运、六白金运' },
      { name: '下元', period: '七运至九运', years: '1984-2043', desc: '下元甲子，七赤金运、八白土运、九紫火运' }
    ],
    jiuXing: [
      { num: 1, name: '一白水星', color: '白', nature: '吉', desc: '主财运、事业运，当运为大吉' },
      { num: 2, name: '二黑土星', color: '黑', nature: '凶', desc: '主疾病、灾祸，当运为旺财' },
      { num: 3, name: '三碧木星', color: '碧', nature: '凶', desc: '主口舌是非、官非诉讼' },
      { num: 4, name: '四绿木星', color: '绿', nature: '吉', desc: '主文昌学业，当运为旺财' },
      { num: 5, name: '五黄土星', color: '黄', nature: '大凶', desc: '主大灾大难，最凶之星' },
      { num: 6, name: '六白金星', color: '白', nature: '吉', desc: '主武职权威，当运为大吉' },
      { num: 7, name: '七赤金星', color: '赤', nature: '凶', desc: '主口舌盗贼，退运为凶' },
      { num: 8, name: '八白土星', color: '白', nature: '吉', desc: '主财运事业，当运为最吉' },
      { num: 9, name: '九紫火星', color: '紫', nature: '吉', desc: '主喜庆姻缘，当运为旺财' }
    ],
    flyingPattern: '飞星按洛书轨迹飞行：中→乾→兑→艮→离→坎→坤→震→巽→中（顺飞）或中→巽→震→坤→坎→离→艮→兑→乾→中（逆飞）'
  };

  /** 倪海厦风水核心要点 */
  var NIHAISHA_FENGSHUI = [
    { title: '形势为体，理气为用', content: '倪师强调，风水首重形势（山川地貌），理气（飞星八卦）为辅。形势不佳之地，理气再好也无济于事。' },
    { title: '阳宅以门为主', content: '阳宅风水中，大门是进气之口，决定整栋宅子的吉凶。门向配合飞星，是判断阳宅风水的第一步。' },
    { title: '山水有情', content: '好的风水格局，山水要环抱有情，不可反弓相背。水抱则为财，山抱则为丁。' },
    { title: '藏风聚气', content: '风水之要在于藏风聚气。风大则气散，气散则不吉。宅前有明堂，背后有靠山，左右有龙虎砂护持。' },
    { title: '玄空飞星断宅', content: '倪师特别推崇玄空飞星断宅法，认为这是最精准的阳宅风水判断方法。以运盘、山盘、向盘三盘配合来判断。' },
    { title: '择日的重要性', content: '倪师认为，再好的风水，如果动土、搬家、安床等日子不对，也会影响效果。择日与风水缺一不可。' },
    { title: '以人为本', content: '风水是为人的命运服务的。倪师强调，人的命（紫微斗数）决定了适合什么样的风水环境，风水可以改善但不能改变命运的根本。' },
    { title: '简单实用', content: '倪师的风水教学注重实用，反对故弄玄虚。他认为真正的风水学问应该简单明了，能够实际应用到生活中。' }
  ];

  /* ==========================================================================
   * 四、课程导航数据
   * ========================================================================== */

  var COURSE_OUTLINE = [
    {
      title: '紫微斗数',
      icon: '★',
      sections: [
        { name: '紫微斗数概论', desc: '紫微斗数的历史渊源与基本架构' },
        { name: '十二宫位详解', desc: '命宫、兄弟、夫妻等十二宫位的含义与判断方法' },
        { name: '十四主星论命', desc: '紫微、天机、太阳等十四颗主星的特性与组合' },
        { name: '辅星与煞星', desc: '左辅右弼、文昌文曲、擎羊陀罗等辅煞星' },
        { name: '四化飞星', desc: '化禄、化权、化科、化忌的运用' },
        { name: '大限流年', desc: '十年大限与一年流年的推算方法' },
        { name: '实战案例', desc: '倪师亲断命盘实例讲解' }
      ]
    },
    {
      title: '易经',
      icon: '☰',
      sections: [
        { name: '易经概论', desc: '易经的历史、结构与基本概念' },
        { name: '八卦基础', desc: '先天八卦与后天八卦' },
        { name: '六十四卦详解', desc: '每卦的卦辞、象辞与实际应用' },
        { name: '卦象占卜法', desc: '倪师传授的实用占卜方法' },
        { name: '易经与中医', desc: '易经在中医诊断中的应用' },
        { name: '易经与风水', desc: '易经原理在风水中的运用' }
      ]
    },
    {
      title: '阳宅风水',
      icon: '⌂',
      sections: [
        { name: '阳宅风水概论', desc: '阳宅风水的基本原理与判断方法' },
        { name: '八宅明镜', desc: '八宅风水的理论与实际操作' },
        { name: '玄空飞星', desc: '玄空飞星排盘与断宅方法' },
        { name: '形势峦头', desc: '山川形势的判断与选择' },
        { name: '室内布局', desc: '客厅、卧室、厨房等各功能区布局' },
        { name: '化煞方法', desc: '常见煞气的化解方法' }
      ]
    },
    {
      title: '阴宅风水',
      icon: '⛰',
      sections: [
        { name: '阴宅概论', desc: '阴宅风水的基本原理' },
        { name: '寻龙点穴', desc: '龙脉的寻找与穴位的确立' },
        { name: '砂水论', desc: '明堂、龙虎砂、水口的判断' },
        { name: '立向分金', desc: '坐向的确定与分金的运用' },
        { name: '阴宅与后代', desc: '阴宅对后代子孙的影响' }
      ]
    },
    {
      title: '择日',
      icon: '☀',
      sections: [
        { name: '择日概论', desc: '择日学的基本原理与重要性' },
        { name: '神煞避忌', desc: '各类神煞的识别与避忌' },
        { name: '嫁娶择日', desc: '结婚嫁娶的择日方法' },
        { name: '搬家择日', desc: '搬迁入宅的择日方法' },
        { name: '动土择日', desc: '建筑动土的择日方法' },
        { name: '安葬择日', desc: '安葬先人的择日方法' }
      ]
    }
  ];

  /** 倪海厦独特见解 */
  var NI_INSIGHTS = [
    { title: '天人合一', content: '倪师认为，天纪的核心思想是"天人合一"。人的命运与天地运行息息相关，通过紫微斗数可以了解自己的命运格局，通过风水可以改善外部环境，通过择日可以把握最佳时机。三者配合，方能趋吉避凶。' },
    { title: '命可改不可违', content: '倪师常说"知命而不认命"。命运虽然有定数，但通过风水调整、行善积德、正确择日等方式，可以在定数范围内做到最好。天纪的目的不是宿命论，而是让人了解自己的命运后，做出最好的选择。' },
    { title: '易经为群经之首', content: '倪师认为易经是中国文化的源头，中医、风水、命理都源于易经。学好易经，才能真正理解中医和风水的精髓。他特别强调易经不是迷信，而是古代先哲对宇宙规律的深刻认识。' },
    { title: '实用主义', content: '倪师的教学风格非常实用主义，他反对故弄玄虚和迷信。他强调所有的命理和风水知识都必须能够实际应用，能够帮助人们解决实际问题。他的课程中充满了实际案例和经验总结。' },
    { title: '医易同源', content: '倪师认为中医和易经同源，都是对天地人关系的认识。一个好的中医师必须懂易经，才能真正做到"上工治未病"。他在天纪课程中经常将易经卦象与中医诊断结合起来讲解。' }
  ];

  /* ==========================================================================
   * 五、辅助函数
   * ========================================================================== */

  /** 简化版紫微斗数推算：根据农历月日推算命宫 */
  function calcMingGong(lunarMonth, lunarDay) {
    // 命宫从寅宫起正月逆数
    var palaceIdx = (14 - lunarMonth) % 12;
    // 再从该宫起子时顺数（简化为直接用日数）
    palaceIdx = (palaceIdx + lunarDay - 1) % 12;
    return PALACES[palaceIdx].name;
  }

  /** 简化版五行局推算 */
  function calcWuxingJu(lunarMonth, lunarDay) {
    var idx = (lunarMonth + lunarDay) % 5;
    return ZIWEI_RULES.wuxingJu[idx];
  }

  /** 简化版主星分布推算（演示用，非精确排盘） */
  function calcStarDistribution(lunarMonth, lunarDay) {
    var result = [];
    var base = (lunarMonth * 3 + lunarDay) % 12;
    var starPositions = [
      base % 12,
      (base + 11) % 12,
      (base + 9) % 12,
      (base + 8) % 12,
      (base + 7) % 12,
      (base + 1) % 12,
      (base + 4) % 12,
      (base + 5) % 12,
      (base + 1) % 12,
      (base + 9) % 12,
      (base + 3) % 12,
      (base + 2) % 12,
      (base + 6) % 12,
      (base + 7) % 12
    ];
    for (var i = 0; i < MAJOR_STARS.length; i++) {
      result.push({
        star: MAJOR_STARS[i],
        palace: PALACES[starPositions[i]]
      });
    }
    return result;
  }

  /** 根据卦名搜索 */
  function searchHexagrams(keyword) {
    if (!keyword) return HEXAGRAMS;
    keyword = keyword.trim().toLowerCase();
    return HEXAGRAMS.filter(function (h) {
      return h.name.indexOf(keyword) !== -1 ||
             h.guaCi.indexOf(keyword) !== -1 ||
             h.xiangCi.indexOf(keyword) !== -1 ||
             ('' + h.num) === keyword;
    });
  }

  /* ==========================================================================
   * 六、样式
   * ========================================================================== */

  function getStyles() {
    return [
      '/* ===== 天纪模块样式 ===== */',
      '.tj-root {',
      '  --tj-bg: var(--bg-primary, #0a0a0f);',
      '  --tj-card: var(--bg-card, rgba(22,27,34,0.9));',
      '  --tj-card-hover: var(--bg-card-hover, rgba(30,37,48,0.95));',
      '  --tj-border: var(--border-primary, rgba(255,255,255,0.06));',
      '  --tj-text: var(--text-primary, #e8e6e3);',
      '  --tj-text-dim: var(--text-secondary, rgba(255,255,255,0.5));',
      '  --tj-accent: var(--accent-gold, #d4a843);',
      '  --tj-accent-dim: var(--accent-gold-subtle, rgba(212,168,67,0.12));',
      '  --tj-accent-glow: rgba(212,168,67,0.25);',
      '  --tj-red: #e53935;',
      '  --tj-green: #66bb6a;',
      '  --tj-blue: #42a5f5;',
      '  --tj-purple: #ab47bc;',
      '  max-width: 960px;',
      '  margin: 0 auto;',
      '  padding: 24px 16px;',
      '  color: var(--tj-text);',
      '  font-family: "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif;',
      '}',

      '.tj-header { text-align: center; margin-bottom: 24px; }',
      '.tj-title {',
      '  font-size: 28px;',
      '  font-weight: 700;',
      '  color: var(--tj-accent);',
      '  margin: 0 0 6px 0;',
      '  letter-spacing: 4px;',
      '}',
      '.tj-subtitle {',
      '  font-size: 14px;',
      '  color: var(--tj-text-dim);',
      '  margin: 0;',
      '}',

      /* Tab 导航 */
      '.tj-tabs {',
      '  display: flex;',
      '  gap: 4px;',
      '  margin-bottom: 20px;',
      '  border-bottom: 1px solid var(--tj-border);',
      '  padding-bottom: 0;',
      '  overflow-x: auto;',
      '}',
      '.tj-tab {',
      '  padding: 10px 20px;',
      '  background: transparent;',
      '  border: none;',
      '  border-bottom: 2px solid transparent;',
      '  color: var(--tj-text-dim);',
      '  font-size: 15px;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  transition: all 0.25s ease;',
      '  font-family: inherit;',
      '}',
      '.tj-tab:hover { color: var(--tj-text); }',
      '.tj-tab.active {',
      '  color: var(--tj-accent);',
      '  border-bottom-color: var(--tj-accent);',
      '}',

      /* Tab 内容 */
      '.tj-panel { display: none; }',
      '.tj-panel.active { display: block; }',

      /* 通用卡片 */
      '.tj-card {',
      '  background: var(--tj-card);',
      '  border: 1px solid var(--tj-border);',
      '  border-radius: 10px;',
      '  padding: 18px;',
      '  margin-bottom: 14px;',
      '  transition: border-color 0.2s ease;',
      '}',
      '.tj-card:hover { border-color: var(--tj-accent-dim); }',
      '.tj-card-title {',
      '  font-size: 16px;',
      '  font-weight: 600;',
      '  color: var(--tj-accent);',
      '  margin: 0 0 10px 0;',
      '}',

      /* 章节标题 */
      '.tj-section-title {',
      '  font-size: 18px;',
      '  font-weight: 600;',
      '  color: var(--tj-accent);',
      '  margin: 24px 0 14px 0;',
      '  padding-left: 12px;',
      '  border-left: 3px solid var(--tj-accent);',
      '}',

      /* 网格布局 */
      '.tj-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));',
      '  gap: 12px;',
      '}',

      /* 星星标签 */
      '.tj-star-tag {',
      '  display: inline-block;',
      '  padding: 2px 8px;',
      '  border-radius: 4px;',
      '  font-size: 12px;',
      '  margin-right: 4px;',
      '  margin-bottom: 4px;',
      '}',
      '.tj-tag-element { background: var(--tj-accent-dim); color: var(--tj-accent); }',
      '.tj-tag-yinyang { background: rgba(66,165,245,0.12); color: var(--tj-blue); }',
      '.tj-tag-miao { background: rgba(102,187,106,0.12); color: var(--tj-green); }',

      /* 输入表单 */
      '.tj-form {',
      '  display: flex;',
      '  gap: 10px;',
      '  align-items: center;',
      '  flex-wrap: wrap;',
      '  margin-bottom: 16px;',
      '}',
      '.tj-input {',
      '  background: var(--tj-card);',
      '  border: 1px solid var(--tj-border);',
      '  border-radius: 6px;',
      '  padding: 8px 12px;',
      '  color: var(--tj-text);',
      '  font-size: 14px;',
      '  font-family: inherit;',
      '  width: 100px;',
      '  outline: none;',
      '}',
      '.tj-input:focus { border-color: var(--tj-accent); }',
      '.tj-btn {',
      '  background: var(--tj-accent);',
      '  color: #0a0a0f;',
      '  border: none;',
      '  border-radius: 6px;',
      '  padding: 8px 18px;',
      '  font-size: 14px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  font-family: inherit;',
      '  transition: opacity 0.2s;',
      '}',
      '.tj-btn:hover { opacity: 0.85; }',
      '.tj-btn-outline {',
      '  background: transparent;',
      '  color: var(--tj-accent);',
      '  border: 1px solid var(--tj-accent);',
      '}',

      /* 搜索框 */
      '.tj-search {',
      '  width: 100%;',
      '  max-width: 360px;',
      '  margin-bottom: 16px;',
      '}',

      /* 卦象卡片 */
      '.tj-hex-card {',
      '  cursor: pointer;',
      '  position: relative;',
      '}',
      '.tj-hex-card:hover {',
      '  border-color: var(--tj-accent);',
      '  box-shadow: 0 0 12px var(--tj-accent-glow);',
      '}',
      '.tj-hex-num {',
      '  position: absolute;',
      '  top: 8px;',
      '  right: 10px;',
      '  font-size: 12px;',
      '  color: var(--tj-text-dim);',
      '}',
      '.tj-hex-symbol {',
      '  font-size: 28px;',
      '  margin-bottom: 6px;',
      '  letter-spacing: 4px;',
      '}',
      '.tj-hex-img {',
      '  width: 80px;',
      '  height: 120px;',
      '  margin: 0 auto 6px;',
      '}',
      '.tj-hex-img img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: contain;',
      '}',
      '.tj-hex-name {',
      '  font-size: 16px;',
      '  font-weight: 600;',
      '  color: var(--tj-accent);',
      '  margin-bottom: 4px;',
      '}',
      '.tj-hex-ci {',
      '  font-size: 13px;',
      '  color: var(--tj-text-dim);',
      '  line-height: 1.5;',
      '}',

      /* 八卦展示 */
      '.tj-bagua-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(4, 1fr);',
      '  gap: 10px;',
      '  margin-bottom: 20px;',
      '}',
      '.tj-bagua-item {',
      '  text-align: center;',
      '  padding: 14px 8px;',
      '  background: var(--tj-card);',
      '  border: 1px solid var(--tj-border);',
      '  border-radius: 8px;',
      '}',
      '.tj-bagua-symbol { font-size: 32px; display: block; margin-bottom: 4px; }',
      '.tj-bagua-img { width: 60px; height: 75px; margin: 0 auto 4px; }',
      '.tj-bagua-img img { width: 100%; height: 100%; object-fit: contain; }',
      '.tj-bagua-name { font-size: 15px; font-weight: 600; color: var(--tj-accent); }',
      '.tj-bagua-nature { font-size: 12px; color: var(--tj-text-dim); margin-top: 2px; }',

      /* 风水方位表 */
      '.tj-direction-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));',
      '  gap: 10px;',
      '}',
      '.tj-dir-card {',
      '  padding: 12px;',
      '  border-radius: 8px;',
      '  background: var(--tj-card);',
      '  border: 1px solid var(--tj-border);',
      '}',
      '.tj-dir-card.auspicious { border-left: 3px solid var(--tj-green); }',
      '.tj-dir-card.inauspicious { border-left: 3px solid var(--tj-red); }',
      '.tj-dir-name { font-weight: 600; margin-bottom: 4px; }',
      '.tj-dir-card.auspicious .tj-dir-name { color: var(--tj-green); }',
      '.tj-dir-card.inauspicious .tj-dir-name { color: var(--tj-red); }',
      '.tj-dir-desc { font-size: 13px; color: var(--tj-text-dim); line-height: 1.5; }',

      /* 24山表格 */
      '.tj-mountain-table {',
      '  width: 100%;',
      '  border-collapse: collapse;',
      '  font-size: 13px;',
      '}',
      '.tj-mountain-table th, .tj-mountain-table td {',
      '  padding: 8px 10px;',
      '  border: 1px solid var(--tj-border);',
      '  text-align: center;',
      '}',
      '.tj-mountain-table th {',
      '  background: var(--tj-accent-dim);',
      '  color: var(--tj-accent);',
      '  font-weight: 600;',
      '}',
      '.tj-mountain-table tr:hover td { background: var(--tj-card-hover); }',

      /* 课程大纲 */
      '.tj-course-section {',
      '  margin-bottom: 16px;',
      '}',
      '.tj-course-header {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 10px;',
      '  padding: 12px 16px;',
      '  background: var(--tj-card);',
      '  border: 1px solid var(--tj-border);',
      '  border-radius: 8px;',
      '  cursor: pointer;',
      '  transition: border-color 0.2s;',
      '  user-select: none;',
      '}',
      '.tj-course-header:hover { border-color: var(--tj-accent); }',
      '.tj-course-icon { font-size: 22px; }',
      '.tj-course-name { font-size: 16px; font-weight: 600; color: var(--tj-accent); flex: 1; }',
      '.tj-course-arrow { color: var(--tj-text-dim); transition: transform 0.25s; font-size: 12px; }',
      '.tj-course-header.open .tj-course-arrow { transform: rotate(90deg); }',
      '.tj-course-list {',
      '  display: none;',
      '  padding: 8px 0 0 42px;',
      '}',
      '.tj-course-list.open { display: block; }',
      '.tj-course-item {',
      '  padding: 8px 12px;',
      '  border-left: 2px solid var(--tj-border);',
      '  margin-bottom: 6px;',
      '}',
      '.tj-course-item-name { font-size: 14px; font-weight: 500; color: var(--tj-text); }',
      '.tj-course-item-desc { font-size: 12px; color: var(--tj-text-dim); margin-top: 2px; }',

      /* 模态框 */
      '.tj-modal-overlay {',
      '  position: fixed;',
      '  top: 0; left: 0; right: 0; bottom: 0;',
      '  background: rgba(0,0,0,0.7);',
      '  z-index: 10000;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 20px;',
      '}',
      '.tj-modal {',
      '  background: #161b22;',
      '  border: 1px solid var(--tj-border);',
      '  border-radius: 12px;',
      '  padding: 24px;',
      '  max-width: 520px;',
      '  width: 100%;',
      '  max-height: 80vh;',
      '  overflow-y: auto;',
      '  position: relative;',
      '}',
      '.tj-modal-close {',
      '  position: absolute;',
      '  top: 12px; right: 16px;',
      '  background: none;',
      '  border: none;',
      '  color: var(--tj-text-dim);',
      '  font-size: 22px;',
      '  cursor: pointer;',
      '  line-height: 1;',
      '}',
      '.tj-modal-close:hover { color: var(--tj-text); }',
      '.tj-modal-title {',
      '  font-size: 20px;',
      '  font-weight: 700;',
      '  color: var(--tj-accent);',
      '  margin: 0 0 16px 0;',
      '}',
      '.tj-modal-hex-img { width: 100px; height: 150px; margin: 0 auto 8px; }',
      '.tj-modal-hex-img img { width: 100%; height: 100%; object-fit: contain; }',
      '.tj-modal-hex-title { font-size: 20px; font-weight: 700; color: var(--tj-accent); text-align: center; margin: 0 0 16px 0; }',
      '.tj-modal-bagua-row { display: flex; align-items: center; gap: 8px; }',
      '.tj-modal-bagua-img { width: 40px; height: 50px; flex-shrink: 0; }',
      '.tj-modal-bagua-img img { width: 100%; height: 100%; object-fit: contain; }',
      '.tj-modal-bagua-symbol { font-size: 24px; }',
      '.tj-modal-body { font-size: 14px; line-height: 1.7; color: var(--tj-text); }',
      '.tj-modal-label {',
      '  color: var(--tj-text-dim);',
      '  font-size: 12px;',
      '  margin-bottom: 2px;',
      '}',
      '.tj-modal-value {',
      '  margin-bottom: 12px;',
      '}',

      /* 星盘结果 */
      '.tj-result-table {',
      '  width: 100%;',
      '  border-collapse: collapse;',
      '  font-size: 13px;',
      '}',
      '.tj-result-table th, .tj-result-table td {',
      '  padding: 8px 10px;',
      '  border: 1px solid var(--tj-border);',
      '  text-align: left;',
      '}',
      '.tj-result-table th {',
      '  background: var(--tj-accent-dim);',
      '  color: var(--tj-accent);',
      '  font-weight: 600;',
      '  text-align: center;',
      '}',

      /* 九星飞星 */
      '.tj-star-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  gap: 8px;',
      '}',
      '.tj-fly-star {',
      '  text-align: center;',
      '  padding: 10px 8px;',
      '  border-radius: 8px;',
      '  background: var(--tj-card);',
      '  border: 1px solid var(--tj-border);',
      '}',
      '.tj-fly-star-name { font-size: 14px; font-weight: 600; margin-bottom: 4px; }',
      '.tj-fly-star.ji .tj-fly-star-name { color: var(--tj-green); }',
      '.tj-fly-star.xiong .tj-fly-star-name { color: var(--tj-red); }',
      '.tj-fly-star.daxiong .tj-fly-star-name { color: #ff1744; }',
      '.tj-fly-star-desc { font-size: 12px; color: var(--tj-text-dim); }',

      /* 要点列表 */
      '.tj-point-list { list-style: none; padding: 0; margin: 0; }',
      '.tj-point-item {',
      '  padding: 14px 16px;',
      '  border-left: 3px solid var(--tj-accent);',
      '  margin-bottom: 10px;',
      '  background: var(--tj-card);',
      '  border-radius: 0 8px 8px 0;',
      '}',
      '.tj-point-title {',
      '  font-size: 15px;',
      '  font-weight: 600;',
      '  color: var(--tj-accent);',
      '  margin-bottom: 6px;',
      '}',
      '.tj-point-content {',
      '  font-size: 13px;',
      '  color: var(--tj-text-dim);',
      '  line-height: 1.6;',
      '}',

      /* 响应式 */
      '@media (max-width: 640px) {',
      '  .tj-grid { grid-template-columns: 1fr; }',
      '  .tj-bagua-grid { grid-template-columns: repeat(2, 1fr); }',
      '  .tj-direction-grid { grid-template-columns: 1fr; }',
      '  .tj-star-grid { grid-template-columns: repeat(2, 1fr); }',
      '  .tj-form { flex-direction: column; align-items: stretch; }',
      '  .tj-input { width: 100%; }',
      '  .tj-tabs { gap: 0; }',
      '  .tj-tab { padding: 8px 14px; font-size: 14px; }',
      '}',

      /* ===== 五行图层切换面板 ===== */
      '#tj-panel-wuxing { position: relative; }',
      '.wx-toggle-panel {',
      '  position: absolute;',
      '  top: 12px;',
      '  right: 12px;',
      '  z-index: 10;',
      '  background: rgba(12,16,24,0.92);',
      '  border-radius: 12px;',
      '  padding: 10px 14px;',
      '  border: 1px solid rgba(255,255,255,0.1);',
      '  backdrop-filter: blur(10px);',
      '  -webkit-backdrop-filter: blur(10px);',
      '}',
      '.wx-toggle-row {',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '  padding: 4px 0;',
      '  gap: 16px;',
      '}',
      '.wx-toggle-label {',
      '  color: rgba(255,255,255,0.8);',
      '  font-size: 13px;',
      '  font-weight: 500;',
      '}',
      '.wx-toggle {',
      '  position: relative;',
      '  display: inline-block;',
      '  width: 40px;',
      '  height: 22px;',
      '}',
      '.wx-toggle input {',
      '  opacity: 0;',
      '  width: 0;',
      '  height: 0;',
      '}',
      '.wx-toggle-slider {',
      '  position: absolute;',
      '  cursor: pointer;',
      '  inset: 0;',
      '  background: #3a3a3c;',
      '  border-radius: 22px;',
      '  transition: 0.3s;',
      '}',
      '.wx-toggle-slider:before {',
      '  content: "";',
      '  position: absolute;',
      '  height: 18px;',
      '  width: 18px;',
      '  left: 2px;',
      '  bottom: 2px;',
      '  background: white;',
      '  border-radius: 50%;',
      '  transition: 0.3s;',
      '}',
      '.wx-toggle input:checked + .wx-toggle-slider {',
      '  background: #4cd964;',
      '}',
      '.wx-toggle input:checked + .wx-toggle-slider:before {',
      '  transform: translateX(18px);',
      '}'
    ].join('\n');
  }

  /* ==========================================================================
   * 七、HTML 构建函数
   * ========================================================================== */

  /** 构建紫微斗数面板 */
  function buildZiweiPanel() {
    var html = '';

    // 十二宫位概览
    html += '<h3 class="tj-section-title">十二宫位</h3>';
    html += '<div class="tj-grid">';
    for (var i = 0; i < PALACES.length; i++) {
      var p = PALACES[i];
      html += '<div class="tj-card">';
      html += '  <div class="tj-card-title">' + p.name + '</div>';
      html += '  <div style="font-size:13px;color:var(--tj-text-dim);line-height:1.5;">' + p.desc + '</div>';
      html += '</div>';
    }
    html += '</div>';

    // 十四主星
    html += '<h3 class="tj-section-title">十四主星</h3>';
    html += '<div class="tj-grid">';
    for (var j = 0; j < MAJOR_STARS.length; j++) {
      var s = MAJOR_STARS[j];
      html += '<div class="tj-card" style="cursor:pointer;" data-star-idx="' + j + '">';
      html += '  <div class="tj-card-title">' + s.name + '星</div>';
      html += '  <div style="margin-bottom:8px;">';
      html += '    <span class="tj-star-tag tj-tag-element">五行：' + s.element + '</span>';
      html += '    <span class="tj-star-tag tj-tag-yinyang">' + s.yinyang + '</span>';
      html += '    <span class="tj-star-tag tj-tag-miao">' + s.nature + '（' + s.miao + '）</span>';
      html += '  </div>';
      html += '  <div style="font-size:13px;color:var(--tj-text-dim);line-height:1.5;">' + s.traits + '</div>';
      html += '</div>';
    }
    html += '</div>';

    // 简易排盘
    html += '<h3 class="tj-section-title">简易排盘（演示）</h3>';
    html += '<div class="tj-card">';
    html += '  <p style="font-size:13px;color:var(--tj-text-dim);margin:0 0 12px 0;">输入农历出生月日，查看简化版主星分布（仅供学习参考，非精确排盘）</p>';
    html += '  <div class="tj-form">';
    html += '    <label style="font-size:14px;">农历月：</label>';
    html += '    <input type="number" class="tj-input" id="tj-lunar-month" min="1" max="12" placeholder="1-12" />';
    html += '    <label style="font-size:14px;">农历日：</label>';
    html += '    <input type="number" class="tj-input" id="tj-lunar-day" min="1" max="30" placeholder="1-30" />';
    html += '    <button class="tj-btn" id="tj-calc-btn">排盘</button>';
    html += '  </div>';
    html += '  <div id="tj-ziwei-result"></div>';
    html += '</div>';

    return html;
  }

  /** 构建易经面板 */
  function buildYijingPanel() {
    var html = '';

    // 八卦基础
    html += '<h3 class="tj-section-title">八卦基础</h3>';
    html += '<div class="tj-bagua-grid">';
    for (var i = 0; i < BAGUA.length; i++) {
      var b = BAGUA[i];
      var baguaImg = BAGUA_IMAGES[b.name] || '';
      html += '<div class="tj-bagua-item">';
      if (baguaImg) {
        html += '  <div class="tj-bagua-img"><img src="' + baguaImg + '" alt="' + b.name + '卦" /></div>';
      } else {
        html += '  <span class="tj-bagua-symbol">' + b.symbol + '</span>';
      }
      html += '  <div class="tj-bagua-name">' + b.name + '（' + b.nature + '）</div>';
      html += '  <div class="tj-bagua-nature">' + b.desc + '</div>';
      html += '</div>';
    }
    html += '</div>';

    // 搜索
    html += '<h3 class="tj-section-title">六十四卦</h3>';
    html += '<input type="text" class="tj-input tj-search" id="tj-hex-search" placeholder="搜索卦名、卦辞..." />';

    // 卦象列表
    html += '<div class="tj-grid" id="tj-hex-grid">';
    html += buildHexagramCards(HEXAGRAMS);
    html += '</div>';

    return html;
  }

  /** 构建卦象卡片 */
  function buildHexagramCards(list) {
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      var imgSrc = HEXAGRAM_IMAGES[h.num] || '';
      html += '<div class="tj-card tj-hex-card" data-hex-idx="' + h.num + '">';
      html += '  <span class="tj-hex-num">#' + h.num + '</span>';
      if (imgSrc) {
        html += '  <div class="tj-hex-img"><img src="' + imgSrc + '" alt="' + h.name + '卦" /></div>';
      } else {
        html += '  <div class="tj-hex-symbol">' + h.symbol + '</div>';
      }
      html += '  <div class="tj-hex-name">' + h.name + '</div>';
      html += '  <div class="tj-hex-ci">' + h.guaCi + '</div>';
      html += '</div>';
    }
    return html;
  }

  /** 构建风水面板 */
  function buildFengshuiPanel() {
    var html = '';

    // 八宅风水
    html += '<h3 class="tj-section-title">八宅风水 — 四吉四凶</h3>';
    html += '<div class="tj-direction-grid">';
    for (var i = 0; i < BAZHAI.auspicious.length; i++) {
      var a = BAZHAI.auspicious[i];
      html += '<div class="tj-dir-card auspicious">';
      html += '  <div class="tj-dir-name">' + a.name + '（吉 · ' + a.element + '）</div>';
      html += '  <div class="tj-dir-desc">' + a.desc + '</div>';
      html += '</div>';
    }
    for (var j = 0; j < BAZHAI.inauspicious.length; j++) {
      var ia = BAZHAI.inauspicious[j];
      html += '<div class="tj-dir-card inauspicious">';
      html += '  <div class="tj-dir-name">' + ia.name + '（凶 · ' + ia.element + '）</div>';
      html += '  <div class="tj-dir-desc">' + ia.desc + '</div>';
      html += '</div>';
    }
    html += '</div>';

    // 八宅命卦
    html += '<h3 class="tj-section-title">八宅命卦吉凶方位</h3>';
    html += '<div class="tj-card">';
    html += '  <p style="font-size:13px;color:var(--tj-text-dim);margin:0 0 12px 0;">选择命卦查看各方位吉凶</p>';
    html += '  <div class="tj-form">';
    html += '    <select class="tj-input" id="tj-minggua-select" style="width:140px;">';
    var guaNames = Object.keys(BAZHAI.mingGua);
    for (var k = 0; k < guaNames.length; k++) {
      html += '<option value="' + guaNames[k] + '">' + guaNames[k] + '</option>';
    }
    html += '    </select>';
    html += '    <button class="tj-btn" id="tj-minggua-btn">查看方位</button>';
    html += '  </div>';
    html += '  <div id="tj-minggua-result"></div>';
    html += '</div>';

    // 二十四山
    html += '<h3 class="tj-section-title">二十四山</h3>';
    html += '<div class="tj-card" style="overflow-x:auto;">';
    html += '  <table class="tj-mountain-table">';
    html += '    <thead><tr><th>山名</th><th>方位</th><th>五行</th><th>所属宫位</th></tr></thead>';
    html += '    <tbody>';
    for (var m = 0; m < MOUNTAINS_24.length; m++) {
      var mt = MOUNTAINS_24[m];
      html += '<tr><td style="font-weight:600;color:var(--tj-accent);">' + mt.name + '</td><td>' + mt.direction + '</td><td>' + mt.element + '</td><td>' + mt.palace + '</td></tr>';
    }
    html += '    </tbody>';
    html += '  </table>';
    html += '</div>';

    // 玄空飞星
    html += '<h3 class="tj-section-title">玄空飞星</h3>';
    html += '<div class="tj-card">';
    html += '  <p style="font-size:14px;line-height:1.7;color:var(--tj-text);margin:0 0 14px 0;">' + XUANKONG.intro + '</p>';
    html += '</div>';

    html += '<h4 style="font-size:15px;color:var(--tj-accent);margin:16px 0 10px 0;">三元九运</h4>';
    html += '<div class="tj-grid">';
    for (var sy = 0; sy < XUANKONG.sanYuan.length; sy++) {
      var syd = XUANKONG.sanYuan[sy];
      html += '<div class="tj-card">';
      html += '  <div class="tj-card-title">' + syd.name + '（' + syd.period + '）</div>';
      html += '  <div style="font-size:13px;color:var(--tj-text-dim);">' + syd.years + '</div>';
      html += '  <div style="font-size:13px;color:var(--tj-text);margin-top:6px;">' + syd.desc + '</div>';
      html += '</div>';
    }
    html += '</div>';

    html += '<h4 style="font-size:15px;color:var(--tj-accent);margin:16px 0 10px 0;">九星吉凶</h4>';
    html += '<div class="tj-star-grid">';
    for (var jx = 0; jx < XUANKONG.jiuXing.length; jx++) {
      var jxd = XUANKONG.jiuXing[jx];
      var cls = jxd.nature === '大凶' ? 'daxiong' : (jxd.nature === '凶' ? 'xiong' : 'ji');
      html += '<div class="tj-fly-star ' + cls + '">';
      html += '  <div class="tj-fly-star-name">' + jxd.name + '</div>';
      html += '  <div class="tj-fly-star-desc">' + jxd.desc + '</div>';
      html += '</div>';
    }
    html += '</div>';

    html += '<div class="tj-card" style="margin-top:12px;">';
    html += '  <div style="font-size:13px;color:var(--tj-text-dim);line-height:1.6;"><strong style="color:var(--tj-accent);">飞星轨迹：</strong>' + XUANKONG.flyingPattern + '</div>';
    html += '</div>';

    // 倪海厦风水要点
    html += '<h3 class="tj-section-title">倪海厦风水核心要点</h3>';
    html += '<ul class="tj-point-list">';
    for (var ni = 0; ni < NIHAISHA_FENGSHUI.length; ni++) {
      var nip = NIHAISHA_FENGSHUI[ni];
      html += '<li class="tj-point-item">';
      html += '  <div class="tj-point-title">' + nip.title + '</div>';
      html += '  <div class="tj-point-content">' + nip.content + '</div>';
      html += '</li>';
    }
    html += '</ul>';

    return html;
  }

  /** 构建课程导航面板 */
  function buildCoursePanel() {
    var html = '';

    // 课程大纲
    html += '<h3 class="tj-section-title">天纪课程大纲</h3>';
    for (var i = 0; i < COURSE_OUTLINE.length; i++) {
      var c = COURSE_OUTLINE[i];
      html += '<div class="tj-course-section">';
      html += '  <div class="tj-course-header" data-course-idx="' + i + '">';
      html += '    <span class="tj-course-icon">' + c.icon + '</span>';
      html += '    <span class="tj-course-name">' + c.title + '</span>';
      html += '    <span class="tj-course-arrow">&#9654;</span>';
      html += '  </div>';
      html += '  <div class="tj-course-list" id="tj-course-list-' + i + '">';
      for (var j = 0; j < c.sections.length; j++) {
        var sec = c.sections[j];
        html += '    <div class="tj-course-item">';
        html += '      <div class="tj-course-item-name">' + sec.name + '</div>';
        html += '      <div class="tj-course-item-desc">' + sec.desc + '</div>';
        html += '    </div>';
      }
      html += '  </div>';
      html += '</div>';
    }

    // 倪海厦独特见解
    html += '<h3 class="tj-section-title">倪海厦独特见解</h3>';
    html += '<ul class="tj-point-list">';
    for (var k = 0; k < NI_INSIGHTS.length; k++) {
      var ins = NI_INSIGHTS[k];
      html += '<li class="tj-point-item">';
      html += '  <div class="tj-point-title">' + ins.title + '</div>';
      html += '  <div class="tj-point-content">' + ins.content + '</div>';
      html += '</li>';
    }
    html += '</ul>';

    return html;
  }

  /* ==========================================================================
   * 八、模态框
   * ========================================================================== */

  function showStarModal(starIdx) {
    var s = MAJOR_STARS[starIdx];
    var overlay = document.createElement('div');
    overlay.className = 'tj-modal-overlay';
    overlay.innerHTML =
      '<div class="tj-modal">' +
      '  <button class="tj-modal-close">&times;</button>' +
      '  <div class="tj-modal-title">' + s.name + '星</div>' +
      '  <div class="tj-modal-body">' +
      '    <div class="tj-modal-label">星性</div>' +
      '    <div class="tj-modal-value">' + s.nature + '</div>' +
      '    <div class="tj-modal-label">五行</div>' +
      '    <div class="tj-modal-value">' + s.element + '</div>' +
      '    <div class="tj-modal-label">阴阳</div>' +
      '    <div class="tj-modal-value">' + s.yinyang + '</div>' +
      '    <div class="tj-modal-label">庙旺</div>' +
      '    <div class="tj-modal-value">' + s.miao + '</div>' +
      '    <div class="tj-modal-label">特性详解</div>' +
      '    <div class="tj-modal-value">' + s.traits + '</div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(overlay);

    overlay.querySelector('.tj-modal-close').addEventListener('click', function () {
      document.body.removeChild(overlay);
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) document.body.removeChild(overlay);
    });
  }

  function showHexModal(hexNum) {
    var h = null;
    for (var i = 0; i < HEXAGRAMS.length; i++) {
      if (HEXAGRAMS[i].num === hexNum) { h = HEXAGRAMS[i]; break; }
    }
    if (!h) return;

    // 获取上下卦信息
    var upperInfo = null, lowerInfo = null;
    for (var j = 0; j < BAGUA.length; j++) {
      if (BAGUA[j].name === h.upper) upperInfo = BAGUA[j];
      if (BAGUA[j].name === h.lower) lowerInfo = BAGUA[j];
    }

    // 获取卦象图片
    var hexImg = HEXAGRAM_IMAGES[h.num] || '';
    var upperImg = upperInfo ? (BAGUA_IMAGES[upperInfo.name] || '') : '';
    var lowerImg = lowerInfo ? (BAGUA_IMAGES[lowerInfo.name] || '') : '';

    var overlay = document.createElement('div');
    overlay.className = 'tj-modal-overlay';
    
    // 构建标题部分（带图片）
    var titleHtml = '';
    if (hexImg) {
      titleHtml = '<div class="tj-modal-hex-img"><img src="' + hexImg + '" alt="' + h.name + '卦" /></div>' +
                  '<div class="tj-modal-hex-title">' + h.name + '（第' + h.num + '卦）</div>';
    } else {
      titleHtml = '<div class="tj-modal-title">' + h.symbol + ' ' + h.name + '（第' + h.num + '卦）</div>';
    }

    // 构建上下卦显示（带图片）
    var upperHtml = upperInfo ? 
      (upperImg ? '<div class="tj-modal-bagua-img"><img src="' + upperImg + '" alt="' + upperInfo.name + '" /></div>' : '<span class="tj-modal-bagua-symbol">' + upperInfo.symbol + '</span>') +
      ' ' + upperInfo.name + '（' + upperInfo.nature + '）' : h.upper;
    var lowerHtml = lowerInfo ? 
      (lowerImg ? '<div class="tj-modal-bagua-img"><img src="' + lowerImg + '" alt="' + lowerInfo.name + '" /></div>' : '<span class="tj-modal-bagua-symbol">' + lowerInfo.symbol + '</span>') +
      ' ' + lowerInfo.name + '（' + lowerInfo.nature + '）' : h.lower;

    overlay.innerHTML =
      '<div class="tj-modal">' +
      '  <button class="tj-modal-close">&times;</button>' +
      titleHtml +
      '  <div class="tj-modal-body">' +
      '    <div class="tj-modal-label">上卦</div>' +
      '    <div class="tj-modal-value tj-modal-bagua-row">' + upperHtml + '</div>' +
      '    <div class="tj-modal-label">下卦</div>' +
      '    <div class="tj-modal-value tj-modal-bagua-row">' + lowerHtml + '</div>' +
      '    <div class="tj-modal-label">卦辞</div>' +
      '    <div class="tj-modal-value" style="color:var(--tj-accent);">' + h.guaCi + '</div>' +
      '    <div class="tj-modal-label">象辞</div>' +
      '    <div class="tj-modal-value">' + h.xiangCi + '</div>' +
      '    <div class="tj-modal-label">详解</div>' +
      '    <div class="tj-modal-value">' + h.detail + '</div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(overlay);

    overlay.querySelector('.tj-modal-close').addEventListener('click', function () {
      document.body.removeChild(overlay);
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) document.body.removeChild(overlay);
    });
  }

  /* ==========================================================================
   * 九、事件绑定
   * ========================================================================== */

  function bindEvents(root) {
    // Tab 切换
    var tabs = root.querySelectorAll('.tj-tab');
    var panels = root.querySelectorAll('.tj-panel');
    for (var i = 0; i < tabs.length; i++) {
      (function (idx) {
        tabs[idx].addEventListener('click', function () {
          for (var t = 0; t < tabs.length; t++) {
            tabs[t].classList.remove('active');
            panels[t].classList.remove('active');
          }
          tabs[idx].classList.add('active');
          panels[idx].classList.add('active');
          // 五行脏腑标签激活时初始化 Canvas
          if (tabs[idx].getAttribute('data-tab') === 'wuxing') {
            setTimeout(function () { initWuxingCanvas(root); }, 50);
          }
        });
      })(i);
    }

    // 紫微排盘
    var calcBtn = root.querySelector('#tj-calc-btn');
    if (calcBtn) {
      calcBtn.addEventListener('click', function () {
        var month = parseInt(root.querySelector('#tj-lunar-month').value, 10);
        var day = parseInt(root.querySelector('#tj-lunar-day').value, 10);
        if (!month || month < 1 || month > 12 || !day || day < 1 || day > 30) {
          root.querySelector('#tj-ziwei-result').innerHTML =
            '<div style="color:var(--tj-red);font-size:13px;">请输入有效的农历月（1-12）和日（1-30）</div>';
          return;
        }
        var mingGong = calcMingGong(month, day);
        var wuxingJu = calcWuxingJu(month, day);
        var stars = calcStarDistribution(month, day);

        var rhtml = '<div style="margin-bottom:12px;font-size:14px;">';
        rhtml += '<span style="color:var(--tj-accent);font-weight:600;">命宫：</span>' + mingGong;
        rhtml += '&nbsp;&nbsp;<span style="color:var(--tj-accent);font-weight:600;">五行局：</span>' + wuxingJu;
        rhtml += '</div>';
        rhtml += '<div style="overflow-x:auto;"><table class="tj-result-table">';
        rhtml += '<thead><tr><th>主星</th><th>五行</th><th>阴阳</th><th>星性</th><th>所在宫位</th></tr></thead>';
        rhtml += '<tbody>';
        for (var s = 0; s < stars.length; s++) {
          var st = stars[s];
          rhtml += '<tr>';
          rhtml += '<td style="font-weight:600;color:var(--tj-accent);">' + st.star.name + '星</td>';
          rhtml += '<td>' + st.star.element + '</td>';
          rhtml += '<td>' + st.star.yinyang + '</td>';
          rhtml += '<td>' + st.star.nature + '</td>';
          rhtml += '<td>' + st.palace.name + '</td>';
          rhtml += '</tr>';
        }
        rhtml += '</tbody></table></div>';
        rhtml += '<div style="font-size:12px;color:var(--tj-text-dim);margin-top:8px;">* 此为简化演示，仅供学习参考。精确排盘需使用专业紫微斗数软件。</div>';

        root.querySelector('#tj-ziwei-result').innerHTML = rhtml;
      });
    }

    // 主星点击
    var starCards = root.querySelectorAll('[data-star-idx]');
    for (var sc = 0; sc < starCards.length; sc++) {
      starCards[sc].addEventListener('click', function () {
        showStarModal(parseInt(this.getAttribute('data-star-idx'), 10));
      });
    }

    // 卦象搜索
    var searchInput = root.querySelector('#tj-hex-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var keyword = this.value;
        var results = searchHexagrams(keyword);
        var grid = root.querySelector('#tj-hex-grid');
        if (grid) {
          grid.innerHTML = buildHexagramCards(results);
          // 重新绑定点击
          var newCards = grid.querySelectorAll('[data-hex-idx]');
          for (var nc = 0; nc < newCards.length; nc++) {
            newCards[nc].addEventListener('click', function () {
              showHexModal(parseInt(this.getAttribute('data-hex-idx'), 10));
            });
          }
        }
      });
    }

    // 卦象点击
    var hexCards = root.querySelectorAll('[data-hex-idx]');
    for (var hc = 0; hc < hexCards.length; hc++) {
      hexCards[hc].addEventListener('click', function () {
        showHexModal(parseInt(this.getAttribute('data-hex-idx'), 10));
      });
    }

    // 八宅命卦查询
    var mingguaBtn = root.querySelector('#tj-minggua-btn');
    if (mingguaBtn) {
      mingguaBtn.addEventListener('click', function () {
        var gua = root.querySelector('#tj-minggua-select').value;
        var data = BAZHAI.mingGua[gua];
        if (!data) return;

        var mhtml = '<div style="overflow-x:auto;"><table class="tj-result-table">';
        mhtml += '<thead><tr><th>类别</th><th>名称</th><th>方位</th></tr></thead>';
        mhtml += '<tbody>';
        mhtml += '<tr><td style="color:var(--tj-green);">吉</td><td>生气</td><td>' + data.shengQi + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-green);">吉</td><td>延年</td><td>' + data.yanNian + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-green);">吉</td><td>天医</td><td>' + data.tianYi + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-green);">吉</td><td>伏位</td><td>' + data.fuWei + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-red);">凶</td><td>绝命</td><td>' + data.jueMing + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-red);">凶</td><td>五鬼</td><td>' + data.wuGui + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-red);">凶</td><td>六煞</td><td>' + data.liuSha + '</td></tr>';
        mhtml += '<tr><td style="color:var(--tj-red);">凶</td><td>祸害</td><td>' + data.huoHai + '</td></tr>';
        mhtml += '</tbody></table></div>';

        root.querySelector('#tj-minggua-result').innerHTML = mhtml;
      });
    }

    // 课程大纲折叠
    var courseHeaders = root.querySelectorAll('.tj-course-header');
    for (var ch = 0; ch < courseHeaders.length; ch++) {
      courseHeaders[ch].addEventListener('click', function () {
        var idx = this.getAttribute('data-course-idx');
        var list = root.querySelector('#tj-course-list-' + idx);
        if (list) {
          var isOpen = list.classList.contains('open');
          list.classList.toggle('open');
          this.classList.toggle('open');
        }
      });
    }
  }

  /* ==========================================================================
   * 五行脏腑对应图
   * ========================================================================== */

  /** 五行数据（全息对应） */
  var WX_NODES = [
    { wx:'木', organ:'肝', fu:'胆', color:'#43a047', bg:'#e8f5e9', darkBg:'#1b3a1b',
      bagua:'震·巽', func:'主疏泄·主藏血', body:'筋', emotion:'怒', wxColor:'青', taste:'酸',
      sense:'目', season:'春', dir:'東', climate:'風', sound:'角', grain:'麥',
      smell:'臊', number:'3·8', fluid:'淚', manifestation:'爪', voice:'呼',
      desc:'肝主疏泄，主藏血，主筋，开窍于目，其华在爪，在志为怒，在液为泪。肝为将军之官，谋虑出焉。肝与胆相表里，肝气条达则情志舒畅，肝气郁结则胁痛易怒。' },
    { wx:'火', organ:'心', fu:'小肠', color:'#e53935', bg:'#ffebee', darkBg:'#3a1515',
      bagua:'離', func:'主血脉·主神明', body:'脉', emotion:'喜', wxColor:'赤', taste:'苦',
      sense:'舌', season:'夏', dir:'南', climate:'暑', sound:'徵', grain:'黍',
      smell:'焦', number:'2·7', fluid:'汗', manifestation:'面', voice:'笑',
      desc:'心主血脉，主神明，主脉，开窍于舌，其华在面，在志为喜，在液为汗。心为君主之官，神明出焉。心与小肠相表里，心气充沛则血脉调和，神志清晰。' },
    { wx:'土', organ:'脾', fu:'胃', color:'#fb8c00', bg:'#fff3e0', darkBg:'#3a2a10',
      bagua:'坤·艮', func:'主运化·主统血', body:'肉', emotion:'思', wxColor:'黄', taste:'甘',
      sense:'口', season:'长夏', dir:'中', climate:'湿', sound:'宫', grain:'稷',
      smell:'香', number:'5·10', fluid:'涎', manifestation:'唇', voice:'歌',
      desc:'脾主运化，主统血，主肌肉，开窍于口，其华在唇，在志为思，在液为涎。脾为谏议之官，知周出焉。脾与胃相表里，脾气健运则饮食消化，气血生化有源。' },
    { wx:'金', organ:'肺', fu:'大肠', color:'#fdd835', bg:'#fffde7', darkBg:'#3a3510',
      bagua:'乾·兌', func:'主气·主宣降', body:'皮', emotion:'忧', wxColor:'白', taste:'辛',
      sense:'鼻', season:'秋', dir:'西', climate:'燥', sound:'商', grain:'稻',
      smell:'腥', number:'4·9', fluid:'涕', manifestation:'毛', voice:'哭',
      desc:'肺主气，司呼吸，主皮毛，开窍于鼻，其华在毛，在志为忧，在液为涕。肺为相傅之官，治节出焉。肺与大肠相表里，肺气宣降正常则呼吸顺畅。' },
    { wx:'水', organ:'肾', fu:'膀胱', color:'#1e88e5', bg:'#e3f2fd', darkBg:'#102040',
      bagua:'坎', func:'主水·主藏精', body:'骨', emotion:'恐', wxColor:'黑', taste:'咸',
      sense:'耳', season:'冬', dir:'北', climate:'寒', sound:'羽', grain:'豆',
      smell:'腐', number:'1·6', fluid:'唾', manifestation:'发', voice:'呻',
      desc:'肾主水，主藏精，主骨，开窍于耳，其华在发，在志为恐，在液为唾。肾为作强之官，伎巧出焉。肾与膀胱相表里，肾精充足则骨坚髓充，脑健神清。' }
  ];

  /* ========== 知识点图谱数据库（v107 知识点点击功能） ========== */
  var WX_KNOWLEDGE = {
    // ===== 五行 =====
    '木': { wx:'木', cat:'五行', desc:'木曰曲直，主生长、升发、条达、舒畅。对应春季、东方、绿色、酸味。肝胆属木，主疏泄、主藏血。', related:['肝','胆','筋','目','怒','酸','风','春','东','青','震3雷','巽4风','甲','乙','寅虎','卯兔','角','呼','仁','麥','臊','3·8','淚','爪'] },
    '火': { wx:'火', cat:'五行', desc:'火曰炎上，主温热、升腾、明亮。对应夏季、南方、红色、苦味。心小肠属火，主血脉、主神明。', related:['心','小肠','脉','舌','喜','苦','暑','夏','南','赤','离9火','丙','丁','午马','巳蛇','徵','笑','礼','黍','焦','2·7','汗','面'] },
    '土': { wx:'土', cat:'五行', desc:'土曰稼穑，主生化、承载、受纳。对应长夏、中央、黄色、甘味。脾胃属土，主运化、主统血。', related:['脾','胃','肉','口','思','甘','湿','长夏','中','黄','坤2地','艮8山','戊','己','辰龙','丑牛','未羊','戌狗','宫','歌','信','稷','香','5·10','涎','唇'] },
    '金': { wx:'金', cat:'五行', desc:'金曰从革，主肃杀、收敛、清洁。对应秋季、西方、白色、辛味。肺大肠属金，主气、主宣降。', related:['肺','大肠','皮','鼻','悲','辛','燥','秋','西','白','兑7泽','乾6天','庚','辛','申猴','酉鸡','商','哭','义','稻','腥','4·9','涕','毛'] },
    '水': { wx:'水', cat:'五行', desc:'水曰润下，主寒凉、滋润、向下、闭藏。对应冬季、北方、黑色、咸味。肾膀胱属水，主水、主藏精。', related:['肾','膀胱','骨','耳','恐','咸','寒','冬','北','黑','坎1水','壬','癸','亥猪','子鼠','羽','呻','智','豆','腐','1·6','唾','发'] },

    // ===== 方位 =====
    '东': { wx:'木', cat:'方位', desc:'东方属木，日出之方，主生发之气。对应春季、肝脏、青色。', related:['木','肝','胆','春','青','酸','风','震3雷','巽4风'] },
    '南': { wx:'火', cat:'方位', desc:'南方属火，阳气最盛之方。对应夏季、心脏、赤色。', related:['火','心','小肠','夏','赤','苦','暑','离9火'] },
    '中': { wx:'土', cat:'方位', desc:'中央属土，万物生化之源。对应长夏、脾脏、黄色。', related:['土','脾','胃','长夏','黄','甘','湿','坤2地','艮8山'] },
    '西': { wx:'金', cat:'方位', desc:'西方属金，日落之方，主收敛之气。对应秋季、肺脏、白色。', related:['金','肺','大肠','秋','白','辛','燥','兑7泽','乾6天'] },
    '北': { wx:'水', cat:'方位', desc:'北方属水，阴气最盛之方。对应冬季、肾脏、黑色。', related:['水','肾','膀胱','冬','黑','咸','寒','坎1水'] },

    // ===== 天干 =====
    '甲': { wx:'木', cat:'天干', desc:'甲为阳木，为木之干，如参天大树。甲木对应胆腑，方位东方。', related:['木','胆','东','春','寅虎','震3雷'] },
    '乙': { wx:'木', cat:'天干', desc:'乙为阴木，为木之枝，如花草藤蔓。乙木对应肝脏，方位东方。', related:['木','肝','东','春','卯兔','巽4风'] },
    '丙': { wx:'火', cat:'天干', desc:'丙为阳火，如太阳之火，光明炽热。丙火对应小肠，方位南方。', related:['火','小肠','南','夏','午马','离9火'] },
    '丁': { wx:'火', cat:'天干', desc:'丁为阴火，如灯烛之火，温照明亮。丁火对应心脏，方位南方。', related:['火','心','南','夏','巳蛇','离9火'] },
    '戊': { wx:'土', cat:'天干', desc:'戊为阳土，为土之刚，如高山大地。戊土对应胃腑，方位中央。', related:['土','胃','中','长夏','辰龙','坤2地'] },
    '己': { wx:'土', cat:'天干', desc:'己为阴土，为土之柔，如田园沃土。己土对应脾脏，方位中央。', related:['土','脾','中','长夏','丑牛','坤2地'] },
    '庚': { wx:'金', cat:'天干', desc:'庚为阳金，为金之刚，如刀剑矿石。庚金对应大肠，方位西方。', related:['金','大肠','西','秋','申猴','乾6天'] },
    '辛': { wx:'金', cat:'天干', desc:'辛为阴金，为金之柔，如珠宝首饰。辛金对应肺脏，方位西方。', related:['金','肺','西','秋','酉鸡','兑7泽'] },
    '壬': { wx:'水', cat:'天干', desc:'壬为阳水，为水之刚，如江河湖海。壬水对应膀胱，方位北方。', related:['水','膀胱','北','冬','亥猪','坎1水'] },
    '癸': { wx:'水', cat:'天干', desc:'癸为阴水，为水之柔，如雨露雾霜。癸水对应肾脏，方位北方。', related:['水','肾','北','冬','子鼠','坎1水'] },

    // ===== 八卦 =====
    '震3雷': { wx:'木', cat:'八卦', desc:'震卦属木，象征雷，主震动、奋起。对应东方、春季、长男。震为雷，雷声震动万物复苏。', related:['木','东','春','雷','长男','甲','寅虎','角','肝'] },
    '巽4风': { wx:'木', cat:'八卦', desc:'巽卦属木，象征风，主入、渗透。对应东南、春季、长女。巽为风，风吹万物生长。', related:['木','东南','春','风','长女','乙','卯兔','肝'] },
    '离9火': { wx:'火', cat:'八卦', desc:'离卦属火，象征火，主光明、美丽。对应南方、夏季、中女。离为火，火照天下明亮。', related:['火','南','夏','火','中女','丙','丁','午马','巳蛇','心'] },
    '坤2地': { wx:'土', cat:'八卦', desc:'坤卦属土，象征地，主柔顺、承载。对应西南、长夏、母亲。坤为地，厚德载物。', related:['土','西南','长夏','地','母','戊','己','未羊','丑牛','脾'] },
    '兑7泽': { wx:'金', cat:'八卦', desc:'兑卦属金，象征泽，主喜悦、言语。对应西方、秋季、少女。兑为泽，泽润万物。', related:['金','西','秋','泽','少女','辛','酉鸡','肺'] },
    '乾6天': { wx:'金', cat:'八卦', desc:'乾卦属金，象征天，主刚健、不息。对应西北、秋季、父亲。乾为天，天行健君子以自强不息。', related:['金','西北','秋','天','父','庚','申猴','肺'] },
    '坎1水': { wx:'水', cat:'八卦', desc:'坎卦属水，象征水，主险陷、智慧。对应北方、冬季、中男。坎为水，水流不息。', related:['水','北','冬','水','中男','壬','癸','子鼠','亥猪','肾'] },
    '艮8山': { wx:'土', cat:'八卦', desc:'艮卦属土，象征山，主静止、稳固。对应东北、冬春之交、少男。艮为山，山止万物。', related:['土','东北','冬春','山','少男','戊','己','丑牛','辰龙','脾'] },

    // ===== 五行属性 =====
    '肝': { wx:'木', cat:'脏腑', desc:'肝为将军之官，谋虑出焉。肝主疏泄，调畅气机；主藏血，调节血量。肝开窍于目，其华在爪，在志为怒，在液为泪。', related:['木','胆','筋','目','怒','酸','风','春','东','青','甲','乙','震3雷','寅虎','角','呼','仁'] },
    '胆': { wx:'木', cat:'脏腑', desc:'胆为中正之官，决断出焉。胆贮藏排泄胆汁，助消化。胆与肝相表里，主决断。', related:['木','肝','目','酸','风','春','东','甲','寅虎','震3雷','子时胆经'] },
    '筋': { wx:'木', cat:'五体', desc:'筋为肝所主，肝血充足则筋力强健，肢体灵活。肝虚则筋脉拘挛，屈伸不利。', related:['木','肝','胆','怒','酸','春','爪'] },
    '目': { wx:'木', cat:'五窍', desc:'目为肝之窍，肝血上注于目则目能视。肝火上炎则目赤肿痛，肝血虚则视物模糊。', related:['木','肝','胆','青','酸','风','泪'] },
    '风': { wx:'木', cat:'六淫', desc:'风为百病之长，属木。风邪侵袭，多犯上部和肌表，善行数变。内风与肝密切相关。', related:['木','肝','春','东','怒','酸','筋'] },
    '春': { wx:'木', cat:'季节', desc:'春季属木，万物复苏，阳气升发。春季养生重在养肝，宜疏达情志，早睡早起。', related:['木','肝','胆','东','风','青','酸','立春','雨水','惊蛰','春分','清明','谷雨'] },
    '怒': { wx:'木', cat:'五志', desc:'怒为肝之志。大怒伤肝，导致肝气上逆，出现头痛面赤、吐血等症状。平怒养肝。', related:['木','肝','胆','目','酸','风','呼'] },
    '酸': { wx:'木', cat:'五味', desc:'酸味入肝，能收能涩。适量食酸可养肝，过酸则伤筋。酸味食物：山楂、乌梅、五味子。', related:['木','肝','胆','筋','目','春','东'] },

    '心': { wx:'火', cat:'脏腑', desc:'心为君主之官，神明出焉。心主血脉，推动血液运行；主神明，主宰精神意识。心开窍于舌，其华在面。', related:['火','小肠','脉','舌','喜','苦','暑','夏','南','赤','丙','丁','离9火','午马','徵','笑','礼'] },
    '小肠': { wx:'火', cat:'脏腑', desc:'小肠为受盛之官，化物出焉。小肠受盛胃中饮食，主分别清浊。小肠与心相表里。', related:['火','心','舌','苦','暑','夏','南','丁','午马','离9火','未时小肠经'] },
    '脉': { wx:'火', cat:'五体', desc:'脉为心所主，心气充沛则血脉调和，脉象有力。心虚则脉弱，心血瘀阻则脉涩。', related:['火','心','小肠','喜','苦','夏','面'] },
    '舌': { wx:'火', cat:'五窍', desc:'舌为心之窍，心火上炎则舌红生疮，心血不足则舌淡。舌诊是中医望诊的重要内容。', related:['火','心','小肠','赤','苦','暑','汗'] },
    '暑': { wx:'火', cat:'六淫', desc:'暑为阳邪，属火。暑邪伤人，多见高热、烦渴、多汗。暑多夹湿，夏季常见。', related:['火','心','夏','南','喜','苦','脉'] },
    '夏': { wx:'火', cat:'季节', desc:'夏季属火，阳气最盛。夏季养生重在养心，宜清静养神，避免暑邪侵袭。', related:['火','心','小肠','南','暑','赤','苦','立夏','小满','芒种','夏至','小暑','大暑'] },
    '喜': { wx:'火', cat:'五志', desc:'喜为心之志。过喜伤心，导致心气涣散，出现心悸、失眠等症状。', related:['火','心','小肠','舌','苦','暑','笑'] },
    '苦': { wx:'火', cat:'五味', desc:'苦味入心，能泄能燥。适量食苦可清心火，过苦则伤脉。苦味食物：苦瓜、莲子心、黄连。', related:['火','心','小肠','脉','舌','夏','南'] },

    '脾': { wx:'土', cat:'脏腑', desc:'脾为谏议之官，知周出焉。脾主运化，消化吸收水谷精微；主统血，固摄血液于脉中。脾开窍于口，其华在唇。', related:['土','胃','肉','口','思','甘','湿','长夏','中','黄','戊','己','坤2地','艮8山','宫','歌','信'] },
    '胃': { wx:'土', cat:'脏腑', desc:'胃为仓廪之官，五味出焉。胃受纳腐熟水谷，为后天之本。胃与脾相表里，共主运化。', related:['土','脾','口','甘','湿','长夏','中','戊','辰龙','辰时胃经'] },
    '肉': { wx:'土', cat:'五体', desc:'肉为脾所主，脾气健运则肌肉丰满有力。脾虚则肌肉消瘦，四肢倦怠。', related:['土','脾','胃','思','甘','长夏','唇'] },
    '口': { wx:'土', cat:'五窍', desc:'口为脾之窍，脾运正常则口味正常，食欲良好。脾虚则口淡无味，口涎自出。', related:['土','脾','胃','黄','甘','湿','涎'] },
    '湿': { wx:'土', cat:'六淫', desc:'湿为阴邪，属土。湿性重浊黏滞，易阻遏气机。内湿与脾虚密切相关，脾虚则生湿。', related:['土','脾','胃','长夏','中','思','甘','肉'] },
    '四季': { wx:'土', cat:'季节', desc:'土主四季，即每季末十八天为脾土当令。脾为后天之本，四季皆需养脾。', related:['土','脾','胃','中','黄','甘','湿'] },
    '思': { wx:'土', cat:'五志', desc:'思为脾之志。过度思虑伤脾，导致脾失健运，出现食欲不振、脘腹胀满。', related:['土','脾','胃','口','甘','湿','歌'] },
    '甘': { wx:'土', cat:'五味', desc:'甘味入脾，能补能缓。适量食甘可健脾益气，过甘则伤肉。甘味食物：红枣、山药、蜂蜜。', related:['土','脾','胃','肉','口','长夏','中'] },

    '肺': { wx:'金', cat:'脏腑', desc:'肺为相傅之官，治节出焉。肺主气，司呼吸；主宣发肃降，通调水道。肺开窍于鼻，其华在毛。', related:['金','大肠','皮','鼻','悲','辛','燥','秋','西','白','庚','辛','兑7泽','乾6天','商','哭','义'] },
    '大肠': { wx:'金', cat:'脏腑', desc:'大肠为传导之官，变化出焉。大肠传导糟粕，排泄大便。大肠与肺相表里。', related:['金','肺','鼻','辛','燥','秋','西','庚','卯时大肠经'] },
    '皮': { wx:'金', cat:'五体', desc:'皮毛为肺所主，肺气充沛则皮肤致密，毛发光泽。肺虚则皮毛憔悴，易患感冒。', related:['金','肺','大肠','悲','辛','秋','毛'] },
    '鼻': { wx:'金', cat:'五窍', desc:'鼻为肺之窍，肺气调和则嗅觉灵敏。风寒犯肺则鼻塞流涕，肺热则鼻干。', related:['金','肺','大肠','白','辛','燥','涕'] },
    '燥': { wx:'金', cat:'六淫', desc:'燥为阳邪，属金。燥邪伤人，多见口干鼻燥、皮肤干裂、干咳少痰。秋季多燥病。', related:['金','肺','秋','西','悲','辛','皮'] },
    '秋': { wx:'金', cat:'季节', desc:'秋季属金，阳气收敛。秋季养生重在养肺，宜润燥防寒，早睡早起。', related:['金','肺','大肠','西','燥','白','辛','立秋','处暑','白露','秋分','寒露','霜降'] },
    '悲': { wx:'金', cat:'五志', desc:'悲为肺之志。过度悲伤伤肺，导致肺气消耗，出现气短懒言、精神萎靡。', related:['金','肺','大肠','鼻','辛','燥','哭'] },
    '辛': { wx:'金', cat:'五味', desc:'辛味入肺，能散能行。适量食辛可宣肺散寒，过辛则伤皮毛。辛味食物：生姜、葱白、辣椒。', related:['金','肺','大肠','皮','鼻','秋','西'] },

    '肾': { wx:'水', cat:'脏腑', desc:'肾为作强之官，伎巧出焉。肾主水，主藏精，主骨生髓。肾开窍于耳，其华在发。肾为先天之本。', related:['水','膀胱','骨','耳','恐','咸','寒','冬','北','黑','壬','癸','坎1水','亥猪','羽','呻','智'] },
    '膀胱': { wx:'水', cat:'脏腑', desc:'膀胱为州都之官，津液藏焉。膀胱贮尿排尿，气化津液。膀胱与肾相表里。', related:['水','肾','耳','咸','寒','冬','北','壬','申时膀胱经'] },
    '骨': { wx:'水', cat:'五体', desc:'骨为肾所主，肾精充足则骨骼强健。肾虚则骨质疏松，腰膝酸软，发育迟缓。', related:['水','肾','膀胱','恐','咸','冬','发'] },
    '耳': { wx:'水', cat:'五窍', desc:'耳为肾之窍，肾精充足则听觉灵敏。肾虚则耳鸣耳聋，听力下降。', related:['水','肾','膀胱','黑','咸','寒','唾'] },
    '寒': { wx:'水', cat:'六淫', desc:'寒为阴邪，属水。寒性凝滞收引，易伤阳气。寒邪侵袭，多见恶寒、腹痛、关节冷痛。冬季多寒病。', related:['水','肾','冬','北','恐','咸','骨'] },
    '冬': { wx:'水', cat:'季节', desc:'冬季属水，阳气闭藏。冬季养生重在养肾，宜保暖藏精，早睡晚起。', related:['水','肾','膀胱','北','寒','黑','咸','立冬','小雪','大雪','冬至','小寒','大寒'] },
    '恐': { wx:'水', cat:'五志', desc:'恐为肾之志。大恐伤肾，导致肾气不固，出现二便失禁、骨酸痿软。', related:['水','肾','膀胱','耳','咸','寒','呻'] },
    '咸': { wx:'水', cat:'五味', desc:'咸味入肾，能软能下。适量食咸可补肾，过咸则伤骨。咸味食物：海带、紫菜、盐。', related:['水','肾','膀胱','骨','耳','冬','北'] },

    // ===== 地支（含生肖） =====
    '寅虎': { wx:'木', cat:'地支', desc:'寅为阳木，属虎，正月建寅。寅时(3-5点)气血流注手太阴肺经，肺经当令。', related:['木','肝','手太阴肺经','正月','3-5点','寅虎阳木','震3雷'] },
    '卯兔': { wx:'木', cat:'地支', desc:'卯为阴木，属兔，二月建卯。卯时(5-7点)气血流注手阳明大肠经，大肠经当令。', related:['木','肝','手阳明大肠经','二月','5-7点','卯兔阴木','巽4风'] },
    '辰龙': { wx:'土', cat:'地支', desc:'辰为阳土，属龙，三月建辰。辰时(7-9点)气血流注足阳明胃经，胃经当令。', related:['土','脾','足阳明胃经','三月','7-9点','辰龙阳土','坤2地'] },
    '巳蛇': { wx:'火', cat:'地支', desc:'巳为阴火，属蛇，四月建巳。巳时(9-11点)气血流注足太阴脾经，脾经当令。', related:['火','心','足太阴脾经','四月','9-11点','巳蛇阴火','离9火'] },
    '午马': { wx:'火', cat:'地支', desc:'午为阳火，属马，五月建午。午时(11-13点)气血流注手少阴心经，心经当令。', related:['火','心','手少阴心经','五月','11-13点','午马阳火','离9火'] },
    '未羊': { wx:'土', cat:'地支', desc:'未为阴土，属羊，六月建未。未时(13-15点)气血流注手太阳小肠经，小肠经当令。', related:['土','脾','手太阳小肠经','六月','13-15点','未羊阴土','坤2地'] },
    '申猴': { wx:'金', cat:'地支', desc:'申为阳金，属猴，七月建申。申时(15-17点)气血流注足太阳膀胱经，膀胱经当令。', related:['金','肺','足太阳膀胱经','七月','15-17点','申猴阳金','乾6天'] },
    '酉鸡': { wx:'金', cat:'地支', desc:'酉为阴金，属鸡，八月建酉。酉时(17-19点)气血流注足少阴肾经，肾经当令。', related:['金','肺','足少阴肾经','八月','17-19点','酉鸡阴金','兑7泽'] },
    '戌狗': { wx:'土', cat:'地支', desc:'戌为阳土，属狗，九月建戌。戌时(19-21点)气血流注手厥阴心包经，心包经当令。', related:['土','脾','手厥阴心包经','九月','19-21点','戌狗阳土','艮8山'] },
    '亥猪': { wx:'水', cat:'地支', desc:'亥为阴水，属猪，十月建亥。亥时(21-23点)气血流注手少阳三焦经，三焦经当令。', related:['水','肾','手少阳三焦经','十月','21-23点','亥猪阴水','坎1水'] },
    '子鼠': { wx:'水', cat:'地支', desc:'子为阳水，属鼠，十一月建子。子时(23-1点)气血流注足少阳胆经，胆经当令。', related:['水','肾','足少阳胆经','十一月','23-1点','子鼠阳水','坎1水'] },
    '丑牛': { wx:'土', cat:'地支', desc:'丑为阴土，属牛，十二月建丑。丑时(1-3点)气血流注足厥阴肝经，肝经当令。', related:['土','脾','足厥阴肝经','十二月','1-3点','丑牛阴土','坤2地'] },

    // ===== 地支属性 =====
    '寅虎阳木': { wx:'木', cat:'地支属性', desc:'寅为阳木之气，对应正月，方位东北偏东。寅月立春，万物始生。', related:['木','寅虎','肝','手太阴肺经','正月','震3雷'] },
    '卯兔阴木': { wx:'木', cat:'地支属性', desc:'卯为阴木之气，对应二月，方位正东。卯月惊蛰春分，木气最旺。', related:['木','卯兔','肝','手阳明大肠经','二月','巽4风'] },
    '辰龙阳土': { wx:'土', cat:'地支属性', desc:'辰为阳土之气，对应三月，方位东南偏东。辰月清明谷雨，湿土当令。', related:['土','辰龙','脾','足阳明胃经','三月','坤2地'] },
    '巳蛇阴火': { wx:'火', cat:'地支属性', desc:'巳为阴火之气，对应四月，方位东南偏南。巳月立夏小满，火气渐旺。', related:['火','巳蛇','心','足太阴脾经','四月','离9火'] },
    '午马阳火': { wx:'火', cat:'地支属性', desc:'午为阳火之气，对应五月，方位正南。午月芒种夏至，火气最旺。', related:['火','午马','心','手少阴心经','五月','离9火'] },
    '未羊阴土': { wx:'土', cat:'地支属性', desc:'未为阴土之气，对应六月，方位南偏西。未月小暑大暑，暑湿当令。', related:['土','未羊','脾','手太阳小肠经','六月','坤2地'] },
    '申猴阳金': { wx:'金', cat:'地支属性', desc:'申为阳金之气，对应七月，方位西南偏西。申月立秋处暑，金气始生。', related:['金','申猴','肺','足太阳膀胱经','七月','乾6天'] },
    '酉鸡阴金': { wx:'金', cat:'地支属性', desc:'酉为阴金之气，对应八月，方位正西。酉月白露秋分，金气最旺。', related:['金','酉鸡','肺','足少阴肾经','八月','兑7泽'] },
    '戌狗阳土': { wx:'土', cat:'地支属性', desc:'戌为阳土之气，对应九月，方位西偏北。戌月寒露霜降，燥土当令。', related:['土','戌狗','脾','手厥阴心包经','九月','艮8山'] },
    '亥猪阴水': { wx:'水', cat:'地支属性', desc:'亥为阴水之气，对应十月，方位北偏西。亥月立冬小雪，水气渐旺。', related:['水','亥猪','肾','手少阳三焦经','十月','坎1水'] },
    '子鼠阳水': { wx:'水', cat:'地支属性', desc:'子为阳水之气，对应十一月，方位正北。子月大雪冬至，水气最旺。', related:['水','子鼠','肾','足少阳胆经','十一月','坎1水'] },
    '丑牛阴土': { wx:'土', cat:'地支属性', desc:'丑为阴土之气，对应十二月，方位北偏东。丑月小寒大寒，寒土当令。', related:['土','丑牛','脾','足厥阴肝经','十二月','坤2地'] },

    // ===== 经络 =====
    '手太阴肺经': { wx:'金', cat:'经络', desc:'手太阴肺经，起于中府，止于少商。寅时(3-5点)当令，主治咳嗽、气喘、咽喉痛等肺系病症。', related:['金','肺','寅虎','3-5点','辛','白','西','秋','大肠'] },
    '手阳明大肠经': { wx:'金', cat:'经络', desc:'手阳明大肠经，起于商阳，止于迎香。卯时(5-7点)当令，主治腹痛、泄泻、牙痛等病症。', related:['金','大肠','卯兔','5-7点','辛','白','西','秋','肺'] },
    '足阳明胃经': { wx:'土', cat:'经络', desc:'足阳明胃经，起于承泣，止于厉兑。辰时(7-9点)当令，主治胃痛、呕吐、面瘫等病症。', related:['土','胃','辰龙','7-9点','甘','黄','中','长夏','脾'] },
    '足太阴脾经': { wx:'土', cat:'经络', desc:'足太阴脾经，起于隐白，止于大包。巳时(9-11点)当令，主治腹胀、泄泻、月经不调等病症。', related:['土','脾','巳蛇','9-11点','甘','黄','中','长夏','胃'] },
    '手少阴心经': { wx:'火', cat:'经络', desc:'手少阴心经，起于极泉，止于少冲。午时(11-13点)当令，主治心痛、心悸、失眠等心系病症。', related:['火','心','午马','11-13点','苦','赤','南','夏','小肠'] },
    '手太阳小肠经': { wx:'火', cat:'经络', desc:'手太阳小肠经，起于少泽，止于听宫。未时(13-15点)当令，主治耳聋、目黄、小腹胀痛等病症。', related:['火','小肠','未羊','13-15点','苦','赤','南','夏','心'] },
    '足太阳膀胱经': { wx:'水', cat:'经络', desc:'足太阳膀胱经，起于睛明，止于至阴。申时(15-17点)当令，主治头痛、腰背痛、小便不利等病症。为人体最长经脉。', related:['水','膀胱','申猴','15-17点','咸','黑','北','冬','肾'] },
    '足少阴肾经': { wx:'水', cat:'经络', desc:'足少阴肾经，起于涌泉，止于俞府。酉时(17-19点)当令，主治腰痛、耳鸣、遗精等肾系病症。', related:['水','肾','酉鸡','17-19点','咸','黑','北','冬','膀胱'] },
    '手厥阴心包经': { wx:'火', cat:'经络', desc:'手厥阴心包经，起于天池，止于中冲。戌时(19-21点)当令，主治心痛、胸闷、心烦等心包病症。心包代心受邪。', related:['火','心包','戌狗','19-21点','苦','赤','南','夏','三焦'] },
    '手少阳三焦经': { wx:'火', cat:'经络', desc:'手少阳三焦经，起于关冲，止于丝竹空。亥时(21-23点)当令，主治耳鸣、耳聋、胁肋痛等病症。三焦主通行元气。', related:['火','三焦','亥猪','21-23点','苦','赤','南','夏','心包'] },
    '足少阳胆经': { wx:'木', cat:'经络', desc:'足少阳胆经，起于瞳子髎，止于足窍阴。子时(23-1点)当令，主治口苦、目眩、偏头痛等胆系病症。', related:['木','胆','子鼠','23-1点','酸','青','东','春','肝'] },
    '足厥阴肝经': { wx:'木', cat:'经络', desc:'足厥阴肝经，起于大敦，止于期门。丑时(1-3点)当令，主治胁痛、疝气、月经不调等肝系病症。', related:['木','肝','丑牛','1-3点','酸','青','东','春','胆'] },

    // ===== 月份 =====
    '正月': { wx:'木', cat:'月份', desc:'正月建寅，立春所在之月。万物始生，阳气初动。对应寅虎、手太阴肺经。', related:['木','寅虎','手太阴肺经','3-5点','春','立春','雨水'] },
    '二月': { wx:'木', cat:'月份', desc:'二月建卯，惊蛰春分之月。春气渐旺，万物萌发。对应卯兔、手阳明大肠经。', related:['木','卯兔','手阳明大肠经','5-7点','春','惊蛰','春分'] },
    '三月': { wx:'土', cat:'月份', desc:'三月建辰，清明谷雨之月。春末夏初，湿气渐生。对应辰龙、足阳明胃经。', related:['土','辰龙','足阳明胃经','7-9点','春','清明','谷雨'] },
    '四月': { wx:'火', cat:'月份', desc:'四月建巳，立夏小满之月。夏季开始，火气渐旺。对应巳蛇、足太阴脾经。', related:['火','巳蛇','足太阴脾经','9-11点','夏','立夏','小满'] },
    '五月': { wx:'火', cat:'月份', desc:'五月建午，芒种夏至之月。阳气最盛，火气最旺。对应午马、手少阴心经。', related:['火','午马','手少阴心经','11-13点','夏','芒种','夏至'] },
    '六月': { wx:'土', cat:'月份', desc:'六月建未，小暑大暑之月。暑湿当令，湿气偏重。对应未羊、手太阳小肠经。', related:['土','未羊','手太阳小肠经','13-15点','夏','小暑','大暑'] },
    '七月': { wx:'金', cat:'月份', desc:'七月建申，立秋处暑之月。秋季开始，金气初生。对应申猴、足太阳膀胱经。', related:['金','申猴','足太阳膀胱经','15-17点','秋','立秋','处暑'] },
    '八月': { wx:'金', cat:'月份', desc:'八月建酉，白露秋分之月。秋气正旺，金气最盛。对应酉鸡、足少阴肾经。', related:['金','酉鸡','足少阴肾经','17-19点','秋','白露','秋分'] },
    '九月': { wx:'土', cat:'月份', desc:'九月建戌，寒露霜降之月。深秋时节，燥气偏重。对应戌狗、手厥阴心包经。', related:['土','戌狗','手厥阴心包经','19-21点','秋','寒露','霜降'] },
    '十月': { wx:'水', cat:'月份', desc:'十月建亥，立冬小雪之月。冬季开始，水气渐旺。对应亥猪、手少阳三焦经。', related:['水','亥猪','手少阳三焦经','21-23点','冬','立冬','小雪'] },
    '十一月': { wx:'水', cat:'月份', desc:'十一月建子，大雪冬至之月。阴气最盛，水气最旺。对应子鼠、足少阳胆经。', related:['水','子鼠','足少阳胆经','23-1点','冬','大雪','冬至'] },
    '十二月': { wx:'土', cat:'月份', desc:'十二月建丑，小寒大寒之月。严冬时节，寒气最重。对应丑牛、足厥阴肝经。', related:['土','丑牛','足厥阴肝经','1-3点','冬','小寒','大寒'] },

    // ===== 时辰 =====
    '3-5点': { wx:'金', cat:'时辰', desc:'寅时(3-5点)，手太阴肺经当令。此时肺气最旺，宜深呼吸，不宜剧烈运动。', related:['金','肺','寅虎','手太阴肺经','正月'] },
    '5-7点': { wx:'金', cat:'时辰', desc:'卯时(5-7点)，手阳明大肠经当令。此时宜排便排毒，喝温水润肠。', related:['金','大肠','卯兔','手阳明大肠经','二月'] },
    '7-9点': { wx:'土', cat:'时辰', desc:'辰时(7-9点)，足阳明胃经当令。此时胃气最旺，宜吃营养早餐。', related:['土','胃','辰龙','足阳明胃经','三月'] },
    '9-11点': { wx:'火', cat:'时辰', desc:'巳时(9-11点)，足太阴脾经当令。此时脾运化最旺，宜工作效率最高。', related:['火','脾','巳蛇','足太阴脾经','四月'] },
    '11-13点': { wx:'火', cat:'时辰', desc:'午时(11-13点)，手少阴心经当令。此时心气最旺，宜午休养心，不宜剧烈运动。', related:['火','心','午马','手少阴心经','五月'] },
    '13-15点': { wx:'火', cat:'时辰', desc:'未时(13-15点)，手太阳小肠经当令。此时小肠分清泌浊，宜消化吸收。', related:['火','小肠','未羊','手太阳小肠经','六月'] },
    '15-17点': { wx:'水', cat:'时辰', desc:'申时(15-17点)，足太阳膀胱经当令。此时膀胱排毒，宜多喝水。', related:['水','膀胱','申猴','足太阳膀胱经','七月'] },
    '17-19点': { wx:'水', cat:'时辰', desc:'酉时(17-19点)，足少阴肾经当令。此时肾气最旺，宜休息养肾。', related:['水','肾','酉鸡','足少阴肾经','八月'] },
    '19-21点': { wx:'火', cat:'时辰', desc:'戌时(19-21点)，手厥阴心包经当令。此时心包代心行令，宜放松心情。', related:['火','心包','戌狗','手厥阴心包经','九月'] },
    '21-23点': { wx:'火', cat:'时辰', desc:'亥时(21-23点)，手少阳三焦经当令。此时三焦通调水道，宜准备入睡。', related:['火','三焦','亥猪','手少阳三焦经','十月'] },
    '23-1点': { wx:'水', cat:'时辰', desc:'子时(23-1点)，足少阳胆经当令。此时胆经排毒，宜入睡。子时一阳生。', related:['水','胆','子鼠','足少阳胆经','十一月'] },
    '1-3点': { wx:'木', cat:'时辰', desc:'丑时(1-3点)，足厥阴肝经当令。此时肝经修复排毒，必须深度睡眠。', related:['木','肝','丑牛','足厥阴肝经','十二月'] },

    // ===== 脏腑（Layer 6独立层） =====
    '心包': { wx:'火', cat:'脏腑', desc:'心包为臣使之官，代心行令。心包护卫心脏，代心受邪。心包与三焦相表里。', related:['火','心','三焦','戌狗','手厥阴心包经','19-21点','苦','赤'] },
    '三焦': { wx:'火', cat:'脏腑', desc:'三焦为决渎之官，水道出焉。三焦主通行元气，为水液运行的通道。三焦与心包相表里。', related:['火','心包','亥猪','手少阳三焦经','21-23点','苦','赤'] },

    // ===== 24节气（简述） =====
    '立春': { wx:'木', cat:'节气', desc:'立春为二十四节气之首，春季开始。万物复苏，阳气生发。宜养肝护阳。', related:['木','春','寅虎','正月','东','风'] },
    '雨水': { wx:'木', cat:'节气', desc:'雨水时节，春雨绵绵，万物萌动。雨量渐增，气温回升。', related:['木','春','寅虎','正月'] },
    '惊蛰': { wx:'木', cat:'节气', desc:'惊蛰时节，春雷始鸣，蛰虫惊醒。阳气上升，万物活跃。', related:['木','春','卯兔','二月','雷'] },
    '春分': { wx:'木', cat:'节气', desc:'春分昼夜平分，阴阳各半。春季过半，木气最旺。', related:['木','春','卯兔','二月'] },
    '清明': { wx:'木', cat:'节气', desc:'清明时节，天气清朗，草木繁茂。宜踏青祭祖，疏肝理气。', related:['木','春','辰龙','三月'] },
    '谷雨': { wx:'木', cat:'节气', desc:'谷雨为春季最后一个节气，雨生百谷。春将尽，湿气渐增。', related:['木','春','辰龙','三月'] },
    '立夏': { wx:'火', cat:'节气', desc:'立夏夏季开始，万物繁茂。阳气渐盛，心气当令。', related:['火','夏','巳蛇','四月','南'] },
    '小满': { wx:'火', cat:'节气', desc:'小满时节，麦粒渐满，未及成熟。夏熟作物籽粒饱满。', related:['火','夏','巳蛇','四月'] },
    '芒种': { wx:'火', cat:'节气', desc:'芒种时节，忙于播种。有芒之谷类作物成熟，宜忙种忙收。', related:['火','夏','午马','五月'] },
    '夏至': { wx:'火', cat:'节气', desc:'夏至阳气最盛，日影最短。一阴始生，阴阳交替。宜养心安神。', related:['火','夏','午马','五月'] },
    '小暑': { wx:'火', cat:'节气', desc:'小暑天气渐热，但尚未极热。暑气上升，注意防暑。', related:['火','夏','未羊','六月'] },
    '大暑': { wx:'火', cat:'节气', desc:'大暑一年最热之时。暑热至极，湿气偏重。宜清热祛暑。', related:['火','夏','未羊','六月'] },
    '立秋': { wx:'金', cat:'节气', desc:'立秋秋季开始，暑去凉来。阳气渐收，阴气渐长。', related:['金','秋','申猴','七月','西'] },
    '处暑': { wx:'金', cat:'节气', desc:'处暑暑气渐止，秋凉始至。暑热消退，天气转凉。', related:['金','秋','申猴','七月'] },
    '白露': { wx:'金', cat:'节气', desc:'白露天气转凉，露水凝结。秋意渐浓，注意保暖。', related:['金','秋','酉鸡','八月'] },
    '秋分': { wx:'金', cat:'节气', desc:'秋分昼夜平分，阴阳各半。秋季过半，金气最旺。', related:['金','秋','酉鸡','八月'] },
    '寒露': { wx:'金', cat:'节气', desc:'寒露天气更凉，露水欲凝。深秋时节，燥气偏重。', related:['金','秋','戌狗','九月'] },
    '霜降': { wx:'金', cat:'节气', desc:'霜降秋季将尽，初霜始降。天气渐冷，注意防寒。', related:['金','秋','戌狗','九月'] },
    '立冬': { wx:'水', cat:'节气', desc:'立冬冬季开始，万物收藏。阳气潜藏，阴气盛极。', related:['水','冬','亥猪','十月','北'] },
    '小雪': { wx:'水', cat:'节气', desc:'小雪天气渐冷，始降小雪。阴气渐盛，注意保暖。', related:['水','冬','亥猪','十月'] },
    '大雪': { wx:'水', cat:'节气', desc:'大雪天气更冷，降雪量增。阴气极盛，宜温补藏精。', related:['水','冬','子鼠','十一月'] },
    '冬至': { wx:'水', cat:'节气', desc:'冬至阴气最盛，一阳始生。日影最长，阴阳转换。宜进补养肾。', related:['水','冬','子鼠','十一月'] },
    '小寒': { wx:'水', cat:'节气', desc:'小寒天气寒冷，但尚未极寒。数九寒天开始。', related:['水','冬','丑牛','十二月'] },
    '大寒': { wx:'水', cat:'节气', desc:'大寒一年最冷之时。寒气至极，阳气潜伏。宜保暖养藏。', related:['水','冬','丑牛','十二月'] }
  };

  /* ========== SVG 五行脏腑图辅助函数（v68 十层环形图） ========== */

  /** 扇形路径（SVG角度制，0°=右，顺时针） */
  function sectorPath(cx, cy, r1, r2, a1, a2) {
    var rad = Math.PI / 180;
    var x1 = cx + r2 * Math.cos(a1 * rad), y1 = cy + r2 * Math.sin(a1 * rad);
    var x2 = cx + r2 * Math.cos(a2 * rad), y2 = cy + r2 * Math.sin(a2 * rad);
    var x3 = cx + r1 * Math.cos(a2 * rad), y3 = cy + r1 * Math.sin(a2 * rad);
    var x4 = cx + r1 * Math.cos(a1 * rad), y4 = cy + r1 * Math.sin(a1 * rad);
    var la = (a2 - a1 > 180) ? 1 : 0;
    return 'M' + x1 + ' ' + y1 + ' A' + r2 + ' ' + r2 + ' 0 ' + la + ' 1 ' + x2 + ' ' + y2 +
           ' L' + x3 + ' ' + y3 + ' A' + r1 + ' ' + r1 + ' 0 ' + la + ' 0 ' + x4 + ' ' + y4 + ' Z';
  }

  /** 圆弧路径 */
  function arcPath(cx, cy, r, a1, a2) {
    var rad = Math.PI / 180;
    var x1 = cx + r * Math.cos(a1 * rad), y1 = cy + r * Math.sin(a1 * rad);
    var x2 = cx + r * Math.cos(a2 * rad), y2 = cy + r * Math.sin(a2 * rad);
    var la = (a2 - a1 > 180) ? 1 : 0;
    return 'M' + x1 + ' ' + y1 + ' A' + r + ' ' + r + ' 0 ' + la + ' 1 ' + x2 + ' ' + y2;
  }

  /** 放射线路径 */
  function linePath(cx, cy, r1, r2, angleDeg) {
    var rad = Math.PI / 180;
    var x1 = cx + r1 * Math.cos(angleDeg * rad), y1 = cy + r1 * Math.sin(angleDeg * rad);
    var x2 = cx + r2 * Math.cos(angleDeg * rad), y2 = cy + r2 * Math.sin(angleDeg * rad);
    return 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2;
  }

  /**
   * SVG弧线文字 — 每个字符独立放置在弧线上，沿切线方向
   * 全局强制：微软雅黑，禁止自动压缩/换行/缩放
   * 字间距 = fontSize × 1.1，文字在扇区内居中
   */
  function svgArcText(cx, cy, r, angleDeg, text, fontSize, fill, fontWeight, extra, kp) {
    var rad = Math.PI / 180;
    var opacity = extra && extra.opacity != null ? extra.opacity : 1;
    var charSpacing = fontSize * 1.1; // 固定字间距，禁止自动压缩
    var chars = text.split('');
    var n = chars.length;
    if (n === 0) return '';

    // 判断是否在下半圆（SVG坐标系：0°~180°为视觉下半圆）
    // 下半圆文字翻转180°，确保从圆外正常阅读
    var normAngle = ((angleDeg % 360) + 360) % 360;
    var isBottom = normAngle > 0 && normAngle < 180;

    // 计算总弧宽（弧度）
    var totalArcWidth = (n - 1) * charSpacing / r;
    var startAngle = angleDeg - (totalArcWidth / 2) * (180 / Math.PI);
    var s = '';
    for (var ci = 0; ci < n; ci++) {
      var charAngle = startAngle + ci * (charSpacing / r) * (180 / Math.PI);
      var charRad = charAngle * rad;
      var tx = cx + r * Math.cos(charRad);
      var ty = cy + r * Math.sin(charRad);
      var charRot;
      if (isBottom) {
        // 下半圆：翻转180°，确保从圆外正常阅读
        charRot = charAngle - 90;
      } else {
        // 上半圆：文字顶部朝向圆心外侧
        charRot = charAngle + 90;
      }
      s += '<text x="' + tx.toFixed(2) + '" y="' + ty.toFixed(2) + '" ' +
        'transform="rotate(' + charRot.toFixed(2) + ',' + tx.toFixed(2) + ',' + ty.toFixed(2) + ')" ' +
        'text-anchor="middle" dominant-baseline="central" ' +
        'fill="' + fill + '" font-size="' + fontSize + '" font-weight="' + (fontWeight || '400') + '" ' +
        'opacity="' + opacity + '" ' +
        'font-family="Microsoft YaHei,sans-serif" ' +
        'white-space="pre" overflow="visible" ' +
        'filter="url(#txtGlow)"' +
        (kp ? ' data-kp="' + kp + '" class="wx-kp" style="cursor:pointer"' : '') +
        '>' + (kp && ci === 0 ? '<title>' + kp + '</title>' : '') + chars[ci] + '</text>';
    }
    return s;
  }

  /** 详情面板 */
  function showDetail(root, idx) {
    var detail = root.querySelector('#tj-wuxing-detail');
    if (!detail) return;
    if (idx < 0) { detail.style.display = 'none'; return; }
    var nd = WX_NODES[idx];
    detail.style.display = 'block';
    detail.innerHTML =
      '<div style="background:var(--tj-card);border:1px solid var(--tj-border);border-radius:14px;padding:20px 22px;border-left:4px solid ' + nd.color + ';">' +
      '<div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">' +
      '  <div style="width:52px;height:52px;border-radius:50%;background:' + nd.color + ';display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;font-weight:700;flex-shrink:0;">' + nd.wx + '</div>' +
      '  <div style="flex:1;">' +
      '    <div style="font-size:20px;font-weight:700;color:' + nd.color + ';">' + nd.organ + ' · ' + nd.fu + '</div>' +
      '    <div style="font-size:13px;color:var(--tj-text-dim);margin-top:2px;">' + nd.func + '</div>' +
      '  </div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:6px;margin-bottom:16px;">' +
      wxInfoItem('五体', nd.body, nd.color) + wxInfoItem('五志', nd.emotion, nd.color) +
      wxInfoItem('五色', nd.wxColor, nd.color) + wxInfoItem('五味', nd.taste, nd.color) +
      wxInfoItem('开窍', nd.sense, nd.color) + wxInfoItem('季节', nd.season, nd.color) +
      wxInfoItem('方位', nd.dir, nd.color) + wxInfoItem('气候', nd.climate, nd.color) +
      wxInfoItem('五音', nd.sound, nd.color) + wxInfoItem('五谷', nd.grain, nd.color) +
      wxInfoItem('五臭', nd.smell, nd.color) + wxInfoItem('河图数', nd.number, nd.color) +
      wxInfoItem('五液', nd.fluid, nd.color) + wxInfoItem('其华', nd.manifestation, nd.color) +
      wxInfoItem('声呼', nd.voice, nd.color) + wxInfoItem('八卦', nd.bagua, nd.color) +
      '</div>' +
      '<div style="font-size:13px;line-height:1.9;color:var(--tj-text-sub);border-top:1px solid var(--tj-border);padding-top:14px;">' + nd.desc + '</div>' +
      '</div>';
  }

  function wxInfoItem(label, val, color) {
    return '<div style="background:rgba(128,128,128,0.04);border-radius:8px;padding:7px 10px;border-left:2px solid ' + color + ';">' +
      '<div style="font-size:10px;color:var(--tj-text-dim);margin-bottom:1px;">' + label + '</div>' +
      '<div style="font-size:14px;font-weight:600;color:var(--tj-text-main);">' + val + '</div></div>';
  }

  /* ========== buildWuxingPanel：7层等宽环形图 ========== */
  function buildWuxingPanel() {
    var CX = 1300, CY = 1300;
    var s = '';
    var BG = '#0c1018'; // 子午流注同款深蓝黑背景
    var rad = Math.PI / 180;
    var FONT = "Microsoft YaHei,sans-serif";

    // --- 五行低饱和哑光色 ---
    var WX_COLORS = {
      '木': '#3a7a52',   // 墨绿（提亮）
      '火': '#a84848',   // 暗红（提亮）
      '土': '#a08860',   // 赭石（提亮）
      '金': '#90a0a8',   // 银灰（提亮）
      '水': '#3a5a80'    // 藏青（提亮）
    };

    // ====================================================================
    // 角度基准（SVG坐标系：0°=右/酉，90°=下/子，180°=左/卯，270°=上/午）
    // 子=正下方=90°, 午=正上方=270°, 卯=正左方=180°, 酉=正右方=0°
    // ====================================================================

    // ====================================================================
    // 尺寸：7层等宽环形（每层宽60px）
    // Layer 1: 中心圆 r=80
    // Layer 2: r=80~140  (4区块, 90°/块)   方位
    // Layer 3: r=140~200 (10区块, 36°/块)   天干
    // Layer 4: r=200~260 (8区块, 45°/块)    八卦
    // Layer 5: r=234~288 (40区块, 5区×8项)  五行属性
    // Layer 6: r=288~342 (12区块, 30°/块)   脏腑
    // Layer 7: r=380~440 (12区块, 30°/块)   地支
    // ====================================================================
    var R_CENTER = 54;
    var L = [
      { r1:54,  r2:130, mid:92,  n:5,  label:'方位' },      // 76px
      { r1:130, r2:206, mid:168, n:10, label:'天干' },      // 76px
      { r1:206, r2:282, mid:244, n:8,  label:'八卦' },      // 76px
      { r1:282, r2:358, mid:320, n:40, label:'属性' },      // 76px
      { r1:358, r2:440, mid:399, n:12, label:'脏腑' },      // 82px
      { r1:440, r2:530, mid:485, n:12, label:'地支' },      // 90px
      { r1:530, r2:620, mid:575, n:12, label:'地支属性' },  // 90px
      { r1:620, r2:760, mid:690, n:24, label:'节气' },      // 140px
      { r1:760, r2:840, mid:800, n:12, label:'月份' },      // 80px  NEW
      { r1:840, r2:920, mid:880, n:12, label:'时辰' },      // 80px  NEW
      { r1:920, r2:1060, mid:990, n:12, label:'经络' }      // 140px (expanded for longer text)
    ];
    var R_MAX = 1060;
    var BLOCK_H = 43;
    var FONT_SIZE = 22; // 内层核心22px

    // --- SVG 头部 ---
    s += '<svg id="tj-wuxing-svg" viewBox="0 0 2600 2600" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;" shape-rendering="geometricPrecision" text-rendering="optimizeLegibility">';
    s += '<defs>';
    s += '<filter id="txtGlow" x="-20%" y="-20%" width="140%" height="140%">';
    s += '  <feDropShadow dx="0" dy="0" stdDeviation="0.5" flood-color="#fff" flood-opacity="0.3"/>';
    s += '</filter>';
    s += '<filter id="centerGlow" x="-20%" y="-20%" width="140%" height="140%">';
    s += '  <feDropShadow dx="0" dy="0" stdDeviation="1" flood-color="#fff" flood-opacity="0.4"/>';
    s += '</filter>';
    s += '<filter id="metalBrush" x="0%" y="0%" width="100%" height="100%">';
    s += '  <feTurbulence type="fractalNoise" baseFrequency="0.9 0.02" numOctaves="4" seed="2" result="noise"/>';
    s += '  <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise"/>';
    s += '  <feBlend in="SourceGraphic" in2="grayNoise" mode="overlay" result="blended"/>';
    s += '  <feComposite in="blended" in2="SourceGraphic" operator="in"/>';
    s += '</filter>';
    s += '<radialGradient id="radarGrad" cx="50%" cy="50%" r="50%">';
    s += '  <stop offset="0%" stop-color="#4cd964" stop-opacity="0.25"/>';
    s += '  <stop offset="100%" stop-color="#4cd964" stop-opacity="0"/>';
    s += '</radialGradient>';
    s += '<style>';
    s += '@keyframes pulse{0%,100%{opacity:0.15}50%{opacity:0.35}}';
    s += '#center-pulse{animation:pulse 4s ease-in-out infinite}';
    s += '.wx-sector{transition:opacity 0.3s,filter 0.3s;cursor:pointer}';
    s += '.wx-sector:hover{filter:brightness(1.5)}';
    s += '.wx-sector.selected{filter:brightness(1.3)}';
    s += '@keyframes breathe{0%,100%{opacity:0.3}50%{opacity:0.55}}';
    s += '.wx-breathe-wood{animation:breathe 8s ease-in-out infinite;animation-delay:0s}';
    s += '.wx-breathe-fire{animation:breathe 8s ease-in-out infinite;animation-delay:1.6s}';
    s += '.wx-breathe-earth{animation:breathe 8s ease-in-out infinite;animation-delay:3.2s}';
    s += '.wx-breathe-metal{animation:breathe 8s ease-in-out infinite;animation-delay:4.8s}';
    s += '.wx-breathe-water{animation:breathe 8s ease-in-out infinite;animation-delay:6.4s}';
    s += '.wx-layer-hidden{opacity:0!important;pointer-events:none!important;transition:opacity 0.3s}';
    s += '@keyframes nowPulse{0%,100%{opacity:0.4}50%{opacity:1}}';
    s += '.wx-now-indicator{animation:nowPulse 2s ease-in-out infinite}';
    s += '@keyframes radarSweep{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}';
    s += '#wx-radar-sweep{animation:radarSweep 4s linear infinite;transform-origin:' + CX + 'px ' + CY + 'px}';
    s += '@keyframes radarGlow{0%,100%{opacity:0.15}50%{opacity:0.35}}';
    s += '#wx-radar-ring{animation:radarGlow 3s ease-in-out infinite}';
    s += '.wx-now-text{fill:#4cd964 !important;font-weight:700 !important}';
    s += '.wx-kp:hover{filter:brightness(1.8)!important;cursor:pointer!important}';
    s += '.wx-kp-active{fill:#4cd964!important;filter:brightness(1.5) drop-shadow(0 0 6px rgba(76,217,100,0.6))!important}';
    s += '.wx-kp-related{fill:#5ac8fa!important}';
    s += '</style>';
    // 八卦矢量符号定义（阳爻=实线，阴爻=断线，从下到上）
    var BAGUA_LINES = {
      '乾': [1,1,1], '兑': [1,1,0], '离': [1,0,1], '震': [1,0,0],
      '巽': [0,1,1], '坎': [0,1,0], '艮': [0,0,1], '坤': [0,0,0]
    };
    // 生成每个卦象的SVG symbol（viewBox 0 0 30 36，爻线宽4，间距12）
    var guaNames = ['乾','兑','离','震','巽','坎','艮','坤'];
    for (var gi = 0; gi < guaNames.length; gi++) {
      var gn = guaNames[gi];
      var gl = BAGUA_LINES[gn];
      var symPath = '';
      for (var li = 0; li < 3; li++) {
        var ly = 4 + li * 12;
        if (gl[li] === 1) {
          symPath += '<line x1="3" y1="' + ly + '" x2="27" y2="' + ly + '" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
        } else {
          symPath += '<line x1="3" y1="' + ly + '" x2="12" y2="' + ly + '" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
          symPath += '<line x1="18" y1="' + ly + '" x2="27" y2="' + ly + '" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
        }
      }
      s += '<symbol id="gua-' + gn + '" viewBox="0 0 30 36">' + symPath + '</symbol>';
    }
    s += '</defs>';

    // --- 深灰黑极简背景 ---
    s += '<rect width="2600" height="2600" fill="' + BG + '"/>';
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="' + (R_MAX + 15) + '" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>';

    // ====================================================================
    // Layer 1: 中心圆 — 土(中)
    // ====================================================================
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="' + R_CENTER + '" fill="rgba(255,255,255,0.03)"/>';
    s += '<circle id="center-pulse" cx="' + CX + '" cy="' + CY + '" r="' + (R_CENTER + 3) + '" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" filter="url(#centerGlow)"/>';
    s += '<text x="' + CX + '" y="' + (CY - 6) + '" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="16" font-weight="900" font-family="' + FONT + '" filter="url(#centerGlow)">土</text>';
    s += '<text x="' + CX + '" y="' + (CY + 12) + '" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="12" font-weight="400" font-family="' + FONT + '">(中)</text>';
    s += '<text x="' + CX + '" y="' + (CY + 26) + '" text-anchor="middle" dominant-baseline="central" fill="rgba(255,255,255,0.7)" font-size="11" font-weight="400" font-family="' + FONT + '">戊己</text>';

    // ====================================================================
    // Layer 2: 五行方位 — 5区×72°，严格按五行分区
    // 木(东): 144°~216° | 火(南): 216°~288° | 土(中): 288°~360°
    // 金(西): 0°~72°    | 水(北): 72°~144°
    // ====================================================================
    s += '<g class="wx-layer-0">';
    var l2Data = [
      { text:'东', wx:'木', angle:180 },
      { text:'南', wx:'火', angle:252 },
      { text:'中', wx:'土', angle:324 },
      { text:'西', wx:'金', angle:36 },
      { text:'北', wx:'水', angle:108 }
    ];
    var l2ZoneStart = 144;
    var l2ZoneSpan = 72;
    var wxBreatheClass = ['wx-breathe-wood','wx-breathe-fire','wx-breathe-earth','wx-breathe-metal','wx-breathe-water'];
    for (var i = 0; i < 5; i++) {
      var a = l2Data[i].angle;
      var za1 = l2ZoneStart + i * l2ZoneSpan;
      var za2 = za1 + l2ZoneSpan;
      s += '<path d="' + sectorPath(CX, CY, L[0].r1, L[0].r2, za1, za2) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="2" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[0].mid, a, l2Data[i].text, FONT_SIZE, 'rgba(255,255,255,1)', '700', {}, l2Data[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 3: 十天干 — 5区×72°，按五行归属分区
    // 木区: 甲、乙 | 火区: 丙、丁 | 土区: 戊、己
    // 金区: 庚、辛 | 水区: 壬、癸
    // ====================================================================
    s += '<g class="wx-layer-1">';
    var l3ZoneStart = 144;
    var l3ZoneSpan = 72;
    var l3Zones = [
      { wx:'木', items:['甲','乙'] },
      { wx:'火', items:['丙','丁'] },
      { wx:'土', items:['戊','己'] },
      { wx:'金', items:['庚','辛'] },
      { wx:'水', items:['壬','癸'] }
    ];
    for (var zi = 0; zi < 5; zi++) {
      var zone = l3Zones[zi];
      var zoneA1 = l3ZoneStart + zi * l3ZoneSpan;
      var l3ItemSpan = l3ZoneSpan / zone.items.length;
      for (var ii = 0; ii < zone.items.length; ii++) {
        var itemA1 = zoneA1 + ii * l3ItemSpan;
        var itemA2 = itemA1 + l3ItemSpan;
        var itemAmid = (itemA1 + itemA2) / 2;
        s += '<path d="' + sectorPath(CX, CY, L[1].r1, L[1].r2, itemA1, itemA2) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="3" data-idx="' + (zi * 2 + ii) + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
        s += svgArcText(CX, CY, L[1].mid, itemAmid, zone.items[ii], FONT_SIZE, 'rgba(255,255,255,1)', '600', {}, zone.items[ii]);
      }
    }
    s += '</g>';

    // ====================================================================
    // Layer 4: 八卦 — 5区×72°，按五行归属分区
    // 木区: 震3、巽4 | 火区: 离9 | 土区: 坤2
    // 金区: 兑7、乾6 | 水区: 坎1、艮8
    // ====================================================================
    s += '<g class="wx-layer-2">';
    var l4ZoneStart = 144;
    var l4ZoneSpan = 72;
    var l4Zones = [
      { wx:'木', items:[{gua:'震',text:'震3雷'},{gua:'巽',text:'巽4风'}] },
      { wx:'火', items:[{gua:'离',text:'离9火'}] },
      { wx:'土', items:[{gua:'坤',text:'坤2地'}] },
      { wx:'金', items:[{gua:'兑',text:'兑7泽'},{gua:'乾',text:'乾6天'}] },
      { wx:'水', items:[{gua:'坎',text:'坎1水'},{gua:'艮',text:'艮8山'}] }
    ];
    for (var zi = 0; zi < 5; zi++) {
      var zone = l4Zones[zi];
      var zoneA1 = l4ZoneStart + zi * l4ZoneSpan;
      var l4ItemSpan = l4ZoneSpan / zone.items.length;
      for (var ii = 0; ii < zone.items.length; ii++) {
        var itemA1 = zoneA1 + ii * l4ItemSpan;
        var itemA2 = itemA1 + l4ItemSpan;
        var itemAmid = (itemA1 + itemA2) / 2;
        s += '<path d="' + sectorPath(CX, CY, L[2].r1, L[2].r2, itemA1, itemA2) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="4" data-idx="' + (zi * 2 + ii) + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
        // 矢量卦象符号（放在环内侧）
        var guaRad = itemAmid * Math.PI / 180;
        var guaR = L[2].r1 + 18; // 靠近内边
        var guaX = CX + guaR * Math.cos(guaRad);
        var guaY = CY + guaR * Math.sin(guaRad);
        var guaRot = itemAmid + 90;
        var guaSize = 24;
        s += '<g transform="translate(' + guaX.toFixed(2) + ',' + guaY.toFixed(2) + ') rotate(' + guaRot.toFixed(2) + ')" style="cursor:pointer" data-kp="' + zone.items[ii].text + '" class="wx-kp">';
        s += '<use href="#gua-' + zone.items[ii].gua + '" x="' + (-guaSize/2) + '" y="' + (-guaSize*0.6) + '" width="' + guaSize + '" height="' + (guaSize * 1.2) + '" color="rgba(255,255,255,0.9)"/>';
        s += '</g>';
        // 文字名称（放在环外侧）
        s += svgArcText(CX, CY, L[2].r2 - 18, itemAmid, zone.items[ii].text, 16, 'rgba(255,255,255,0.85)', '600', {}, zone.items[ii].text);
      }
    }
    s += '</g>';

    // ====================================================================
    // Layer 5: 五行属性（5区: 木8+火8+土8+金8+水8 = 40项）
    // 5大区等分72°，起始角使木区中心≈180°
    // 木(东): 绿怒目酸风春仁筋 | 火(南): 红喜舌苦暑夏礼脉
    // 土(中): 黄思口甘湿四季信肉 | 金(西): 白悲鼻辛燥秋义皮
    // 水(北): 黑恐耳咸寒冬智骨
    // ====================================================================
    s += '<g class="wx-layer-3">';
    var l5ZoneStart = 144; // 使木区中心=180°
    var l5ZoneSpan = 72;
    var l5Zones = [
      { wx:'木', items:['肝','胆','筋','目','风','春','怒','酸'] },
      { wx:'火', items:['心','小肠','脉','舌','暑','夏','喜','苦'] },
      { wx:'土', items:['脾','胃','肉','口','湿','四季','思','甘'] },
      { wx:'金', items:['肺','大肠','皮','鼻','燥','秋','悲','辛'] },
      { wx:'水', items:['肾','膀胱','骨','耳','寒','冬','恐','咸'] }
    ];
    var l5FontSize = 20; // 内层核心20px
    for (var zi = 0; zi < 5; zi++) {
      var zone = l5Zones[zi];
      var zoneA1 = l5ZoneStart + zi * l5ZoneSpan;
      var l5ItemSpan = l5ZoneSpan / zone.items.length;
      for (var ii = 0; ii < zone.items.length; ii++) {
        var itemA1 = zoneA1 + ii * l5ItemSpan;
        var itemA2 = itemA1 + l5ItemSpan;
        var itemAmid = (itemA1 + itemA2) / 2;
        s += '<path d="' + sectorPath(CX, CY, L[3].r1, L[3].r2, itemA1, itemA2) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="5" data-idx="' + (zi * 9 + ii) + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
        var itemText = zone.items[ii];
        var isSeason = (itemText === '春' || itemText === '夏' || itemText === '秋' || itemText === '冬');
        if (isSeason) {
          // 春夏秋冬用提亮的五行特征色 + 12px + 600字重
          var seasonColors = {'木':'rgba(100,200,130,1)','火':'rgba(230,120,120,1)','土':'rgba(210,180,110,1)','金':'rgba(190,210,220,1)','水':'rgba(110,160,210,1)'};
          s += svgArcText(CX, CY, L[3].mid, itemAmid, itemText, 16, seasonColors[zone.wx], '600', {}, itemText);
        } else {
          s += svgArcText(CX, CY, L[3].mid, itemAmid, itemText, l5FontSize, 'rgba(255,255,255,0.95)', '600', {}, itemText);
        }
      }
    }
    s += '</g>';

    // ====================================================================
    // Layer 6: 十二脏腑（12等分，30°/块，对齐地支层）
    // 标准地支映射：子→胆、丑→肝、寅→肺、卯→大肠、辰→胃、巳→脾
    //               午→心、未→小肠、申→膀胱、酉→肾、戌→心包、亥→三焦
    // ====================================================================
    s += '<g class="wx-layer-4">';
    var l6Data = [
      { text:'胆',   wx:'木', angle:90 },
      { text:'肝',   wx:'木', angle:120 },
      { text:'肺',   wx:'金', angle:150 },
      { text:'大肠', wx:'金', angle:180 },
      { text:'胃',   wx:'土', angle:210 },
      { text:'脾',   wx:'土', angle:240 },
      { text:'心',   wx:'火', angle:270 },
      { text:'小肠', wx:'火', angle:300 },
      { text:'膀胱', wx:'水', angle:330 },
      { text:'肾',   wx:'水', angle:0 },
      { text:'心包', wx:'火', angle:30 },
      { text:'三焦', wx:'火', angle:60 }
    ];
    // 按角度排序用于点击映射
    var l6Sorted = l6Data.slice().sort(function(a,b){ return ((a.angle%360+360)%360) - ((b.angle%360+360)%360); });
    for (var i = 0; i < 12; i++) {
      var a = l6Data[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[4].r1, L[4].r2, a - 15, a + 15) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="6" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[4].mid, a, l6Data[i].text, FONT_SIZE, 'rgba(255,255,255,1)', '700', {}, l6Data[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 7: 十二地支（12等分，30°/块，从子=90°起顺时针）
    // ====================================================================
    s += '<g class="wx-layer-5">';
    var l7Data = [
      { text:'寅虎', wx:'木', angle:150 },
      { text:'卯兔', wx:'木', angle:180 },
      { text:'辰龙', wx:'土', angle:210 },
      { text:'巳蛇', wx:'火', angle:240 },
      { text:'午马', wx:'火', angle:270 },
      { text:'未羊', wx:'土', angle:300 },
      { text:'申猴', wx:'金', angle:330 },
      { text:'酉鸡', wx:'金', angle:0 },
      { text:'戌狗', wx:'土', angle:30 },
      { text:'亥猪', wx:'水', angle:60 },
      { text:'子鼠', wx:'水', angle:90 },
      { text:'丑牛', wx:'土', angle:120 }
    ];
    for (var i = 0; i < 12; i++) {
      var a = l7Data[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[5].r1, L[5].r2, a - 15, a + 15) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="7" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[5].mid, a, l7Data[i].text, 18, 'rgba(255,255,255,0.95)', '600', {}, l7Data[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 8: 地支属性（12等分，30°/块，紧邻Layer 7外侧）
    // ====================================================================
    s += '<g class="wx-layer-6">';
    var l8Data = [
      { text:'寅虎阳木', wx:'木', angle:150 },
      { text:'卯兔阴木', wx:'木', angle:180 },
      { text:'辰龙阳土', wx:'土', angle:210 },
      { text:'巳蛇阴火', wx:'火', angle:240 },
      { text:'午马阳火', wx:'火', angle:270 },
      { text:'未羊阴土', wx:'土', angle:300 },
      { text:'申猴阳金', wx:'金', angle:330 },
      { text:'酉鸡阴金', wx:'金', angle:0 },
      { text:'戌狗阳土', wx:'土', angle:30 },
      { text:'亥猪阴水', wx:'水', angle:60 },
      { text:'子鼠阳水', wx:'水', angle:90 },
      { text:'丑牛阴土', wx:'土', angle:120 }
    ];
    var l8FontSize = 20; // 中间层20px
    for (var i = 0; i < 12; i++) {
      var a = l8Data[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[6].r1, L[6].r2, a - 15, a + 15) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="8" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[6].mid, a, l8Data[i].text, l8FontSize, 'rgba(255,255,255,1)', '600', {}, l8Data[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 9: 二十四节气（24等分，15°/块，紧邻Layer 8外侧）
    // ====================================================================
    s += '<g class="wx-layer-7">';
    var l9Data = [
      { text:'立春', angle:150 },
      { text:'雨水', angle:165 },
      { text:'惊蛰', angle:180 },
      { text:'春分', angle:195 },
      { text:'清明', angle:210 },
      { text:'谷雨', angle:225 },
      { text:'立夏', angle:240 },
      { text:'小满', angle:255 },
      { text:'芒种', angle:270 },
      { text:'夏至', angle:285 },
      { text:'小暑', angle:300 },
      { text:'大暑', angle:315 },
      { text:'立秋', angle:330 },
      { text:'处暑', angle:345 },
      { text:'白露', angle:0 },
      { text:'秋分', angle:15 },
      { text:'寒露', angle:30 },
      { text:'霜降', angle:45 },
      { text:'立冬', angle:60 },
      { text:'小雪', angle:75 },
      { text:'大雪', angle:90 },
      { text:'冬至', angle:105 },
      { text:'小寒', angle:120 },
      { text:'大寒', angle:135 }
    ];
    var l9FontSize = 28; // 外层28px
    for (var i = 0; i < 24; i++) {
      var a = l9Data[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[7].r1, L[7].r2, a - 7.5, a + 7.5) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="9" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[7].mid, a, l9Data[i].text, l9FontSize, 'rgba(255,255,255,1)', '600', {}, l9Data[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 10: 月份（12等分，30°/块，紧邻节气外侧）
    // ====================================================================
    s += '<g class="wx-layer-8">';
    var lMonthData = [
      { text:'正月', angle:150 },
      { text:'二月', angle:180 },
      { text:'三月', angle:210 },
      { text:'四月', angle:240 },
      { text:'五月', angle:270 },
      { text:'六月', angle:300 },
      { text:'七月', angle:330 },
      { text:'八月', angle:0 },
      { text:'九月', angle:30 },
      { text:'十月', angle:60 },
      { text:'十一月', angle:90 },
      { text:'十二月', angle:120 }
    ];
    for (var i = 0; i < 12; i++) {
      var a = lMonthData[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[8].r1, L[8].r2, a - 15, a + 15) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="10" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[8].mid, a, lMonthData[i].text, 16, 'rgba(255,255,255,0.95)', '600', {}, lMonthData[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 11: 时辰（12等分，30°/块，紧邻月份外侧）
    // ====================================================================
    s += '<g class="wx-layer-9">';
    var lTimeData = [
      { text:'3-5点',   angle:150 },
      { text:'5-7点',   angle:180 },
      { text:'7-9点',   angle:210 },
      { text:'9-11点',  angle:240 },
      { text:'11-13点', angle:270 },
      { text:'13-15点', angle:300 },
      { text:'15-17点', angle:330 },
      { text:'17-19点', angle:0 },
      { text:'19-21点', angle:30 },
      { text:'21-23点', angle:60 },
      { text:'23-1点',  angle:90 },
      { text:'1-3点',   angle:120 }
    ];
    for (var i = 0; i < 12; i++) {
      var a = lTimeData[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[9].r1, L[9].r2, a - 15, a + 15) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="11" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[9].mid, a, lTimeData[i].text, 14, 'rgba(255,255,255,0.95)', '600', {}, lTimeData[i].text);
    }
    s += '</g>';

    // ====================================================================
    // Layer 12: 经络（12等分，30°/块，最外层，对齐地支）
    // ====================================================================
    s += '<g class="wx-layer-10">';
    var l10Data = [
      { text:'手太阴肺经',   angle:150 },
      { text:'手阳明大肠经', angle:180 },
      { text:'足阳明胃经',   angle:210 },
      { text:'足太阴脾经',   angle:240 },
      { text:'手少阴心经',   angle:270 },
      { text:'手太阳小肠经', angle:300 },
      { text:'足太阳膀胱经', angle:330 },
      { text:'足少阴肾经',   angle:0 },
      { text:'手厥阴心包经', angle:30 },
      { text:'手少阳三焦经', angle:60 },
      { text:'足少阳胆经',   angle:90 },
      { text:'足厥阴肝经',   angle:120 }
    ];
    var l10FontSize = 16; // 经络层16px (longer text)
    for (var i = 0; i < 12; i++) {
      var a = l10Data[i].angle;
      s += '<path d="' + sectorPath(CX, CY, L[10].r1, L[10].r2, a - 15, a + 15) + '" fill="rgba(255,255,255,0)" class="wx-sector" data-layer="12" data-idx="' + i + '" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>';
      s += svgArcText(CX, CY, L[10].mid, a, l10Data[i].text, l10FontSize, 'rgba(255,255,255,0.95)', '600', {}, l10Data[i].text);
    }
    s += '</g>';

    // ====================================================================
    // 1px半透明白线分割
    // ====================================================================
    // 层间环线
    var ringRadii = [R_CENTER];
    for (var ri = 0; ri < L.length; ri++) { ringRadii.push(L[ri].r2); }
    for (var ri = 0; ri < ringRadii.length; ri++) {
      s += '<circle cx="' + CX + '" cy="' + CY + '" r="' + ringRadii[ri] + '" fill="none" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 2 分割线（5条，5区×72°边界）
    for (var i = 0; i < 5; i++) {
      var angle = l2ZoneStart + i * l2ZoneSpan;
      s += '<line x1="' + (CX + L[0].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[0].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[0].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[0].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 3 分割线（5区×2项=10条，对齐5区边界+区中间割线）
    for (var zi = 0; zi < 5; zi++) {
      var zoneA1 = l3ZoneStart + zi * l3ZoneSpan;
      var itemCount = l3Zones[zi].items.length;
      var itemSpan = l3ZoneSpan / itemCount;
      for (var ii = 0; ii < itemCount; ii++) {
        var boundary = zoneA1 + ii * itemSpan;
        s += '<line x1="' + (CX + L[1].r1 * Math.cos(boundary * rad)).toFixed(2) + '" y1="' + (CY + L[1].r1 * Math.sin(boundary * rad)).toFixed(2) + '" x2="' + (CX + L[1].r2 * Math.cos(boundary * rad)).toFixed(2) + '" y2="' + (CY + L[1].r2 * Math.sin(boundary * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
      }
    }

    // Layer 4 分割线（5区，变长项数，对齐5区边界+区中间割线）
    for (var zi = 0; zi < 5; zi++) {
      var zoneA1 = l4ZoneStart + zi * l4ZoneSpan;
      var itemCount = l4Zones[zi].items.length;
      var itemSpan = l4ZoneSpan / itemCount;
      for (var ii = 0; ii < itemCount; ii++) {
        var boundary = zoneA1 + ii * itemSpan;
        s += '<line x1="' + (CX + L[2].r1 * Math.cos(boundary * rad)).toFixed(2) + '" y1="' + (CY + L[2].r1 * Math.sin(boundary * rad)).toFixed(2) + '" x2="' + (CX + L[2].r2 * Math.cos(boundary * rad)).toFixed(2) + '" y2="' + (CY + L[2].r2 * Math.sin(boundary * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
      }
    }

    // Layer 5 分割线（40条，5区×8项）
    for (var zi = 0; zi < 5; zi++) {
      var zoneA1 = l5ZoneStart + zi * l5ZoneSpan;
      var itemCount = l5Zones[zi].items.length;
      var itemSpan = l5ZoneSpan / itemCount;
      for (var ii = 0; ii < itemCount; ii++) {
        var boundary = zoneA1 + ii * itemSpan;
        s += '<line x1="' + (CX + L[3].r1 * Math.cos(boundary * rad)).toFixed(2) + '" y1="' + (CY + L[3].r1 * Math.sin(boundary * rad)).toFixed(2) + '" x2="' + (CX + L[3].r2 * Math.cos(boundary * rad)).toFixed(2) + '" y2="' + (CY + L[3].r2 * Math.sin(boundary * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
      }
    }

    // Layer 6 分割线（12条，每30°，对齐地支）
    for (var i = 0; i < 12; i++) {
      var angle = 90 + i * 30 - 15;
      s += '<line x1="' + (CX + L[4].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[4].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[4].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[4].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 7 分割线（12条，每30°）
    for (var i = 0; i < 12; i++) {
      var angle = 90 + i * 30 - 15;
      s += '<line x1="' + (CX + L[5].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[5].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[5].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[5].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 8 分割线（12条，每30°）
    for (var i = 0; i < 12; i++) {
      var angle = 90 + i * 30 - 15;
      s += '<line x1="' + (CX + L[6].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[6].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[6].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[6].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 9 分割线（24条，每15°）
    for (var i = 0; i < 24; i++) {
      var angle = 150 + i * 15 - 7.5;
      s += '<line x1="' + (CX + L[7].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[7].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[7].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[7].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 10 分割线（12条，每30°，月份）
    for (var i = 0; i < 12; i++) {
      var angle = 90 + i * 30 - 15;
      s += '<line x1="' + (CX + L[8].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[8].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[8].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[8].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 11 分割线（12条，每30°，时辰）
    for (var i = 0; i < 12; i++) {
      var angle = 90 + i * 30 - 15;
      s += '<line x1="' + (CX + L[9].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[9].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[9].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[9].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // Layer 12 分割线（12条，每30°，经络）
    for (var i = 0; i < 12; i++) {
      var angle = 90 + i * 30 - 15;
      s += '<line x1="' + (CX + L[10].r1 * Math.cos(angle * rad)).toFixed(2) + '" y1="' + (CY + L[10].r1 * Math.sin(angle * rad)).toFixed(2) + '" x2="' + (CX + L[10].r2 * Math.cos(angle * rad)).toFixed(2) + '" y2="' + (CY + L[10].r2 * Math.sin(angle * rad)).toFixed(2) + '" stroke="rgba(255,255,255,0.33)" stroke-width="0.5"/>';
    }

    // 雷达扫描效果
    s += '<g id="wx-now-indicators">';
    // 雷达扫描扇形（60°锥形，旋转动画）
    s += '<path id="wx-radar-sweep" d="M' + CX + ' ' + CY + ' L' + (CX + R_MAX) + ' ' + CY + ' A' + R_MAX + ' ' + R_MAX + ' 0 0 1 ' + (CX + R_MAX * Math.cos(60 * Math.PI / 180)).toFixed(2) + ' ' + (CY + R_MAX * Math.sin(60 * Math.PI / 180)).toFixed(2) + ' Z" fill="url(#radarGrad)" opacity="0.5"/>';
    // 雷达同心环（装饰）
    s += '<circle id="wx-radar-ring" cx="' + CX + '" cy="' + CY + '" r="' + (R_MAX + 15) + '" fill="none" stroke="#4cd964" stroke-width="1" opacity="0.2"/>';
    // 固定指示线（指向当前节气角度，细线）
    s += '<line id="wx-now-line" x1="0" y1="0" x2="0" y2="0" stroke="#4cd964" stroke-width="1" opacity="0" class="wx-now-indicator"/>';
    // 指示点
    s += '<circle id="wx-now-dot" cx="0" cy="0" r="5" fill="#4cd964" opacity="0" class="wx-now-indicator"/>';
    // 外圈指示点
    s += '<circle id="wx-now-dot-outer" cx="0" cy="0" r="3" fill="none" stroke="#4cd964" stroke-width="1.5" opacity="0" class="wx-now-indicator"/>';
    s += '</g>';

    // 版本水印
    s += '<text x="2590" y="2595" text-anchor="end" fill="rgba(255,255,255,0.3)" font-size="12" font-family="monospace">v107</text>';
    s += '</svg>';

    // 诊断日志
    console.log('[v107] Layer10 时辰经络:', l10Data.map(function(d){return d.text+'('+d.angle+'°)'}).join(', '));
    console.log('[v107] Layer6 脏腑:', l6Data.map(function(d){return d.text+'('+d.angle+'°)'}).join(', '));
    console.log('[v107] Layer7 地支:', l7Data.map(function(d){return d.text+'('+d.angle+'°)'}).join(', '));
    console.log('[v107] Layer5 属性:', l5Zones.map(function(z){return z.wx+'('+z.items.length+'):['+z.items.join(',')+']'}).join(' | '));
    console.log('[v107] Layer4 八卦:', l4Zones.map(function(z){return z.wx+'('+z.items.length+'):['+z.items.join(',')+']'}).join(' | '));
    console.log('[v107] Layer3 天干:', l3Zones.map(function(z){return z.wx+'('+z.items.length+'):['+z.items.join(',')+']'}).join(' | '));
    console.log('[v107] Layer2 方位:', l2Data.map(function(d){return d.text+'('+d.wx+')'}).join(', '));
    console.log('[v107] Layer10 月份:', lMonthData.map(function(d){return d.text+'('+d.angle+'°)'}).join(', '));
    console.log('[v107] Layer11 时辰:', lTimeData.map(function(d){return d.text+'('+d.angle+'°)'}).join(', '));

    var h = '<div id="tj-wuxing-wrap" style="display:flex;justify-content:center;align-items:center;padding:8px;overflow:hidden;min-height:400px;">' + s + '</div>';
    h += '<div class="wx-toggle-panel">';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">方位</span><label class="wx-toggle"><input type="checkbox" checked data-layer="0"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">天干</span><label class="wx-toggle"><input type="checkbox" checked data-layer="1"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">八卦</span><label class="wx-toggle"><input type="checkbox" checked data-layer="2"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">属性</span><label class="wx-toggle"><input type="checkbox" checked data-layer="3"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">脏腑</span><label class="wx-toggle"><input type="checkbox" checked data-layer="4"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">地支</span><label class="wx-toggle"><input type="checkbox" checked data-layer="5"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">地支属性</span><label class="wx-toggle"><input type="checkbox" checked data-layer="6"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">节气</span><label class="wx-toggle"><input type="checkbox" checked data-layer="7"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">月份</span><label class="wx-toggle"><input type="checkbox" checked data-layer="8"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">时辰</span><label class="wx-toggle"><input type="checkbox" checked data-layer="9"><span class="wx-toggle-slider"></span></label></div>';
    h += '<div class="wx-toggle-row"><span class="wx-toggle-label">经络</span><label class="wx-toggle"><input type="checkbox" checked data-layer="10"><span class="wx-toggle-slider"></span></label></div>';
    h += '</div>';
    h += '<div id="wx-now-bar" style="max-width:600px;margin:8px auto 0;padding:10px 16px;background:rgba(12,16,24,0.9);border:1px solid rgba(255,255,255,0.1);border-radius:10px;display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:center;font-size:13px;color:rgba(255,255,255,0.8);backdrop-filter:blur(10px);"></div>';
    h += '<div id="tj-wuxing-detail" style="max-width:600px;margin:0 auto;padding:0 16px 16px;display:none;"></div>';
    return h;
  }

  /* ========== 知识点详情面板（v107） ========== */

  /** 知识点详情面板 */
  function showKnowledgeDetail(root, kpKey) {
    var detail = root.querySelector('#tj-wuxing-detail');
    if (!detail) return;
    var kp = WX_KNOWLEDGE[kpKey];
    if (!kp) { detail.style.display = 'none'; return; }

    var wxColors = { '木':'#43a047', '火':'#e53935', '土':'#fb8c00', '金':'#fdd835', '水':'#1e88e5' };
    var c = wxColors[kp.wx] || '#4cd964';

    // 构建关联标签
    var relatedHtml = '';
    if (kp.related && kp.related.length > 0) {
      relatedHtml = '<div style="margin-top:14px;border-top:1px solid rgba(255,255,255,0.08);padding-top:12px;">' +
        '<div style="font-size:12px;color:rgba(255,255,255,0.4);margin-bottom:8px;">关联知识点</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">';
      for (var i = 0; i < kp.related.length; i++) {
        var rKey = kp.related[i];
        var rKp = WX_KNOWLEDGE[rKey];
        var rCat = rKp ? rKp.cat : '';
        var rWx = rKp ? rKp.wx : kp.wx;
        var rc = wxColors[rWx] || c;
        relatedHtml += '<span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;background:rgba(255,255,255,0.06);border:1px solid ' + rc + '33;color:' + rc + ';cursor:pointer;" data-kp-tag="' + rKey + '">' + rKey + '</span>';
      }
      relatedHtml += '</div></div>';
    }

    detail.style.display = 'block';
    detail.innerHTML =
      '<div style="background:rgba(12,16,24,0.95);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:20px 22px;border-left:4px solid ' + c + ';backdrop-filter:blur(10px);">' +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">' +
      '  <div style="width:44px;height:44px;border-radius:50%;background:' + c + ';display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;font-weight:700;flex-shrink:0;">' + kp.wx + '</div>' +
      '  <div style="flex:1;">' +
      '    <div style="font-size:20px;font-weight:700;color:' + c + ';">' + kpKey + '</div>' +
      '    <div style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:2px;">' + kp.cat + ' · ' + kp.wx + '</div>' +
      '  </div>' +
      '</div>' +
      '<div style="font-size:14px;line-height:1.8;color:rgba(255,255,255,0.85);">' + kp.desc + '</div>' +
      relatedHtml +
      '</div>';

    // 关联标签点击
    var tags = detail.querySelectorAll('[data-kp-tag]');
    for (var ti = 0; ti < tags.length; ti++) {
      tags[ti].addEventListener('click', function() {
        var tagKey = this.getAttribute('data-kp-tag');
        if (tagKey && WX_KNOWLEDGE[tagKey]) {
          showKnowledgeDetail(root, tagKey);
          highlightKnowledge(root.querySelector('#tj-wuxing-svg'), tagKey);
        }
      });
    }
  }

  /** 高亮图表中的知识点 */
  function highlightKnowledge(svgEl, kpKey) {
    // 先清除旧高亮
    clearKnowledgeHighlight(svgEl);

    var kp = WX_KNOWLEDGE[kpKey];
    if (!kp || !kp.related) return;

    // 高亮自身
    var selfEls = svgEl.querySelectorAll('[data-kp="' + kpKey + '"]');
    for (var i = 0; i < selfEls.length; i++) {
      selfEls[i].classList.add('wx-kp-active');
    }

    // 高亮关联项（降低其他元素亮度）
    var allKp = svgEl.querySelectorAll('.wx-kp');
    var relatedSet = {};
    relatedSet[kpKey] = true;
    for (var j = 0; j < kp.related.length; j++) {
      relatedSet[kp.related[j]] = true;
    }

    for (var k = 0; k < allKp.length; k++) {
      var elKp = allKp[k].getAttribute('data-kp');
      if (!relatedSet[elKp]) {
        allKp[k].style.opacity = '0.15';
        allKp[k].style.transition = 'opacity 0.3s';
      } else {
        allKp[k].style.opacity = '1';
        allKp[k].style.transition = 'opacity 0.3s';
        allKp[k].classList.add('wx-kp-related');
      }
    }
  }

  /** 清除知识点高亮 */
  function clearKnowledgeHighlight(svgEl) {
    var allKp = svgEl.querySelectorAll('.wx-kp');
    for (var i = 0; i < allKp.length; i++) {
      allKp[i].classList.remove('wx-kp-active', 'wx-kp-related');
      allKp[i].style.opacity = '';
      allKp[i].style.transition = '';
    }
  }

  /* ========== initWuxingCanvas：SVG交互逻辑 ========== */
  var _wxCanvasInited = false;
  function initWuxingCanvas(root) {
    if (_wxCanvasInited) return;
    var svgEl = root.querySelector('#tj-wuxing-svg');
    if (!svgEl) return;
    _wxCanvasInited = true;

    var VB_SIZE = 2600, CX = 1300, CY = 1300;
    var scale = 1, minScale = 0.3, maxScale = 5;
    var panX = 0, panY = 0, isDragging = false;
    var dragStartX = 0, dragStartY = 0, panStartX = 0, panStartY = 0;
    var selectedSector = null;

    function applyTransform() {
      // 使用SVG viewBox缩放，保持矢量清晰度
      var vbW = VB_SIZE / scale, vbH = VB_SIZE / scale;
      var vbX = CX - vbW / 2 - panX / scale;
      var vbY = CY - vbH / 2 - panY / scale;
      svgEl.setAttribute('viewBox', vbX.toFixed(2) + ' ' + vbY.toFixed(2) + ' ' + vbW.toFixed(2) + ' ' + vbH.toFixed(2));
    }

    function setScale(s) {
      scale = Math.max(minScale, Math.min(maxScale, s));
      applyTransform();
    }

    // 滚轮缩放 0.3x ~ 5x
    svgEl.addEventListener('wheel', function (e) {
      e.preventDefault();
      var delta = e.deltaY > 0 ? -0.15 : 0.15;
      setScale(scale + delta);
    }, { passive: false });

    // 悬停高亮：高亮当前扇区，同层文字变白粗体
    svgEl.addEventListener('mouseover', function(e) {
      var sector = e.target.closest('.wx-sector');
      if (sector) {
        sector.style.filter = 'brightness(1.5)';
        sector.style.opacity = '0.95';
        svgEl.style.cursor = 'pointer';
      }
    });
    svgEl.addEventListener('mouseout', function(e) {
      var sector = e.target.closest('.wx-sector');
      if (sector && sector !== selectedSector) {
        sector.style.filter = '';
        sector.style.opacity = '';
      }
    });

    // 当前选中的知识点key
    var selectedKpKey = null;

    // 点击选中：支持扇区和知识点文字
    svgEl.addEventListener('click', function (e) {
      // 检查是否点击了知识点文字
      var kpEl = e.target.closest('.wx-kp');
      if (kpEl) {
        var kpKey = kpEl.getAttribute('data-kp');
        if (kpKey && WX_KNOWLEDGE[kpKey]) {
          // 再次点击同一个知识点 → 关闭
          if (selectedKpKey === kpKey) {
            selectedKpKey = null;
            showKnowledgeDetail(root, null);
            clearKnowledgeHighlight(svgEl);
            return;
          }
          selectedKpKey = kpKey;
          showKnowledgeDetail(root, kpKey);
          highlightKnowledge(svgEl, kpKey);
          return;
        }
      }

      // 点击空白区域 → 关闭所有
      var sector = e.target.closest('.wx-sector');
      if (!sector) {
        if (selectedSector) {
          selectedSector.classList.remove('selected');
          selectedSector.style.filter = '';
          selectedSector.style.opacity = '';
          selectedSector = null;
          showDetail(root, -1);
        }
        if (selectedKpKey) {
          selectedKpKey = null;
          showKnowledgeDetail(root, null);
          clearKnowledgeHighlight(svgEl);
        }
        return;
      }
      // 点击扇区时也清除知识点选中
      if (selectedKpKey) {
        selectedKpKey = null;
        showKnowledgeDetail(root, null);
        clearKnowledgeHighlight(svgEl);
      }
      if (selectedSector) {
        selectedSector.classList.remove('selected');
        selectedSector.style.filter = '';
        selectedSector.style.opacity = '';
      }
      if (selectedSector === sector) {
        selectedSector = null;
        showDetail(root, -1);
      } else {
        selectedSector = sector;
        sector.classList.add('selected');
        sector.style.filter = 'brightness(1.3)';
        sector.style.opacity = '0.95';
        var layer = sector.getAttribute('data-layer');
        var idx = parseInt(sector.getAttribute('data-idx'), 10);
        if (layer === '6') {
          var wxMap = [1, 0, 6, 7, 5, 4, 2, 3, 9, 8, -1, -1];
          showDetail(root, wxMap[idx] != null ? wxMap[idx] : -1);
        } else {
          showDetail(root, -1);
        }
      }
    });

    // 给所有知识点添加注解tooltip
    var allKpEls = svgEl.querySelectorAll('.wx-kp');
    for (var ki = 0; ki < allKpEls.length; ki++) {
      var kpKey = allKpEls[ki].getAttribute('data-kp');
      if (kpKey && WX_KNOWLEDGE[kpKey]) {
        var kpInfo = WX_KNOWLEDGE[kpKey];
        // 取desc前30字作为简短注解
        var shortDesc = kpInfo.desc.length > 30 ? kpInfo.desc.substring(0, 30) + '...' : kpInfo.desc;
        var titleText = kpKey + '（' + kpInfo.cat + '·' + kpInfo.wx + '）：' + shortDesc;
        allKpEls[ki].setAttribute('title', titleText);
      }
    }

    // 鼠标拖拽平移
    svgEl.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      isDragging = true;
      dragStartX = e.clientX; dragStartY = e.clientY;
      panStartX = panX; panStartY = panY;
      svgEl.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      panX = panStartX + (e.clientX - dragStartX);
      panY = panStartY + (e.clientY - dragStartY);
      applyTransform();
    });
    window.addEventListener('mouseup', function () {
      if (isDragging) { isDragging = false; svgEl.style.cursor = 'default'; }
    });

    // 触摸支持
    var lastTouchDist = 0, touchStartX = 0, touchStartY = 0, touchPanStartX = 0, touchPanStartY = 0;
    svgEl.addEventListener('touchstart', function (e) {
      e.preventDefault();
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY;
        touchPanStartX = panX; touchPanStartY = panY;
      } else if (e.touches.length === 2) {
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        lastTouchDist = Math.sqrt(dx * dx + dy * dy);
      }
    }, { passive: false });
    svgEl.addEventListener('touchmove', function (e) {
      e.preventDefault();
      if (e.touches.length === 1) {
        panX = touchPanStartX + (e.touches[0].clientX - touchStartX);
        panY = touchPanStartY + (e.touches[0].clientY - touchStartY);
        applyTransform();
      } else if (e.touches.length === 2) {
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (lastTouchDist > 0) setScale(scale * (dist / lastTouchDist));
        lastTouchDist = dist;
      }
    }, { passive: false });
    svgEl.addEventListener('touchend', function (e) {
      if (e.touches.length < 2) lastTouchDist = 0;
    }, { passive: false });

    // 鼠标移动光标
    svgEl.addEventListener('mousemove', function (e) {
      if (isDragging) return;
      var target = e.target;
      if (target.classList && target.classList.contains('wx-sector')) {
        svgEl.style.cursor = 'pointer';
      } else {
        svgEl.style.cursor = 'grab';
      }
    });

    svgEl.addEventListener('mouseleave', function () {
      if (!selectedSector) showDetail(root, -1);
    });

    // 图层切换逻辑
    var toggleInputs = root.querySelectorAll('.wx-toggle input');
    for (var ti = 0; ti < toggleInputs.length; ti++) {
      toggleInputs[ti].addEventListener('change', function () {
        var layerIdx = this.getAttribute('data-layer');
        var layerGroup = svgEl.querySelector('.wx-layer-' + layerIdx);
        if (layerGroup) {
          if (this.checked) {
            layerGroup.classList.remove('wx-layer-hidden');
          } else {
            layerGroup.classList.add('wx-layer-hidden');
          }
        }
      });
    }

    // ========== 当前时间高亮 ==========
    (function highlightNow() {
      var nowLine = svgEl.querySelector('#wx-now-line');
      var nowDot = svgEl.querySelector('#wx-now-dot');
      var nowDotOuter = svgEl.querySelector('#wx-now-dot-outer');
      var nowBar = root.querySelector('#wx-now-bar');
      if (!nowLine || !nowDot || !nowBar) return;

      var CX = 1300, CY = 1300, R_MAX = 1060;
      var rad = Math.PI / 180;

      // 24节气数据（公历日期近似）
      var solarTerms = [
        { name:'小寒', month:1, day:6 }, { name:'大寒', month:1, day:20 },
        { name:'立春', month:2, day:4 }, { name:'雨水', month:2, day:19 },
        { name:'惊蛰', month:3, day:6 }, { name:'春分', month:3, day:21 },
        { name:'清明', month:4, day:5 }, { name:'谷雨', month:4, day:20 },
        { name:'立夏', month:5, day:6 }, { name:'小满', month:5, day:21 },
        { name:'芒种', month:6, day:6 }, { name:'夏至', month:6, day:21 },
        { name:'小暑', month:7, day:7 }, { name:'大暑', month:7, day:23 },
        { name:'立秋', month:8, day:7 }, { name:'处暑', month:8, day:23 },
        { name:'白露', month:9, day:8 }, { name:'秋分', month:9, day:23 },
        { name:'寒露', month:10, day:8 }, { name:'霜降', month:10, day:23 },
        { name:'立冬', month:11, day:7 }, { name:'小雪', month:11, day:22 },
        { name:'大雪', month:12, day:7 }, { name:'冬至', month:12, day:22 }
      ];

      // 节气角度映射
      var termAngles = {
        '立春':150,'雨水':165,'惊蛰':180,'春分':195,'清明':210,'谷雨':225,
        '立夏':240,'小满':255,'芒种':270,'夏至':285,'小暑':300,'大暑':315,
        '立秋':330,'处暑':345,'白露':0,'秋分':15,'寒露':30,'霜降':45,
        '立冬':60,'小雪':75,'大雪':90,'冬至':105,'小寒':120,'大寒':135
      };

      // 地支时辰映射
      var hourBranches = [
        { name:'子时', start:23, end:1, angle:90, meridian:'足少阳胆经' },
        { name:'丑时', start:1, end:3, angle:120, meridian:'足厥阴肝经' },
        { name:'寅时', start:3, end:5, angle:150, meridian:'手太阴肺经' },
        { name:'卯时', start:5, end:7, angle:180, meridian:'手阳明大肠经' },
        { name:'辰时', start:7, end:9, angle:210, meridian:'足阳明胃经' },
        { name:'巳时', start:9, end:11, angle:240, meridian:'足太阴脾经' },
        { name:'午时', start:11, end:13, angle:270, meridian:'手少阴心经' },
        { name:'未时', start:13, end:15, angle:300, meridian:'手太阳小肠经' },
        { name:'申时', start:15, end:17, angle:330, meridian:'足太阳膀胱经' },
        { name:'酉时', start:17, end:19, angle:0, meridian:'足少阴肾经' },
        { name:'戌时', start:19, end:21, angle:30, meridian:'手厥阴心包经' },
        { name:'亥时', start:21, end:23, angle:60, meridian:'手少阳三焦经' }
      ];

      // 月份角度映射（农历月近似对应）
      var monthAngles = {
        1:150, 2:180, 3:210, 4:240, 5:270, 6:300,
        7:330, 8:0, 9:30, 10:60, 11:90, 12:120
      };
      var monthNames = ['','正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'];

      function getCurrentTerm() {
        var now = new Date();
        var m = now.getMonth() + 1, d = now.getDate();
        var current = solarTerms[0];
        for (var i = solarTerms.length - 1; i >= 0; i--) {
          if (m > solarTerms[i].month || (m === solarTerms[i].month && d >= solarTerms[i].day)) {
            current = solarTerms[i];
            break;
          }
        }
        return current;
      }

      function getCurrentBranch(hour) {
        for (var i = 0; i < hourBranches.length; i++) {
          var b = hourBranches[i];
          if (b.start > b.end) { // 子时 23-1
            if (hour >= b.start || hour < b.end) return b;
          } else {
            if (hour >= b.start && hour < b.end) return b;
          }
        }
        return hourBranches[0];
      }

      function getLunarMonth() {
        // 简化：用公历月近似（实际农历需要查表，这里用近似值）
        var now = new Date();
        var m = now.getMonth() + 1;
        // 粗略近似：公历月 ≈ 农历月（误差1个月内）
        return m;
      }

      function update() {
        var now = new Date();
        var hour = now.getHours();
        var term = getCurrentTerm();
        var branch = getCurrentBranch(hour);
        var lunarM = getLunarMonth();
        var termAngle = termAngles[term.name] || 0;
        var branchAngle = branch.angle;
        var monthAngle = monthAngles[lunarM] || 0;

        // 绘制指示线（从中心到外圈，细线+发光点）
        var tRad = termAngle * rad;
        nowLine.setAttribute('x1', (CX + 60 * Math.cos(tRad)).toFixed(2));
        nowLine.setAttribute('y1', (CY + 60 * Math.sin(tRad)).toFixed(2));
        nowLine.setAttribute('x2', (CX + (R_MAX + 10) * Math.cos(tRad)).toFixed(2));
        nowLine.setAttribute('y2', (CY + (R_MAX + 10) * Math.sin(tRad)).toFixed(2));
        nowLine.setAttribute('opacity', '0.4');
        nowLine.setAttribute('stroke-width', '0.8');

        // 内圈指示点（节气层位置）
        nowDot.setAttribute('cx', (CX + 690 * Math.cos(tRad)).toFixed(2));
        nowDot.setAttribute('cy', (CY + 690 * Math.sin(tRad)).toFixed(2));
        nowDot.setAttribute('opacity', '0.9');
        nowDot.setAttribute('r', '4');

        // 外圈指示点（经络层外侧）
        if (nowDotOuter) {
          nowDotOuter.setAttribute('cx', (CX + (R_MAX + 5) * Math.cos(tRad)).toFixed(2));
          nowDotOuter.setAttribute('cy', (CY + (R_MAX + 5) * Math.sin(tRad)).toFixed(2));
          nowDotOuter.setAttribute('opacity', '0.6');
        }

        // 高亮当前节气文字
        var allTexts = svgEl.querySelectorAll('text');
        for (var i = 0; i < allTexts.length; i++) {
          allTexts[i].classList.remove('wx-now-text');
          if (allTexts[i].textContent === term.name) {
            allTexts[i].classList.add('wx-now-text');
          }
        }

        // 更新信息栏
        var dateStr = now.getFullYear() + '年' + (now.getMonth()+1) + '月' + now.getDate() + '日';
        var timeStr = (hour < 10 ? '0' : '') + hour + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
        nowBar.innerHTML =
          '<span style="color:rgba(255,255,255,0.5)">📅 ' + dateStr + ' ' + timeStr + '</span>' +
          '<span style="color:#4cd964">🌿 节气: ' + term.name + '</span>' +
          '<span style="color:#5ac8fa">🕐 时辰: ' + branch.name + ' (' + branch.meridian + ')</span>' +
          '<span style="color:#ffcc00">📅 农历: ' + monthNames[lunarM] + '</span>';
      }

      update();
      // 每分钟更新一次
      setInterval(update, 60000);
    })();
  }

  /* ==========================================================================
   * 十、主渲染函数
   * ========================================================================== */

  function render(container) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;

    // 注入样式
    var styleId = 'tianji-module-style';
    if (!document.getElementById(styleId)) {
      var style = document.createElement('style');
      style.id = styleId;
      style.textContent = getStyles();
      document.head.appendChild(style);
    }

    // 构建 HTML
    var html = '';
    html += '<div class="tj-root">';

    // 头部
    html += '<div class="tj-header">';
    html += '  <h2 class="tj-title">天 纪</h2>';
    html += '  <p class="tj-subtitle">倪海厦天纪课程 · 紫微斗数 · 易经 · 风水</p>';
    html += '</div>';

    // Tab 导航
    html += '<div class="tj-tabs">';
    html += '  <button class="tj-tab active" data-tab="ziwei">紫微斗数</button>';
    html += '  <button class="tj-tab" data-tab="wuxing">五行脏腑</button>';
    html += '  <button class="tj-tab" data-tab="yijing">易经</button>';
    html += '  <button class="tj-tab" data-tab="fengshui">风水</button>';
    html += '  <button class="tj-tab" data-tab="course">课程导航</button>';
    html += '</div>';

    // 面板
    html += '<div class="tj-panel active" id="tj-panel-ziwei">';
    html += buildZiweiPanel();
    html += '</div>';

    html += '<div class="tj-panel" id="tj-panel-wuxing">';
    html += buildWuxingPanel();
    html += '</div>';

    html += '<div class="tj-panel" id="tj-panel-yijing">';
    html += buildYijingPanel();
    html += '</div>';

    html += '<div class="tj-panel" id="tj-panel-fengshui">';
    html += buildFengshuiPanel();
    html += '</div>';

    html += '<div class="tj-panel" id="tj-panel-course">';
    html += buildCoursePanel();
    html += '</div>';

    html += '</div>'; // .tj-root

    el.innerHTML = html;

    // 绑定事件
    bindEvents(el);
  }

  /* ==========================================================================
   * 十一、暴露接口
   * ========================================================================== */

  window.TianJi = {
    render: render,
    // 数据常量
    PALACES: PALACES,
    MAJOR_STARS: MAJOR_STARS,
    BAGUA: BAGUA,
    HEXAGRAMS: HEXAGRAMS,
    BAZHAI: BAZHAI,
    MOUNTAINS_24: MOUNTAINS_24,
    XUANKONG: XUANKONG,
    NIHAISHA_FENGSHUI: NIHAISHA_FENGSHUI,
    COURSE_OUTLINE: COURSE_OUTLINE,
    NI_INSIGHTS: NI_INSIGHTS,
    // 辅助函数
    calcMingGong: calcMingGong,
    calcWuxingJu: calcWuxingJu,
    calcStarDistribution: calcStarDistribution,
    searchHexagrams: searchHexagrams
  };

})();
