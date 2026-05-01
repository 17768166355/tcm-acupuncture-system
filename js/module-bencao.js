/**
 * ============================================================================
 * 神农本草经中药库模块
 * ============================================================================
 * module-bencao.js
 *
 * 功能概述:
 *   1. 基于《神农本草经》原文分类（上品/中品/下品）的中药数据库
 *   2. 上品120味、中品79味、下品32味，共231味中药
 *   3. 提供查询、筛选、搜索、渲染等核心功能
 *   4. 深色主题卡片式布局，支持Tab切换与详情面板
 *
 * 全局接口: window.ShenNongBenCao
 * ============================================================================
 */

;(function (global) {
  'use strict';

  /* =========================================================================
   * 中药数据库 - 基于《神农本草经》原文
   * ========================================================================= */

  var HERB_DATA = [
    // ===================== 上品（120味）=====================
    { id: 'bc-001', name: '丹沙', pinyin: 'Dān Shā', alias: ['朱砂', '辰砂'], pinLei: '上品', nature: '微寒', flavor: ['甘'], meridian: ['心'], toxicity: '无毒', effects: ['养精神', '安魂魄', '益气', '明目'], indications: '身体五脏百病，养精神，安魂魄，益气明目', dosage: '0.1-0.5g', usage: '入丸散服，不宜入煎剂', classicText: '味甘，微寒。主身体五脏百病，养精神，安魂魄，益气，明目，通血脉，止烦满，消渴，益精神，悦泽人面。久服轻身不老，能化汞。', compatibility: ['配磁石镇惊安神', '配黄连清心泻火'], caution: '内服不宜过量，不可持续服用。忌火煅。', plantSource: '硫化汞矿石（辰砂）', usedPart: '矿石', habitat: '贵州、湖南、四川', image: 'images/bencao/dansha.png' },
    { id: 'bc-002', name: '云母', pinyin: 'Yún Mǔ', alias: ['云珠', '云华'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肺', '脾'], toxicity: '无毒', effects: ['安神', '下气', '坚肌', '续绝'], indications: '身皮死肌，中风寒热，安神定志', dosage: '9-15g', usage: '煎服或入丸散', classicText: '味甘，平。主身皮死肌，中风寒热，如在车船上，除邪气，安五脏，益子精，明目，久服轻身延年。', compatibility: ['配龙骨安神定志'], caution: '阴虚火旺者慎用。', plantSource: '硅酸盐矿物云母族', usedPart: '矿石', habitat: '内蒙古、新疆、四川', image: 'images/bencao/yunmu.png' },
    { id: 'bc-003', name: '玉泉', pinyin: 'Yù Quán', alias: ['玉札', '玉膏'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['胃', '肺'], toxicity: '无毒', effects: ['润心肺', '除胃热', '明目', '轻身'], indications: '五脏百病，柔筋强骨，安魂魄', dosage: '适量', usage: '研末服或含化', classicText: '味甘，平。主五脏百病，柔筋强骨，安魂魄，长肌肉，益气，久服耐寒暑，不饥渴，不老神仙。', compatibility: ['配石膏清胃热'], caution: '脾胃虚寒者慎用。', plantSource: '软玉矿物（角闪石族矿物）', usedPart: '矿石', habitat: '新疆、陕西、河南', image: 'images/bencao/yuquan.png' },
    { id: 'bc-004', name: '石钟乳', pinyin: 'Shí Zhōng Rǔ', alias: ['钟乳', '公乳'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['胃', '肾'], toxicity: '无毒', effects: ['益气', '补虚', '下乳汁', '明目'], indications: '咳逆上气，明目益精，安五脏', dosage: '3-9g', usage: '煎服或入丸散', classicText: '味甘，温。主咳逆上气，明目益精，安五脏，通百节，利九窍，下乳汁。', compatibility: ['配人参益气补虚'], caution: '阴虚火旺者不宜。', plantSource: '碳酸盐类矿物钟乳石（方解石）', usedPart: '矿石', habitat: '广西、广东、贵州', image: 'images/bencao/shizhongru.png' },
    { id: 'bc-005', name: '矾石', pinyin: 'Fán Shí', alias: ['白矾', '明矾'], pinLei: '上品', nature: '寒', flavor: ['酸'], meridian: ['脾', '肺'], toxicity: '无毒', effects: ['清热消痰', '止血止泻', '解毒杀虫'], indications: '寒热泄痢，白沃阴蚀，恶疮疥癣', dosage: '0.6-1.5g', usage: '入丸散服', classicText: '味酸，寒。主寒热泄痢，白沃阴蚀，恶疮疥癣，目痛，坚骨齿。', compatibility: ['配半夏化痰散结'], caution: '体虚胃弱者不宜多服。', plantSource: '硫酸盐类矿物明矾石', usedPart: '矿石', habitat: '安徽、浙江、福建', image: 'images/bencao/fanshi.png' },
    { id: 'bc-006', name: '硝石', pinyin: 'Xiāo Shí', alias: ['芒硝', '朴硝'], pinLei: '上品', nature: '寒', flavor: ['苦'], meridian: ['胃', '大肠'], toxicity: '无毒', effects: ['荡涤肠胃', '推陈致新', '清热泻火'], indications: '五脏积热，胃胀闭，涤去蓄结饮食', dosage: '3-12g', usage: '冲入药汁内或开水溶化后服', classicText: '味苦，寒。主五脏积热，胃胀闭，涤去蓄结饮食，推陈致新，除邪气。', compatibility: ['配大黄通腑泻热'], caution: '孕妇禁用，脾胃虚寒者慎用。', plantSource: '硝酸盐类矿物硝石', usedPart: '矿石', habitat: '山东、江苏、湖南', image: 'images/bencao/xiaoshi.png' },
    { id: 'bc-007', name: '滑石', pinyin: 'Huá Shí', alias: ['画石', '液石'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['膀胱', '肺'], toxicity: '无毒', effects: ['利小便', '荡胃中积聚', '清热解暑'], indications: '身热泄澼，女子乳难，癃闭', dosage: '10-15g', usage: '煎服，宜布包', classicText: '味甘，寒。主身热泄澼，女子乳难，癃闭，利小便，荡胃中积聚寒热，益精气。', compatibility: ['配甘草清热利湿'], caution: '脾虚便溏者慎用。', plantSource: '硅酸盐类矿物滑石', usedPart: '矿石', habitat: '山东、辽宁、广西', image: 'images/bencao/huashi.png' },
    { id: 'bc-008', name: '紫石英', pinyin: 'Zǐ Shí Yīng', alias: ['萤石'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['心', '肝'], toxicity: '无毒', effects: ['镇心', '安神', '降逆气', '暖子宫'], indications: '心腹咳逆邪气，补不足，女子风寒', dosage: '9-15g', usage: '打碎先煎', classicText: '味甘，温。主心腹咳逆邪气，补不足，女子风寒在子宫，绝孕十年无子。', compatibility: ['配香附调经暖宫'], caution: '阴虚火旺者慎用。', plantSource: '氟化物类矿物萤石', usedPart: '矿石', habitat: '浙江、江苏、山东', image: 'images/bencao/zishiying.png' },
    { id: 'bc-009', name: '白石英', pinyin: 'Bái Shí Yīng', alias: ['石英'], pinLei: '上品', nature: '微温', flavor: ['甘'], meridian: ['肺', '心', '胃'], toxicity: '无毒', effects: ['益气', '止咳逆', '利小便', '宽胸'], indications: '消渴，阴痿不足，咳逆胸膈间久寒', dosage: '9-15g', usage: '打碎先煎', classicText: '味甘，微温。主消渴，阴痿不足，咳逆，胸膈间久寒，益气，除风湿痹。', compatibility: ['配紫石英温肺益气'], caution: '阴虚有热者慎用。', plantSource: '氧化物类矿物石英', usedPart: '矿石', habitat: '江苏、广东、河北', image: 'images/bencao/baishiying.png' },
    { id: 'bc-010', name: '赤石脂', pinyin: 'Chì Shí Zhī', alias: ['红高岭'], pinLei: '上品', nature: '温', flavor: ['甘', '酸'], meridian: ['大肠', '胃'], toxicity: '无毒', effects: ['涩肠', '止血', '收湿', '生肌'], indications: '泄痢肠澼，便脓血，阴蚀下血赤白', dosage: '9-12g', usage: '煎服或入丸散', classicText: '味甘，酸，温。主黄疸，泄痢肠澼，脓血阴蚀，下血赤白，邪气痈肿疽痔恶疮头疡疥瘙。', compatibility: ['配禹余粮涩肠止泻'], caution: '湿热积滞者忌用。', plantSource: '硅酸盐类矿物多水高岭石', usedPart: '矿石', habitat: '福建、山东、河南', image: 'images/bencao/chishizhi.png' },
    { id: 'bc-011', name: '禹余粮', pinyin: 'Yǔ Yú Liáng', alias: ['太一余粮'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['胃', '大肠'], toxicity: '无毒', effects: ['涩肠', '止血', '止泻'], indications: '咳逆，下利赤白，血闭癥瘕', dosage: '9-15g', usage: '打碎先煎', classicText: '味甘，寒。主咳逆，下利赤白，血闭癥瘕，大热，炼饵服之不饥，轻身延年。', compatibility: ['配赤石脂涩肠固脱'], caution: '实热证忌用。', plantSource: '氢氧化物类矿物褐铁矿', usedPart: '矿石', habitat: '浙江、广东、河南', image: 'images/bencao/yuyuliang.png' },
    { id: 'bc-012', name: '青石脂', pinyin: 'Qīng Shí Zhī', alias: [], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝'], toxicity: '无毒', effects: ['养肝气', '明目', '补髓'], indications: '养肝气，明目，利道', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主养肝气，明目，利道。', compatibility: ['配菊花养肝明目'], caution: '无特殊记载。', plantSource: '硅酸盐类矿物（青色高岭石）', usedPart: '矿石', habitat: '山东、河南', image: 'images/bencao/qingshizhi.png' },
    { id: 'bc-013', name: '黄石脂', pinyin: 'Huáng Shí Zhī', alias: [], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['脾'], toxicity: '无毒', effects: ['养脾气', '调中', '益气'], indications: '养脾气，安五脏，调中', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主养脾气，安五脏，调中。', compatibility: ['配白术健脾益气'], caution: '无特殊记载。', plantSource: '硅酸盐类矿物（黄色高岭石）', usedPart: '矿石', habitat: '山东、河南', image: 'images/bencao/huangshizhi.png' },
    { id: 'bc-014', name: '白石脂', pinyin: 'Bái Shí Zhī', alias: ['白陶土'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肺', '大肠'], toxicity: '无毒', effects: ['养肺气', '厚肠', '止泻'], indications: '养肺气，厚肠，补骨髓', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主养肺气，厚肠，补骨髓。', compatibility: ['配五味子敛肺止咳'], caution: '实邪者忌用。', plantSource: '硅酸盐类矿物（白色高岭石）', usedPart: '矿石', habitat: '福建、山东', image: 'images/bencao/baishizhi.png' },
    { id: 'bc-015', name: '黑石脂', pinyin: 'Hēi Shí Zhī', alias: [], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肾'], toxicity: '无毒', effects: ['养肾气', '强阴', '固精'], indications: '养肾气，强阴，主阴蚀', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主养肾气，强阴，主阴蚀。', compatibility: ['配菟丝子补肾固精'], caution: '无特殊记载。', plantSource: '硅酸盐类矿物（黑色高岭石）', usedPart: '矿石', habitat: '山东、河南', image: 'images/bencao/heishizhi.png' },
    { id: 'bc-016', name: '太一余粮', pinyin: 'Tài Yī Yú Liáng', alias: ['石中黄子'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['胃', '肾'], toxicity: '无毒', effects: ['益气', '耐寒暑', '不饥'], indications: '咳逆上气，癥瘕血闭', dosage: '9-15g', usage: '打碎先煎', classicText: '味甘，平。主咳逆上气，癥瘕血闭漏下，除邪气。久服耐寒暑，不饥，轻身飞行千里神仙。', compatibility: ['配人参益气补虚'], caution: '无特殊记载。', plantSource: '氢氧化物类矿物褐铁矿', usedPart: '矿石', habitat: '浙江、河南', image: 'images/bencao/taiyiyuliang.png' },
    { id: 'bc-017', name: '甘草', pinyin: 'Gān Cǎo', alias: ['国老', '蜜草'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['心', '肺', '脾', '胃'], toxicity: '无毒', effects: ['补脾益气', '清热解毒', '祛痰止咳', '缓急止痛'], indications: '五脏六腑寒热邪气，坚筋骨，长肌肉，倍力', dosage: '2-10g', usage: '生用泻火解毒，炙用补脾和中', classicText: '味甘，平。主五脏六腑寒热邪气，坚筋骨，长肌肉，倍力，金疮尰，解毒。久服轻身延年。', compatibility: ['配白术补气健脾', '配芍药缓急止痛'], caution: '反大戟、芫花、甘遂、海藻。湿盛胀满者不宜。', plantSource: '豆科植物甘草 Glycyrrhiza uralensis', usedPart: '根及根茎', habitat: '内蒙古、甘肃、新疆', image: 'images/bencao/gancao.png' },
    { id: 'bc-018', name: '人参', pinyin: 'Rén Shēn', alias: ['棒槌', '鬼盖'], pinLei: '上品', nature: '微寒', flavor: ['甘', '微苦'], meridian: ['脾', '肺', '心', '肾'], toxicity: '无毒', effects: ['大补元气', '复脉固脱', '补脾益肺', '生津安神'], indications: '补五脏，安精神，定魂魄，止惊悸', dosage: '3-9g', usage: '另煎兑服', classicText: '味甘，微寒。主补五脏，安精神，定魂魄，止惊悸，除邪气，明目，开心益智。久服轻身延年。', compatibility: ['配附子益气回阳', '配白术补气健脾'], caution: '不宜与藜芦同用。实热证忌用。', plantSource: '五加科植物人参 Panax ginseng', usedPart: '根', habitat: '吉林、辽宁、黑龙江', image: 'images/bencao/renshen.png' },
    { id: 'bc-019', name: '黄芪', pinyin: 'Huáng Qí', alias: ['绵芪', '箭芪'], pinLei: '上品', nature: '微温', flavor: ['甘'], meridian: ['脾', '肺'], toxicity: '无毒', effects: ['补气升阳', '固表止汗', '利水消肿', '托毒生肌'], indications: '痈疽久败疮，排脓止痛，大风癞疾', dosage: '9-30g', usage: '蜜炙补气，生用固表', classicText: '味甘，微温。主痈疽久败疮，排脓止痛，大风癞疾，五痔鼠瘘，补虚，小儿百病。', compatibility: ['配白术补气健脾', '配防风固表止汗'], caution: '表实邪盛、气滞湿阻、食积内停者忌用。', plantSource: '豆科植物蒙古黄芪 Astragalus membranaceus var. mongholicus', usedPart: '根', habitat: '内蒙古、山西、甘肃', image: 'images/bencao/huangqi.png' },
    { id: 'bc-020', name: '白术', pinyin: 'Bái Zhú', alias: ['山蓟', '冬白术'], pinLei: '上品', nature: '温', flavor: ['苦', '甘'], meridian: ['脾', '胃'], toxicity: '无毒', effects: ['健脾益气', '燥湿利水', '止汗', '安胎'], indications: '风寒湿痹，死肌痉疸，止汗除热消食', dosage: '6-12g', usage: '土炒健脾，生用燥湿', classicText: '味苦，温。主风寒湿痹，死肌痉疸，止汗，除热，消食，作煎饵。久服轻身延年不饥。', compatibility: ['配人参补气健脾', '配茯苓健脾利湿'], caution: '阴虚燥渴、气滞胀满者忌用。', plantSource: '菊科植物白术 Atractylodes macrocephala', usedPart: '根茎', habitat: '浙江、安徽、湖南', image: 'images/bencao/baizhu.png' },
    { id: 'bc-021', name: '薯蓣', pinyin: 'Shǔ Yù', alias: ['山药', '淮山'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['脾', '肺', '肾'], toxicity: '无毒', effects: ['补脾养胃', '生津益肺', '补肾涩精'], indications: '伤中补虚，除寒热邪气，补中益气力', dosage: '15-30g', usage: '煎服或入丸散', classicText: '味甘，温。主伤中，补虚，羸瘦，除寒热邪气，补中益气力，长肌肉。久服耳目聪明，不饥延年。', compatibility: ['配白术健脾益气', '配熟地补肾填精'], caution: '湿盛中满者慎用。', plantSource: '薯蓣科植物薯蓣 Dioscorea opposita', usedPart: '根茎', habitat: '河南、山西、湖南', image: 'images/bencao/shuyu.png' },
    { id: 'bc-022', name: '当归', pinyin: 'Dāng Guī', alias: ['干归', '秦归'], pinLei: '上品', nature: '温', flavor: ['甘', '辛'], meridian: ['肝', '心', '脾'], toxicity: '无毒', effects: ['补血活血', '调经止痛', '润肠通便'], indications: '咳逆上气，温疟寒热洗洗在皮肤中', dosage: '6-12g', usage: '酒制活血，生用补血', classicText: '味甘，温。主咳逆上气，温疟寒热洗洗在皮肤中，妇人漏下绝子，诸恶疮疡金疮，煮饮之。', compatibility: ['配黄芪补血活血', '配川芎活血调经'], caution: '湿盛中满、大便溏泄者忌用。', plantSource: '伞形科植物当归 Angelica sinensis', usedPart: '根', habitat: '甘肃、云南、四川', image: 'images/bencao/danggui.png' },
    { id: 'bc-023', name: '地黄', pinyin: 'Dì Huáng', alias: ['生地', '干地黄'], pinLei: '上品', nature: '寒', flavor: ['甘', '苦'], meridian: ['心', '肝', '肾'], toxicity: '无毒', effects: ['清热凉血', '养阴生津'], indications: '折跌绝筋，伤中，逐血痹，填骨髓', dosage: '10-30g', usage: '鲜用清热凉血，干用养阴', classicText: '味甘，寒。主折跌绝筋，伤中，逐血痹，填骨髓，长肌肉，作汤除寒热积聚，除痹。久服轻身不老。', compatibility: ['配玄参养阴清热', '配麦冬滋阴生津'], caution: '脾虚便溏者不宜。', plantSource: '玄参科植物地黄 Rehmannia glutinosa', usedPart: '根茎', habitat: '河南、山西、山东', image: 'images/bencao/dihuang.png' },
    { id: 'bc-024', name: '天门冬', pinyin: 'Tiān Mén Dōng', alias: ['天冬', '大当门根'], pinLei: '上品', nature: '寒', flavor: ['苦', '甘'], meridian: ['肺', '肾'], toxicity: '无毒', effects: ['养阴润燥', '清肺生津'], indications: '诸暴风湿偏痹，强骨髓', dosage: '6-12g', usage: '煎服或熬膏', classicText: '味苦，平。主诸暴风湿偏痹，强骨髓，杀三虫，去伏尸。久服轻身益气延年。', compatibility: ['配麦冬养阴润肺', '配熟地滋阴补肾'], caution: '虚寒泄泻者忌用。', plantSource: '百合科植物天门冬 Asparagus cochinchinensis', usedPart: '块根', habitat: '贵州、四川、广西', image: 'images/bencao/tianmendong.png' },
    { id: 'bc-025', name: '麦门冬', pinyin: 'Mài Mén Dōng', alias: ['麦冬', '沿阶草'], pinLei: '上品', nature: '微寒', flavor: ['甘', '微苦'], meridian: ['心', '肺', '胃'], toxicity: '无毒', effects: ['养阴生津', '润肺清心'], indications: '心腹结气，伤中伤饱，胃络脉绝', dosage: '6-12g', usage: '煎服', classicText: '味甘，平。主心腹结气，伤中伤饱，胃络脉绝，羸瘦短气。久服轻身不老不饥。', compatibility: ['配半夏降逆止呕', '配五味子敛肺止咳'], caution: '风寒感冒、痰湿咳嗽者忌用。', plantSource: '百合科植物麦冬 Ophiopogon japonicus', usedPart: '块根', habitat: '浙江、四川、江苏', image: 'images/bencao/maimendong.png' },
    { id: 'bc-026', name: '细辛', pinyin: 'Xì Xīn', alias: ['小辛', '少辛'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['肺', '肾'], toxicity: '无毒', effects: ['祛风散寒', '通窍止痛', '温肺化饮'], indications: '咳逆上气，头痛脑动，百节拘挛', dosage: '1-3g', usage: '煎服，入丸散0.5-1g', classicText: '味辛，温。主咳逆上气，头痛脑动，百节拘挛，风湿痹痛，死肌。久服明目，利九窍，轻身长年。', compatibility: ['配麻黄散寒解表', '配附子温经止痛'], caution: '气虚多汗、阴虚头痛者忌用。反藜芦。用量不宜过大。', plantSource: '马兜铃科植物北细辛 Asarum heterotropoides var. mandshuricum', usedPart: '全草', habitat: '辽宁、吉林、黑龙江', image: 'images/bencao/xixin.png' },
    { id: 'bc-027', name: '柴胡', pinyin: 'Chái Hú', alias: ['地熏', '山菜'], pinLei: '上品', nature: '微寒', flavor: ['苦', '辛'], meridian: ['肝', '胆', '肺'], toxicity: '无毒', effects: ['和解表里', '疏肝升阳'], indications: '心腹肠胃中结气，饮食积聚，寒热邪气', dosage: '3-10g', usage: '醋炙疏肝，生用解表', classicText: '味苦，平。主心腹肠胃中结气，饮食积聚，寒热邪气，推陈致新。久服轻身明目益精。', compatibility: ['配黄芩和解少阳', '配白芍疏肝解郁'], caution: '真阴亏损、肝阳上亢者忌用。', plantSource: '伞形科植物柴胡 Bupleurum chinense', usedPart: '根', habitat: '河北、河南、辽宁', image: 'images/bencao/chaihu.png' },
    { id: 'bc-028', name: '黄连', pinyin: 'Huáng Lián', alias: ['王连', '支连'], pinLei: '上品', nature: '寒', flavor: ['苦'], meridian: ['心', '脾', '胃', '肝', '胆', '大肠'], toxicity: '无毒', effects: ['清热燥湿', '泻火解毒'], indications: '热气目痛眦伤泣出，明目，肠澼腹痛下利', dosage: '2-5g', usage: '煎服或入丸散', classicText: '味苦，寒。主热气目痛眦伤泣出，明目，肠澼腹痛下利，妇人阴中肿痛。久服令人不忘。', compatibility: ['配黄芩清热燥湿', '配木香行气止痢'], caution: '脾胃虚寒者忌用。', plantSource: '毛茛科植物黄连 Coptis chinensis', usedPart: '根茎', habitat: '四川、云南、湖北', image: 'images/bencao/huanglian.png' },
    { id: 'bc-029', name: '防风', pinyin: 'Fáng Fēng', alias: ['屏风', '铜芸'], pinLei: '上品', nature: '温', flavor: ['甘', '辛'], meridian: ['膀胱', '肝', '脾'], toxicity: '无毒', effects: ['祛风解表', '胜湿止痛', '止痉'], indications: '大风头眩痛，恶风风邪，目盲无所见', dosage: '5-10g', usage: '煎服', classicText: '味甘，温。主大风头眩痛，恶风风邪，目盲无所见，风行周身，骨节疼痛。久服轻身。', compatibility: ['配黄芪固表止汗', '配白术祛风除湿'], caution: '阴虚血亏者慎用。', plantSource: '伞形科植物防风 Saposhnikovia divaricata', usedPart: '根', habitat: '黑龙江、吉林、辽宁', image: 'images/bencao/fangfeng.png' },
    { id: 'bc-030', name: '芍药', pinyin: 'Sháo Yào', alias: ['白芍', '金芍药'], pinLei: '上品', nature: '平', flavor: ['苦', '酸'], meridian: ['肝', '脾'], toxicity: '无毒', effects: ['平肝止痛', '养血调经', '敛阴止汗'], indications: '邪气腹痛，除血痹，破坚积寒热', dosage: '6-15g', usage: '酒炙调经，生用养血', classicText: '味苦，平。主邪气腹痛，除血痹，破坚积寒热，疝瘕，止痛，利小便，益气。', compatibility: ['配甘草缓急止痛', '配当归养血调经'], caution: '虚寒腹痛者不宜。反藜芦。', plantSource: '毛茛科植物芍药 Paeonia lactiflora', usedPart: '根', habitat: '浙江、安徽、四川', image: 'images/bencao/shaoyao.png' },
    { id: 'bc-031', name: '芎䓖', pinyin: 'Xiōng Qióng', alias: ['川芎', '小叶川芎'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['肝', '胆', '心包'], toxicity: '无毒', effects: ['活血行气', '祛风止痛'], indications: '中风入脑头痛，寒痹筋挛缓急', dosage: '3-10g', usage: '煎服', classicText: '味辛，温。主中风入脑头痛，寒痹筋挛缓急，金疮，妇人血闭无子。', compatibility: ['配当归活血调经', '配白芷祛风止痛'], caution: '阴虚火旺、月经过多者忌用。', plantSource: '伞形科植物川芎 Ligusticum chuanxiong', usedPart: '根茎', habitat: '四川、云南、贵州', image: 'images/bencao/xiongqiong.png' },
    { id: 'bc-032', name: '独活', pinyin: 'Dú Huó', alias: ['独摇草', '长生草'], pinLei: '上品', nature: '平', flavor: ['苦', '甘'], meridian: ['肾', '膀胱'], toxicity: '无毒', effects: ['祛风除湿', '通痹止痛'], indications: '风寒所击，金疮止痛，奔豚痫痓', dosage: '3-10g', usage: '煎服', classicText: '味苦，平。主风寒所击，金疮止痛，奔豚痫痓，女子疝瘕。久服轻身耐老。', compatibility: ['配桑寄生祛风除湿'], caution: '阴虚血燥者慎用。', plantSource: '伞形科植物重齿毛当归 Angelica pubescens var. biserrata', usedPart: '根', habitat: '湖北、四川、浙江', image: 'images/bencao/duhuo.png' },
    { id: 'bc-033', name: '升麻', pinyin: 'Shēng Má', alias: ['周麻', '鬼脸升麻'], pinLei: '上品', nature: '平', flavor: ['甘', '苦'], meridian: ['肺', '脾', '胃', '大肠'], toxicity: '无毒', effects: ['发表透疹', '清热解毒', '升举阳气'], indications: '解百毒，辟温疾障邪，中恶腹痛', dosage: '3-10g', usage: '蜜炙升阳，生用解毒', classicText: '味甘，平。主解百毒，杀百老物殃鬼，辟温疾障邪毒蛊。久服不夭。', compatibility: ['配柴胡升阳举陷', '配黄芪益气升提'], caution: '阴虚阳浮、喘满气逆者忌用。', plantSource: '毛茛科植物大三叶升麻 Cimicifuga heracleifolia', usedPart: '根茎', habitat: '黑龙江、吉林、辽宁', image: 'images/bencao/shengma.png' },
    { id: 'bc-034', name: '菊花', pinyin: 'Jú Huā', alias: ['甘菊', '杭菊'], pinLei: '上品', nature: '平', flavor: ['苦', '甘'], meridian: ['肺', '肝'], toxicity: '无毒', effects: ['疏散风热', '平肝明目', '清热解毒'], indications: '风头眩肿痛，目欲脱泪出，皮肤死肌', dosage: '5-10g', usage: '煎服或泡茶', classicText: '味苦，平。主风头眩肿痛，目欲脱泪出，皮肤死肌，恶风湿痹。久服利血气，轻身耐老延年。', compatibility: ['配枸杞子养肝明目', '配决明子清肝明目'], caution: '气虚胃寒、食少泄泻者慎用。', plantSource: '菊科植物菊花 Chrysanthemum morifolium', usedPart: '头状花序', habitat: '浙江、安徽、河南', image: 'images/bencao/juhua.png' },
    { id: 'bc-035', name: '蓍实', pinyin: 'Shī Shí', alias: ['蓍草子'], pinLei: '上品', nature: '平', flavor: ['苦'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['益气', '充肌肤', '明目', '聪慧先知'], indications: '益气，充肌肤，明目，聪慧先知', dosage: '适量', usage: '入丸散', classicText: '味苦，平。主益气，充肌肤，明目，聪慧先知。久服不饥不老轻身。', compatibility: ['配人参益气补虚'], caution: '无特殊记载。', plantSource: '菊科植物蓍草 Achillea alpina', usedPart: '果实', habitat: '东北、华北、西北', image: 'images/bencao/shishi.png' },
    { id: 'bc-036', name: '防己', pinyin: 'Fáng Jǐ', alias: ['汉防己', '粉防己'], pinLei: '上品', nature: '寒', flavor: ['苦', '辛'], meridian: ['膀胱', '肺'], toxicity: '无毒', effects: ['祛风止痛', '利水消肿'], indications: '风寒温疟，热气诸痫，除邪利大小便', dosage: '5-10g', usage: '煎服', classicText: '味辛，平。主风寒温疟，热气诸痫，除邪，利大小便。', compatibility: ['配黄芪益气利水', '配白术健脾利湿'], caution: '食欲不振及阴虚无湿热者忌用。', plantSource: '防己科植物粉防己 Stephania tetrandra', usedPart: '根', habitat: '浙江、安徽、江西', image: 'images/bencao/fangji.png' },
    { id: 'bc-037', name: '牛膝', pinyin: 'Niú Xī', alias: ['怀牛膝', '百倍'], pinLei: '上品', nature: '平', flavor: ['苦', '酸'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['补肝肾', '强筋骨', '逐瘀通经', '引血下行'], indications: '寒湿痿痹，四肢拘挛，膝痛不可屈伸', dosage: '6-15g', usage: '酒制补肝肾，生用活血通经', classicText: '味苦，酸，平。主寒湿痿痹，四肢拘挛，膝痛不可屈伸，逐血气，伤热火烂，堕胎。久服轻身耐老。', compatibility: ['配熟地补肝肾强筋骨', '配当归活血通经'], caution: '孕妇及月经过多者忌用。', plantSource: '苋科植物牛膝（怀牛膝）Achyranthes bidentata', usedPart: '根', habitat: '河南、河北、山西', image: 'images/bencao/niuxi.png' },
    { id: 'bc-038', name: '杜仲', pinyin: 'Dù Zhòng', alias: ['丝连皮', '玉丝皮'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['补肝肾', '强筋骨', '安胎'], indications: '腰脊痛，补中益精气，坚筋骨', dosage: '6-10g', usage: '盐水炒用', classicText: '味辛，平。主腰脊痛，补中益精气，坚筋骨，强志，除阴下痒湿，小便余沥。久服轻身耐老。', compatibility: ['配续断补肝肾安胎', '配牛膝强筋骨'], caution: '阴虚火旺者慎用。', plantSource: '杜仲科植物杜仲 Eucommia ulmoides', usedPart: '树皮', habitat: '贵州、四川、湖北', image: 'images/bencao/duzhong.png' },
    { id: 'bc-039', name: '干地黄', pinyin: 'Gān Dì Huáng', alias: ['生地黄', '干生地'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['心', '肝', '肾'], toxicity: '无毒', effects: ['清热凉血', '养阴生津'], indications: '折跌绝筋，逐血痹，填骨髓，长肌肉', dosage: '10-30g', usage: '煎服', classicText: '味甘，寒。主折跌绝筋，伤中，逐血痹，填骨髓，长肌肉，作汤除寒热积聚，除痹。久服轻身不老。', compatibility: ['配玄参清热凉血', '配麦冬养阴生津'], caution: '脾虚便溏者不宜。', plantSource: '玄参科植物地黄 Rehmannia glutinosa', usedPart: '根茎', habitat: '河南、山西、山东', image: 'images/bencao/gandihuang.png' },
    { id: 'bc-040', name: '续断', pinyin: 'Xù Duàn', alias: ['川断', '接骨草'], pinLei: '上品', nature: '微温', flavor: ['苦', '辛'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['补肝肾', '强筋骨', '续折伤', '止崩漏'], indications: '伤寒，补不足，金疮痈伤，折跌续筋骨', dosage: '9-15g', usage: '酒洗用', classicText: '味苦，微温。主伤寒，补不足，金疮痈伤，折跌，续筋骨，妇人乳难。久服益气力。', compatibility: ['配杜仲补肝肾强筋骨', '配当归活血止痛'], caution: '风湿热痹者忌用。', plantSource: '川续断科植物川续断 Dipsacus asper', usedPart: '根', habitat: '四川、湖北、云南', image: 'images/bencao/xuduan.png' },
    { id: 'bc-041', name: '五味子', pinyin: 'Wǔ Wèi Zǐ', alias: ['五味', '玄及'], pinLei: '上品', nature: '温', flavor: ['酸', '甘'], meridian: ['肺', '心', '肾'], toxicity: '无毒', effects: ['收敛固涩', '益气生津', '补肾宁心'], indications: '益气，咳逆上气，劳伤羸瘦，补不足', dosage: '2-6g', usage: '煎服', classicText: '味酸，温。主益气，咳逆上气，劳伤羸瘦，补不足，强阴，益男子精。', compatibility: ['配麦冬敛肺止咳', '配人参益气生津'], caution: '表邪未解、内有实热者忌用。', plantSource: '木兰科植物五味子 Schisandra chinensis', usedPart: '果实', habitat: '辽宁、吉林、黑龙江', image: 'images/bencao/wuweizi.png' },
    { id: 'bc-042', name: '枸杞子', pinyin: 'Gǒu Qǐ Zǐ', alias: ['枸杞红实', '甜菜子'], pinLei: '上品', nature: '寒', flavor: ['苦'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['滋补肝肾', '益精明目'], indications: '主五内邪气，热中消渴，周痹风湿', dosage: '6-12g', usage: '煎服或入丸散', classicText: '味苦，寒。主五内邪气，热中消渴，周痹风湿。下胸胁气，客热头痛，补内伤大劳嘘吸，强阴。久服坚筋骨，轻身不老。', compatibility: ['配菊花养肝明目', '配熟地补肾填精'], caution: '外感实热、脾虚泄泻者忌用。', plantSource: '茄科植物宁夏枸杞 Lycium barbarum', usedPart: '果实', habitat: '宁夏、甘肃、青海', image: 'images/bencao/gouqizi.png' },
    { id: 'bc-043', name: '菟丝子', pinyin: 'Tù Sī Zǐ', alias: ['菟丝实', '吐丝子'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝', '肾', '脾'], toxicity: '无毒', effects: ['滋补肝肾', '固精缩尿', '养肝明目'], indications: '续绝伤，补不足，益气力，肥健', dosage: '6-12g', usage: '盐水炒用', classicText: '味辛，平。主续绝伤，补不足，益气力，肥健，汁去面皯。久服明目，轻身延年。', compatibility: ['配枸杞子补肾明目', '配覆盆子固精缩尿'], caution: '阴虚火旺者慎用。', plantSource: '旋花科植物菟丝子 Cuscuta chinensis', usedPart: '种子', habitat: '江苏、辽宁、吉林', image: 'images/bencao/tusizi.png' },
    { id: 'bc-044', name: '沙参', pinyin: 'Shā Shēn', alias: ['南沙参', '知母'], pinLei: '上品', nature: '微寒', flavor: ['苦'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['养阴清热', '润肺化痰', '益胃生津'], indications: '血积惊气，除寒热，补中益肺气', dosage: '9-15g', usage: '煎服', classicText: '味苦，微寒。主血积惊气，除寒热，补中益肺气。久服利人。', compatibility: ['配麦冬养阴润肺', '配玉竹益胃生津'], caution: '风寒咳嗽者忌用。反藜芦。', plantSource: '桔梗科植物沙参 Adenophora stricta', usedPart: '根', habitat: '安徽、江苏、浙江', image: 'images/bencao/shashen.png' },
    { id: 'bc-045', name: '远志', pinyin: 'Yuǎn Zhì', alias: ['小草', '细叶远志'], pinLei: '上品', nature: '温', flavor: ['苦'], meridian: ['心', '肾', '肺'], toxicity: '无毒', effects: ['安神益智', '祛痰开窍', '消散痈肿'], indications: '咳逆伤中，补不足，除邪气，利九窍', dosage: '3-10g', usage: '甘草水炙用', classicText: '味苦，温。主咳逆伤中，补不足，除邪气，利九窍，益智慧，耳目聪明，不忘，强志倍力。久服轻身不老。', compatibility: ['配石菖蒲开窍益智', '配茯神宁心安神'], caution: '阴虚阳亢者忌用。', plantSource: '远志科植物远志 Polygala tenuifolia', usedPart: '根', habitat: '山西、陕西、河北', image: 'images/bencao/yuanzhi.png' },
    { id: 'bc-046', name: '龙胆', pinyin: 'Lóng Dǎn', alias: ['龙胆草', '胆草'], pinLei: '上品', nature: '寒', flavor: ['苦', '涩'], meridian: ['肝', '胆'], toxicity: '无毒', effects: ['清热燥湿', '泻肝胆火'], indications: '骨间寒热，惊痫邪气，续绝伤', dosage: '3-6g', usage: '煎服', classicText: '味苦，涩。主骨间寒热，惊痫邪气，续绝伤，定五脏，杀蛊毒。久服益智不忘，轻身耐老。', compatibility: ['配黄芩清热泻火', '配柴胡疏肝清热'], caution: '脾胃虚寒者忌用。', plantSource: '龙胆科植物龙胆 Gentiana scabra', usedPart: '根及根茎', habitat: '东北、内蒙古、河北', image: 'images/bencao/longdan.png' },
    { id: 'bc-047', name: '石斛', pinyin: 'Shí Hú', alias: ['林兰', '禁生'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['胃', '肾'], toxicity: '无毒', effects: ['益胃生津', '滋阴清热'], indications: '伤中，除痹下气，补五脏虚劳羸瘦', dosage: '6-12g', usage: '鲜用加倍，煎服', classicText: '味甘，平。主伤中，除痹下气，补五脏虚劳羸瘦，强阴。久服厚肠胃，轻身延年。', compatibility: ['配麦冬养阴生津', '配沙参益胃清热'], caution: '温热病早期不宜。', plantSource: '兰科植物金钗石斛 Dendrobium nobile', usedPart: '茎', habitat: '云南、贵州、广西', image: 'images/bencao/shihu.png' },
    { id: 'bc-048', name: '巴戟天', pinyin: 'Bā Jǐ Tiān', alias: ['巴戟', '鸡肠风'], pinLei: '上品', nature: '微温', flavor: ['辛', '甘'], meridian: ['肾', '肝'], toxicity: '无毒', effects: ['补肾阳', '强筋骨', '祛风湿'], indications: '大风邪气，阴痿不起，强筋骨', dosage: '3-10g', usage: '盐水炒用', classicText: '味辛，微温。主大风邪气，阴痿不起，强筋骨，安五脏，补中增志益气。', compatibility: ['配肉苁蓉补肾壮阳', '配杜仲强筋骨'], caution: '阴虚火旺者忌用。', plantSource: '茜草科植物巴戟天 Morinda officinalis', usedPart: '根', habitat: '广东、广西、福建', image: 'images/bencao/bajitian.png' },
    { id: 'bc-049', name: '肉苁蓉', pinyin: 'Ròu Cōng Róng', alias: ['苁蓉', '地精'], pinLei: '上品', nature: '微温', flavor: ['甘', '咸'], meridian: ['肾', '大肠'], toxicity: '无毒', effects: ['补肾阳', '益精血', '润肠通便'], indications: '五劳七伤，补中除茎中寒热痛', dosage: '6-10g', usage: '酒浸蒸用', classicText: '味甘，微温。主五劳七伤，补中，除茎中寒热痛，养五脏，强阴，益精气，多子，妇人癥瘕。久服轻身。', compatibility: ['配巴戟天补肾壮阳', '配火麻仁润肠通便'], caution: '阴虚火旺、大便溏泄者忌用。', plantSource: '列当科植物肉苁蓉 Cistanche deserticola', usedPart: '肉质茎', habitat: '内蒙古、新疆、甘肃', image: 'images/bencao/roucongrong.png' },
    { id: 'bc-050', name: '石龙刍', pinyin: 'Shí Lóng Chú', alias: ['龙须', '草续断'], pinLei: '上品', nature: '微寒', flavor: ['苦'], meridian: ['心', '膀胱'], toxicity: '无毒', effects: ['利小便', '补虚', '除热'], indications: '心腹邪气，小便不利，淋闭', dosage: '3-9g', usage: '煎服', classicText: '味苦，微寒。主心腹邪气，小便不利，淋闭，风湿，鬼疰。久服补虚羸，轻身耐老。', compatibility: ['配木通利水通淋'], caution: '无特殊记载。', plantSource: '灯心草科植物灯心草 Juncus effusus', usedPart: '茎髓', habitat: '江苏、四川、云南', image: 'images/bencao/shilongchu.png' },
    { id: 'bc-051', name: '蛇床子', pinyin: 'Shé Chuáng Zǐ', alias: ['蛇米', '蛇粟'], pinLei: '上品', nature: '平', flavor: ['苦', '辛'], meridian: ['肾'], toxicity: '无毒', effects: ['燥湿祛风', '杀虫止痒', '补肾壮阳'], indications: '妇人阴中肿痛，男子阴痿湿痒', dosage: '3-10g', usage: '外用适量，煎服3-10g', classicText: '味苦，平。主妇人阴中肿痛，男子阴痿湿痒，除痹气，利关节，癫痫，恶疮。久服轻身。', compatibility: ['配苦参杀虫止痒'], caution: '下焦有湿热者不宜内服。', plantSource: '伞形科植物蛇床 Cnidium monnieri', usedPart: '果实', habitat: '河北、山东、江苏', image: 'images/bencao/shechuangzi.png' },
    { id: 'bc-052', name: '石韦', pinyin: 'Shí Wéi', alias: ['石苇', '石皮'], pinLei: '上品', nature: '平', flavor: ['苦', '甘'], meridian: ['肺', '膀胱'], toxicity: '无毒', effects: ['利尿通淋', '清热止血'], indications: '劳热邪气，五癃闭不通，利小便水道', dosage: '6-12g', usage: '煎服', classicText: '味苦，平。主劳热邪气，五癃闭不通，利小便水道。久服去毛。', compatibility: ['配车前子利尿通淋'], caution: '无特殊记载。', plantSource: '水龙骨科植物石韦 Pyrrosia lingua', usedPart: '叶', habitat: '浙江、江苏、湖北', image: 'images/bencao/shiwei.png' },
    { id: 'bc-053', name: '王不留行', pinyin: 'Wáng Bù Liú Xíng', alias: ['不留行', '王不流行'], pinLei: '上品', nature: '平', flavor: ['苦'], meridian: ['肝', '胃'], toxicity: '无毒', effects: ['活血通经', '下乳消肿', '利尿通淋'], indications: '金疮止血，逐痛出刺，除风痹内寒', dosage: '5-10g', usage: '煎服', classicText: '味苦，平。主金疮止血，逐痛出刺，除风痹内寒。久服轻身耐老。', compatibility: ['配穿山甲下乳消肿'], caution: '孕妇忌用。', plantSource: '石竹科植物麦蓝菜 Vaccaria segetalis', usedPart: '种子', habitat: '河北、山东、江苏', image: 'images/bencao/wangbuliuxing.png' },
    { id: 'bc-054', name: '肉桂', pinyin: 'Ròu Guì', alias: ['桂心', '紫桂'], pinLei: '上品', nature: '温', flavor: ['甘', '辛'], meridian: ['肾', '脾', '心', '肝'], toxicity: '无毒', effects: ['补火助阳', '引火归元', '散寒止痛', '温通经脉'], indications: '百病，养精神，和颜色，利关节，补中益气', dosage: '1-5g', usage: '后下或研末冲服', classicText: '味甘，辛，大热。主百病，养精神，和颜色，利关节，补中益气。为诸药先聘通使。久服轻身不老，面生光华，媚好常如童子。', compatibility: ['配附子温肾助阳', '配黄连交通心肾'], caution: '阴虚火旺、里有实热、血热妄行者及孕妇忌用。', plantSource: '樟科植物肉桂 Cinnamomum cassia', usedPart: '树皮', habitat: '广西、广东、云南', image: 'images/bencao/rougui.png' },
    { id: 'bc-055', name: '松脂', pinyin: 'Sōng Zhī', alias: ['松香', '沥青'], pinLei: '上品', nature: '温', flavor: ['苦', '甘'], meridian: ['肝', '脾'], toxicity: '无毒', effects: ['祛风燥湿', '排脓拔毒', '生肌止痛'], indications: '痈疽恶疮，头疡白秃，疥瘙风气', dosage: '外用适量', usage: '外敷或入膏药', classicText: '味苦，温。主痈疽恶疮，头疡白秃，疥瘙风气，安五脏，除热。久服轻身不老延年。', compatibility: ['配乳香生肌止痛'], caution: '内服宜慎，不可过量。', plantSource: '松科植物马尾松 Pinus massoniana', usedPart: '树脂', habitat: '广东、广西、福建', image: 'images/bencao/songzhi.png' },
    { id: 'bc-056', name: '槐实', pinyin: 'Huái Shí', alias: ['槐角', '槐子'], pinLei: '上品', nature: '寒', flavor: ['苦'], meridian: ['肝', '大肠'], toxicity: '无毒', effects: ['清热泻火', '凉血止血'], indications: '五内邪气热，止涎唾，补绝伤', dosage: '6-12g', usage: '煎服', classicText: '味苦，寒。主五内邪气热，止涎唾，补绝伤，火疮，妇人乳瘕，子脏急痛。', compatibility: ['配地榆凉血止血'], caution: '脾胃虚寒者慎用。', plantSource: '豆科植物槐 Sophora japonica', usedPart: '果实', habitat: '河北、山东、河南', image: 'images/bencao/huaishi.png' },
    { id: 'bc-057', name: '枸杞根皮', pinyin: 'Gǒu Qǐ Gēn Pí', alias: ['地骨皮'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['肺', '肝', '肾'], toxicity: '无毒', effects: ['凉血除蒸', '清肺降火'], indications: '主五内邪气，热中消渴，周痹风湿', dosage: '9-15g', usage: '煎服', classicText: '味苦，寒。主五内邪气，热中消渴，周痹。下胸胁气，客热头痛，补内伤大劳嘘吸，强阴。', compatibility: ['配桑白皮清肺降火', '配知母退虚热'], caution: '外感风寒发热者忌用。', plantSource: '茄科植物枸杞 Lycium chinense', usedPart: '根皮（地骨皮）', habitat: '山西、河南、浙江', image: 'images/bencao/gouqigenpi.png' },
    { id: 'bc-058', name: '蔓荆实', pinyin: 'Màn Jīng Shí', alias: ['蔓荆子', '荆子'], pinLei: '上品', nature: '微寒', flavor: ['苦', '辛'], meridian: ['膀胱', '肝', '胃'], toxicity: '无毒', effects: ['疏散风热', '清利头目'], indications: '筋骨间寒热，湿痹拘挛，明目坚齿', dosage: '5-10g', usage: '煎服', classicText: '味苦，微寒。主筋骨间寒热，湿痹拘挛，明目，坚齿，利九窍，去白虫。久服轻身耐老。', compatibility: ['配菊花疏散风热明目'], caution: '血虚有火者慎用。', plantSource: '马鞭草科植物单叶蔓荆 Vitex trifolia var. simplicifolia', usedPart: '果实', habitat: '山东、江西、浙江', image: 'images/bencao/manjingshi.png' },
    { id: 'bc-059', name: '辛夷', pinyin: 'Xīn Yí', alias: ['木笔花', '望春花'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['散风寒', '通鼻窍'], indications: '五脏身体寒热，风头脑痛，面皯', dosage: '3-10g', usage: '包煎', classicText: '味辛，温。主五脏身体寒热，风头脑痛，面皯。久服下气，轻身明目，增年耐老。', compatibility: ['配苍耳子散风寒通鼻窍'], caution: '阴虚火旺者忌用。', plantSource: '木兰科植物望春玉兰 Magnolia biondii', usedPart: '花蕾', habitat: '河南、安徽、四川', image: 'images/bencao/xinyi.png' },
    { id: 'bc-060', name: '桑上寄生', pinyin: 'Sāng Shàng Jì Shēng', alias: ['桑寄生', '寄生'], pinLei: '上品', nature: '平', flavor: ['苦'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['祛风湿', '补肝肾', '强筋骨', '安胎元'], indications: '腰痛，小儿背强，痈肿，充肌肤', dosage: '9-15g', usage: '煎服', classicText: '味苦，平。主腰痛，小儿背强，痈肿，安胎，充肌肤，坚发齿，长须眉。', compatibility: ['配独活祛风湿止痛', '配杜仲补肝肾强筋骨'], caution: '无特殊记载。', plantSource: '桑寄生科植物桑寄生 Taxillus chinensis', usedPart: '带叶茎枝', habitat: '广东、广西、云南', image: 'images/bencao/sangjisheng.png' },
    { id: 'bc-061', name: '杜若', pinyin: 'Dù Ruò', alias: ['杜蘅', '楚蘅'], pinLei: '上品', nature: '微温', flavor: ['辛'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['逐水气', '消痰', '利咽喉'], indications: '胸胁下逆气，温中风气', dosage: '3-9g', usage: '煎服', classicText: '味辛，微温。主胸胁下逆气，温中风气，入头面泪出。久服益精明目，轻身。', compatibility: ['配半夏化痰降逆'], caution: '无特殊记载。', plantSource: '鸭跖草科植物杜若 Pollia japonica', usedPart: '全草', habitat: '湖南、湖北、四川', image: 'images/bencao/duruo.png' },
    { id: 'bc-062', name: '柏实', pinyin: 'Bǎi Shí', alias: ['柏子仁', '侧柏仁'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['心', '肾', '大肠'], toxicity: '无毒', effects: ['养心安神', '润肠通便', '止汗'], indications: '惊悸，安五脏，益气，除风湿痹', dosage: '3-10g', usage: '煎服或入丸散', classicText: '味甘，平。主惊悸，安五脏，益气，除风湿痹。久服令人润泽美色，耳目聪明，不饥不老，轻身延年。', compatibility: ['配酸枣仁养心安神', '配当归润肠通便'], caution: '痰多者慎用。', plantSource: '柏科植物侧柏 Platycladus orientalis', usedPart: '种仁（柏子仁）', habitat: '山东、河南、河北', image: 'images/bencao/baishi2.png' },
    { id: 'bc-063', name: '茯苓', pinyin: 'Fú Líng', alias: ['云苓', '松苓'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['心', '肺', '脾', '肾'], toxicity: '无毒', effects: ['利水渗湿', '健脾', '宁心'], indications: '胸胁逆气，忧恚惊邪恐悸，心下结痛', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主胸胁逆气，忧恚惊邪恐悸，心下结痛，寒热烦满咳逆，口焦舌干，利小便。久服安魂养神，不饥延年。', compatibility: ['配白术健脾利湿', '配桂枝温阳化饮'], caution: '阴虚津伤者慎用。', plantSource: '多孔菌科真菌茯苓 Poria cocos', usedPart: '菌核', habitat: '云南、安徽、湖北', image: 'images/bencao/fuling.png' },
    { id: 'bc-064', name: '茯神', pinyin: 'Fú Shén', alias: ['伏神', '抱木茯神'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['心', '脾'], toxicity: '无毒', effects: ['宁心安神', '健脾利湿'], indications: '辟不祥，疗风眩风虚，五劳口干', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主辟不祥，疗风眩风虚，五劳口干，止惊悸，多恚怒，善忘，开心益智，安魂魄，养精神。', compatibility: ['配酸枣仁宁心安神'], caution: '无特殊记载。', plantSource: '多孔菌科真菌茯苓 Poria cocos（带松根者）', usedPart: '菌核（抱木者）', habitat: '云南、安徽、湖北', image: 'images/bencao/fushen.png' },
    { id: 'bc-065', name: '柏叶', pinyin: 'Bǎi Yè', alias: ['侧柏叶', '扁柏叶'], pinLei: '上品', nature: '微温', flavor: ['苦', '涩'], meridian: ['肺', '肝', '大肠'], toxicity: '无毒', effects: ['凉血止血', '化痰止咳', '生发乌发'], indications: '吐血衄血，痢血崩中赤白', dosage: '6-12g', usage: '煎服或外用', classicText: '味苦，微温。主吐血衄血，痢血崩中赤白，轻身益气，令人耐寒暑，去湿痹，生肌。', compatibility: ['配生地凉血止血'], caution: '无特殊记载。', plantSource: '柏科植物侧柏 Platycladus orientalis', usedPart: '枝叶', habitat: '全国大部分地区', image: 'images/bencao/baiye.png' },
    { id: 'bc-066', name: '天名精', pinyin: 'Tiān Míng Jīng', alias: ['地菘', '天门精'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['肝', '肺'], toxicity: '无毒', effects: ['清热化痰', '止血杀虫'], indications: '瘀血血瘕欲死，下血止血，利小便', dosage: '9-15g', usage: '煎服', classicText: '味甘，寒。主瘀血血瘕欲死，下血止血，利小便，除小虫，去痹，除胸中热，止烦渴。久服轻身耐老。', compatibility: ['配白茅根凉血止血'], caution: '脾胃虚寒者慎用。', plantSource: '菊科植物天名精 Carpesium abrotanoides', usedPart: '全草', habitat: '湖南、贵州、江苏', image: 'images/bencao/tianmingjing.png' },
    { id: 'bc-067', name: '菥蓂子', pinyin: 'Xī Mìng Zǐ', alias: ['大荠', '蔑菥'], pinLei: '上品', nature: '微温', flavor: ['辛'], meridian: ['肝', '胃'], toxicity: '无毒', effects: ['明目', '目痛泪出', '除痹'], indications: '明目，目痛泪出，除痹，补五脏', dosage: '6-12g', usage: '煎服', classicText: '味辛，微温。主明目，目痛泪出，除痹，补五脏，益精光。久服轻身不老。', compatibility: ['配菊花明目'], caution: '无特殊记载。', plantSource: '十字花科植物菥蓂 Thlaspi arvense', usedPart: '种子', habitat: '江苏、浙江、湖南', image: 'images/bencao/ximingzi.png' },
    { id: 'bc-068', name: '女萎', pinyin: 'Nǚ Wěi', alias: ['萎蕤', '玉竹'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['养阴润燥', '生津止渴'], indications: '中风暴热，不能动摇，跌筋结肉', dosage: '6-12g', usage: '煎服', classicText: '味甘，平。主中风暴热，不能动摇，跌筋结肉，诸不足。久服去面黑皯，好颜色，润泽，轻身不老。', compatibility: ['配沙参养阴清热', '配麦冬生津止渴'], caution: '痰湿气滞者忌用。', plantSource: '百合科植物玉竹 Polygonatum odoratum', usedPart: '根茎', habitat: '湖南、河南、广东', image: 'images/bencao/nvwei.png' },
    { id: 'bc-069', name: '阿胶', pinyin: 'Ē Jiāo', alias: ['傅致胶', '驴皮胶'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肺', '肝', '肾'], toxicity: '无毒', effects: ['补血滋阴', '润燥止血'], indications: '心腹内崩，劳极洒洒如疟状，腰腹痛', dosage: '3-9g', usage: '烊化兑服', classicText: '味甘，平。主心腹内崩，劳极洒洒如疟状，腰腹痛，四肢酸痛，女子下血，安胎。久服轻身益气。', compatibility: ['配黄芪补气养血', '配白芍养血止血'], caution: '脾胃虚弱者慎用。', plantSource: '马科动物驴 Equus asinus 的干燥皮或鲜皮经煎煮浓缩制成的固体胶', usedPart: '动物皮熬制胶', habitat: '山东东阿、河南', image: 'images/bencao/ejiao.png' },
    { id: 'bc-070', name: '蘼芜', pinyin: 'Mí Wú', alias: ['川芎苗', '江蓠'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['肝', '胆'], toxicity: '无毒', effects: ['祛风止眩', '行气活血'], indications: '咳逆，定惊气，辟邪恶，除蛊毒鬼疰', dosage: '3-9g', usage: '煎服', classicText: '味辛，温。主咳逆，定惊气，辟邪恶，除蛊毒鬼疰，去三虫。久服通神。', compatibility: ['配川芎行气活血'], caution: '无特殊记载。', plantSource: '伞形科植物川芎 Ligusticum chuanxiong 的苗叶', usedPart: '苗叶', habitat: '四川、云南', image: 'images/bencao/miwu.png' },
    { id: 'bc-071', name: '泽兰', pinyin: 'Zé Lán', alias: ['水香', '虎兰'], pinLei: '上品', nature: '微温', flavor: ['苦', '辛'], meridian: ['肝', '脾'], toxicity: '无毒', effects: ['活血调经', '祛瘀消痈', '利水消肿'], indications: '乳妇内衄，中风余疾，大腹水肿', dosage: '6-12g', usage: '煎服', classicText: '味苦，微温。主乳妇内衄，中风余疾，大腹水肿，身面四肢浮肿，骨节中水，金疮痈肿疮脓。久服轻身，延年不老。', compatibility: ['配当归活血调经', '配益母草活血利水'], caution: '血虚无瘀者慎用。', plantSource: '唇形科植物毛叶地瓜儿苗 Lycopus lucidus var. hirtus', usedPart: '地上部分', habitat: '黑龙江、辽宁、河北', image: 'images/bencao/zelan.png' },
    { id: 'bc-072', name: '紫草', pinyin: 'Zǐ Cǎo', alias: ['紫丹', '紫草根'], pinLei: '上品', nature: '寒', flavor: ['苦'], meridian: ['心', '肝'], toxicity: '无毒', effects: ['清热凉血', '活血解毒', '透疹消斑'], indications: '心腹邪气，五疸，补中益气', dosage: '5-10g', usage: '煎服或外用', classicText: '味苦，寒。主心腹邪气，五疸，补中益气，利九窍，通水道。', compatibility: ['配赤芍凉血活血'], caution: '脾胃虚寒者慎用。', plantSource: '紫草科植物新疆紫草 Arnebia euchroma', usedPart: '根', habitat: '新疆、甘肃、内蒙古', image: 'images/bencao/zicao.png' },
    { id: 'bc-073', name: '茵陈蒿', pinyin: 'Yīn Chén Hāo', alias: ['茵陈', '绵茵陈'], pinLei: '上品', nature: '平', flavor: ['苦'], meridian: ['脾', '胃', '肝', '胆'], toxicity: '无毒', effects: ['清热利湿', '退黄'], indications: '风湿寒热邪气，热结黄疸', dosage: '6-15g', usage: '煎服', classicText: '味苦，平。主风湿寒热邪气，热结黄疸。久服轻身益气耐老。', compatibility: ['配栀子清热退黄', '配大黄通腑退黄'], caution: '非湿热发黄者不宜。', plantSource: '菊科植物茵陈蒿 Artemisia capillaris', usedPart: '幼苗', habitat: '陕西、山西、安徽', image: 'images/bencao/yinchenhao.png' },
    { id: 'bc-074', name: '卷柏', pinyin: 'Juǎn Bǎi', alias: ['万年松', '九死还魂草'], pinLei: '上品', nature: '平', flavor: ['辛'], meridian: ['肝', '心'], toxicity: '无毒', effects: ['活血通经', '生用破血', '炙用止血'], indications: '五脏邪气，女子阴中寒热痛，癥瘕血闭', dosage: '6-12g', usage: '煎服', classicText: '味辛，温。主五脏邪气，女子阴中寒热痛，癥瘕血闭绝子。久服轻身和颜色。', compatibility: ['配当归活血通经'], caution: '孕妇忌用。', plantSource: '卷柏科植物卷柏 Selaginella tamariscina', usedPart: '全草', habitat: '山东、辽宁、河北', image: 'images/bencao/juanbai.png' },
    { id: 'bc-075', name: '白蒿', pinyin: 'Bái Hāo', alias: ['蓬蒿', '蘩'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['脾', '胃'], toxicity: '无毒', effects: ['养五脏', '益气', '长毛发'], indications: '五脏邪气，风寒湿痹，补中益气', dosage: '6-12g', usage: '煎服', classicText: '味甘，平。主五脏邪气，风寒湿痹，补中益气，长毛发，令黑，疗心悬少食常饥。久服轻身，耳目聪明不老。', compatibility: ['配柴胡疏肝解郁'], caution: '无特殊记载。', plantSource: '菊科植物大籽蒿 Artemisia sieversiana', usedPart: '幼苗', habitat: '东北、华北、西北', image: 'images/bencao/baihao.png' },
    { id: 'bc-076', name: '酸枣仁', pinyin: 'Suān Zǎo Rén', alias: ['枣仁', '酸枣核'], pinLei: '上品', nature: '平', flavor: ['酸'], meridian: ['心', '肝'], toxicity: '无毒', effects: ['养心补肝', '宁心安神', '敛汗', '生津'], indications: '心腹寒热，邪结气聚，四肢酸疼湿痹', dosage: '9-15g', usage: '炒后捣碎煎服', classicText: '味酸，平。主心腹寒热，邪结气聚，四肢酸疼湿痹。久服安五脏，轻身延年。', compatibility: ['配茯苓宁心安神', '配知母滋阴清热'], caution: '实邪郁火者慎用。', plantSource: '鼠李科植物酸枣 Ziziphus jujuba var. spinosa', usedPart: '种仁', habitat: '河北、陕西、辽宁', image: 'images/bencao/suanzaoren.png' },
    { id: 'bc-077', name: '蘡薁', pinyin: 'Yīng Yù', alias: ['燕薁', '山葡萄'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝', '胃'], toxicity: '无毒', effects: ['益气', '止渴', '调中'], indications: '益气止渴，调中，去烦热', dosage: '适量', usage: '煎服或浸酒', classicText: '味甘，平。主益气止渴，调中，去烦热。久服轻身延年。', compatibility: ['配葛根生津止渴'], caution: '无特殊记载。', plantSource: '葡萄科植物蘡薁 Vitis thunbergii', usedPart: '果实', habitat: '长江流域以南', image: 'images/bencao/yingyu.png' },
    { id: 'bc-078', name: '漏芦', pinyin: 'Lòu Lú', alias: ['野兰', '鬼油麻'], pinLei: '上品', nature: '寒', flavor: ['苦', '咸'], meridian: ['胃'], toxicity: '无毒', effects: ['清热解毒', '消痈下乳', '舒筋通脉'], indications: '皮肤热毒，恶疮疽痔，湿痹', dosage: '5-10g', usage: '煎服', classicText: '味苦，寒。主皮肤热毒，恶疮疽痔，湿痹，下乳汁。久服轻身益气，耳目聪明，不老延年。', compatibility: ['配瓜蒌清热散结'], caution: '孕妇忌用。气虚疮疡平塌者忌用。', plantSource: '菊科植物祁州漏芦 Stemmacantha uniflora', usedPart: '根', habitat: '河北、辽宁、山西', image: 'images/bencao/loulu.png' },
    { id: 'bc-079', name: '营实', pinyin: 'Yíng Shí', alias: ['蔷薇子', '墙蘼'], pinLei: '上品', nature: '温', flavor: ['酸'], meridian: ['肝', '胃'], toxicity: '无毒', effects: ['清热解毒', '活血消肿'], indications: '痈疽恶疮，结肉跌筋败疮', dosage: '3-6g', usage: '煎服', classicText: '味酸，温。主痈疽恶疮，结肉跌筋败疮，热气阴蚀不瘳，利关节。', compatibility: ['配金银花清热解毒'], caution: '无特殊记载。', plantSource: '蔷薇科植物多花蔷薇 Rosa multiflora', usedPart: '果实', habitat: '江苏、浙江、安徽', image: 'images/bencao/yingshi.png' },
    { id: 'bc-080', name: '天冬', pinyin: 'Tiān Dōng', alias: ['天门冬根'], pinLei: '上品', nature: '寒', flavor: ['苦', '甘'], meridian: ['肺', '肾'], toxicity: '无毒', effects: ['养阴润燥', '清肺生津'], indications: '暴风湿偏痹，强骨髓，杀三虫', dosage: '6-12g', usage: '煎服', classicText: '味苦，平。主诸暴风湿偏痹，强骨髓，杀三虫，去伏尸。久服轻身益气延年。', compatibility: ['配麦冬养阴润肺'], caution: '虚寒泄泻者忌用。', plantSource: '百合科植物天门冬 Asparagus cochinchinensis', usedPart: '块根', habitat: '贵州、四川、广西', image: 'images/bencao/tiandong.png' },
    { id: 'bc-081', name: '白芷', pinyin: 'Bái Zhǐ', alias: ['香白芷', '芳香'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['肺', '胃', '大肠'], toxicity: '无毒', effects: ['解表散寒', '祛风止痛', '宣通鼻窍', '燥湿止带'], indications: '女人漏下赤白，血闭阴肿，寒热头风侵目泪出', dosage: '3-10g', usage: '煎服', classicText: '味辛，温。主女人漏下赤白，血闭阴肿，寒热，风头侵目泪出，长肌肤，润泽颜色，可作面脂。', compatibility: ['配防风祛风止痛', '配川芎活血止痛'], caution: '阴虚血热者忌用。', plantSource: '伞形科植物白芷 Angelica dahurica', usedPart: '根', habitat: '浙江、四川、河北', image: 'images/bencao/baizhi.png' },
    { id: 'bc-082', name: '牡丹', pinyin: 'Mǔ Dān', alias: ['牡丹皮', '丹皮'], pinLei: '上品', nature: '寒', flavor: ['苦', '辛'], meridian: ['心', '肝', '肾'], toxicity: '无毒', effects: ['清热凉血', '活血化瘀'], indications: '寒热中风，瘈疭痉惊痫邪气', dosage: '6-12g', usage: '煎服', classicText: '味辛，寒。主寒热中风，瘈疭痉惊痫邪气，除癥坚瘀血留舍肠胃，安五脏，疗痈疮。', compatibility: ['配栀子清热凉血', '配桃仁活血化瘀'], caution: '血虚有寒、月经过多者及孕妇忌用。', plantSource: '毛茛科植物牡丹 Paeonia suffruticosa', usedPart: '根皮（牡丹皮）', habitat: '安徽、四川、河南', image: 'images/bencao/mudan.png' },
    { id: 'bc-083', name: '厚朴', pinyin: 'Hòu Pò', alias: ['赤朴', '烈朴'], pinLei: '上品', nature: '温', flavor: ['苦', '辛'], meridian: ['脾', '胃', '肺', '大肠'], toxicity: '无毒', effects: ['燥湿消痰', '下气除满'], indications: '中风伤寒，头痛寒热，惊悸气血痹死肌', dosage: '3-10g', usage: '姜制用', classicText: '味苦，温。主中风伤寒，头痛寒热，惊悸，气血痹死肌，去三虫。', compatibility: ['配枳实行气消痞', '配半夏燥湿化痰'], caution: '气虚津亏者及孕妇慎用。', plantSource: '木兰科植物厚朴 Magnolia officinalis', usedPart: '树皮', habitat: '四川、湖北、浙江', image: 'images/bencao/houpo.png' },
    { id: 'bc-084', name: '猪苓', pinyin: 'Zhū Líng', alias: ['豕零', '地乌桃'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肾', '膀胱'], toxicity: '无毒', effects: ['利水渗湿'], indications: '痎疟，解毒蛊疰不祥，利水道', dosage: '6-12g', usage: '煎服', classicText: '味甘，平。主痎疟，解毒蛊疰不祥，利水道。久服轻身耐老。', compatibility: ['配茯苓利水渗湿', '配泽泻利水消肿'], caution: '无水湿者忌用。', plantSource: '多孔菌科真菌猪苓 Polyporus umbellatus', usedPart: '菌核', habitat: '陕西、云南、河南', image: 'images/bencao/zhuling.png' },
    { id: 'bc-085', name: '竹叶', pinyin: 'Zhú Yè', alias: ['淡竹叶'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['心', '胃'], toxicity: '无毒', effects: ['清热除烦', '生津利尿'], indications: '咳逆上气，溢筋急，恶疡', dosage: '6-15g', usage: '煎服', classicText: '味甘，平。主咳逆上气，溢筋急，恶疡，杀小虫。根作汤，益气止渴，补虚下气。', compatibility: ['配石膏清热除烦'], caution: '无特殊记载。', plantSource: '禾本科植物淡竹 Phyllostachys nigra var. henonis', usedPart: '叶', habitat: '长江流域及以南', image: 'images/bencao/zhuye.png' },
    { id: 'bc-086', name: '玄参', pinyin: 'Xuán Shēn', alias: ['元参', '黑参'], pinLei: '上品', nature: '微寒', flavor: ['苦', '咸'], meridian: ['肺', '胃', '肾'], toxicity: '无毒', effects: ['清热凉血', '滋阴降火', '解毒散结'], indications: '腹中寒热积聚，女子产乳余疾，补肾气', dosage: '9-15g', usage: '煎服', classicText: '味苦，微寒。主腹中寒热积聚，女子产乳余疾，补肾气，令人明目。久服轻身延年。', compatibility: ['配生地清热凉血', '配贝母解毒散结'], caution: '脾胃虚寒者忌用。', plantSource: '玄参科植物玄参 Scrophularia ningpoensis', usedPart: '根', habitat: '浙江、四川、湖北', image: 'images/bencao/xuanshen.png' },
    { id: 'bc-087', name: '决明子', pinyin: 'Jué Míng Zǐ', alias: ['草决明', '马蹄决明'], pinLei: '上品', nature: '平', flavor: ['咸'], meridian: ['肝', '大肠'], toxicity: '无毒', effects: ['清热明目', '润肠通便'], indications: '青盲目淫肤赤白膜，眼赤痛泪出', dosage: '9-15g', usage: '煎服', classicText: '味咸，平。主青盲目淫，肤赤白膜，眼赤痛泪出。久服益精光，轻身。', compatibility: ['配菊花清肝明目', '配石决明平肝潜阳'], caution: '脾胃虚寒及便溏者慎用。', plantSource: '豆科植物决明 Cassia obtusifolia', usedPart: '种子', habitat: '安徽、江苏、四川', image: 'images/bencao/juemingzi.png' },
    { id: 'bc-088', name: '桔梗', pinyin: 'Jié Gěng', alias: ['苦桔梗', '白桔梗'], pinLei: '上品', nature: '微温', flavor: ['苦', '辛'], meridian: ['肺'], toxicity: '无毒', effects: ['宣肺祛痰', '利咽排脓'], indications: '胸胁痛如刀刺，腹满肠鸣幽幽', dosage: '3-10g', usage: '煎服', classicText: '味辛，微温。主胸胁痛如刀刺，腹满肠鸣幽幽，惊恐悸气。久服轻身耐老。', compatibility: ['配甘草祛痰利咽', '配枳壳宽胸利膈'], caution: '阴虚久咳者慎用。', plantSource: '桔梗科植物桔梗 Platycodon grandiflorus', usedPart: '根', habitat: '安徽、河南、辽宁', image: 'images/bencao/jiegeng.png' },
    { id: 'bc-089', name: '薏苡仁', pinyin: 'Yì Yǐ Rén', alias: ['薏米', '苡仁'], pinLei: '上品', nature: '微寒', flavor: ['甘'], meridian: ['脾', '胃', '肺'], toxicity: '无毒', effects: ['利水渗湿', '健脾止泻', '除痹', '清热排脓'], indications: '筋急拘挛，不可屈伸，风湿痹', dosage: '9-30g', usage: '煎服', classicText: '味甘，微寒。主筋急拘挛，不可屈伸，风湿痹，下气。久服轻身益气。', compatibility: ['配白术健脾利湿', '配败酱草清热排脓'], caution: '津液不足者慎用。', plantSource: '禾本科植物薏苡 Coix lacryma-jobi var. ma-yuen', usedPart: '种仁', habitat: '福建、河北、辽宁', image: 'images/bencao/yiyiren.png' },
    { id: 'bc-090', name: '车前子', pinyin: 'Chē Qián Zǐ', alias: ['车前实', '当道'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['肝', '肾', '肺', '小肠'], toxicity: '无毒', effects: ['利尿通淋', '渗湿止泻', '明目', '祛痰'], indications: '气癃止痛，利水道小便，除湿痹', dosage: '9-15g', usage: '包煎', classicText: '味甘，寒。主气癃，止痛，利水道小便，除湿痹。久服轻身耐老。', compatibility: ['配木通利尿通淋', '配熟地补肝明目'], caution: '内虚者慎用。', plantSource: '车前科植物车前 Plantago asiatica', usedPart: '种子', habitat: '江西、河南、黑龙江', image: 'images/bencao/cheqianzi.png' },
    { id: 'bc-091', name: '茺蔚子', pinyin: 'Chōng Wèi Zǐ', alias: ['益母草子', '益母子'], pinLei: '上品', nature: '微温', flavor: ['甘'], meridian: ['心', '肝', '膀胱'], toxicity: '无毒', effects: ['活血调经', '清肝明目'], indications: '明目益精，除水气，久服轻身', dosage: '5-10g', usage: '煎服', classicText: '味辛，微温。主明目益精，除水气。久服轻身。茎主瘾疹痒，可作浴汤。', compatibility: ['配当归活血调经'], caution: '瞳孔散大者慎用，不宜过量。', plantSource: '唇形科植物益母草 Leonurus japonicus', usedPart: '果实', habitat: '全国大部分地区', image: 'images/bencao/chongweizi.png' },
    { id: 'bc-092', name: '木香', pinyin: 'Mù Xiāng', alias: ['蜜香', '青木香'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['脾', '胃', '大肠', '三焦', '胆'], toxicity: '无毒', effects: ['行气止痛', '健脾消食'], indications: '邪气，辟毒疫温鬼，强志，主淋露', dosage: '1.5-6g', usage: '后下', classicText: '味辛，温。主邪气，辟毒疫温鬼，强志，主淋露。久服不梦寤魇寐。', compatibility: ['配黄连行气止痢', '配槟榔行气导滞'], caution: '阴虚津液不足者慎用。', plantSource: '菊科植物木香 Aucklandia lappa', usedPart: '根', habitat: '云南、四川、西藏', image: 'images/bencao/muxiang.png' },
    { id: 'bc-093', name: '龙骨', pinyin: 'Lóng Gǔ', alias: ['白龙骨', '五花龙骨'], pinLei: '上品', nature: '平', flavor: ['甘', '涩'], meridian: ['心', '肝', '肾'], toxicity: '无毒', effects: ['镇惊安神', '平肝潜阳', '收敛固涩'], indications: '心腹鬼疰，精物老魅，咳逆泄痢脓血', dosage: '15-30g', usage: '先煎', classicText: '味甘，平。主心腹鬼疰，精物老魅，咳逆，泄痢脓血，女子漏下，癥瘕坚结，小儿热气惊痫。久服轻身通神明。', compatibility: ['配牡蛎镇惊安神', '配牡蛎收敛固涩'], caution: '湿热实邪者忌用。', plantSource: '古代哺乳动物（如三趾马、象类）化石骨骼', usedPart: '化石骨骼', habitat: '河南、山西、陕西', image: 'images/bencao/longgu.png' },
    { id: 'bc-094', name: '牛黄', pinyin: 'Niú Huáng', alias: ['犀黄', '丑宝'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['心', '肝'], toxicity: '无毒', effects: ['清心豁痰', '开窍凉肝', '息风解毒'], indications: '惊痫寒热，热盛狂痉', dosage: '0.15-0.35g', usage: '入丸散服', classicText: '味苦，平。主惊痫寒热，热盛狂痉，除邪逐鬼。', compatibility: ['配朱砂镇惊安神', '配麝香开窍醒神'], caution: '孕妇慎用，非实热证不宜。', plantSource: '牛科动物黄牛 Bos taurus 的胆结石', usedPart: '胆结石', habitat: '河北、陕西、甘肃', image: 'images/bencao/niuhuang.png' },
    { id: 'bc-095', name: '麝香', pinyin: 'Shè Xiāng', alias: ['遗香', '心结香'], pinLei: '上品', nature: '温', flavor: ['辛'], meridian: ['心', '脾'], toxicity: '无毒', effects: ['开窍醒神', '活血通经', '消肿止痛'], indications: '辟恶气，杀鬼精物，温疟蛊毒', dosage: '0.03-0.1g', usage: '入丸散服', classicText: '味辛，温。主辟恶气，杀鬼精物，温疟蛊毒，痫痓，去三虫。久服除邪，不梦寤魇寐。', compatibility: ['配冰片开窍醒神', '配牛黄清热解毒'], caution: '孕妇忌用。', plantSource: '鹿科动物林麝 Moschus berezovskii 的香囊分泌物', usedPart: '香囊分泌物', habitat: '四川、西藏、云南', image: 'images/bencao/shexiang.png' },
    { id: 'bc-096', name: '鹿茸', pinyin: 'Lù Róng', alias: ['斑龙珠'], pinLei: '上品', nature: '温', flavor: ['甘', '咸'], meridian: ['肾', '肝'], toxicity: '无毒', effects: ['壮肾阳', '益精血', '强筋骨', '调冲任'], indications: '漏下恶血，寒热惊痫，益气强志', dosage: '1-2g', usage: '研末冲服或入丸散', classicText: '味甘，温。主漏下恶血，寒热惊痫，益气强志，生齿不老。', compatibility: ['配人参补气壮阳', '配熟地补肾填精'], caution: '阴虚阳亢、外感热病者忌用。', plantSource: '鹿科动物梅花鹿 Cervus nippon 的幼角', usedPart: '幼角', habitat: '吉林、辽宁、黑龙江', image: 'images/bencao/lurong.png' },
    { id: 'bc-097', name: '龟甲', pinyin: 'Guī Jiǎ', alias: ['龟板', '龟壳'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝', '肾', '心'], toxicity: '无毒', effects: ['滋阴潜阳', '益肾强骨', '养血补心'], indications: '漏下赤白，破癥瘕痎疟，小儿囟不合', dosage: '9-24g', usage: '先煎', classicText: '味咸，平。主漏下赤白，破癥瘕痎疟，五痔阴蚀，湿痹四肢重弱，小儿囟不合。久服轻身不饥。', compatibility: ['配鳖甲滋阴潜阳', '配熟地滋阴补肾'], caution: '脾胃虚寒者忌用。', plantSource: '龟科动物乌龟 Chinemys reevesii 的腹甲及背甲', usedPart: '龟甲', habitat: '湖北、湖南、江苏', image: 'images/bencao/guijia.png' },
    { id: 'bc-098', name: '大枣', pinyin: 'Dà Zǎo', alias: ['红枣', '干枣'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['脾', '胃'], toxicity: '无毒', effects: ['补中益气', '养血安神', '缓和药性'], indications: '心腹邪气，安中养脾，助十二经', dosage: '6-15g', usage: '劈开煎服', classicText: '味甘，平。主心腹邪气，安中养脾，助十二经，平胃气，通九窍，补少气少津液，身中不足，大惊，四肢重，和百药。久服轻身长年。', compatibility: ['配生姜调和营卫', '配甘草补中益气'], caution: '湿盛脘腹胀满者忌用。', plantSource: '鼠李科植物枣 Ziziphus jujuba', usedPart: '果实', habitat: '河北、河南、山东', image: 'images/bencao/dazao.png' },
    { id: 'bc-099', name: '葡萄', pinyin: 'Pú Táo', alias: ['蒲桃', '草龙珠'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肺', '脾', '肾'], toxicity: '无毒', effects: ['益气补血', '强筋骨', '利小便'], indications: '筋骨湿痹，益气倍力强志，令人肥健', dosage: '适量', usage: '生食或浸酒', classicText: '味甘，平。主筋骨湿痹，益气倍力强志，令人肥健耐饥忍风寒。久食轻身不老延年。', compatibility: ['配枸杞子补肝肾'], caution: '无特殊记载。', plantSource: '葡萄科植物葡萄 Vitis vinifera', usedPart: '果实', habitat: '新疆、河北、山东', image: 'images/bencao/putao.png' },
    { id: 'bc-100', name: '蓬蘽', pinyin: 'Péng Lěi', alias: ['覆盆子'], pinLei: '上品', nature: '平', flavor: ['酸'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['益肾固精缩尿', '养肝明目'], indications: '安五脏，益精气，长阴令坚', dosage: '6-12g', usage: '煎服', classicText: '味酸，平。主安五脏，益精气，长阴令坚，强志倍力，有子。久服轻身不老。', compatibility: ['配菟丝子补肾固精'], caution: '小便不利者忌用。', plantSource: '蔷薇科植物掌叶覆盆子 Rubus chingii', usedPart: '果实', habitat: '浙江、福建、湖北', image: 'images/bencao/penglei.png' },
    { id: 'bc-101', name: '鸡头实', pinyin: 'Jī Tóu Shí', alias: ['芡实', '鸡头米'], pinLei: '上品', nature: '平', flavor: ['甘', '涩'], meridian: ['脾', '肾'], toxicity: '无毒', effects: ['益肾固精', '补脾止泻', '除湿止带'], indications: '湿痹腰脊膝痛，补中除暴疾', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主湿痹腰脊膝痛，补中除暴疾，益精气，强志，令耳目聪明。久服轻身不饥，耐老神仙。', compatibility: ['配金樱子固精缩尿', '配茯苓健脾利湿'], caution: '食滞不化者慎用。', plantSource: '睡莲科植物芡 Euryale ferox', usedPart: '种仁（芡实）', habitat: '湖南、江苏、广东', image: 'images/bencao/jitoushi.png' },
    { id: 'bc-102', name: '胡麻', pinyin: 'Hú Má', alias: ['巨胜', '芝麻'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['补肝肾', '润五脏', '益气力'], indications: '伤中虚羸，补五内，益气力，长肌肉', dosage: '9-15g', usage: '炒熟研碎服', classicText: '味甘，平。主伤中虚羸，补五内，益气力，长肌肉，填髓脑。久服轻身不老。', compatibility: ['配桑叶补肝肾'], caution: '脾虚便溏者慎用。', plantSource: '胡麻科植物芝麻 Sesamum indicum', usedPart: '种子', habitat: '河南、湖北、安徽', image: 'images/bencao/huma.png' },
    { id: 'bc-103', name: '麻贲', pinyin: 'Má Bēn', alias: ['麻子仁', '火麻仁'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['脾', '胃', '大肠'], toxicity: '无毒', effects: ['润肠通便', '滋养补虚'], indications: '补中益气，久服肥健不老', dosage: '10-15g', usage: '打碎煎服', classicText: '味甘，平。主补中益气，久服肥健不老。', compatibility: ['配杏仁润肠通便', '配大黄通腑泻热'], caution: '肠滑者忌用。', plantSource: '桑科植物大麻 Cannabis sativa', usedPart: '种仁（火麻仁）', habitat: '黑龙江、辽宁、吉林', image: 'images/bencao/maben.png' },
    { id: 'bc-104', name: '冬葵子', pinyin: 'Dōng Kuí Zǐ', alias: ['葵子', '葵菜子'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['大肠', '小肠', '膀胱'], toxicity: '无毒', effects: ['利水通淋', '润肠通便', '下乳'], indications: '五脏六腑寒热赢瘦，五癃利小便', dosage: '3-9g', usage: '煎服', classicText: '味甘，寒。主五脏六腑寒热赢瘦，五癃，利小便。久服坚骨长肌肉，轻身延年。', compatibility: ['配茯苓利水通淋'], caution: '脾虚肠滑者忌用，孕妇慎用。', plantSource: '锦葵科植物冬葵 Malva verticillata', usedPart: '种子', habitat: '湖南、四川、贵州', image: 'images/bencao/dongkuizi.png' },
    { id: 'bc-105', name: '龙眼', pinyin: 'Lóng Yǎn', alias: ['桂圆', '益智'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['心', '脾'], toxicity: '无毒', effects: ['补心脾', '益气血', '安神'], indications: '五脏邪气，安志厌食，久服强魂聪明', dosage: '9-15g', usage: '煎服或入丸散', classicText: '味甘，平。主五脏邪气，安志厌食。久服强魂聪明，轻身不老，通神明。', compatibility: ['配酸枣仁养心安神', '配大枣补脾益气'], caution: '湿盛中满者忌用。', plantSource: '无患子科植物龙眼 Dimocarpus longan', usedPart: '假种皮（桂圆肉）', habitat: '福建、广东、广西', image: 'images/bencao/longyan.png' },
    { id: 'bc-106', name: '藕实茎', pinyin: 'Ǒu Shí Jīng', alias: ['莲子', '莲藕'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['脾', '肾', '心'], toxicity: '无毒', effects: ['补脾止泻', '益肾涩精', '养心安神'], indications: '补中养神，益气力，除百疾', dosage: '6-15g', usage: '煎服', classicText: '味甘，平。主补中养神，益气力，除百疾。久服轻身耐老，不饥延年。', compatibility: ['配芡实补脾固肾', '配酸枣仁养心安神'], caution: '中满痞胀者忌用。', plantSource: '睡莲科植物莲 Nelumbo nucifera', usedPart: '种子（莲子）', habitat: '湖南、湖北、福建', image: 'images/bencao/oushijing.png' },
    { id: 'bc-107', name: '橘柚', pinyin: 'Jú Yòu', alias: ['橘皮', '陈皮'], pinLei: '上品', nature: '温', flavor: ['辛', '苦'], meridian: ['脾', '肺'], toxicity: '无毒', effects: ['理气健脾', '燥湿化痰'], indications: '胸中瘕热逆气，利水谷，久服去臭', dosage: '3-10g', usage: '煎服', classicText: '味辛，温。主胸中瘕热逆气，利水谷。久服去臭，下气通神。', compatibility: ['配半夏燥湿化痰', '配白术健脾理气'], caution: '气虚、阴虚燥咳者不宜。', plantSource: '芸香科植物橘 Citrus reticulata', usedPart: '果皮（陈皮）', habitat: '广东、四川、福建', image: 'images/bencao/juyou.png' },
    { id: 'bc-108', name: '发髲', pinyin: 'Fà Bìn', alias: ['血余炭', '乱发'], pinLei: '上品', nature: '温', flavor: ['苦'], meridian: ['肝', '胃'], toxicity: '无毒', effects: ['止血消瘀', '利尿'], indications: '咳逆五淋，大小便不通，小儿惊痫', dosage: '3-6g', usage: '入丸散服', classicText: '味苦，温。主咳逆，五淋，大小便不通，小儿惊痫，止血，鼻衄烧灰吹之立已。', compatibility: ['配三七止血化瘀'], caution: '无特殊记载。', plantSource: '人头发经炭化加工制成', usedPart: '人发炭', habitat: '全国各地', image: 'images/bencao/fabi.png' },
    { id: 'bc-109', name: '蜂蜜', pinyin: 'Fēng Mì', alias: ['蜜', '白蜜'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肺', '脾', '大肠'], toxicity: '无毒', effects: ['补中润燥', '止痛解毒'], indications: '心腹邪气，诸惊痫痉，安五脏诸不足', dosage: '15-30g', usage: '冲服或入丸膏', classicText: '味甘，平。主心腹邪气，诸惊痫痉，安五脏诸不足，益气补中，止痛解毒，除众病，和百药。久服强志轻身，不饥不老。', compatibility: ['配百部润肺止咳', '配大黄润肠通便'], caution: '痰湿内蕴、中满痞胀者忌用。', plantSource: '蜜蜂科昆虫中华蜜蜂 Apis cerana 酿造的蜜', usedPart: '蜂蜜', habitat: '全国大部分地区', image: 'images/bencao/fengmi.png' },
    { id: 'bc-110', name: '牡蛎', pinyin: 'Mǔ Lì', alias: ['蛎蛤', '蚝'], pinLei: '上品', nature: '平', flavor: ['咸'], meridian: ['肝', '胆', '肾'], toxicity: '无毒', effects: ['重镇安神', '潜阳补阴', '软坚散结'], indications: '伤寒寒热，温疟洒洒，惊恚怒气', dosage: '15-30g', usage: '先煎', classicText: '味咸，平。主伤寒寒热，温疟洒洒，惊恚怒气，除拘缓鼠瘘，女子带下赤白。久服强骨节，杀邪鬼延年。', compatibility: ['配龙骨镇惊安神', '配玄参软坚散结'], caution: '虚寒者不宜多服。', plantSource: '牡蛎科动物长牡蛎 Ostrea gigas 的贝壳', usedPart: '贝壳', habitat: '广东、福建、山东', image: 'images/bencao/muli.png' },
    { id: 'bc-111', name: '桑螵蛸', pinyin: 'Sāng Piāo Xiāo', alias: ['螳螂子', '桑蛸'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['固精缩尿', '补肾助阳'], indications: '伤中疝瘕阴痿，益精生子', dosage: '5-10g', usage: '煎服', classicText: '味咸，平。主伤中疝瘕阴痿，益精生子，女子血闭腰痛，通五淋，利小便水道。', compatibility: ['配龙骨固精缩尿', '配覆盆子补肾固精'], caution: '阴虚火旺者忌用。', plantSource: '螳螂科昆虫大刀螂 Tenodera sinensis 的干燥卵鞘', usedPart: '卵鞘', habitat: '全国大部分地区', image: 'images/bencao/sangpiaoxiao.png' },
    { id: 'bc-112', name: '海蛤', pinyin: 'Hǎi Gé', alias: ['蛤壳'], pinLei: '上品', nature: '平', flavor: ['苦', '咸'], meridian: ['肺', '肾'], toxicity: '无毒', effects: ['清热利湿', '化痰软坚'], indications: '咳逆上气，喘息烦满，胸痛寒热', dosage: '6-15g', usage: '先煎', classicText: '味苦，咸，平。主咳逆上气，喘息烦满，胸痛寒热。', compatibility: ['配海藻化痰软坚'], caution: '无特殊记载。', plantSource: '帘蛤科动物文蛤 Meretrix meretrix 等的贝壳', usedPart: '贝壳', habitat: '沿海地区', image: 'images/bencao/haige.png' },
    { id: 'bc-113', name: '文蛤', pinyin: 'Wén Gé', alias: ['花蛤'], pinLei: '上品', nature: '平', flavor: ['咸'], meridian: ['肺', '肾'], toxicity: '无毒', effects: ['清热利湿', '化痰软坚', '制酸止痛'], indications: '恶疮，蚀五痔，咳逆胸痹腰痛', dosage: '6-15g', usage: '先煎', classicText: '味咸，平。主恶疮，蚀五痔，咳逆胸痹腰痛，拘急鼠瘘，头疮疥瘙。', compatibility: ['配瓜蒌清热化痰'], caution: '无特殊记载。', plantSource: '帘蛤科动物文蛤 Meretrix meretrix 的贝壳', usedPart: '贝壳', habitat: '江苏、山东、广东', image: 'images/bencao/wenge.png' },
    { id: 'bc-114', name: '蜡蜜', pinyin: 'Là Mì', alias: ['黄蜡', '蜜蜡'], pinLei: '上品', nature: '微温', flavor: ['甘'], meridian: ['脾', '胃'], toxicity: '无毒', effects: ['收涩', '止血', '生肌定痛'], indications: '下痢脓血，补中续绝伤金疮', dosage: '适量', usage: '入丸散或外用', classicText: '味甘，微温。主下痢脓血，补中，续绝伤金疮，益气不饥耐老。', compatibility: ['配血余炭止血'], caution: '无特殊记载。', plantSource: '蜜蜂科昆虫分泌的蜂蜡', usedPart: '蜂蜡', habitat: '全国大部分地区', image: 'images/bencao/lami.png' },
    { id: 'bc-115', name: '熊脂', pinyin: 'Xióng Zhī', alias: ['熊白'], pinLei: '上品', nature: '温', flavor: ['甘'], meridian: ['肝'], toxicity: '无毒', effects: ['补虚损', '强筋骨'], indications: '风痹不仁筋急，五脏腹中积聚寒热', dosage: '适量', usage: '入丸散或外用', classicText: '味甘，微寒。主风痹不仁筋急，五脏腹中积聚寒热，羸瘦。', compatibility: ['配杜仲强筋骨'], caution: '无特殊记载。', plantSource: '熊科动物黑熊 Selenarctos thibetanus 的脂肪', usedPart: '脂肪', habitat: '东北、西南地区', image: 'images/bencao/xiongzhi.png' },
    { id: 'bc-116', name: '石蜜', pinyin: 'Shí Mì', alias: ['冰糖', '白沙糖'], pinLei: '上品', nature: '寒', flavor: ['甘'], meridian: ['肺', '脾'], toxicity: '无毒', effects: ['润肺止咳', '和中缓急'], indications: '心腹热胀，口干渴', dosage: '适量', usage: '含化或冲服', classicText: '味甘，寒。主心腹热胀，口干渴。', compatibility: ['配百部润肺止咳'], caution: '无特殊记载。', plantSource: '甘蔗茎汁经熬制结晶而成的蔗糖（冰糖）', usedPart: '蔗糖结晶', habitat: '广西、广东、云南', image: 'images/bencao/shimi.png' },
    { id: 'bc-117', name: '蛴螬', pinyin: 'Qí Cáo', alias: ['地蚕', '老母虫'], pinLei: '上品', nature: '微温', flavor: ['咸'], meridian: ['肝'], toxicity: '无毒', effects: ['破血逐瘀', '散结通经'], indications: '恶血血瘀痹气，破折血在胁下坚满痛', dosage: '3-6g', usage: '入丸散服', classicText: '味咸，微温。主恶血血瘀痹气，破折血在胁下坚满痛，月闭，目中淫肤，青翳白膜。', compatibility: ['配虻虫破血逐瘀'], caution: '孕妇忌用。', plantSource: '金龟子科昆虫朝鲜金龟子 Holotrichia diomphalia 的幼虫', usedPart: '幼虫体', habitat: '全国大部分地区', image: 'images/bencao/qicao.png' },
    { id: 'bc-118', name: '蜚虻', pinyin: 'Fěi Méng', alias: ['牛虻'], pinLei: '上品', nature: '微寒', flavor: ['苦'], meridian: ['肝'], toxicity: '无毒', effects: ['逐瘀破积', '通经堕胎'], indications: '逐瘀血，破下血积坚痞癥瘕寒热', dosage: '1-2g', usage: '入丸散服', classicText: '味苦，微寒。主逐瘀血，破下血积坚痞癥瘕寒热，通利血脉及九窍。', compatibility: ['配水蛭逐瘀通经'], caution: '孕妇忌用。体虚者慎用。', plantSource: '虻科昆虫复带虻 Tabanus bivittatus 的雌虫体', usedPart: '雌虫体', habitat: '全国大部分地区', image: 'images/bencao/feimeng.png' },
    { id: 'bc-119', name: '蠮螉', pinyin: 'Yē Wēng', alias: ['蜾蠃', '细腰蜂'], pinLei: '上品', nature: '平', flavor: ['甘'], meridian: ['肝', '胃'], toxicity: '无毒', effects: ['解毒消肿'], indications: '痈肿，嗌痛', dosage: '外用适量', usage: '外用研末调敷', classicText: '味甘，平。主痈肿。', compatibility: ['配雄黄解毒消肿'], caution: '无特殊记载。', plantSource: '胡蜂科昆虫果蠃蜂的巢', usedPart: '蜂巢', habitat: '全国大部分地区', image: 'images/bencao/yeweng.png' },
    { id: 'bc-120', name: '蛇蜕', pinyin: 'Shé Tuì', alias: ['蛇皮', '龙子衣'], pinLei: '上品', nature: '平', flavor: ['甘', '咸'], meridian: ['肝'], toxicity: '无毒', effects: ['祛风定惊', '退翳消肿'], indications: '小儿惊痫瘈疭，癫疾寒热', dosage: '2-3g', usage: '煎服或研末服', classicText: '味甘，平。主小儿百二十种惊痫瘈疭，癫疾寒热，肠痔，虫毒蛇毒。', compatibility: ['配蝉蜕祛风止痉'], caution: '无特殊记载。', plantSource: '游蛇科动物黑眉锦蛇 Elaphe taeniura 等的蜕下的皮膜', usedPart: '蜕皮', habitat: '全国大部分地区', image: 'images/bencao/shetui.png' }
  ]

  /* 中品 bc-121 ~ bc-160 */
  var HERB_DATA_MIDDLE = [
    { id: 'bc-121', name: '雄黄', pinyin: 'Xióng Huáng', alias: ['黄金石', '石黄'], pinLei: '中品', nature: '平', flavor: ['苦', '辛'], meridian: ['肝', '大肠'], toxicity: '有毒', effects: ['解毒杀虫', '燥湿祛痰', '截疟'], indications: '寒热鼠瘘恶疮，疽痔死肌', dosage: '0.05-0.1g', usage: '入丸散服，外用适量', classicText: '味苦，平，寒。主寒热鼠瘘恶疮，疽痔死肌，杀精物恶鬼邪气百虫毒，胜五兵。', compatibility: ['配朱砂镇惊解毒'], caution: '内服宜慎，不可持续服用。孕妇忌用。', plantSource: '硫化物类矿物雄黄 Realgar', usedPart: '矿石', habitat: '湖南、贵州、云南', image: 'images/bencao/xionghuang.png' },
    { id: 'bc-122', name: '雌黄', pinyin: 'Cí Huáng', alias: ['昆仑黄'], pinLei: '中品', nature: '平', flavor: ['辛'], meridian: ['肝'], toxicity: '有毒', effects: ['解毒杀虫', '燥湿祛痰'], indications: '恶疮头秃痂疥，杀毒虫虱', dosage: '外用适量', usage: '外用研末敷', classicText: '味辛，平。主恶疮头秃痂疥，杀毒虫虱，身痒邪气诸毒。', compatibility: ['配雄黄解毒杀虫'], caution: '有毒，内服宜慎。', plantSource: '硫化物类矿物雌黄 Orpiment', usedPart: '矿石', habitat: '湖南、贵州、云南', image: 'images/bencao/cihuang.png' },
    { id: 'bc-123', name: '石硫黄', pinyin: 'Shí Liú Huáng', alias: ['硫黄', '黄牙'], pinLei: '中品', nature: '温', flavor: ['酸'], meridian: ['肾', '大肠'], toxicity: '有毒', effects: ['外用解毒杀虫止痒', '内服补火助阳通便'], indications: '妇人阴蚀疽痔恶血，坚筋骨，除头秃', dosage: '1.5-3g', usage: '入丸散服，外用适量', classicText: '味酸，温，有毒。主妇人阴蚀疽痔恶血，坚筋骨，除头秃。能化金银铜铁奇物。', compatibility: ['配半夏温阳通便'], caution: '阴虚火旺者及孕妇忌用。畏朴硝。', plantSource: '自然元素类矿物硫黄 Sulfur', usedPart: '矿石', habitat: '山西、山东、河南', image: 'images/bencao/shiliuhuang.png' },
    { id: 'bc-124', name: '水银', pinyin: 'Shuǐ Yín', alias: ['汞', '姹女'], pinLei: '中品', nature: '寒', flavor: ['辛'], meridian: ['心', '肝', '肾'], toxicity: '有毒', effects: ['杀虫', '攻毒'], indications: '疥瘘痂疡白秃，杀皮肤中虱', dosage: '外用适量', usage: '外用不可内服', classicText: '味辛，寒。主疥瘘痂疡白秃，杀皮肤中虱，堕胎，除热，杀金银铜锡毒。', compatibility: ['配硫黄杀虫止痒'], caution: '有大毒，严禁内服。', plantSource: '液态金属汞（辰砂等含汞矿物炼制）', usedPart: '液态金属', habitat: '贵州、湖南、四川', image: 'images/bencao/shuiyin.png' },
    { id: 'bc-125', name: '石膏', pinyin: 'Shí Gāo', alias: ['白虎', '细理石'], pinLei: '中品', nature: '大寒', flavor: ['甘', '辛'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['清热泻火', '除烦止渴'], indications: '中风寒热，心下逆气惊喘，口干舌焦', dosage: '15-60g', usage: '打碎先煎', classicText: '味辛，微寒。主中风寒热，心下逆气惊喘，口干舌焦不能息，腹中坚痛，除邪鬼，产乳金疮。', compatibility: ['配知母清热泻火', '配竹叶清热除烦'], caution: '脾胃虚寒者忌用。', plantSource: '硫酸盐类矿物石膏 Gypsum', usedPart: '矿石', habitat: '湖北、安徽、山东', image: 'images/bencao/shigao.png' },
    { id: 'bc-126', name: '阳起石', pinyin: 'Yáng Qǐ Shí', alias: ['白石', '羊起石'], pinLei: '中品', nature: '微温', flavor: ['咸'], meridian: ['肾'], toxicity: '无毒', effects: ['温肾壮阳'], indications: '崩中漏下，破子脏中血，癥瘕结气', dosage: '3-6g', usage: '入丸散服', classicText: '味咸，微温。主崩中漏下，破子脏中血，癥瘕结气，寒热腹痛，无子，阴痿不起，补不足。', compatibility: ['配巴戟天温肾壮阳'], caution: '阴虚火旺者忌用。', plantSource: '硅酸盐类矿物阳起石 Actinolite', usedPart: '矿石', habitat: '湖北、河南、山西', image: 'images/bencao/yangqishi.png' },
    { id: 'bc-127', name: '磁石', pinyin: 'Cí Shí', alias: ['吸铁石', '玄石'], pinLei: '中品', nature: '寒', flavor: ['咸'], meridian: ['肾', '肝'], toxicity: '无毒', effects: ['平肝潜阳', '聪耳明目', '镇惊安神', '纳气平喘'], indications: '周痹风湿，肢节中痛，耳聋', dosage: '15-30g', usage: '打碎先煎', classicText: '味辛，寒。主周痹风湿，肢节中痛，不可持物，洗洗酸痚，除大热烦满及耳聋。', compatibility: ['配朱砂镇惊安神', '配熟地补肾聪耳'], caution: '脾胃虚寒者慎用。', plantSource: '氧化物类矿物磁铁矿 Magnetite', usedPart: '矿石', habitat: '河北、辽宁、山东', image: 'images/bencao/cishi.png' },
    { id: 'bc-128', name: '凝水石', pinyin: 'Níng Shuǐ Shí', alias: ['寒水石', '白水石'], pinLei: '中品', nature: '寒', flavor: ['辛'], meridian: ['胃', '肾'], toxicity: '无毒', effects: ['清热泻火', '利窍消肿'], indications: '身热，腹中积聚邪气，皮中如火烧', dosage: '10-15g', usage: '先煎', classicText: '味辛，寒。主身热，腹中积聚邪气，皮中如火烧，烦满，水饮之。', compatibility: ['配石膏清热泻火'], caution: '脾胃虚寒者忌用。', plantSource: '硫酸盐类矿物红石膏（或芒硝类）', usedPart: '矿石', habitat: '山西、河北、河南', image: 'images/bencao/ningshuishi.png' },
    { id: 'bc-129', name: '理石', pinyin: 'Lǐ Shí', alias: ['立制石', '肌石'], pinLei: '中品', nature: '寒', flavor: ['辛'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['清热泻火', '除烦止渴'], indications: '身热利胃解烦，益精明目', dosage: '10-15g', usage: '先煎', classicText: '味辛，寒。主身热利胃解烦，益精明目，破积聚，去三虫。', compatibility: ['配石膏清热泻火'], caution: '脾胃虚寒者忌用。', plantSource: '硫酸盐类矿物纤维石膏', usedPart: '矿石', habitat: '湖北、四川、贵州', image: 'images/bencao/lishi.png' },
    { id: 'bc-130', name: '干姜', pinyin: 'Gān Jiāng', alias: ['白姜', '均姜'], pinLei: '中品', nature: '热', flavor: ['辛'], meridian: ['脾', '胃', '肾', '心', '肺'], toxicity: '无毒', effects: ['温中散寒', '回阳通脉', '温肺化饮'], indications: '胸满咳逆上气，温中止血，出汗', dosage: '3-10g', usage: '煎服', classicText: '味辛，温。主胸满咳逆上气，温中止血，出汗，逐风湿痹，肠澼下利。生者尤良。', compatibility: ['配附子回阳救逆', '配细辛温肺化饮'], caution: '阴虚内热、血热妄行者忌用。', plantSource: '姜科植物姜 Zingiber officinale', usedPart: '根茎', habitat: '四川、贵州、山东', image: 'images/bencao/ganjiang.png' },
    { id: 'bc-131', name: '半夏', pinyin: 'Bàn Xià', alias: ['地文', '守田'], pinLei: '中品', nature: '温', flavor: ['辛'], meridian: ['脾', '胃', '肺'], toxicity: '有毒', effects: ['燥湿化痰', '降逆止呕', '消痞散结'], indications: '伤寒寒热，心下坚，胸胀咳逆', dosage: '3-9g', usage: '制后煎服', classicText: '味辛，平。主伤寒寒热，心下坚，下气，喉咽肿痛，头眩胸胀，咳逆肠鸣，止汗。', compatibility: ['配生姜降逆止呕', '配陈皮燥湿化痰'], caution: '反乌头。阴虚燥咳者忌用。', plantSource: '天南星科植物半夏 Pinellia ternata', usedPart: '块茎', habitat: '四川、湖北、河南', image: 'images/bencao/banxia.png' },
    { id: 'bc-132', name: '大黄', pinyin: 'Dà Huáng', alias: ['将军', '黄良'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['脾', '胃', '大肠', '肝', '心包'], toxicity: '无毒', effects: ['泻下攻积', '清热泻火', '凉血解毒', '逐瘀通经'], indications: '下瘀血，血闭寒热，破癥瘕积聚', dosage: '3-15g', usage: '煎服，后下', classicText: '味苦，寒。主下瘀血，血闭寒热，破癥瘕积聚，留饮宿食，荡涤肠胃，推陈致新，通利水谷，调中化食，安和五脏。', compatibility: ['配芒硝泻热通便', '配桃仁活血化瘀'], caution: '孕妇忌用。脾胃虚寒者慎用。', plantSource: '蓼科植物掌叶大黄 Rheum palmatum', usedPart: '根及根茎', habitat: '甘肃、青海、四川', image: 'images/bencao/dahuang.png' },
    { id: 'bc-133', name: '附子', pinyin: 'Fù Zǐ', alias: ['乌头子', '天雄'], pinLei: '中品', nature: '大热', flavor: ['辛', '甘'], meridian: ['心', '肾', '脾'], toxicity: '有毒', effects: ['回阳救逆', '补火助阳', '散寒止痛'], indications: '风寒咳逆邪气，寒湿踒躄，拘挛膝痛', dosage: '3-15g', usage: '先煎0.5-1小时', classicText: '味辛，温。主风寒咳逆邪气，温中，金疮，破癥坚积聚血瘕，寒湿踒躄，拘挛膝痛，不能行步。', compatibility: ['配干姜回阳救逆', '配人参益气回阳'], caution: '孕妇忌用。阴虚阳亢者忌用。反半夏、瓜蒌、贝母、白蔹、白芨。', plantSource: '毛茛科植物乌头 Aconitum carmichaelii 的子根加工品', usedPart: '子根（加工品）', habitat: '四川、陕西、云南', image: 'images/bencao/fuzi.png' },
    { id: 'bc-134', name: '乌头', pinyin: 'Wū Tóu', alias: ['川乌', '乌喙'], pinLei: '中品', nature: '温', flavor: ['辛', '苦'], meridian: ['心', '肝', '肾', '脾'], toxicity: '有毒', effects: ['祛风除湿', '温经止痛'], indications: '中风恶风，洗洗出汗，寒热疝瘕', dosage: '1.5-3g', usage: '先煎0.5-1小时', classicText: '味辛，温。主中风恶风，洗洗出汗，除寒湿痹，咳逆上气，破积聚寒热。', compatibility: ['配麻黄祛风散寒'], caution: '有大毒，内服须炮制。孕妇忌用。反半夏、瓜蒌、贝母、白蔹、白芨。', plantSource: '毛茛科植物乌头 Aconitum carmichaelii 的母根', usedPart: '母根', habitat: '四川、陕西、云南', image: 'images/bencao/wutou.png' },
    { id: 'bc-135', name: '天雄', pinyin: 'Tiān Xióng', alias: ['白幕', '大附子'], pinLei: '中品', nature: '温', flavor: ['辛', '甘'], meridian: ['肾'], toxicity: '有毒', effects: ['祛风散寒', '益火助阳'], indications: '大风寒湿痹，历节痛，拘挛缓急', dosage: '1.5-3g', usage: '先煎', classicText: '味辛，温。主大风，寒湿痹，历节痛，拘挛缓急，破积聚邪气，金疮，强筋骨，轻身健行。', compatibility: ['配桂枝温经散寒'], caution: '阴虚火旺者忌用。', plantSource: '毛茛科植物乌头 Aconitum carmichaelii 不生侧根的母根', usedPart: '母根', habitat: '四川、陕西', image: 'images/bencao/tianxiong.png' },
    { id: 'bc-136', name: '麻黄', pinyin: 'Má Huáng', alias: ['龙沙', '卑相'], pinLei: '中品', nature: '温', flavor: ['辛', '微苦'], meridian: ['肺', '膀胱'], toxicity: '无毒', effects: ['发汗解表', '宣肺平喘', '利水消肿'], indications: '中风伤寒头痛，温疟发表出汗', dosage: '2-10g', usage: '煎服，去上沫', classicText: '味苦，温。主中风伤寒头痛，温疟，发表出汗，去邪热气，止咳逆上气，除寒热，破癥坚积聚。', compatibility: ['配桂枝发汗解表', '配杏仁宣肺平喘'], caution: '表虚自汗者忌用。高血压、心脏病患者慎用。', plantSource: '麻黄科植物草麻黄 Ephedra sinica', usedPart: '草质茎', habitat: '山西、河北、内蒙古', image: 'images/bencao/mahuang.png' },
    { id: 'bc-137', name: '葛根', pinyin: 'Gé Gēn', alias: ['干葛', '甘葛'], pinLei: '中品', nature: '平', flavor: ['甘', '辛'], meridian: ['脾', '胃'], toxicity: '无毒', effects: ['解肌退热', '生津', '透疹', '升阳止泻'], indications: '消渴，身大热，呕吐，诸痹', dosage: '9-15g', usage: '煎服', classicText: '味甘，平。主消渴，身大热，呕吐，诸痹，起阴气，解诸毒。', compatibility: ['配麻黄解肌退热', '配黄芩清热止泻'], caution: '胃寒者慎用。', plantSource: '豆科植物野葛 Pueraria lobata', usedPart: '根', habitat: '河南、湖南、浙江', image: 'images/bencao/gegen.png' },
    { id: 'bc-138', name: '瓜蒌根', pinyin: 'Guā Lóu Gēn', alias: ['天花粉', '栝楼根'], pinLei: '中品', nature: '寒', flavor: ['苦', '甘'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['清热泻火', '生津止渴', '消肿排脓'], indications: '消渴身热，烦满大热，补虚安中', dosage: '10-15g', usage: '煎服', classicText: '味苦，寒。主消渴，身热，烦满大热，补虚安中，续绝伤。', compatibility: ['配芦根清热生津', '配贝母清热化痰'], caution: '脾胃虚寒者忌用。反乌头。', plantSource: '葫芦科植物栝楼 Trichosanthes kirilowii', usedPart: '根（天花粉）', habitat: '河南、山东、安徽', image: 'images/bencao/gualougen.png' },
    { id: 'bc-139', name: '苦参', pinyin: 'Kǔ Shēn', alias: ['苦骨', '川参'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['心', '肝', '胃', '大肠', '膀胱'], toxicity: '无毒', effects: ['清热燥湿', '杀虫利尿'], indications: '心腹结气，癥瘕积聚，黄疸溺有余沥', dosage: '3-10g', usage: '煎服', classicText: '味苦，寒。主心腹结气，癥瘕积聚，黄疸，溺有余沥，逐水，除痈肿，补中明目止泪。', compatibility: ['配黄柏清热燥湿', '配木香行气止痛'], caution: '脾胃虚寒者忌用。反藜芦。', plantSource: '豆科植物苦参 Sophora flavescens', usedPart: '根', habitat: '山西、河南、河北', image: 'images/bencao/kushen.png' },
    { id: 'bc-140', name: '贝母', pinyin: 'Bèi Mǔ', alias: ['川贝', '浙贝'], pinLei: '中品', nature: '微寒', flavor: ['苦'], meridian: ['肺', '心'], toxicity: '无毒', effects: ['清热润肺', '化痰止咳', '散结消痈'], indications: '伤寒烦热，淋沥邪气，疝瘕喉痹', dosage: '3-10g', usage: '煎服', classicText: '味辛，平。主伤寒烦热，淋沥邪气，疝瘕喉痹，乳难，金疮风痉。', compatibility: ['配知母清热润肺', '配瓜蒌清热化痰'], caution: '寒痰湿痰者忌用。反乌头。', plantSource: '百合科植物川贝母 Fritillaria cirrhosa', usedPart: '鳞茎', habitat: '四川、青海、甘肃', image: 'images/bencao/beimu.png' },
    { id: 'bc-141', name: '黄芩', pinyin: 'Huáng Qín', alias: ['腐肠', '经芩'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['肺', '胆', '脾', '大肠', '小肠'], toxicity: '无毒', effects: ['清热燥湿', '泻火解毒', '止血安胎'], indications: '诸热黄疸，肠澼泄利，逐水下血闭', dosage: '3-10g', usage: '煎服', classicText: '味苦，平。主诸热黄疸，肠澼泄利，逐水，下血闭，恶疮疽蚀火疡。', compatibility: ['配黄连清热燥湿', '配芍药清热止痢'], caution: '脾胃虚寒者忌用。', plantSource: '唇形科植物黄芩 Scutellaria baicalensis', usedPart: '根', habitat: '河北、山西、内蒙古', image: 'images/bencao/huangqin.png' },
    { id: 'bc-142', name: '黄柏', pinyin: 'Huáng Bò', alias: ['檗木', '檗皮'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['肾', '膀胱'], toxicity: '无毒', effects: ['清热燥湿', '泻火除蒸', '解毒疗疮'], indications: '五脏肠胃中结热，黄疸肠痔，止泄利', dosage: '3-12g', usage: '煎服或外用', classicText: '味苦，寒。主五脏肠胃中结热，黄疸肠痔，止泄利，女子漏下赤白，阴伤蚀疮。', compatibility: ['配苍术清热燥湿', '配知母滋阴降火'], caution: '脾胃虚寒者忌用。', plantSource: '芸香科植物黄皮树 Phellodendron chinense', usedPart: '树皮', habitat: '四川、贵州、湖北', image: 'images/bencao/huangbo.png' },
    { id: 'bc-143', name: '茅根', pinyin: 'Máo Gēn', alias: ['白茅根', '兰根'], pinLei: '中品', nature: '寒', flavor: ['甘'], meridian: ['肺', '胃', '膀胱'], toxicity: '无毒', effects: ['凉血止血', '清热利尿'], indications: '劳伤虚羸，补中益气，瘀血血闭', dosage: '9-30g', usage: '煎服，鲜品加倍', classicText: '味甘，寒。主劳伤虚羸，补中益气，除瘀血，血闭寒热，利小便。', compatibility: ['配芦根清热生津', '配生地凉血止血'], caution: '脾胃虚寒者慎用。', plantSource: '禾本科植物白茅 Imperata cylindrica', usedPart: '根茎', habitat: '全国大部分地区', image: 'images/bencao/maogen.png' },
    { id: 'bc-144', name: '紫菀', pinyin: 'Zǐ Wǎn', alias: ['青菀', '返魂草'], pinLei: '中品', nature: '温', flavor: ['苦', '辛'], meridian: ['肺'], toxicity: '无毒', effects: ['润肺下气', '消痰止咳'], indications: '咳逆上气，胸中寒热结气', dosage: '5-10g', usage: '煎服', classicText: '味苦，温。主咳逆上气，胸中寒热结气，去蛊毒痿蹶，安五脏。', compatibility: ['配款冬花润肺止咳', '配百部化痰止咳'], caution: '有实热者慎用。', plantSource: '菊科植物紫菀 Aster tataricus', usedPart: '根及根茎', habitat: '河北、安徽、河南', image: 'images/bencao/ziwan.png' },
    { id: 'bc-145', name: '款冬花', pinyin: 'Kuǎn Dōng Huā', alias: ['冬花', '款花'], pinLei: '中品', nature: '温', flavor: ['辛'], meridian: ['肺'], toxicity: '无毒', effects: ['润肺下气', '止咳化痰'], indications: '咳逆上气善喘，喉痹', dosage: '5-10g', usage: '煎服', classicText: '味辛，温。主咳逆上气善喘，喉痹，诸惊痫寒热邪气。', compatibility: ['配紫菀润肺止咳'], caution: '无特殊记载。', plantSource: '菊科植物款冬 Tussilago farfara', usedPart: '花蕾', habitat: '山西、河南、甘肃', image: 'images/bencao/kuandonghua.png' },
    { id: 'bc-146', name: '旋覆花', pinyin: 'Xuán Fù Huā', alias: ['金佛草', '六月菊'], pinLei: '中品', nature: '温', flavor: ['咸'], meridian: ['肺', '胃', '大肠'], toxicity: '无毒', effects: ['降气消痰', '行水止呕'], indications: '结气胁下满，惊悸，除水去五脏间寒热', dosage: '3-10g', usage: '包煎', classicText: '味咸，温。主结气胁下满，惊悸，除水，去五脏间寒热，补中下气。', compatibility: ['配代赭石降逆止呕'], caution: '阴虚劳嗽者慎用。', plantSource: '菊科植物旋覆花 Inula japonica', usedPart: '头状花序', habitat: '河南、河北、江苏', image: 'images/bencao/xuanfuhua.png' },
    { id: 'bc-147', name: '藜芦', pinyin: 'Lí Lú', alias: ['葱苒', '山葱'], pinLei: '中品', nature: '寒', flavor: ['辛', '苦'], meridian: ['肺', '胃', '肝'], toxicity: '有毒', effects: ['涌吐风痰', '杀虫疗疮'], indications: '蛊毒咳逆，泄痢肠澼，头疡疥瘙', dosage: '0.3-0.9g', usage: '入丸散服', classicText: '味辛，寒。主蛊毒咳逆，泄痢肠澼，头疡疥瘙恶疮，杀诸虫毒，去死肌。', compatibility: ['配郁金涌吐痰涎'], caution: '有毒，体虚者忌用。反人参、沙参、丹参、玄参、苦参、细辛、芍药。', plantSource: '百合科植物藜芦 Veratrum nigrum', usedPart: '根及根茎', habitat: '东北、华北', image: 'images/bencao/lilu.png' },
    { id: 'bc-148', name: '芫花', pinyin: 'Yuán Huā', alias: ['去水', '赤芫'], pinLei: '中品', nature: '温', flavor: ['苦', '辛'], meridian: ['肺', '肾', '大肠'], toxicity: '有毒', effects: ['泻水逐饮', '祛痰止咳', '杀虫疗疮'], indications: '咳逆上气，喉鸣喘，咽肿短气', dosage: '1.5-3g', usage: '醋炙煎服', classicText: '味辛，温。主咳逆上气，喉鸣喘，咽肿短气，蛊毒鬼疟，疝瘕痈肿，杀虫鱼。', compatibility: ['配甘遂、大戟泻水逐饮'], caution: '有毒，体虚者及孕妇忌用。反甘草。', plantSource: '瑞香科植物芫花 Daphne genkwa', usedPart: '花蕾', habitat: '安徽、江苏、浙江', image: 'images/bencao/yuanhua.png' },
    { id: 'bc-149', name: '大戟', pinyin: 'Dà Jǐ', alias: ['下马仙', '红芽大戟'], pinLei: '中品', nature: '寒', flavor: ['苦', '辛'], meridian: ['肺', '脾', '肾'], toxicity: '有毒', effects: ['泻水逐饮', '消肿散结'], indications: '蛊毒十二水，腹满急痛积聚', dosage: '1.5-3g', usage: '醋炙煎服', classicText: '味苦，寒。主蛊毒十二水，腹满急痛积聚，中风皮肤疼痛，吐逆。', compatibility: ['配甘遂泻水逐饮'], caution: '有毒，体虚者及孕妇忌用。反甘草。', plantSource: '大戟科植物大戟 Euphorbia pekinensis', usedPart: '根', habitat: '山西、河南、甘肃', image: 'images/bencao/daji.png' },
    { id: 'bc-150', name: '泽泻', pinyin: 'Zé Xiè', alias: ['水泻', '芒芋'], pinLei: '中品', nature: '寒', flavor: ['甘'], meridian: ['肾', '膀胱'], toxicity: '无毒', effects: ['利水渗湿', '泄热', '化浊降脂'], indications: '风寒湿痹，乳难消水，养五脏益气力', dosage: '6-10g', usage: '煎服', classicText: '味甘，寒。主风寒湿痹，乳难，消水，养五脏，益气力，肥健。久服耳目聪明，不饥延年轻身。', compatibility: ['配茯苓利水渗湿', '配白术健脾利水'], caution: '肾虚精滑者慎用。', plantSource: '泽泻科植物泽泻 Alisma orientale', usedPart: '块茎', habitat: '福建、四川、江西', image: 'images/bencao/zexie.png' },
    { id: 'bc-151', name: '秦艽', pinyin: 'Qín Jiāo', alias: ['秦胶', '秦纠'], pinLei: '中品', nature: '平', flavor: ['苦', '辛'], meridian: ['胃', '肝', '胆'], toxicity: '无毒', effects: ['祛风湿', '清湿热', '止痹痛', '退虚热'], indications: '寒热邪气，寒湿风痹，肢节痛', dosage: '3-10g', usage: '煎服', classicText: '味苦，平。主寒热邪气，寒湿风痹，肢节痛，下水，利小便。', compatibility: ['配独活祛风除湿', '配防风散风止痛'], caution: '久痛虚羸者慎用。', plantSource: '龙胆科植物秦艽 Gentiana macrophylla', usedPart: '根', habitat: '甘肃、青海、四川', image: 'images/bencao/qinjiao.png' },
    { id: 'bc-152', name: '狗脊', pinyin: 'Gǒu Jǐ', alias: ['金毛狗脊', '百枝'], pinLei: '中品', nature: '温', flavor: ['苦', '甘'], meridian: ['肝', '肾'], toxicity: '无毒', effects: ['祛风湿', '补肝肾', '强腰膝'], indications: '腰背强痛，机关缓急，周痹寒热', dosage: '6-12g', usage: '煎服', classicText: '味苦，平。主腰背强，机关缓急，周痹寒热，膝痛。颇利老人。', compatibility: ['配杜仲补肝肾强筋骨'], caution: '肾虚有热者忌用。', plantSource: '蚌壳蕨科植物金毛狗脊 Cibotium barometz', usedPart: '根茎', habitat: '福建、四川、浙江', image: 'images/bencao/gouji.png' },
    { id: 'bc-153', name: '白鲜皮', pinyin: 'Bái Xiān Pí', alias: ['白鲜', '北鲜皮'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['脾', '胃'], toxicity: '无毒', effects: ['清热燥湿', '祛风解毒'], indications: '头风黄疸，咳逆淋沥，女子阴中肿痛', dosage: '5-10g', usage: '煎服', classicText: '味苦，寒。主头风黄疸，咳逆淋沥，女子阴中肿痛，湿痹死肌，不可屈伸起止行步。', compatibility: ['配苦参清热燥湿'], caution: '虚寒证忌用。', plantSource: '芸香科植物白鲜 Dictamnus dasycarpus', usedPart: '根皮', habitat: '辽宁、河北、四川', image: 'images/bencao/baixianpi.png' },
    { id: 'bc-154', name: '通草', pinyin: 'Tōng Cǎo', alias: ['通脱木', '方通'], pinLei: '中品', nature: '平', flavor: ['甘', '淡'], meridian: ['肺', '胃'], toxicity: '无毒', effects: ['清热利尿', '通气下乳'], indications: '去恶虫，除脾胃寒热，通利九窍血脉关节', dosage: '3-5g', usage: '煎服', classicText: '味辛，平。主去恶虫，除脾胃寒热，通利九窍血脉关节，令人不忘。', compatibility: ['配猪蹄下乳'], caution: '孕妇忌用。', plantSource: '五加科植物通脱木 Tetrapanax papyrifer', usedPart: '茎髓', habitat: '贵州、四川、云南', image: 'images/bencao/tongcao.png' },
    { id: 'bc-155', name: '瞿麦', pinyin: 'Qú Mài', alias: ['巨句麦', '石竹'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['心', '小肠', '膀胱'], toxicity: '无毒', effects: ['利尿通淋', '活血通经'], indications: '关格诸癃结，小便不通，出刺决痈肿', dosage: '9-15g', usage: '煎服', classicText: '味苦，寒。主关格诸癃结，小便不通，出刺，决痈肿，明目去翳，破胎堕子，下闭血。', compatibility: ['配萹蓄利尿通淋'], caution: '孕妇忌用。', plantSource: '石竹科植物瞿麦 Dianthus superbus', usedPart: '地上部分', habitat: '东北、华北、长江流域', image: 'images/bencao/qumai.png' },
    { id: 'bc-156', name: '败酱草', pinyin: 'Bài Jiàng Cǎo', alias: ['败酱', '苦菜'], pinLei: '中品', nature: '平', flavor: ['苦', '辛'], meridian: ['胃', '大肠', '肝'], toxicity: '无毒', effects: ['清热解毒', '消痈排脓', '祛瘀止痛'], indications: '暴热火疮赤气，疥瘙疽痔马鞍热气', dosage: '6-15g', usage: '煎服', classicText: '味苦，平。主暴热火疮赤气，疥瘙疽痔马鞍热气。', compatibility: ['配薏苡仁消痈排脓'], caution: '无特殊记载。', plantSource: '败酱科植物黄花败酱 Patrinia scabiosaefolia', usedPart: '全草', habitat: '全国大部分地区', image: 'images/bencao/baijiangcao.png' },
    { id: 'bc-157', name: '白蔹', pinyin: 'Bái Liǎn', alias: ['白草', '猫儿卵'], pinLei: '中品', nature: '寒', flavor: ['苦'], meridian: ['心', '胃'], toxicity: '无毒', effects: ['清热解毒', '消痈散结', '敛疮生肌'], indications: '痈肿疽疮，散结气止痛', dosage: '5-10g', usage: '煎服或外用', classicText: '味苦，平。主痈肿疽疮，散结气，止痛除热，目中赤，小儿惊痫，温疟，女子阴中肿痛。', compatibility: ['配蒲公英清热解毒'], caution: '反乌头。', plantSource: '葡萄科植物白蔹 Ampelopsis japonica', usedPart: '块根', habitat: '河南、安徽、江西', image: 'images/bencao/bailian.png' },
    { id: 'bc-158', name: '白薇', pinyin: 'Bái Wēi', alias: ['薇草', '白幕'], pinLei: '中品', nature: '寒', flavor: ['苦', '咸'], meridian: ['胃', '肝', '肾'], toxicity: '无毒', effects: ['清热凉血', '利尿通淋', '解毒疗疮'], indications: '暴中风，身热肢满，忽忽不知人', dosage: '3-12g', usage: '煎服', classicText: '味苦，平。主暴中风，身热肢满，忽忽不知人，狂惑邪气，寒热酸痛，温疟洗洗，发作有时。', compatibility: ['配地骨皮退虚热'], caution: '脾胃虚寒者忌用。', plantSource: '萝藦科植物白薇 Cynanchum atratum', usedPart: '根及根茎', habitat: '安徽、辽宁、湖北', image: 'images/bencao/baiwei.png' },
    { id: 'bc-159', name: '前胡', pinyin: 'Qián Hú', alias: ['水前胡', '姨妈菜'], pinLei: '中品', nature: '微寒', flavor: ['苦', '辛'], meridian: ['肺'], toxicity: '无毒', effects: ['降气化痰', '散风清热'], indications: '痰热胸满，咳嗽痰稠，呕逆', dosage: '3-10g', usage: '煎服', classicText: '味苦，微寒。主疗痰满胸胁中痞，心痛结气。', compatibility: ['配杏仁降气化痰', '配桑白皮泻肺平喘'], caution: '阴虚咳嗽者慎用。', plantSource: '伞形科植物白花前胡 Peucedanum praeruptorum', usedPart: '根', habitat: '浙江、湖南、四川', image: 'images/bencao/qianhu.png' },
    { id: 'bc-160', name: '常山', pinyin: 'Cháng Shān', alias: ['恒山', '鸡骨常山'], pinLei: '中品', nature: '寒', flavor: ['苦', '辛'], meridian: ['肺', '肝', '心'], toxicity: '有毒', effects: ['涌吐痰涎', '截疟'], indications: '伤寒寒热，热发温疟', dosage: '3-9g', usage: '煎服', classicText: '味苦，寒。主伤寒寒热，热发温疟，鬼毒，胸中痰结吐逆。', compatibility: ['配草果截疟'], caution: '有毒，体虚者忌用。', plantSource: '虎耳草科植物常山 Dichroa febrifuga', usedPart: '根', habitat: '四川、贵州、湖南', image: 'images/bencao/changshan.png' },

        /* 中品补充 ~ bc-231 */
    {"id":"bc-161","name":"蜀漆","pinyin":"Shǔ Qī","alias":["常山苗"],"pinLei":"中品","nature":"寒","flavor":["辛","苦"],"meridian":["肺","肝","心"],"toxicity":"有毒","effects":["涌吐截疟"],"indications":"疟及咳逆寒热","dosage":"3-6g","usage":"煎服","classicText":"味辛，平。主疟及咳逆寒热，腹中癥坚痞结。","compatibility":["配常山截疟"],"caution":"有毒，体虚者忌用。","plantSource":"虎耳草科植物常山 Dichroa febrifuga 的嫩枝叶","usedPart":"嫩枝叶","habitat":"四川、贵州、湖南","image":"images/bencao/shuqi.png"},
    {"id":"bc-162","name":"甘遂","pinyin":"Gān Suì","alias":["主田","重泽"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["肺","肾","大肠"],"toxicity":"有毒","effects":["泻水逐饮","消肿散结"],"indications":"大腹疝瘕腹满","dosage":"0.5-1.5g","usage":"入丸散","classicText":"味苦，寒。主大腹疝瘕腹满，面目浮肿，留饮宿食。","compatibility":["配大戟泻水逐饮"],"caution":"有毒，反甘草。孕妇忌用。","plantSource":"大戟科植物甘遂 Euphorbia kansui","usedPart":"块根","habitat":"陕西、河南、山西","image":"images/bencao/gansui.png"},
    {"id":"bc-163","name":"葶苈","pinyin":"Tíng Lì","alias":["大适","丁历"],"pinLei":"中品","nature":"大寒","flavor":["辛","苦"],"meridian":["肺","膀胱"],"toxicity":"无毒","effects":["泻肺平喘","行水消肿"],"indications":"癥瘕积聚结气","dosage":"3-10g","usage":"煎服","classicText":"味辛，苦，大寒。主癥瘕积聚结气，破坚逐邪。","compatibility":["配大枣泻肺平喘"],"caution":"肺虚喘促者忌用。","plantSource":"十字花科植物播娘蒿 Descurainia sophia","usedPart":"种子","habitat":"江苏、山东、安徽","image":"images/bencao/tingli.png"},
    {"id":"bc-164","name":"泽漆","pinyin":"Zé Qī","alias":["猫儿眼睛草"],"pinLei":"中品","nature":"微寒","flavor":["苦","辛"],"meridian":["大肠","小肠","肺"],"toxicity":"无毒","effects":["行水消肿","化痰止咳"],"indications":"大腹水气","dosage":"3-10g","usage":"煎服","classicText":"味苦，微寒。主皮肤热，大腹水气。","compatibility":["配白术健脾利水"],"caution":"无特殊记载。","plantSource":"大戟科植物泽漆 Euphorbia helioscopia","usedPart":"全草","habitat":"江苏、浙江、湖南","image":"images/bencao/zeqi.png"},
    {"id":"bc-165","name":"百合","pinyin":"Bǎi Hé","alias":["白百合"],"pinLei":"中品","nature":"微寒","flavor":["甘"],"meridian":["心","肺"],"toxicity":"无毒","effects":["养阴润肺","清心安神"],"indications":"邪气腹胀心痛","dosage":"6-12g","usage":"煎服","classicText":"味甘，平。主邪气腹胀心痛，利大小便，补中益气。","compatibility":["配知母养阴清热"],"caution":"风寒咳嗽者忌用。","plantSource":"百合科植物卷丹 Lilium lancifolium","usedPart":"鳞茎","habitat":"湖南、甘肃、浙江","image":"images/bencao/baihe.png"},
    {"id":"bc-166","name":"淫羊藿","pinyin":"Yín Yáng Huò","alias":["仙灵脾"],"pinLei":"中品","nature":"寒","flavor":["辛"],"meridian":["肝","肾"],"toxicity":"无毒","effects":["补肾阳","强筋骨","祛风湿"],"indications":"阴痿绝伤","dosage":"3-10g","usage":"煎服","classicText":"味辛，寒。主阴痿绝伤，茎中痛，利小便。","compatibility":["配仙茅补肾壮阳"],"caution":"阴虚火旺者忌用。","plantSource":"小檗科植物淫羊藿 Epimedium brevicornu","usedPart":"地上部分","habitat":"陕西、山西、四川","image":"images/bencao/yinyanghuo.png"},
    {"id":"bc-167","name":"蝉蜕","pinyin":"Chán Tuì","alias":["蝉壳"],"pinLei":"中品","nature":"寒","flavor":["甘"],"meridian":["肺","肝"],"toxicity":"无毒","effects":["疏散风热","利咽透疹"],"indications":"小儿惊痫","dosage":"3-6g","usage":"煎服","classicText":"味甘，寒。主小儿惊痫，妇人生子不下。","compatibility":["配薄荷疏散风热"],"caution":"无特殊记载。","plantSource":"蝉科昆虫蚱蝉 Cryptotympana atrata 的若虫羽化时脱落的皮壳","usedPart":"蜕壳","habitat":"山东、河北、河南","image":"images/bencao/chantui.png"},
    {"id":"bc-168","name":"枳实","pinyin":"Zhǐ Shí","alias":["枸橘"],"pinLei":"中品","nature":"微寒","flavor":["苦","辛"],"meridian":["脾","胃","大肠"],"toxicity":"无毒","effects":["破气消积","化痰散痞"],"indications":"大风在皮肤中","dosage":"3-10g","usage":"麸炒煎服","classicText":"味苦，寒。主大风在皮肤中如麻豆苦痒。","compatibility":["配厚朴行气消积"],"caution":"脾胃虚弱者慎用。孕妇忌用。","plantSource":"芸香科植物酸橙 Citrus aurantium","usedPart":"幼果","habitat":"四川、江西、湖南","image":"images/bencao/zhishi.png"},
    {"id":"bc-169","name":"秦皮","pinyin":"Qín Pí","alias":["梣皮"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["肝","胆"],"toxicity":"无毒","effects":["清热燥湿","收涩止痢"],"indications":"风寒湿痹","dosage":"3-12g","usage":"煎服","classicText":"味苦，微寒。主风寒湿痹，除热，目中青翳。","compatibility":["配黄柏清热燥湿"],"caution":"无特殊记载。","plantSource":"木犀科植物白蜡树 Fraxinus chinensis","usedPart":"树皮","habitat":"陕西、河北、辽宁","image":"images/bencao/qinpi.png"},
    {"id":"bc-170","name":"栀子","pinyin":"Zhī Zǐ","alias":["山栀","越桃"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["心","肺","胃","三焦"],"toxicity":"无毒","effects":["泻火除烦","清热利湿"],"indications":"五内邪气","dosage":"3-10g","usage":"煎服","classicText":"味苦，寒。主五内邪气，胃中热气。","compatibility":["配豆豉清热除烦"],"caution":"脾虚便溏者忌用。","plantSource":"茜草科植物栀子 Gardenia jasminoides","usedPart":"果实","habitat":"湖南、江西、福建","image":"images/bencao/zhizi.png"},
    {"id":"bc-171","name":"合欢","pinyin":"Hé Huān","alias":["合欢皮"],"pinLei":"中品","nature":"平","flavor":["甘"],"meridian":["心","肝"],"toxicity":"无毒","effects":["解郁安神","活血消肿"],"indications":"安五脏和心志","dosage":"6-12g","usage":"煎服","classicText":"味甘，平。主安五脏，和心志，令人欢乐无忧。","compatibility":["配酸枣仁安神"],"caution":"无特殊记载。","plantSource":"豆科植物合欢 Albizia julibrissin","usedPart":"树皮（合欢皮）","habitat":"湖北、江苏、浙江","image":"images/bencao/hehuan.png"},
    {"id":"bc-172","name":"白及","pinyin":"Bái Jí","alias":["白芨","甘根"],"pinLei":"中品","nature":"微寒","flavor":["苦","甘","涩"],"meridian":["肺","肝","胃"],"toxicity":"无毒","effects":["收敛止血","消肿生肌"],"indications":"痈肿恶疮","dosage":"3-10g","usage":"煎服","classicText":"味苦，平。主痈肿恶疮败疽。","compatibility":["配三七止血化瘀"],"caution":"反乌头。","plantSource":"兰科植物白及 Bletilla striata","usedPart":"块茎","habitat":"贵州、四川、湖南","image":"images/bencao/baiji.png"},
    {"id":"bc-173","name":"连翘","pinyin":"Lián Qiáo","alias":["黄花条"],"pinLei":"中品","nature":"微寒","flavor":["苦"],"meridian":["肺","心","小肠"],"toxicity":"无毒","effects":["清热解毒","消肿散结"],"indications":"寒热鼠瘘瘰疬","dosage":"6-15g","usage":"煎服","classicText":"味苦，平。主寒热鼠瘘瘰疬。","compatibility":["配金银花清热解毒"],"caution":"脾胃虚寒者慎用。","plantSource":"木犀科植物连翘 Forsythia suspensa","usedPart":"果实","habitat":"山西、河南、陕西","image":"images/bencao/lianqiao.png"},
    {"id":"bc-174","name":"射干","pinyin":"Shè Gān","alias":["乌扇"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["肺"],"toxicity":"有毒","effects":["清热解毒","消痰利咽"],"indications":"咳逆上气","dosage":"3-10g","usage":"煎服","classicText":"味苦，平。主咳逆上气，喉痹咽痛。","compatibility":["配麻黄宣肺利咽"],"caution":"孕妇忌用。","plantSource":"鸢尾科植物射干 Belamcanda chinensis","usedPart":"根茎","habitat":"河南、湖北、江苏","image":"images/bencao/shegan.png"},
    {"id":"bc-175","name":"夏枯草","pinyin":"Xià Kū Cǎo","alias":["棒柱头花"],"pinLei":"中品","nature":"寒","flavor":["苦","辛"],"meridian":["肝","胆"],"toxicity":"无毒","effects":["清热泻火","明目散结"],"indications":"寒热瘰疬","dosage":"9-15g","usage":"煎服","classicText":"味苦，辛，寒。主寒热瘰疬鼠瘘。","compatibility":["配玄参散结消肿"],"caution":"脾胃虚寒者慎用。","plantSource":"唇形科植物夏枯草 Prunella vulgaris","usedPart":"果穗","habitat":"河南、安徽、浙江","image":"images/bencao/xiakucao.png"},
    {"id":"bc-176","name":"蚤休","pinyin":"Zǎo Xiū","alias":["重楼"],"pinLei":"中品","nature":"微寒","flavor":["苦"],"meridian":["肝"],"toxicity":"有毒","effects":["清热解毒","消肿止痛"],"indications":"惊痫摇头弄舌","dosage":"3-9g","usage":"煎服","classicText":"味苦，微寒。主惊痫摇头弄舌。","compatibility":["配蒲公英清热解毒"],"caution":"有毒，体虚者忌用。","plantSource":"百合科植物云南重楼 Paris polyphylla var. yunnanensis","usedPart":"根茎","habitat":"云南、四川、广西","image":"images/bencao/zaoxiu.png"},
    {"id":"bc-177","name":"白头翁","pinyin":"Bái Tóu Wēng","alias":["奈何草"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["大肠","胃"],"toxicity":"无毒","effects":["清热解毒","凉血止痢"],"indications":"温疟狂易","dosage":"9-15g","usage":"煎服","classicText":"味苦，温。主温疟狂易寒热。","compatibility":["配黄连清热止痢"],"caution":"虚寒下痢者忌用。","plantSource":"毛茛科植物白头翁 Pulsatilla chinensis","usedPart":"根","habitat":"东北、华北、华东","image":"images/bencao/baitouweng.png"},
    {"id":"bc-178","name":"马兜铃","pinyin":"Mǎ Dōu Líng","alias":["葫芦罐"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["肺","大肠"],"toxicity":"无毒","effects":["清肺降气","止咳平喘"],"indications":"肺热咳嗽","dosage":"3-10g","usage":"煎服","classicText":"味苦，寒。主肺热咳嗽痰喘。","compatibility":["配杏仁止咳平喘"],"caution":"用量不宜过大。","plantSource":"马兜铃科植物北马兜铃 Aristolochia contorta","usedPart":"果实","habitat":"东北、华北、山东","image":"images/bencao/madouling.png"},
    {"id":"bc-179","name":"徐长卿","pinyin":"Xú Cháng Qīng","alias":["寥刁竹"],"pinLei":"中品","nature":"温","flavor":["辛"],"meridian":["肝","胃"],"toxicity":"无毒","effects":["祛风止痛","止痒"],"indications":"鬼物百精","dosage":"3-10g","usage":"煎服","classicText":"味辛，温。主鬼物百精蛊毒疫疾。","compatibility":["配威灵仙祛风止痛"],"caution":"无特殊记载。","plantSource":"萝藦科植物徐长卿 Cynanchum paniculatum","usedPart":"根及根茎","habitat":"江苏、浙江、湖南","image":"images/bencao/xuchangqing.png"},
    {"id":"bc-180","name":"白前","pinyin":"Bái Qián","alias":["石蓝"],"pinLei":"中品","nature":"微温","flavor":["辛","苦"],"meridian":["肺"],"toxicity":"无毒","effects":["降气消痰止咳"],"indications":"胸胁逆气","dosage":"3-10g","usage":"煎服","classicText":"味甘，微温。主胸胁逆气咳嗽上气。","compatibility":["配桔梗降气化痰"],"caution":"无特殊记载。","plantSource":"萝藦科植物柳叶白前 Cynanchum stauntonii","usedPart":"根及根茎","habitat":"浙江、江苏、安徽","image":"images/bencao/baiqian.png"},
    {"id":"bc-181","name":"萹蓄","pinyin":"Biǎn Xù","alias":["扁竹"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["膀胱"],"toxicity":"无毒","effects":["利尿通淋","杀虫止痒"],"indications":"浸淫疥瘙","dosage":"9-15g","usage":"煎服","classicText":"味苦，平。主浸淫疥瘙疽痔。","compatibility":["配瞿麦利尿通淋"],"caution":"无特殊记载。","plantSource":"蓼科植物萹蓄 Polygonum aviculare","usedPart":"地上部分","habitat":"全国大部分地区","image":"images/bencao/bianxu.png"},
    {"id":"bc-182","name":"木通","pinyin":"Mù Tōng","alias":["万年藤"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["心","小肠","膀胱"],"toxicity":"无毒","effects":["利尿通淋","清心除烦"],"indications":"除脾胃寒热","dosage":"3-6g","usage":"煎服","classicText":"味辛，平。主除脾胃寒热。","compatibility":["配生地清心利尿"],"caution":"孕妇忌用。用量不宜过大。","plantSource":"木通科植物木通 Akebia quinata","usedPart":"藤茎","habitat":"四川、湖南、浙江","image":"images/bencao/mutong.png"},
    {"id":"bc-183","name":"草蒿","pinyin":"Cǎo Hāo","alias":["青蒿"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["肝","胆"],"toxicity":"无毒","effects":["清透虚热","凉血除蒸"],"indications":"疥瘙痂痒","dosage":"6-12g","usage":"后下煎服","classicText":"味苦，寒。主疥瘙痂痒恶疮。","compatibility":["配鳖甲退虚热"],"caution":"脾胃虚寒者慎用。","plantSource":"菊科植物黄花蒿 Artemisia annua","usedPart":"地上部分","habitat":"全国大部分地区","image":"images/bencao/caohao.png"},
    {"id":"bc-184","name":"藁本","pinyin":"Gǎo Běn","alias":["藁茇"],"pinLei":"中品","nature":"温","flavor":["辛"],"meridian":["膀胱"],"toxicity":"无毒","effects":["祛风散寒","除湿止痛"],"indications":"妇人疝瘕","dosage":"3-10g","usage":"煎服","classicText":"味辛，温。主妇人疝瘕阴中寒肿痛。","compatibility":["配川芎祛风止痛"],"caution":"血虚头痛者忌用。","plantSource":"伞形科植物藁本 Ligusticum sinense","usedPart":"根及根茎","habitat":"四川、陕西、湖南","image":"images/bencao/gaoben.png"},
    {"id":"bc-185","name":"贯众","pinyin":"Guàn Zhòng","alias":["贯渠"],"pinLei":"中品","nature":"微寒","flavor":["苦"],"meridian":["肝","脾"],"toxicity":"有毒","effects":["清热解毒","凉血止血"],"indications":"腹中邪热","dosage":"3-10g","usage":"煎服","classicText":"味苦，微寒。主腹中邪热气。","compatibility":["配金银花清热解毒"],"caution":"有毒，不宜过量。孕妇忌用。","plantSource":"鳞毛蕨科植物粗茎鳞毛蕨 Dryopteris crassirhizoma","usedPart":"根茎","habitat":"东北、华北","image":"images/bencao/guanzhong.png"},
    {"id":"bc-186","name":"百部根","pinyin":"Bǎi Bù Gēn","alias":["百部"],"pinLei":"中品","nature":"微温","flavor":["甘","苦"],"meridian":["肺"],"toxicity":"无毒","effects":["润肺止咳","杀虫灭虱"],"indications":"咳嗽上气","dosage":"3-10g","usage":"煎服","classicText":"味甘，微温。主咳嗽上气。","compatibility":["配紫菀润肺止咳"],"caution":"无特殊记载。","plantSource":"百部科植物直立百部 Stemona sessilifolia","usedPart":"块根","habitat":"浙江、安徽、江苏","image":"images/bencao/baibugen.png"},
    {"id":"bc-187","name":"艾叶","pinyin":"Ài Yè","alias":["艾蒿"],"pinLei":"中品","nature":"微温","flavor":["苦","辛"],"meridian":["脾","肝","肾"],"toxicity":"无毒","effects":["散寒止痛","温经止血"],"indications":"灸百病","dosage":"3-9g","usage":"煎服或灸","classicText":"味苦，微温。主灸百病。","compatibility":["配香附温经止血"],"caution":"阴虚血热者忌用。","plantSource":"菊科植物艾 Artemisia argyi","usedPart":"叶","habitat":"全国大部分地区","image":"images/bencao/aiye.png"},
    {"id":"bc-188","name":"水萍","pinyin":"Shuǐ Píng","alias":["浮萍"],"pinLei":"中品","nature":"寒","flavor":["辛"],"meridian":["肺","膀胱"],"toxicity":"无毒","effects":["发汗解表","透疹利尿"],"indications":"暴热身痒","dosage":"3-10g","usage":"煎服","classicText":"味辛，寒。主暴热身痒。","compatibility":["配牛蒡子透疹止痒"],"caution":"体弱自汗者忌用。","plantSource":"浮萍科植物紫萍 Spirodela polyrrhiza","usedPart":"全草","habitat":"全国大部分地区","image":"images/bencao/shuiping.png"},
    {"id":"bc-189","name":"蒲黄","pinyin":"Pú Huáng","alias":["蒲草黄"],"pinLei":"中品","nature":"平","flavor":["甘"],"meridian":["肝","心包"],"toxicity":"无毒","effects":["止血化瘀","利尿通淋"],"indications":"心腹膀胱寒热","dosage":"3-10g","usage":"包煎","classicText":"味甘，平。主心腹膀胱寒热。","compatibility":["配五灵脂活血止痛"],"caution":"孕妇忌用。","plantSource":"香蒲科植物水烛香蒲 Typha angustifolia","usedPart":"花粉","habitat":"浙江、江苏、山东","image":"images/bencao/puhuang.png"},
    {"id":"bc-190","name":"兰草","pinyin":"Lán Cǎo","alias":["佩兰"],"pinLei":"中品","nature":"平","flavor":["辛"],"meridian":["脾","胃"],"toxicity":"无毒","effects":["芳香化湿","醒脾开胃"],"indications":"利水道","dosage":"3-10g","usage":"后下煎服","classicText":"味辛，平。主利水道，杀蛊毒。","compatibility":["配藿香芳香化湿"],"caution":"阴虚血燥者忌用。","plantSource":"菊科植物佩兰 Eupatorium fortunei","usedPart":"地上部分","habitat":"江苏、浙江、河北","image":"images/bencao/lancao.png"},
    {"id":"bc-191","name":"忍冬","pinyin":"Rěn Dōng","alias":["金银花"],"pinLei":"中品","nature":"寒","flavor":["甘"],"meridian":["肺","心","胃"],"toxicity":"无毒","effects":["清热解毒","疏散风热"],"indications":"寒热身肿","dosage":"6-15g","usage":"煎服","classicText":"味甘，温。主寒热身肿。","compatibility":["配连翘清热解毒"],"caution":"脾胃虚寒者忌用。","plantSource":"忍冬科植物忍冬 Lonicera japonica","usedPart":"花蕾（金银花）","habitat":"山东、河南、浙江","image":"images/bencao/rendong.png"},
    {"id":"bc-192","name":"大青","pinyin":"Dà Qīng","alias":["蓝靛叶"],"pinLei":"中品","nature":"寒","flavor":["苦"],"meridian":["胃","心"],"toxicity":"无毒","effects":["清热解毒","凉血消斑"],"indications":"时气头痛","dosage":"9-15g","usage":"煎服","classicText":"味苦，大寒。主时气头痛大热。","compatibility":["配板蓝根清热解毒"],"caution":"脾胃虚寒者忌用。","plantSource":"十字花科植物菘蓝 Isatis indigotica","usedPart":"叶","habitat":"河北、江苏、安徽","image":"images/bencao/daqing.png"},
    {"id":"bc-193","name":"藿香","pinyin":"Huò Xiāng","alias":["土藿香"],"pinLei":"中品","nature":"微温","flavor":["辛"],"meridian":["脾","胃","肺"],"toxicity":"无毒","effects":["芳香化浊","和中止呕"],"indications":"风水毒肿","dosage":"3-10g","usage":"后下","classicText":"味辛，微温。主风水毒肿。","compatibility":["配佩兰芳香化湿"],"caution":"阴虚火旺者忌用。","plantSource":"唇形科植物广藿香 Pogostemon cablin","usedPart":"地上部分","habitat":"广东、海南","image":"images/bencao/huoxiang.png"},
    {"id":"bc-194","name":"使君子","pinyin":"Shǐ Jūn Zǐ","alias":["留求子"],"pinLei":"中品","nature":"温","flavor":["甘"],"meridian":["脾","胃"],"toxicity":"无毒","effects":["杀虫消积"],"indications":"小儿疳积","dosage":"3-10g","usage":"煎服","classicText":"味甘，温。主小儿疳积。","compatibility":["配苦楝皮杀虫"],"caution":"大量服用可致呃逆。","plantSource":"使君子科植物使君子 Quisqualis indica","usedPart":"果实","habitat":"四川、广东、广西","image":"images/bencao/shijunzi.png"},
    {"id":"bc-195","name":"缩砂蜜","pinyin":"Suō Shā Mì","alias":["砂仁"],"pinLei":"中品","nature":"温","flavor":["辛"],"meridian":["脾","胃","肾"],"toxicity":"无毒","effects":["化湿开胃","温脾止泻"],"indications":"虚劳冷泻","dosage":"3-6g","usage":"后下","classicText":"味辛，温。主虚劳冷泻。","compatibility":["配木香行气止痛"],"caution":"阴虚津亏者慎用。","plantSource":"姜科植物阳春砂 Amomum villosum","usedPart":"果实（砂仁）","habitat":"广东、云南、广西","image":"images/bencao/shuoshami.png"},
    {"id":"bc-196","name":"益智仁","pinyin":"Yì Zhì Rén","alias":["益智子"],"pinLei":"中品","nature":"温","flavor":["辛"],"meridian":["脾","肾"],"toxicity":"无毒","effects":["温脾止泻","摄唾暖肾"],"indications":"遗精虚漏","dosage":"3-10g","usage":"煎服","classicText":"味辛，温。主遗精虚漏。","compatibility":["配乌药温肾散寒"],"caution":"阴虚火旺者忌用。","plantSource":"姜科植物益智 Alpinia oxyphylla","usedPart":"果实","habitat":"海南、广东、广西","image":"images/bencao/yizhiren.png"},
    {"id":"bc-197","name":"高良姜","pinyin":"Gāo Liáng Jiāng","alias":["良姜"],"pinLei":"中品","nature":"热","flavor":["辛"],"meridian":["脾","胃"],"toxicity":"无毒","effects":["温胃止呕","散寒止痛"],"indications":"胃中冷逆","dosage":"3-6g","usage":"煎服","classicText":"味辛，大温。主胃中冷逆。","compatibility":["配香附散寒止痛"],"caution":"热证忌用。","plantSource":"姜科植物高良姜 Alpinia officinarum","usedPart":"根茎","habitat":"广东、广西、海南","image":"images/bencao/gaoliangjiang.png"},
    {"id":"bc-198","name":"没药","pinyin":"Mò Yào","alias":["末药"],"pinLei":"中品","nature":"平","flavor":["苦","辛"],"meridian":["肝","心"],"toxicity":"无毒","effects":["活血止痛","消肿生肌"],"indications":"金疮杖疮","dosage":"3-5g","usage":"煎服","classicText":"味苦，平。主金疮杖疮诸恶疮。","compatibility":["配乳香活血止痛"],"caution":"孕妇忌用。","plantSource":"橄榄科植物没药树 Commiphora myrrha 的树脂","usedPart":"树脂（进口药材）","habitat":"索马里、埃塞俄比亚","image":"images/bencao/moyao.png"},
    {"id":"bc-199","name":"乳香","pinyin":"Rǔ Xiāng","alias":["熏陆香"],"pinLei":"中品","nature":"温","flavor":["辛","苦"],"meridian":["肝","心"],"toxicity":"无毒","effects":["活血行气止痛","消肿生肌"],"indications":"风水毒肿","dosage":"3-5g","usage":"煎服","classicText":"味辛，温。主风水毒肿。","compatibility":["配没药活血止痛"],"caution":"孕妇忌用。","plantSource":"橄榄科植物乳香树 Boswellia carterii 的树脂","usedPart":"树脂（进口药材）","habitat":"索马里、埃塞俄比亚","image":"images/bencao/ruxiang.png"},
    {"id":"bc-200","name":"石灰","pinyin":"Shí Huī","alias":["生石灰"],"pinLei":"下品","nature":"温","flavor":["辛"],"meridian":["肝","胃"],"toxicity":"有毒","effects":["燥湿杀虫","止血定痛"],"indications":"疽疡疥瘙","dosage":"外用适量","usage":"外用","classicText":"味辛，温。主疽疡疥瘙，热气恶疮。","compatibility":["配大黄解毒消肿"],"caution":"有毒，仅供外用。","plantSource":"碳酸钙矿物（石灰岩煅烧而成）","usedPart":"矿石","habitat":"全国大部分地区","image":"images/bencao/shihui.png"},
    {"id":"bc-201","name":"铅丹","pinyin":"Qiān Dān","alias":["黄丹"],"pinLei":"下品","nature":"微寒","flavor":["辛"],"meridian":["心","脾"],"toxicity":"有毒","effects":["拔毒生肌","杀虫止痒"],"indications":"吐逆胃反","dosage":"外用适量","usage":"外用","classicText":"味辛，微寒。主吐逆胃反。","compatibility":["配煅石膏拔毒生肌"],"caution":"有毒，内服宜慎。","plantSource":"铅的氧化物矿物 Pb₃O₄（黄丹）","usedPart":"矿石","habitat":"河南、湖南、广东","image":"images/bencao/qiandan.png"},
    {"id":"bc-202","name":"代赭","pinyin":"Dài Zhě","alias":["代赭石"],"pinLei":"下品","nature":"寒","flavor":["苦"],"meridian":["肝","心包"],"toxicity":"无毒","effects":["平肝镇逆","凉血止血"],"indications":"鬼疰贼风","dosage":"9-15g","usage":"先煎","classicText":"味苦，寒。主鬼疰贼风蛊毒。","compatibility":["配旋覆花降逆止呕"],"caution":"虚寒证忌用。孕妇慎用。","plantSource":"氧化物类矿物赤铁矿 Hematite","usedPart":"矿石","habitat":"山西、河北、河南","image":"images/bencao/daizhe.png"},
    {"id":"bc-203","name":"羊踯躅","pinyin":"Yáng Zhí Zhú","alias":["闹羊花"],"pinLei":"下品","nature":"温","flavor":["辛"],"meridian":["肝"],"toxicity":"有大毒","effects":["驱风除湿","散瘀止痛"],"indications":"贼风在皮肤中","dosage":"0.3-0.6g","usage":"入丸散","classicText":"味辛，温。主贼风在皮肤中淫淫痛。","compatibility":["配秦艽祛风除湿"],"caution":"有大毒，严格控制用量。","plantSource":"杜鹃花科植物羊踯躅 Rhododendron molle","usedPart":"花（闹羊花）","habitat":"江苏、浙江、安徽","image":"images/bencao/yangzhizhu.png"},
    {"id":"bc-204","name":"茵芋","pinyin":"Yīn Yù","alias":["莞草"],"pinLei":"下品","nature":"温","flavor":["苦","辛"],"meridian":["肝","肾"],"toxicity":"有毒","effects":["祛风湿","止痛"],"indications":"诸关节风湿痹痛","dosage":"1.5-3g","usage":"浸酒","classicText":"味苦，温。主诸关节风湿痹痛。","compatibility":["配威灵仙祛风除湿"],"caution":"有毒，不宜久服。","plantSource":"芸香科植物茵芋 Skimmia reevesiana","usedPart":"叶","habitat":"湖南、贵州、浙江","image":"images/bencao/yinyu.png"},
    {"id":"bc-205","name":"木鳖子","pinyin":"Mù Bié Zǐ","alias":["土木鳖"],"pinLei":"下品","nature":"温","flavor":["苦","甘"],"meridian":["肝","脾"],"toxicity":"有毒","effects":["散结消肿","攻毒疗疮"],"indications":"恶疮","dosage":"0.9-1.2g","usage":"入丸散","classicText":"味甘，温，有毒。主恶疮。","compatibility":["配蒲公英消肿解毒"],"caution":"有毒，体虚者忌用。","plantSource":"葫芦科植物木鳖子 Momordica cochinchinensis","usedPart":"种子","habitat":"广西、四川、湖北","image":"images/bencao/mubiezi.png"},
    {"id":"bc-206","name":"巴豆","pinyin":"Bā Dòu","alias":["巴菽","刚子"],"pinLei":"下品","nature":"热","flavor":["辛"],"meridian":["胃","大肠"],"toxicity":"有大毒","effects":["泻下冷积","逐水退肿"],"indications":"伤寒温疟","dosage":"0.1-0.3g","usage":"入丸散","classicText":"味辛，温。主伤寒温疟寒热，破癥瘕结聚坚积。","compatibility":["配大黄泻下攻积"],"caution":"有大毒，须炮制后用。孕妇忌用。畏牵牛。","plantSource":"大戟科植物巴豆 Croton tiglium","usedPart":"种子","habitat":"四川、广西、云南","image":"images/bencao/badou.png"},
    {"id":"bc-207","name":"蜀椒","pinyin":"Shǔ Jiāo","alias":["川椒","花椒"],"pinLei":"下品","nature":"温","flavor":["辛"],"meridian":["脾","胃","肾"],"toxicity":"有毒","effects":["温中止痛","杀虫止痒"],"indications":"邪气咳逆","dosage":"2-5g","usage":"煎服","classicText":"味辛，温。主邪气咳逆，温中，逐骨节皮肤死肌。","compatibility":["配干姜温中散寒"],"caution":"阴虚火旺者忌用。","plantSource":"芸香科植物花椒 Zanthoxylum bungeanum","usedPart":"果皮","habitat":"四川、陕西、河北","image":"images/bencao/shujiao.png"},
    {"id":"bc-208","name":"莽草","pinyin":"Mǎng Cǎo","alias":["芒草"],"pinLei":"下品","nature":"温","flavor":["辛"],"meridian":["肝"],"toxicity":"有毒","effects":["祛风除湿","消肿止痛"],"indications":"头风痈肿","dosage":"外用适量","usage":"外用","classicText":"味辛，温。主头风痈肿乳痈。","compatibility":["外用研末调敷"],"caution":"有毒，内服宜慎。","plantSource":"木兰科植物莽草 Illicium lanceolatum","usedPart":"果实","habitat":"长江中下游以南","image":"images/bencao/mangcao.png"},
    {"id":"bc-209","name":"荛花","pinyin":"Ráo Huā","alias":["芫花条"],"pinLei":"下品","nature":"寒","flavor":["苦"],"meridian":["肺","大肠"],"toxicity":"有毒","effects":["泻水逐饮"],"indications":"伤寒温疟","dosage":"1.5-3g","usage":"醋炙煎服","classicText":"味苦，寒。主伤寒温疟，下十二经水。","compatibility":["配甘遂泻水逐饮"],"caution":"有毒，反甘草。","plantSource":"瑞香科植物荛花 Wikstroemia canescens","usedPart":"花蕾","habitat":"湖南、湖北、江西","image":"images/bencao/raohua.png"},
    {"id":"bc-210","name":"狼毒","pinyin":"Láng Dú","alias":["续毒"],"pinLei":"下品","nature":"平","flavor":["辛"],"meridian":["肺","脾"],"toxicity":"有毒","effects":["逐水祛痰","杀虫疗疮"],"indications":"咳逆上气","dosage":"0.3-1g","usage":"入丸散","classicText":"味辛，平。主咳逆上气，破积聚饮食。","compatibility":["配附子散寒止痛"],"caution":"有毒，体虚者忌用。反甘草。","plantSource":"大戟科植物狼毒大戟 Euphorbia fischeriana","usedPart":"根","habitat":"东北、华北","image":"images/bencao/langdu.png"},
    {"id":"bc-211","name":"鬼臼","pinyin":"Guǐ Jiù","alias":["八角莲"],"pinLei":"下品","nature":"温","flavor":["辛"],"meridian":["肺"],"toxicity":"有毒","effects":["祛痰散结","解毒辟秽"],"indications":"杀蛊毒","dosage":"1.5-3g","usage":"入丸散","classicText":"味辛，温。主杀蛊毒鬼疰精物。","compatibility":["配雄黄解毒辟秽"],"caution":"有毒，体虚者忌用。","plantSource":"小檗科植物八角莲 Dysosma versipellis","usedPart":"根茎","habitat":"四川、贵州、湖南","image":"images/bencao/guijiu.png"},
    {"id":"bc-212","name":"白附子","pinyin":"Bái Fù Zǐ","alias":["禹白附"],"pinLei":"下品","nature":"温","flavor":["辛","甘"],"meridian":["胃","肝"],"toxicity":"有毒","effects":["祛风痰","定惊搐","解毒散结"],"indications":"中风失音","dosage":"3-6g","usage":"煎服","classicText":"味甘，温。主心痛血痹。","compatibility":["配天南星祛风化痰"],"caution":"有毒，孕妇忌用。生品内服宜慎。","plantSource":"天南星科植物独角莲 Typhonium giganteum","usedPart":"块茎","habitat":"河南、甘肃、山西","image":"images/bencao/baifuzi.png"},
    {"id":"bc-213","name":"天南星","pinyin":"Tiān Nán Xīng","alias":["虎掌"],"pinLei":"下品","nature":"温","flavor":["苦","辛"],"meridian":["肺","肝","脾"],"toxicity":"有毒","effects":["祛风止痉","化痰散结"],"indications":"心痛寒热","dosage":"3-9g","usage":"制后煎服","classicText":"味苦，温。主心痛寒热结气。","compatibility":["配半夏燥湿化痰"],"caution":"有毒，须炮制后用。孕妇忌用。","plantSource":"天南星科植物天南星 Arisaema heterophyllum","usedPart":"块茎","habitat":"河南、河北、四川","image":"images/bencao/tiannanxing.png"},
    {"id":"bc-214","name":"钩吻","pinyin":"Gōu Wěn","alias":["断肠草"],"pinLei":"下品","nature":"温","flavor":["辛"],"meridian":["肝"],"toxicity":"有大毒","effects":["祛风消肿","止痛"],"indications":"金疮乳痈","dosage":"外用适量","usage":"外用","classicText":"味辛，温。主金疮乳痈中恶风。","compatibility":["外用捣敷"],"caution":"有大毒，严禁内服！","plantSource":"马钱科植物胡蔓藤 Gelsemium elegans","usedPart":"全草（断肠草）","habitat":"广东、广西、云南","image":"images/bencao/gouwen.png"},
    {"id":"bc-215","name":"莨菪子","pinyin":"Làng Dàng Zǐ","alias":["天仙子"],"pinLei":"下品","nature":"温","flavor":["苦"],"meridian":["心","胃"],"toxicity":"有毒","effects":["解痉止痛","安神定喘"],"indications":"齿痛出虫","dosage":"0.06-0.6g","usage":"入丸散","classicText":"味苦，甘，有毒。主齿痛出虫。","compatibility":["配延胡索止痛"],"caution":"有毒，青光眼患者忌用。","plantSource":"茄科植物莨菪 Hyoscyamus niger","usedPart":"种子（天仙子）","habitat":"河南、河北、辽宁","image":"images/bencao/langdangzi.png"},
    {"id":"bc-216","name":"藿芦","pinyin":"Huò Lú","alias":["鹿藿"],"pinLei":"下品","nature":"寒","flavor":["咸"],"meridian":["肝","胃"],"toxicity":"有毒","effects":["杀虫解毒"],"indications":"蛊毒","dosage":"外用适量","usage":"外用","classicText":"味咸，寒。主蛊毒。","compatibility":["外用研末调敷"],"caution":"有毒，内服宜慎。","plantSource":"百合科植物藜芦 Veratrum nigrum","usedPart":"根及根茎","habitat":"东北、华北","image":"images/bencao/huolu.png"},
    {"id":"bc-217","name":"商陆","pinyin":"Shāng Lù","alias":["当陆"],"pinLei":"下品","nature":"寒","flavor":["苦"],"meridian":["肺","脾","肾"],"toxicity":"有毒","effects":["泻下利水","消肿散结"],"indications":"水肿疝瘕","dosage":"3-9g","usage":"煎服","classicText":"味辛，平。主水肿疝瘕痹。","compatibility":["配鲤鱼利水消肿"],"caution":"有毒，脾虚水肿者忌用。","plantSource":"商陆科植物商陆 Phytolacca acinosa","usedPart":"根","habitat":"河南、湖北、安徽","image":"images/bencao/shanglu.png"},
    {"id":"bc-218","name":"野狼牙","pinyin":"Yě Láng Yá","alias":["狼牙"],"pinLei":"下品","nature":"寒","flavor":["酸"],"meridian":["肝","胃"],"toxicity":"有毒","effects":["杀虫止痒"],"indications":"邪气热气","dosage":"外用适量","usage":"外用","classicText":"味酸，寒。主邪气热气。","compatibility":["外用煎洗"],"caution":"有毒，内服宜慎。","plantSource":"蔷薇科植物龙芽草 Agrimonia pilosa","usedPart":"根或全草","habitat":"东北、华北","image":"images/bencao/yelangya.png"},
    {"id":"bc-219","name":"羊蹄","pinyin":"Yáng Tí","alias":["牛舌大黄"],"pinLei":"下品","nature":"寒","flavor":["苦"],"meridian":["心","肝"],"toxicity":"无毒","effects":["清热解毒","杀虫止痒","凉血止血"],"indications":"头秃疥瘙","dosage":"9-15g","usage":"煎服或外用","classicText":"味苦，寒。主头秃疥瘙除热。","compatibility":["外用捣敷止痒"],"caution":"脾胃虚寒者忌用。","plantSource":"蓼科植物羊蹄 Rumex japonicus","usedPart":"根","habitat":"全国大部分地区","image":"images/bencao/yangti.png"},
    {"id":"bc-220","name":"鹿藿","pinyin":"Lù Huò","alias":["野绿豆"],"pinLei":"下品","nature":"平","flavor":["苦"],"meridian":["肝","胃"],"toxicity":"无毒","effects":["祛风解毒"],"indications":"蛊毒","dosage":"9-15g","usage":"煎服","classicText":"味苦，平。主蛊毒。","compatibility":["配金银花清热解毒"],"caution":"无特殊记载。","plantSource":"豆科植物鹿藿 Rhynchosia volubilis","usedPart":"全草","habitat":"江苏、浙江、湖南","image":"images/bencao/luhuo.png"},
    {"id":"bc-221","name":"赤地利","pinyin":"Chì Dì Lì","alias":["山荞麦"],"pinLei":"下品","nature":"平","flavor":["苦"],"meridian":["肝","脾"],"toxicity":"无毒","effects":["清热解毒","活血止痛"],"indications":"赤气诸毒","dosage":"9-15g","usage":"煎服","classicText":"味苦，平。主赤气诸毒。","compatibility":["配连翘清热解毒"],"caution":"无特殊记载。","plantSource":"蓼科植物金线草 Antenoron filiforme（一说赤地利 Polygonum chinense）","usedPart":"根","habitat":"长江流域以南","image":"images/bencao/chidili.png"},
    {"id":"bc-222","name":"白敛","pinyin":"Bái Liǎn","alias":["白草"],"pinLei":"下品","nature":"寒","flavor":["苦"],"meridian":["心","胃"],"toxicity":"无毒","effects":["清热解毒","消痈散结"],"indications":"痈肿疽疮","dosage":"5-10g","usage":"煎服或外用","classicText":"味苦，平。主痈肿疽疮，散结气止痛。","compatibility":["配蒲公英清热解毒"],"caution":"反乌头。","plantSource":"葡萄科植物白蔹 Ampelopsis japonica","usedPart":"块根","habitat":"河南、安徽、江西","image":"images/bencao/bailian2.png"},
    {"id":"bc-223","name":"青葙子","pinyin":"Qīng Xiāng Zǐ","alias":["草决明"],"pinLei":"下品","nature":"微寒","flavor":["苦"],"meridian":["肝"],"toxicity":"无毒","effects":["清肝泻火","明目退翳"],"indications":"邪气皮肤中热","dosage":"3-10g","usage":"煎服","classicText":"味苦，微寒。主邪气皮肤中热。","compatibility":["配决明子清肝明目"],"caution":"瞳孔散大者忌用。","plantSource":"苋科植物青葙 Celosia argentea","usedPart":"种子","habitat":"全国大部分地区","image":"images/bencao/qingxiangzi.png"},
    {"id":"bc-224","name":"虎掌","pinyin":"Hǔ Zhǎng","alias":["天南星"],"pinLei":"下品","nature":"温","flavor":["苦","辛"],"meridian":["肺","肝","脾"],"toxicity":"有毒","effects":["祛风止痉","化痰散结"],"indications":"心痛寒热","dosage":"3-9g","usage":"制后煎服","classicText":"味苦，温。主心痛寒热结气。","compatibility":["配半夏燥湿化痰"],"caution":"有毒，须炮制后用。","plantSource":"天南星科植物掌叶半夏 Pinellia pedatisecta","usedPart":"块根","habitat":"河南、河北、陕西","image":"images/bencao/huzhang.png"},
    {"id":"bc-225","name":"鸢尾","pinyin":"Yuān Wěi","alias":["乌园"],"pinLei":"下品","nature":"平","flavor":["苦"],"meridian":["肝"],"toxicity":"有毒","effects":["解毒消肿","祛痰利咽"],"indications":"蛊毒邪气","dosage":"1.5-3g","usage":"入丸散","classicText":"味苦，平。主蛊毒邪气。","compatibility":["外用解毒消肿"],"caution":"有毒，内服宜慎。","plantSource":"鸢尾科植物鸢尾 Iris tectorum","usedPart":"根茎","habitat":"湖北、四川、浙江","image":"images/bencao/yuanwei.png"},
    {"id":"bc-226","name":"石龙芮","pinyin":"Shí Lóng Ruì","alias":["水堇"],"pinLei":"下品","nature":"平","flavor":["苦"],"meridian":["心"],"toxicity":"有毒","effects":["祛风除湿","解毒消肿"],"indications":"风寒湿痹","dosage":"1.5-3g","usage":"外用","classicText":"味苦，平。主风寒湿痹。","compatibility":["外用捣敷"],"caution":"有毒，内服宜慎。","plantSource":"毛茛科植物石龙芮 Ranunculus sceleratus","usedPart":"全草","habitat":"全国大部分地区","image":"images/bencao/shilongrui.png"},
    {"id":"bc-227","name":"蛇含","pinyin":"Shé Hán","alias":["蛇衔"],"pinLei":"下品","nature":"微寒","flavor":["苦"],"meridian":["肝","肺"],"toxicity":"无毒","effects":["清热解毒","止血"],"indications":"惊痫寒热","dosage":"6-12g","usage":"煎服","classicText":"味苦，微寒。主惊痫寒热邪气。","compatibility":["配紫花地丁清热解毒"],"caution":"无特殊记载。","plantSource":"蔷薇科植物蛇含委陵菜 Potentilla kleiniana","usedPart":"全草","habitat":"全国大部分地区","image":"images/bencao/shehan.png"},
    {"id":"bc-228","name":"及己","pinyin":"Jí Jǐ","alias":["獐耳细辛"],"pinLei":"下品","nature":"平","flavor":["苦"],"meridian":["肝"],"toxicity":"有毒","effects":["活血止痛"],"indications":"诸恶疮","dosage":"1.5-3g","usage":"外用","classicText":"味苦，平。主诸恶疮疥痂瘘。","compatibility":["外用研末调敷"],"caution":"有毒，内服宜慎。","plantSource":"金粟兰科植物及己 Chloranthus serratus","usedPart":"根及根茎","habitat":"长江流域以南","image":"images/bencao/jiji.png"},
    {"id":"bc-229","name":"姑活","pinyin":"Gū Huó","alias":["冬葵子"],"pinLei":"下品","nature":"温","flavor":["甘"],"meridian":["肝","肾"],"toxicity":"无毒","effects":["祛风除湿"],"indications":"大风邪气","dosage":"6-12g","usage":"煎服","classicText":"味甘，温。主大风邪气。","compatibility":["配独活祛风除湿"],"caution":"无特殊记载。","plantSource":"菊科植物天名精 Carpesium abrotanoides（原植物有争议）","usedPart":"全草","habitat":"湖南、贵州、江苏","image":"images/bencao/guhuo.png"},
    {"id":"bc-230","name":"别羁","pinyin":"Bié Jī","alias":["别枝"],"pinLei":"下品","nature":"微温","flavor":["苦"],"meridian":["肝"],"toxicity":"无毒","effects":["祛风除湿"],"indications":"风寒湿痹","dosage":"6-12g","usage":"煎服","classicText":"味苦，微温。主风寒湿痹。","compatibility":["配秦艽祛风除湿"],"caution":"无特殊记载。","plantSource":"菊科植物（具体原植物有争议，一说为菊科山紫菀属）","usedPart":"全草","habitat":"华东、华中","image":"images/bencao/bieji.png"},
    {"id":"bc-231","name":"翘根","pinyin":"Qiáo Gēn","alias":["连翘根"],"pinLei":"下品","nature":"寒","flavor":["甘"],"meridian":["胃"],"toxicity":"无毒","effects":["清热解毒"],"indications":"下热气","dosage":"6-12g","usage":"煎服","classicText":"味甘，寒。主下热气。","compatibility":["配金银花清热解毒"],"caution":"无特殊记载。","plantSource":"木犀科植物连翘 Forsythia suspensa","usedPart":"根","habitat":"山西、河南、陕西","image":"images/bencao/qiaogen.png"},
  ];

  var ALL_HERBS = HERB_DATA.concat(HERB_DATA_MIDDLE);

  /* =========================================================================
   * 核心函数
   * ========================================================================= */

  function getAll() {
    return ALL_HERBS.slice();
  }

  function getByPinLei(pinLei) {
    return ALL_HERBS.filter(function (h) { return h.pinLei === pinLei; });
  }

  function getByNature(nature) {
    return ALL_HERBS.filter(function (h) { return h.nature === nature; });
  }

  function getByMeridian(meridian) {
    return ALL_HERBS.filter(function (h) { return h.meridian.indexOf(meridian) !== -1; });
  }

  function search(keyword) {
    if (!keyword) return getAll();
    var kw = keyword.toLowerCase();
    return ALL_HERBS.filter(function (h) {
      return h.name.indexOf(keyword) !== -1 ||
             h.pinyin.toLowerCase().indexOf(kw) !== -1 ||
             h.effects.join(' ').indexOf(keyword) !== -1 ||
             h.indications.indexOf(keyword) !== -1 ||
             h.alias.join(' ').indexOf(keyword) !== -1;
    });
  }

  function getById(id) {
    for (var i = 0; i < ALL_HERBS.length; i++) {
      if (ALL_HERBS[i].id === id) return ALL_HERBS[i];
    }
    return null;
  }

  /* =========================================================================
   * 草药图片和视频映射（IIFE顶层，供跨模块访问）
   * ========================================================================= */

  // ═══════════════════════════════════════════════════════
   // 百度百科真实药材图片（159味，来源：百度百科概述图）
   // ═══════════════════════════════════════════════════════
  var herbImageMap = {
    '丹沙': 'images/bencao/丹沙.jpg', '云母': 'images/bencao/云母.jpg',
    '玉泉': 'images/bencao/玉泉.jpg', '石钟乳': 'images/bencao/石钟乳.jpg',
    '矾石': 'images/bencao/矾石.jpg', '硝石': 'images/bencao/硝石.jpg',
    '滑石': 'images/bencao/滑石.jpg', '紫石英': 'images/bencao/紫石英.jpg',
    '白石英': 'images/bencao/白石英.jpg', '赤石脂': 'images/bencao/赤石脂.jpg',
    '禹余粮': 'images/bencao/禹余粮.jpg', '青石脂': 'images/bencao/青石脂.jpg',
    '黄石脂': 'images/bencao/黄石脂.jpg', '白石脂': 'images/bencao/白石脂.jpg',
    '黑石脂': 'images/bencao/黑石脂.jpg', '太一余粮': 'images/bencao/太一余粮.jpg',
    '甘草': 'images/bencao/甘草.jpg', '人参': 'images/bencao/人参.jpg',
    '黄芪': 'images/bencao/黄芪.jpg', '白术': 'images/bencao/白术.jpg',
    '薯蓣': 'images/bencao/薯蓣.jpg', '当归': 'images/bencao/当归.jpg',
    '地黄': 'images/bencao/地黄.jpg', '天门冬': 'images/bencao/天门冬.jpg',
    '麦门冬': 'images/bencao/麦门冬.jpg', '细辛': 'images/bencao/细辛.jpg',
    '柴胡': 'images/bencao/柴胡.jpg', '黄连': 'images/bencao/黄连.jpg',
    '防风': 'images/bencao/防风.jpg', '芍药': 'images/bencao/芍药.jpg',
    '芎䓖': 'images/bencao/芎䓖.jpg', '独活': 'images/bencao/独活.jpg',
    '升麻': 'images/bencao/升麻.jpg', '菊花': 'images/bencao/菊花.jpg',
    '蓍实': 'images/bencao/蓍实.jpg', '防己': 'images/bencao/防己.jpg',
    '牛膝': 'images/bencao/牛膝.jpg', '杜仲': 'images/bencao/杜仲.jpg',
    '干地黄': 'images/bencao/干地黄.jpg', '续断': 'images/bencao/续断.jpg',
    '五味子': 'images/bencao/五味子.jpg', '枸杞子': 'images/bencao/枸杞子.jpg',
    '菟丝子': 'images/bencao/菟丝子.jpg', '沙参': 'images/bencao/沙参.jpg',
    '远志': 'images/bencao/远志.jpg', '龙胆': 'images/bencao/龙胆.jpg',
    '石斛': 'images/bencao/石斛.jpg', '巴戟天': 'images/bencao/巴戟天.jpg',
    '肉苁蓉': 'images/bencao/肉苁蓉.jpg', '石龙刍': 'images/bencao/石龙刍.jpg',
    '蛇床子': 'images/bencao/蛇床子.jpg', '石韦': 'images/bencao/石韦.jpg',
    '王不留行': 'images/bencao/王不留行.jpg', '肉桂': 'images/bencao/肉桂.jpg',
    '松脂': 'images/bencao/松脂.jpg', '槐实': 'images/bencao/槐实.jpg',
    '枸杞根皮': 'images/bencao/枸杞根皮.jpg', '蔓荆实': 'images/bencao/蔓荆实.jpg',
    '辛夷': 'images/bencao/辛夷.jpg', '桑上寄生': 'images/bencao/桑上寄生.jpg',
    '杜若': 'images/bencao/杜若.jpg', '柏实': 'images/bencao/柏实.jpg',
    '茯苓': 'images/bencao/茯苓.jpg', '茯神': 'images/bencao/茯神.jpg',
    '柏叶': 'images/bencao/柏叶.jpg', '天名精': 'images/bencao/天名精.jpg',
    '菥蓂子': 'images/bencao/菥蓂子.jpg', '女萎': 'images/bencao/女萎.jpg',
    '阿胶': 'images/bencao/阿胶.jpg', '泽兰': 'images/bencao/泽兰.jpg',
    '紫草': 'images/bencao/紫草.jpg', '茵陈蒿': 'images/bencao/茵陈蒿.jpg',
    '卷柏': 'images/bencao/卷柏.jpg', '白蒿': 'images/bencao/白蒿.jpg',
    '酸枣仁': 'images/bencao/酸枣仁.jpg', '蘡薁': 'images/bencao/蘡薁.jpg',
    '漏芦': 'images/bencao/漏芦.jpg', '营实': 'images/bencao/营实.jpg',
    '天冬': 'images/bencao/天冬.jpg', '白芷': 'images/bencao/白芷.jpg',
    '牡丹': 'images/bencao/牡丹.jpg', '厚朴': 'images/bencao/厚朴.jpg',
    '猪苓': 'images/bencao/猪苓.jpg', '竹叶': 'images/bencao/竹叶.jpg',
    '玄参': 'images/bencao/玄参.jpg', '决明子': 'images/bencao/决明子.jpg',
    '桔梗': 'images/bencao/桔梗.jpg', '薏苡仁': 'images/bencao/薏苡仁.jpg',
    '车前子': 'images/bencao/车前子.jpg', '茺蔚子': 'images/bencao/茺蔚子.jpg',
    '木香': 'images/bencao/木香.jpg', '龙骨': 'images/bencao/龙骨.jpg',
    '牛黄': 'images/bencao/牛黄.jpg', '麝香': 'images/bencao/麝香.jpg',
    '鹿茸': 'images/bencao/鹿茸.jpg', '龟甲': 'images/bencao/龟甲.jpg',
    '大枣': 'images/bencao/大枣.jpg', '葡萄': 'images/bencao/葡萄.jpg',
    '蓬蘽': 'images/bencao/蓬蘽.jpg', '鸡头实': 'images/bencao/鸡头实.jpg',
    '胡麻': 'images/bencao/胡麻.jpg', '麻贲': 'images/bencao/麻贲.jpg',
    '冬葵子': 'images/bencao/冬葵子.jpg', '龙眼': 'images/bencao/龙眼.jpg',
    '藕实茎': 'images/bencao/藕实茎.jpg', '橘柚': 'images/bencao/橘柚.jpg',
    '发髲': 'images/bencao/发髲.jpg', '蜂蜜': 'images/bencao/蜂蜜.jpg',
    '牡蛎': 'images/bencao/牡蛎.jpg', '桑螵蛸': 'images/bencao/桑螵蛸.jpg',
    '海蛤': 'images/bencao/海蛤.jpg', '文蛤': 'images/bencao/文蛤.jpg',
    '蜡蜜': 'images/bencao/蜡蜜.jpg', '熊脂': 'images/bencao/熊脂.jpg',
    '石蜜': 'images/bencao/石蜜.jpg', '蛴螬': 'images/bencao/蛴螬.jpg',
    '蜚虻': 'images/bencao/蜚虻.jpg', '蠮螉': 'images/bencao/蠮螉.jpg',
    '蛇蜕': 'images/bencao/蛇蜕.jpg', '雄黄': 'images/bencao/雄黄.jpg',
    '雌黄': 'images/bencao/雌黄.jpg', '石硫黄': 'images/bencao/石硫黄.jpg',
    '水银': 'images/bencao/水银.jpg', '石膏': 'images/bencao/石膏.jpg',
    '阳起石': 'images/bencao/阳起石.jpg', '磁石': 'images/bencao/磁石.jpg',
    '凝水石': 'images/bencao/凝水石.jpg', '理石': 'images/bencao/理石.jpg',
    '干姜': 'images/bencao/干姜.jpg', '半夏': 'images/bencao/半夏.jpg',
    '大黄': 'images/bencao/大黄.jpg', '附子': 'images/bencao/附子.jpg',
    '乌头': 'images/bencao/乌头.jpg', '天雄': 'images/bencao/天雄.jpg',
    '麻黄': 'images/bencao/麻黄.jpg', '葛根': 'images/bencao/葛根.jpg',
    '瓜蒌根': 'images/bencao/瓜蒌根.jpg', '苦参': 'images/bencao/苦参.jpg',
    '贝母': 'images/bencao/贝母.jpg', '黄芩': 'images/bencao/黄芩.jpg',
    '黄柏': 'images/bencao/黄柏.jpg', '茅根': 'images/bencao/茅根.jpg',
    '紫菀': 'images/bencao/紫菀.jpg', '款冬花': 'images/bencao/款冬花.jpg',
    '旋覆花': 'images/bencao/旋覆花.jpg', '藜芦': 'images/bencao/藜芦.jpg',
    '芫花': 'images/bencao/芫花.jpg', '大戟': 'images/bencao/大戟.jpg',
    '泽泻': 'images/bencao/泽泻.jpg', '秦艽': 'images/bencao/秦艽.jpg',
    '狗脊': 'images/bencao/狗脊.jpg', '白鲜皮': 'images/bencao/白鲜皮.jpg',
    '通草': 'images/bencao/通草.jpg', '瞿麦': 'images/bencao/瞿麦.jpg',
    '败酱草': 'images/bencao/败酱草.jpg', '白蔹': 'images/bencao/白蔹.jpg',
    '白薇': 'images/bencao/白薇.jpg', '前胡': 'images/bencao/前胡.jpg',
    '常山': 'images/bencao/常山.jpg',
    // ═══════════════════════════════════════════════════════
    // 百度百科真实药材图片（43味，来源：百度百科）
    // ⚠ 姑活、别羁为AI生成示意图（现代百科无收录）
    // ═══════════════════════════════════════════════════════
    '兰草': 'images/bencao/兰草.jpg', '大青': 'images/bencao/大青.jpg',
    '使君子': 'images/bencao/使君子.jpg', '高良姜': 'images/bencao/高良姜.jpg',
    '没药': 'images/bencao/没药.jpg', '乳香': 'images/bencao/乳香.jpg',
    '茵芋': 'images/bencao/茵芋.jpg', '巴豆': 'images/bencao/巴豆.jpg',
    '蜀椒': 'images/bencao/蜀椒.jpg', '莽草': 'images/bencao/莽草.jpg',
    '荛花': 'images/bencao/荛花.jpg', '鬼臼': 'images/bencao/鬼臼.jpg',
    '天南星': 'images/bencao/天南星.jpg', '钩吻': 'images/bencao/钩吻.jpg',
    '莨菪子': 'images/bencao/莨菪子.jpg', '藿芦': 'images/bencao/藿芦.jpg',
    '商陆': 'images/bencao/商陆.jpg', '野狼牙': 'images/bencao/野狼牙.jpg',
    '羊蹄': 'images/bencao/羊蹄.jpg', '鹿藿': 'images/bencao/鹿藿.jpg',
    '赤地利': 'images/bencao/赤地利.jpg', '白敛': 'images/bencao/白敛.jpg',
    '青葙子': 'images/bencao/青葙子.jpg', '虎掌': 'images/bencao/虎掌.jpg',
    '鸢尾': 'images/bencao/鸢尾.jpg', '石龙芮': 'images/bencao/石龙芮.jpg',
    '蛇含': 'images/bencao/蛇含.jpg', '及己': 'images/bencao/及己.jpg',
    '姑活': 'images/bencao/姑活.jpg', '别羁': 'images/bencao/别羁.jpg',
    '蜀漆': 'images/bencao/蜀漆.jpg', '甘遂': 'images/bencao/甘遂.jpg',
    '泽漆': 'images/bencao/泽漆.jpg', '百合': 'images/bencao/百合.jpg',
    '蝉蜕': 'images/bencao/蝉蜕.jpg', '秦皮': 'images/bencao/秦皮.jpg',
    '蚤休': 'images/bencao/蚤休.jpg', '徐长卿': 'images/bencao/徐长卿.jpg',
    '萹蓄': 'images/bencao/萹蓄.jpg', '木通': 'images/bencao/木通.jpg',
    '藁本': 'images/bencao/藁本.jpg', '贯众': 'images/bencao/贯众.jpg',
    '百部根': 'images/bencao/百部根.jpg', '水萍': 'images/bencao/水萍.jpg',
    '蒲黄': 'images/bencao/蒲黄.jpg'
  };

  // AI生成示意图的药材（现代百科无收录，无法获取真实图片）
  var aiImageHerbs = ['姑活', '别羁'];

  // ═══════════════════════════════════════════════════════
  // B站中药教学视频（212味，来源：B站搜索）
  // ═══════════════════════════════════════════════════════
  // 倪海厦《神农本草经》讲座视频映射
  // 格式: '药名': 'BV号&page=集数' — 自动跳转到讲解该药的部分
  // 视频来源: BV1iCd3YBExW（倪海厦-神农本草经-60集全【字幕版】）
  // ═══════════════════════════════════════════════════════
  var herbVideoMap = {
    // ===== 上品 - 矿物类 =====
    // 喜马拉雅 Ep4 (B站 P4-P5)
    '丹砂': 'BV1iCd3YBExW&page=4',
    '丹沙': 'BV1iCd3YBExW&page=4',
    '云母': 'BV1iCd3YBExW&page=4',
    '玉泉': 'BV1iCd3YBExW&page=4',
    '石钟乳': 'BV1iCd3YBExW&page=4',
    '涅石': 'BV1iCd3YBExW&page=4',
    '矾石': 'BV1iCd3YBExW&page=4',
    '硝石': 'BV1iCd3YBExW&page=4',
    '朴硝': 'BV1iCd3YBExW&page=4',
    // 喜马拉雅 Ep5 (B站 P5-P6)
    '滑石': 'BV1iCd3YBExW&page=5',
    '石胆': 'BV1iCd3YBExW&page=5',
    '空青': 'BV1iCd3YBExW&page=5',
    '曾青': 'BV1iCd3YBExW&page=5',
    '禹余粮': 'BV1iCd3YBExW&page=5',
    // 喜马拉雅 Ep6 (B站 P6-P7)
    '太一余粮': 'BV1iCd3YBExW&page=6',
    '白石英': 'BV1iCd3YBExW&page=6',
    '紫石英': 'BV1iCd3YBExW&page=6',
    '青石脂': 'BV1iCd3YBExW&page=6',
    '赤石脂': 'BV1iCd3YBExW&page=6',
    '黄石脂': 'BV1iCd3YBExW&page=6',
    '白石脂': 'BV1iCd3YBExW&page=6',
    '黑石脂': 'BV1iCd3YBExW&page=6',
    '白青': 'BV1iCd3YBExW&page=6',
    '扁青': 'BV1iCd3YBExW&page=6',
    '昌蒲': 'BV1iCd3YBExW&page=6',
    '鞠华': 'BV1iCd3YBExW&page=6',
    // 喜马拉雅 Ep7 (B站 P7-P8)
    '天门冬': 'BV1iCd3YBExW&page=7',
    '甘草': 'BV1iCd3YBExW&page=7',
    '干地黄': 'BV1iCd3YBExW&page=7',
    '白术': 'BV1iCd3YBExW&page=7',
    '菟丝子': 'BV1iCd3YBExW&page=7',
    // 喜马拉雅 Ep8 (B站 P8-P9)
    '牛膝': 'BV1iCd3YBExW&page=8',
    '充蔚子': 'BV1iCd3YBExW&page=8',
    '茺蔚子': 'BV1iCd3YBExW&page=8',
    '女萎': 'BV1iCd3YBExW&page=8',
    '防葵': 'BV1iCd3YBExW&page=8',
    '茈胡': 'BV1iCd3YBExW&page=8',
    '柴胡': 'BV1iCd3YBExW&page=8',
    '麦门冬': 'BV1iCd3YBExW&page=8',
    '麦冬': 'BV1iCd3YBExW&page=8',
    '独活': 'BV1iCd3YBExW&page=8',
    // 喜马拉雅 Ep9 (B站 P9-P10)
    '车前子': 'BV1iCd3YBExW&page=9',
    '木香': 'BV1iCd3YBExW&page=9',
    '署豫': 'BV1iCd3YBExW&page=9',
    '山药': 'BV1iCd3YBExW&page=9',
    '薏苡仁': 'BV1iCd3YBExW&page=9',
    '泽泻': 'BV1iCd3YBExW&page=9',
    // 喜马拉雅 Ep10 (B站 P10-P11)
    '远志': 'BV1iCd3YBExW&page=10',
    '龙胆': 'BV1iCd3YBExW&page=10',
    // 喜马拉雅 Ep11 (B站 P11-P13)
    '细辛': 'BV1iCd3YBExW&page=11',
    '石斛': 'BV1iCd3YBExW&page=11',
    '巴戟天': 'BV1iCd3YBExW&page=11',
    '白英': 'BV1iCd3YBExW&page=11',
    '白蒿': 'BV1iCd3YBExW&page=11',
    '赤箭': 'BV1iCd3YBExW&page=12',
    '奄闾子': 'BV1iCd3YBExW&page=12',
    '析蓂子': 'BV1iCd3YBExW&page=12',
    '蓍实': 'BV1iCd3YBExW&page=12',
    '赤芝': 'BV1iCd3YBExW&page=12',
    '黑芝': 'BV1iCd3YBExW&page=12',
    '青芝': 'BV1iCd3YBExW&page=12',
    '白芝': 'BV1iCd3YBExW&page=12',
    '黄芝': 'BV1iCd3YBExW&page=12',
    '紫芝': 'BV1iCd3YBExW&page=12',
    '卷柏': 'BV1iCd3YBExW&page=12',
    '蓝实': 'BV1iCd3YBExW&page=12',
    // 喜马拉雅 Ep12 (B站 P13-P14)
    '芎穷': 'BV1iCd3YBExW&page=13',
    '川芎': 'BV1iCd3YBExW&page=13',
    '蘼芜': 'BV1iCd3YBExW&page=13',
    '黄连': 'BV1iCd3YBExW&page=13',
    '络石': 'BV1iCd3YBExW&page=13',
    '蒺藜子': 'BV1iCd3YBExW&page=13',
    '黄耆': 'BV1iCd3YBExW&page=13',
    '黄芪': 'BV1iCd3YBExW&page=13',
    '肉松容': 'BV1iCd3YBExW&page=14',
    '肉苁蓉': 'BV1iCd3YBExW&page=14',
    // 喜马拉雅 Ep13 (B站 P14-P16)
    '防风': 'BV1iCd3YBExW&page=14',
    '蒲黄': 'BV1iCd3YBExW&page=14',
    '香蒲': 'BV1iCd3YBExW&page=14',
    '续断': 'BV1iCd3YBExW&page=14',
    '漏芦': 'BV1iCd3YBExW&page=15',
    '营实': 'BV1iCd3YBExW&page=15',
    '天名精': 'BV1iCd3YBExW&page=15',
    '决明子': 'BV1iCd3YBExW&page=15',
    '丹参': 'BV1iCd3YBExW&page=15',
    '茜根': 'BV1iCd3YBExW&page=15',
    '飞廉': 'BV1iCd3YBExW&page=15',
    '五味子': 'BV1iCd3YBExW&page=15',
    '旋华': 'BV1iCd3YBExW&page=15',
    '兰草': 'BV1iCd3YBExW&page=15',
    // 喜马拉雅 Ep14 (B站 P16-P18)
    '蛇床子': 'BV1iCd3YBExW&page=16',
    '地肤子': 'BV1iCd3YBExW&page=16',
    '景天': 'BV1iCd3YBExW&page=16',
    '茵陈': 'BV1iCd3YBExW&page=16',
    '茵陈蒿': 'BV1iCd3YBExW&page=16',
    '杜若': 'BV1iCd3YBExW&page=16',
    '沙参': 'BV1iCd3YBExW&page=16',
    '白兔藿': 'BV1iCd3YBExW&page=16',
    '徐长卿': 'BV1iCd3YBExW&page=17',
    '石龙刍': 'BV1iCd3YBExW&page=17',
    '薇衔': 'BV1iCd3YBExW&page=17',
    '云实': 'BV1iCd3YBExW&page=17',
    '王不留行': 'BV1iCd3YBExW&page=17',
    '升麻': 'BV1iCd3YBExW&page=17',
    '青囊': 'BV1iCd3YBExW&page=17',
    '姑活': 'BV1iCd3YBExW&page=17',
    '别羁': 'BV1iCd3YBExW&page=17',
    '屈草': 'BV1iCd3YBExW&page=17',
    '淮木': 'BV1iCd3YBExW&page=17',
    '牡桂': 'BV1iCd3YBExW&page=17',
    '菌桂': 'BV1iCd3YBExW&page=18',
    // 喜马拉雅 Ep15-16 (B站 P18-P19)
    '松脂': 'BV1iCd3YBExW&page=18',
    '槐实': 'BV1iCd3YBExW&page=18',
    '枸杞': 'BV1iCd3YBExW&page=18',
    '枸杞子': 'BV1iCd3YBExW&page=18',
    '柏实': 'BV1iCd3YBExW&page=18',
    '茯苓': 'BV1iCd3YBExW&page=18',
    '茯神': 'BV1iCd3YBExW&page=18',
    '榆皮': 'BV1iCd3YBExW&page=18',
    '酸枣': 'BV1iCd3YBExW&page=18',
    '酸枣仁': 'BV1iCd3YBExW&page=18',
    '檗木': 'BV1iCd3YBExW&page=18',
    '黄柏': 'BV1iCd3YBExW&page=18',
    '干漆': 'BV1iCd3YBExW&page=19',
    '五加皮': 'BV1iCd3YBExW&page=19',
    '蔓荆实': 'BV1iCd3YBExW&page=19',
    '蔓荆子': 'BV1iCd3YBExW&page=19',
    '辛夷': 'BV1iCd3YBExW&page=19',
    '桑上寄生': 'BV1iCd3YBExW&page=19',
    // 喜马拉雅 Ep17 (B站 P19-P21)
    '杜仲': 'BV1iCd3YBExW&page=19',
    '女贞实': 'BV1iCd3YBExW&page=19',
    '木兰': 'BV1iCd3YBExW&page=19',
    '蕤核': 'BV1iCd3YBExW&page=19',
    '橘柚': 'BV1iCd3YBExW&page=19',
    '发髲': 'BV1iCd3YBExW&page=20',
    '龙骨': 'BV1iCd3YBExW&page=20',
    '麝香': 'BV1iCd3YBExW&page=20',
    '牛黄': 'BV1iCd3YBExW&page=20',
    '熊脂': 'BV1iCd3YBExW&page=20',
    '白胶': 'BV1iCd3YBExW&page=20',
    '阿胶': 'BV1iCd3YBExW&page=20',
    '丹雄鸡': 'BV1iCd3YBExW&page=20',
    // 喜马拉雅 Ep18 (B站 P21-P22)
    '雁肪': 'BV1iCd3YBExW&page=21',
    '石蜜': 'BV1iCd3YBExW&page=21',
    '蜂子': 'BV1iCd3YBExW&page=21',
    '蜂蜜': 'BV1iCd3YBExW&page=21',
    '蜂蜡': 'BV1iCd3YBExW&page=21',
    '蜜蜡': 'BV1iCd3YBExW&page=21',
    '牡蛎': 'BV1iCd3YBExW&page=21',
    '龟甲': 'BV1iCd3YBExW&page=21',
    '桑螵蛸': 'BV1iCd3YBExW&page=21',
    '海蛤': 'BV1iCd3YBExW&page=22',
    '文蛤': 'BV1iCd3YBExW&page=22',
    '蠡鱼': 'BV1iCd3YBExW&page=22',
    // 喜马拉雅 Ep19 (B站 P22-P23)
    '鲤鱼胆': 'BV1iCd3YBExW&page=22',
    '藕实茎': 'BV1iCd3YBExW&page=22',
    '大枣': 'BV1iCd3YBExW&page=22',
    '蒲萄': 'BV1iCd3YBExW&page=22',
    '葡萄': 'BV1iCd3YBExW&page=22',
    '蓬蘽': 'BV1iCd3YBExW&page=22',
    '鸡头实': 'BV1iCd3YBExW&page=22',
    '胡麻': 'BV1iCd3YBExW&page=22',
    '麻蕡': 'BV1iCd3YBExW&page=22',
    '冬葵子': 'BV1iCd3YBExW&page=22',
    '苋实': 'BV1iCd3YBExW&page=23',
    '瓜蒂': 'BV1iCd3YBExW&page=23',
    '白瓜子': 'BV1iCd3YBExW&page=23',
    '苦菜': 'BV1iCd3YBExW&page=23',
    '雄黄': 'BV1iCd3YBExW&page=23',
    // ===== 中品 - 矿物类 =====
    // 喜马拉雅 Ep20 (B站 P23-P24)
    '石硫黄': 'BV1iCd3YBExW&page=23',
    // 喜马拉雅 Ep21 (B站 P24-P25)
    '雌黄': 'BV1iCd3YBExW&page=24',
    '水银': 'BV1iCd3YBExW&page=24',
    '石膏': 'BV1iCd3YBExW&page=24',
    '慈石': 'BV1iCd3YBExW&page=24',
    '磁石': 'BV1iCd3YBExW&page=24',
    '凝水石': 'BV1iCd3YBExW&page=24',
    '阳起石': 'BV1iCd3YBExW&page=24',
    '孔公孽': 'BV1iCd3YBExW&page=24',
    '殷孽': 'BV1iCd3YBExW&page=25',
    '铁精': 'BV1iCd3YBExW&page=25',
    '理石': 'BV1iCd3YBExW&page=25',
    '长石': 'BV1iCd3YBExW&page=25',
    '肤青': 'BV1iCd3YBExW&page=25',
    '干姜': 'BV1iCd3YBExW&page=25',
    // ===== 中品 - 草木类 =====
    // 喜马拉雅 Ep22 (B站 P25-P27)
    '枲耳实': 'BV1iCd3YBExW&page=25',
    '葛根': 'BV1iCd3YBExW&page=25',
    '瓜篓根': 'BV1iCd3YBExW&page=25',
    '瓜蒌根': 'BV1iCd3YBExW&page=25',
    '苦参': 'BV1iCd3YBExW&page=26',
    '当归': 'BV1iCd3YBExW&page=26',
    '麻黄': 'BV1iCd3YBExW&page=26',
    '通草': 'BV1iCd3YBExW&page=26',
    '芍药': 'BV1iCd3YBExW&page=26',
    '白芍': 'BV1iCd3YBExW&page=26',
    // 喜马拉雅 Ep23 (B站 P27-P28)
    '蠡实': 'BV1iCd3YBExW&page=27',
    '瞿麦': 'BV1iCd3YBExW&page=27',
    '玄参': 'BV1iCd3YBExW&page=27',
    '秦艽': 'BV1iCd3YBExW&page=27',
    '百合': 'BV1iCd3YBExW&page=27',
    '知母': 'BV1iCd3YBExW&page=27',
    '贝母': 'BV1iCd3YBExW&page=27',
    '白芷': 'BV1iCd3YBExW&page=27',
    '淫羊藿': 'BV1iCd3YBExW&page=28',
    '黄芩': 'BV1iCd3YBExW&page=28',
    // 喜马拉雅 Ep24 (B站 P28-P30)
    '狗脊': 'BV1iCd3YBExW&page=28',
    '石龙芮': 'BV1iCd3YBExW&page=28',
    '白茅根': 'BV1iCd3YBExW&page=28',
    '茅根': 'BV1iCd3YBExW&page=28',
    '紫菀': 'BV1iCd3YBExW&page=28',
    '紫草': 'BV1iCd3YBExW&page=28',
    '败酱草': 'BV1iCd3YBExW&page=29',
    '白鲜皮': 'BV1iCd3YBExW&page=29',
    '酸浆': 'BV1iCd3YBExW&page=29',
    '紫参': 'BV1iCd3YBExW&page=29',
    '藁本': 'BV1iCd3YBExW&page=29',
    '石苇': 'BV1iCd3YBExW&page=29',
    '石韦': 'BV1iCd3YBExW&page=29',
    '萆薢': 'BV1iCd3YBExW&page=29',
    '白薇': 'BV1iCd3YBExW&page=29',
    '水萍': 'BV1iCd3YBExW&page=29',
    // 喜马拉雅 Ep25 (B站 P30-P31)
    '王瓜': 'BV1iCd3YBExW&page=30',
    '地榆': 'BV1iCd3YBExW&page=30',
    '海藻': 'BV1iCd3YBExW&page=30',
    // 喜马拉雅 Ep26 (B站 P31-P33)
    '泽兰': 'BV1iCd3YBExW&page=31',
    '防己': 'BV1iCd3YBExW&page=31',
    '款冬花': 'BV1iCd3YBExW&page=31',
    '牡丹': 'BV1iCd3YBExW&page=31',
    '牡丹皮': 'BV1iCd3YBExW&page=31',
    '马先蒿': 'BV1iCd3YBExW&page=31',
    '积雪草': 'BV1iCd3YBExW&page=31',
    '女菀': 'BV1iCd3YBExW&page=32',
    '王孙': 'BV1iCd3YBExW&page=32',
    '蜀羊泉': 'BV1iCd3YBExW&page=32',
    '爵床': 'BV1iCd3YBExW&page=32',
    '假苏': 'BV1iCd3YBExW&page=32',
    '翘根': 'BV1iCd3YBExW&page=32',
    '桑根白皮': 'BV1iCd3YBExW&page=32',
    '竹叶': 'BV1iCd3YBExW&page=32',
    // 喜马拉雅 Ep27 (B站 P33-P34)
    '吴茱萸': 'BV1iCd3YBExW&page=33',
    '栀子': 'BV1iCd3YBExW&page=33',
    '芜荑': 'BV1iCd3YBExW&page=33',
    '枳实': 'BV1iCd3YBExW&page=33',
    '厚朴': 'BV1iCd3YBExW&page=33',
    '秦皮': 'BV1iCd3YBExW&page=33',
    '秦椒': 'BV1iCd3YBExW&page=34',
    '山茱萸': 'BV1iCd3YBExW&page=34',
    // 喜马拉雅 Ep28 (B站 P34-P36)
    '紫葳': 'BV1iCd3YBExW&page=34',
    '猪苓': 'BV1iCd3YBExW&page=34',
    '白棘': 'BV1iCd3YBExW&page=34',
    '龙眼': 'BV1iCd3YBExW&page=34',
    '松萝': 'BV1iCd3YBExW&page=34',
    '卫矛': 'BV1iCd3YBExW&page=34',
    '合欢': 'BV1iCd3YBExW&page=35',
    '白马茎': 'BV1iCd3YBExW&page=35',
    '鹿茸': 'BV1iCd3YBExW&page=35',
    '牛角鳃': 'BV1iCd3YBExW&page=35',
    '羖羊角': 'BV1iCd3YBExW&page=35',
    '牡狗阴茎': 'BV1iCd3YBExW&page=35',
    '羚羊角': 'BV1iCd3YBExW&page=35',
    '犀角': 'BV1iCd3YBExW&page=35',
    '燕屎': 'BV1iCd3YBExW&page=35',
    '天鼠屎': 'BV1iCd3YBExW&page=35',
    '猬皮': 'BV1iCd3YBExW&page=36',
    '露蜂房': 'BV1iCd3YBExW&page=36',
    // 喜马拉雅 Ep29 (B站 P36-P37)
    '鳖甲': 'BV1iCd3YBExW&page=36',
    '蟹': 'BV1iCd3YBExW&page=36',
    '蚱蝉': 'BV1iCd3YBExW&page=36',
    '蝉蜕': 'BV1iCd3YBExW&page=36',
    '蛴螬': 'BV1iCd3YBExW&page=36',
    '乌贼鱼骨': 'BV1iCd3YBExW&page=36',
    '海螵蛸': 'BV1iCd3YBExW&page=36',
    '白僵蚕': 'BV1iCd3YBExW&page=36',
    '鮀鱼甲': 'BV1iCd3YBExW&page=37',
    '樗鸡': 'BV1iCd3YBExW&page=37',
    '蛞蝓': 'BV1iCd3YBExW&page=37',
    '石龙子': 'BV1iCd3YBExW&page=37',
    '木虻': 'BV1iCd3YBExW&page=37',
    '蜚虻': 'BV1iCd3YBExW&page=37',
    // 喜马拉雅 Ep30-31 (B站 P37-P39)
    '蜚蠊': 'BV1iCd3YBExW&page=37',
    '蟅虫': 'BV1iCd3YBExW&page=37',
    '伏翼': 'BV1iCd3YBExW&page=37',
    // ===== 下品 =====
    // 喜马拉雅 Ep31 (B站 P38-P39)
    '梅实': 'BV1iCd3YBExW&page=38',
    '大豆黄卷': 'BV1iCd3YBExW&page=38',
    '粟米': 'BV1iCd3YBExW&page=38',
    '黍米': 'BV1iCd3YBExW&page=38',
    '蓼实': 'BV1iCd3YBExW&page=38',
    '葱实': 'BV1iCd3YBExW&page=38',
    '水苏': 'BV1iCd3YBExW&page=38',
    '石灰': 'BV1iCd3YBExW&page=38',
    '礜石': 'BV1iCd3YBExW&page=38',
    '铅丹': 'BV1iCd3YBExW&page=38',
    '粉钖': 'BV1iCd3YBExW&page=39',
    '代赭': 'BV1iCd3YBExW&page=39',
    '卤咸': 'BV1iCd3YBExW&page=39',
    '白垩': 'BV1iCd3YBExW&page=39',
    '冬灰': 'BV1iCd3YBExW&page=39',
    '青琅玕': 'BV1iCd3YBExW&page=39',
    '附子': 'BV1iCd3YBExW&page=39',
    // 喜马拉雅 Ep32 (B站 P39-P40)
    '乌头': 'BV1iCd3YBExW&page=39',
    // 喜马拉雅 Ep33 (B站 P40-P41)
    '天雄': 'BV1iCd3YBExW&page=40',
    '半夏': 'BV1iCd3YBExW&page=40',
    '虎掌': 'BV1iCd3YBExW&page=40',
    '鸢尾': 'BV1iCd3YBExW&page=40',
    '大黄': 'BV1iCd3YBExW&page=40',
    // 喜马拉雅 Ep34 (B站 P41-P42)
    '葶苈': 'BV1iCd3YBExW&page=41',
    '桔梗': 'BV1iCd3YBExW&page=41',
    '莨菪子': 'BV1iCd3YBExW&page=41',
    '草蒿': 'BV1iCd3YBExW&page=41',
    '旋复花': 'BV1iCd3YBExW&page=41',
    '旋覆花': 'BV1iCd3YBExW&page=41',
    '藜芦': 'BV1iCd3YBExW&page=41',
    '钩吻': 'BV1iCd3YBExW&page=41',
    '射干': 'BV1iCd3YBExW&page=41',
    '蛇含': 'BV1iCd3YBExW&page=41',
    '恒山': 'BV1iCd3YBExW&page=41',
    '常山': 'BV1iCd3YBExW&page=41',
    '蜀漆': 'BV1iCd3YBExW&page=42',
    // 喜马拉雅 Ep35 (B站 P42-P43)
    '甘遂': 'BV1iCd3YBExW&page=42',
    '白敛': 'BV1iCd3YBExW&page=42',
    '白蔹': 'BV1iCd3YBExW&page=42',
    '青葙子': 'BV1iCd3YBExW&page=42',
    // 喜马拉雅 Ep36 (B站 P43-P45)
    '雚菌': 'BV1iCd3YBExW&page=43',
    '白及': 'BV1iCd3YBExW&page=43',
    '大戟': 'BV1iCd3YBExW&page=43',
    '泽漆': 'BV1iCd3YBExW&page=43',
    '茵芋': 'BV1iCd3YBExW&page=43',
    '贯众': 'BV1iCd3YBExW&page=43',
    '荛花': 'BV1iCd3YBExW&page=44',
    '牙子': 'BV1iCd3YBExW&page=44',
    '羊踯躅': 'BV1iCd3YBExW&page=44',
    '羊蹄': 'BV1iCd3YBExW&page=44',
    '萹蓄': 'BV1iCd3YBExW&page=44',
    '狼毒': 'BV1iCd3YBExW&page=44',
    '白头翁': 'BV1iCd3YBExW&page=44',
    '鬼臼': 'BV1iCd3YBExW&page=44',
    '羊桃': 'BV1iCd3YBExW&page=44',
    '女青': 'BV1iCd3YBExW&page=44',
    '连翘': 'BV1iCd3YBExW&page=44',
    '蔺茹': 'BV1iCd3YBExW&page=45',
    '乌韭': 'BV1iCd3YBExW&page=45',
    '鹿藿': 'BV1iCd3YBExW&page=45',
    '蚤休': 'BV1iCd3YBExW&page=45',
    '石长生': 'BV1iCd3YBExW&page=45',
    '陆英': 'BV1iCd3YBExW&page=45',
    '盖草': 'BV1iCd3YBExW&page=45',
    '牛扁': 'BV1iCd3YBExW&page=45',
    '夏枯草': 'BV1iCd3YBExW&page=45',
    // 喜马拉雅 Ep37 (B站 P45-P47)
    '芫花': 'BV1iCd3YBExW&page=45',
    '巴豆': 'BV1iCd3YBExW&page=46',
    '蜀椒': 'BV1iCd3YBExW&page=46',
    '皂荚': 'BV1iCd3YBExW&page=46',
    '柳花': 'BV1iCd3YBExW&page=46',
    '楝实': 'BV1iCd3YBExW&page=46',
    '郁李仁': 'BV1iCd3YBExW&page=46',
    '莽草': 'BV1iCd3YBExW&page=46',
    '雷丸': 'BV1iCd3YBExW&page=46',
    '桐叶': 'BV1iCd3YBExW&page=46',
    '梓白皮': 'BV1iCd3YBExW&page=47',
    '古南': 'BV1iCd3YBExW&page=47',
    '黄环': 'BV1iCd3YBExW&page=47',
    '溲疏': 'BV1iCd3YBExW&page=47',
    '鼠李': 'BV1iCd3YBExW&page=47',
    '药实根': 'BV1iCd3YBExW&page=47',
    '栾花': 'BV1iCd3YBExW&page=47',
    '蔓椒': 'BV1iCd3YBExW&page=47',
    '豚卵': 'BV1iCd3YBExW&page=47',
    '麋脂': 'BV1iCd3YBExW&page=47',
    '六畜毛蹄甲': 'BV1iCd3YBExW&page=47',
    '虾蟆': 'BV1iCd3YBExW&page=47',
    '马刀': 'BV1iCd3YBExW&page=47',
    '蛇蜕': 'BV1iCd3YBExW&page=47',
    // 喜马拉雅 Ep38 (B站 P47-P48)
    '白颈蚯蚓': 'BV1iCd3YBExW&page=47',
    '翳螉': 'BV1iCd3YBExW&page=47',
    '蜈蚣': 'BV1iCd3YBExW&page=48',
    '水蛭': 'BV1iCd3YBExW&page=48',
    '斑蟊': 'BV1iCd3YBExW&page=48',
    '贝子': 'BV1iCd3YBExW&page=48',
    '石蚕': 'BV1iCd3YBExW&page=48',
    '雀瓮': 'BV1iCd3YBExW&page=48',
    '蜣螂': 'BV1iCd3YBExW&page=48',
    '蝼蛄': 'BV1iCd3YBExW&page=48',
    '马陆': 'BV1iCd3YBExW&page=48',
    '地胆': 'BV1iCd3YBExW&page=48',
    '鼠妇': 'BV1iCd3YBExW&page=48',
    '萤火': 'BV1iCd3YBExW&page=48',
    '衣鱼': 'BV1iCd3YBExW&page=48',
    '桃核仁': 'BV1iCd3YBExW&page=48',
    '桃仁': 'BV1iCd3YBExW&page=48',
    '杏核仁': 'BV1iCd3YBExW&page=48',
    '杏仁': 'BV1iCd3YBExW&page=48',
    '腐婢': 'BV1iCd3YBExW&page=48',
    '苦瓠': 'BV1iCd3YBExW&page=48',
    '水斳': 'BV1iCd3YBExW&page=49',
    '彼子': 'BV1iCd3YBExW&page=49',
    '青盐': 'BV1iCd3YBExW&page=49',
    '诃黎勒': 'BV1iCd3YBExW&page=49',
    '诃子': 'BV1iCd3YBExW&page=49',
    '红花': 'BV1iCd3YBExW&page=49',
    '蜘蛛': 'BV1iCd3YBExW&page=49',
    // ===== 倪海厦补充 =====
    // 喜马拉雅 Ep39 (B站 P48-P49)
    '赤小豆': 'BV1iCd3YBExW&page=49',
    '艾叶': 'BV1iCd3YBExW&page=49',
    '紫苏': 'BV1iCd3YBExW&page=49',
    '饴糖': 'BV1iCd3YBExW&page=49',
    '柏叶': 'BV1iCd3YBExW&page=49',
    '侧柏叶': 'BV1iCd3YBExW&page=49',
    '豆豉': 'BV1iCd3YBExW&page=49',
    '鸡矢白': 'BV1iCd3YBExW&page=49',
    '蒴翟细叶': 'BV1iCd3YBExW&page=49',
    '没药': 'BV1iCd3YBExW&page=49',
    '乳香': 'BV1iCd3YBExW&page=49',
    '粳米': 'BV1iCd3YBExW&page=49',
    '甘李根白皮': 'BV1iCd3YBExW&page=49',
    '三七': 'BV1iCd3YBExW&page=49',
    '鸡子黄': 'BV1iCd3YBExW&page=49',
    '猪胆': 'BV1iCd3YBExW&page=49',
    '猪肤': 'BV1iCd3YBExW&page=49',
    '郁金': 'BV1iCd3YBExW&page=49',
    '木通': 'BV1iCd3YBExW&page=49',
    '新绛': 'BV1iCd3YBExW&page=49',
    '薤白': 'BV1iCd3YBExW&page=49',
    // 喜马拉雅 Ep40 (B站 P49-P50)
    '白前': 'BV1iCd3YBExW&page=49',
    '神曲': 'BV1iCd3YBExW&page=49',
    '小麦': 'BV1iCd3YBExW&page=49',
    '灶心土': 'BV1iCd3YBExW&page=49',
    // 常见别名补充
    '人参': 'BV1iCd3YBExW&page=7',
    '菊花': 'BV1iCd3YBExW&page=6',
    '菊花': 'BV1iCd3YBExW&page=6',
    '地黄': 'BV1iCd3YBExW&page=7',
    '熟地黄': 'BV1iCd3YBExW&page=7',
    '生地黄': 'BV1iCd3YBExW&page=7',
    '炙甘草': 'BV1iCd3YBExW&page=7',
    '苍术': 'BV1iCd3YBExW&page=7',
    '天冬': 'BV1iCd3YBExW&page=7',
    '前胡': 'BV1iCd3YBExW&page=8',
    '金银花': 'BV1iCd3YBExW&page=14',
    '忍冬': 'BV1iCd3YBExW&page=14',
    '藿香': 'BV1iCd3YBExW&page=14',
    '使君子': 'BV1iCd3YBExW&page=18',
    '缩砂蜜': 'BV1iCd3YBExW&page=18',
    '砂仁': 'BV1iCd3YBExW&page=18',
    '益智仁': 'BV1iCd3YBExW&page=18',
    '高良姜': 'BV1iCd3YBExW&page=25',
    '百部根': 'BV1iCd3YBExW&page=28',
    '大青': 'BV1iCd3YBExW&page=28',
    '枸杞根皮': 'BV1iCd3YBExW&page=18',
    '地骨皮': 'BV1iCd3YBExW&page=18',
    '马兜铃': 'BV1iCd3YBExW&page=28',
    '商陆': 'BV1iCd3YBExW&page=44',
    '白附子': 'BV1iCd3YBExW&page=40',
    '天南星': 'BV1iCd3YBExW&page=40',
    '及己': 'BV1iCd3YBExW&page=44',
    '野狼牙': 'BV1iCd3YBExW&page=44',
    '赤地利': 'BV1iCd3YBExW&page=44',
    '蘡薁': 'BV1iCd3YBExW&page=22',
    '蘼芜': 'BV1iCd3YBExW&page=13'
  };

  /* =========================================================================
   * 渲染函数
   * ========================================================================= */

  function render(container) {
    if (!container) return;
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container) return;

    var currentPinLei = '全部';
    var currentNature = '全部';
    var currentMeridian = '全部';
    var currentKeyword = '';

    // 收集所有药性和归经
    var natures = ['全部'];
    var meridians = ['全部'];
    ALL_HERBS.forEach(function (h) {
      if (natures.indexOf(h.nature) === -1) natures.push(h.nature);
      h.meridian.forEach(function (m) {
        if (meridians.indexOf(m) === -1) meridians.push(m);
      });
    });
    meridians.sort();

    // 注入样式
    var styleId = 'shennong-bencao-style';
    if (!document.getElementById(styleId)) {
      var style = document.createElement('style');
      style.id = styleId;
      style.textContent = getStyles();
      document.head.appendChild(style);
    }

    // 构建DOM
    container.className = 'sn-bencao-root';
    container.innerHTML = '';

    // 顶部工具栏
    var toolbar = document.createElement('div');
    toolbar.className = 'sn-bencao-toolbar';

    // Tab 栏
    var tabs = document.createElement('div');
    tabs.className = 'sn-bencao-tabs';
    ['全部', '上品', '中品', '下品'].forEach(function (tab) {
      var btn = document.createElement('button');
      btn.className = 'sn-bencao-tab' + (tab === '全部' ? ' active' : '');
      btn.textContent = tab;
      btn.setAttribute('data-pinlei', tab);
      btn.addEventListener('click', function () {
        currentPinLei = tab;
        tabs.querySelectorAll('.sn-bencao-tab').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        renderCards();
      });
      tabs.appendChild(btn);
    });
    toolbar.appendChild(tabs);

    // 搜索框
    var searchBox = document.createElement('input');
    searchBox.type = 'text';
    searchBox.className = 'sn-bencao-search';
    searchBox.placeholder = '搜索药名、功效、拼音...';
    searchBox.addEventListener('input', function () {
      currentKeyword = searchBox.value.trim();
      renderCards();
    });
    toolbar.appendChild(searchBox);

    // 筛选区
    var filters = document.createElement('div');
    filters.className = 'sn-bencao-filters';

    var natureSelect = document.createElement('select');
    natureSelect.className = 'sn-bencao-filter';
    natures.forEach(function (n) {
      var opt = document.createElement('option');
      opt.value = n; opt.textContent = '药性: ' + n;
      natureSelect.appendChild(opt);
    });
    natureSelect.addEventListener('change', function () {
      currentNature = natureSelect.value;
      renderCards();
    });
    filters.appendChild(natureSelect);

    var meridianSelect = document.createElement('select');
    meridianSelect.className = 'sn-bencao-filter';
    meridians.forEach(function (m) {
      var opt = document.createElement('option');
      opt.value = m; opt.textContent = '归经: ' + m;
      meridianSelect.appendChild(opt);
    });
    meridianSelect.addEventListener('change', function () {
      currentMeridian = meridianSelect.value;
      renderCards();
    });
    filters.appendChild(meridianSelect);

    toolbar.appendChild(filters);
    container.appendChild(toolbar);

    // 统计栏
    var stats = document.createElement('div');
    stats.className = 'sn-bencao-stats';
    container.appendChild(stats);

    // 卡片网格
    var grid = document.createElement('div');
    grid.className = 'sn-bencao-grid';
    container.appendChild(grid);

    // 图片/视频查找辅助（支持别名匹配）
    function findImage(h) {
      var src = herbImageMap[h.name];
      if (src) return src;
      if (h.alias && Array.isArray(h.alias)) {
        for (var i = 0; i < h.alias.length; i++) {
          src = herbImageMap[h.alias[i]];
          if (src) return src;
          // 部分匹配：如 "枸杞子" 包含 "枸杞"
          for (var key in herbImageMap) {
            if (h.alias[i].indexOf(key) !== -1 || key.indexOf(h.alias[i]) !== -1) {
              return herbImageMap[key];
            }
          }
        }
      }
      return null;
    }
    function findVideo(h) {
      var bv = herbVideoMap[h.name];
      if (bv) return bv;
      if (h.alias && Array.isArray(h.alias)) {
        for (var i = 0; i < h.alias.length; i++) {
          bv = herbVideoMap[h.alias[i]];
          if (bv) return bv;
        }
      }
      return null;
    }
    // 解析视频映射：支持 'BV号&page=集数' 格式
    function parseVideoRef(ref) {
      if (!ref) return null;
      if (ref.indexOf('&page=') !== -1) {
        var parts = ref.split('&page=');
        return { bvid: parts[0], page: parseInt(parts[1]) || 1 };
      }
      return { bvid: ref, page: 1 };
    }

    function getFilteredHerbs() {
      var list = currentKeyword ? search(currentKeyword) : getAll();
      if (currentPinLei !== '全部') list = list.filter(function (h) { return h.pinLei === currentPinLei; });
      if (currentNature !== '全部') list = list.filter(function (h) { return h.nature === currentNature; });
      if (currentMeridian !== '全部') list = list.filter(function (h) { return h.meridian.indexOf(currentMeridian) !== -1; });
      return list;
    }

    function renderCards() {
      var herbs = getFilteredHerbs();
      stats.textContent = '共 ' + herbs.length + ' 味中药';
      grid.innerHTML = '';

      herbs.forEach(function (h) {
        var card = document.createElement('div');
        card.className = 'sn-bencao-card sn-bencao-card--' + (h.pinLei === '上品' ? 'upper' : h.pinLei === '中品' ? 'middle' : 'lower');

        var pinLeiTag = document.createElement('span');
        pinLeiTag.className = 'sn-bencao-tag sn-bencao-tag--' + (h.pinLei === '上品' ? 'upper' : h.pinLei === '中品' ? 'middle' : 'lower');
        pinLeiTag.textContent = h.pinLei;
        card.appendChild(pinLeiTag);

        // 缩略图区域
        var thumbWrap = document.createElement('div');
        thumbWrap.className = 'sn-bencao-card-thumb';
        var thumbImgSrc = findImage(h);
        if (thumbImgSrc) {
          var thumbImg = document.createElement('img');
          thumbImg.src = thumbImgSrc;
          thumbImg.alt = h.name;
          thumbImg.loading = 'lazy';
          thumbImg.onerror = function() { thumbWrap.innerHTML = '<div class="sn-bencao-card-thumb-placeholder">\uD83C\uDF3F</div>'; };
          thumbWrap.appendChild(thumbImg);
        } else {
          var placeholder = document.createElement('div');
          placeholder.className = 'sn-bencao-card-thumb-placeholder';
          placeholder.textContent = '\uD83C\uDF3F';
          thumbWrap.appendChild(placeholder);
        }
        card.appendChild(thumbWrap);

        // 视频角标
        var videoBvid = findVideo(h);
        if (videoBvid) {
          var videoBadge = document.createElement('div');
          videoBadge.className = 'sn-bencao-card-video-badge';
          videoBadge.innerHTML = '&#9654;';
          videoBadge.title = '点击观看视频';
          videoBadge.addEventListener('click', function (e) {
            e.stopPropagation();
            showDetail(h);
            // 延迟后自动滚动到视频区域
            setTimeout(function () {
              var iframe = document.querySelector('.sn-bencao-modal-video iframe');
              if (iframe) iframe.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
          });
          card.appendChild(videoBadge);
        }

        var nameEl = document.createElement('div');
        nameEl.className = 'sn-bencao-card-name';
        nameEl.textContent = h.name;
        card.appendChild(nameEl);

        // 详情区域（默认隐藏，悬停显示）
        var detailWrap = document.createElement('div');
        detailWrap.className = 'sn-bencao-card-detail';

        var pinyinEl = document.createElement('div');
        pinyinEl.className = 'sn-bencao-card-pinyin';
        pinyinEl.textContent = h.pinyin;
        detailWrap.appendChild(pinyinEl);

        var natureEl = document.createElement('div');
        natureEl.className = 'sn-bencao-card-nature';
        natureEl.textContent = h.nature + ' | ' + h.flavor.join('、');
        detailWrap.appendChild(natureEl);

        var meridianEl = document.createElement('div');
        meridianEl.className = 'sn-bencao-card-meridian';
        h.meridian.forEach(function (m) {
          var tag = document.createElement('span');
          tag.textContent = m;
          meridianEl.appendChild(tag);
        });
        detailWrap.appendChild(meridianEl);

        var effectsEl = document.createElement('div');
        effectsEl.className = 'sn-bencao-card-effects';
        effectsEl.textContent = h.effects.join('、');
        detailWrap.appendChild(effectsEl);

        if (h.toxicity !== '无毒') {
          var toxEl = document.createElement('div');
          toxEl.className = 'sn-bencao-card-toxicity';
          toxEl.textContent = '⚠ ' + h.toxicity;
          detailWrap.appendChild(toxEl);
        }

        card.appendChild(detailWrap);

        card.addEventListener('click', function () { showDetail(h); });
        grid.appendChild(card);
      });
    }

    function showDetail(h) {
      // 关闭已存在的模态窗口
      var existingOverlay = document.querySelector('.sn-bencao-modal-overlay');
      if (existingOverlay) {
        existingOverlay.remove();
      }

      // 禁止body滚动
      document.body.style.overflow = 'hidden';

      // 创建遮罩层
      var overlay = document.createElement('div');
      overlay.className = 'sn-bencao-modal-overlay';

      // 创建模态窗口
      var modal = document.createElement('div');
      modal.className = 'sn-bencao-modal';

      // === 头部 ===
      var header = document.createElement('div');
      header.className = 'sn-bencao-modal-header';

      var title = document.createElement('h2');
      title.textContent = h.name + ' (' + h.pinyin + ')';
      header.appendChild(title);

      var pinLeiTag = document.createElement('span');
      pinLeiTag.className = 'sn-bencao-tag sn-bencao-tag--' + (h.pinLei === '上品' ? 'upper' : h.pinLei === '中品' ? 'middle' : 'lower');
      pinLeiTag.textContent = h.pinLei;
      header.appendChild(pinLeiTag);

      var closeBtn = document.createElement('button');
      closeBtn.className = 'sn-bencao-modal-close';
      closeBtn.textContent = '\u00D7';
      closeBtn.setAttribute('aria-label', '关闭');
      closeBtn.addEventListener('click', closeModal);
      header.appendChild(closeBtn);

      modal.appendChild(header);

      // === 内容区 ===
      var body = document.createElement('div');
      body.className = 'sn-bencao-modal-body';

      // 媒体区域（图片+视频并排）
      var imgSrc = findImage(h);
      var videoBvid = findVideo(h);

      if (imgSrc || videoBvid) {
        var media = document.createElement('div');
        media.className = 'sn-bencao-modal-media';

        // 图片
        if (imgSrc) {
          var imgWrap = document.createElement('div');
          imgWrap.className = 'sn-bencao-modal-img';
          var isAiImage = aiImageHerbs.indexOf(h.name) !== -1;

          var img = document.createElement('img');
          img.src = imgSrc;
          img.alt = h.name;
          img.loading = 'lazy';
          img.style.cursor = 'zoom-in';
          img.onerror = function () { imgWrap.style.display = 'none'; };

          // 点击图片打开灯箱
          img.addEventListener('click', function () {
            openLightbox(imgSrc, h.name);
          });

          imgWrap.appendChild(img);

          // AI示意图标注
          if (isAiImage) {
            var aiTag = document.createElement('div');
            aiTag.className = 'sn-bencao-ai-tag';
            aiTag.textContent = '⚠ AI示意图';
            imgWrap.appendChild(aiTag);
          } else {
            var clickHint = document.createElement('div');
            clickHint.className = 'sn-bencao-img-hint';
            clickHint.textContent = '🔍 点击放大';
            imgWrap.appendChild(clickHint);
          }

          media.appendChild(imgWrap);
        }

        // 视频
        if (videoBvid) {
          var videoWrap = document.createElement('div');
          videoWrap.className = 'sn-bencao-modal-video';
          var videoRef = parseVideoRef(videoBvid);
          var videoLabel = document.createElement('div');
          videoLabel.className = 'sn-bencao-video-label';
          videoLabel.textContent = '📖 倪海厦《神农本草经》讲解 — 第' + videoRef.page + '集';
          videoWrap.appendChild(videoLabel);
          var iframe = document.createElement('iframe');
          iframe.src = 'https://player.bilibili.com/player.html?bvid=' + videoRef.bvid + '&page=' + videoRef.page + '&high_quality=1&danmaku=0&autoplay=0';
          iframe.setAttribute('allowfullscreen', 'true');
          iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
          iframe.setAttribute('referrerpolicy', 'no-referrer');
          videoWrap.appendChild(iframe);
          media.appendChild(videoWrap);
        }

        body.appendChild(media);
      }

      // 信息区域
      var info = document.createElement('div');
      info.className = 'sn-bencao-modal-info';

      // 别名
      var aliasEl = document.createElement('div');
      aliasEl.className = 'sn-bencao-detail-row';
      aliasEl.innerHTML = '<label>别名</label><span>' + h.alias.join('、') + '</span>';
      info.appendChild(aliasEl);

      // 植物来源、药用部位、产地（紧接别名之后，基本信息之前）
      if (h.plantSource || h.usedPart || h.habitat) {
        var botRows = [
          ['🌿 植物来源', h.plantSource],
          ['🔬 药用部位', h.usedPart],
          ['📍 主产地', h.habitat]
        ];
        botRows.forEach(function (s) {
          if (s[1]) {
            var row = document.createElement('div');
            row.className = 'sn-bencao-detail-row sn-bencao-botanical-row';
            row.innerHTML = '<label>' + s[0] + '</label><span>' + s[1] + '</span>';
            info.appendChild(row);
          }
        });
      }

      // 其他信息行
      var sections = [
        ['品类', h.pinLei],
        ['药性', h.nature],
        ['药味', h.flavor.join('、')],
        ['归经', h.meridian.join('、')],
        ['毒性', h.toxicity],
        ['功效', h.effects.join('、')],
        ['主治', h.indications],
        ['用量', h.dosage],
        ['用法', h.usage],
        ['配伍', h.compatibility.join('；')],
        ['注意', h.caution]
      ];

      sections.forEach(function (s) {
        var row = document.createElement('div');
        row.className = 'sn-bencao-detail-row';
        row.innerHTML = '<label>' + s[0] + '</label><span>' + s[1] + '</span>';
        info.appendChild(row);
      });

      // 经典原文
      var classicEl = document.createElement('div');
      classicEl.className = 'sn-bencao-detail-classic';
      classicEl.innerHTML = '<label>神农本草经原文</label><blockquote>' + h.classicText + '</blockquote>';
      info.appendChild(classicEl);

      body.appendChild(info);
      modal.appendChild(body);
      overlay.appendChild(modal);

      // 灯箱放大功能
      function openLightbox(src, name) {
        // 创建灯箱遮罩
        var lbOverlay = document.createElement('div');
        lbOverlay.className = 'sn-bencao-lightbox-overlay';

        // 创建灯箱容器
        var lbContainer = document.createElement('div');
        lbContainer.className = 'sn-bencao-lightbox-container';

        // 顶部工具栏
        var lbToolbar = document.createElement('div');
        lbToolbar.className = 'sn-bencao-lightbox-toolbar';

        var lbTitle = document.createElement('span');
        lbTitle.className = 'sn-bencao-lightbox-title';
        lbTitle.textContent = name;
        lbToolbar.appendChild(lbTitle);

        var lbZoomInfo = document.createElement('span');
        lbZoomInfo.className = 'sn-bencao-lightbox-zoom-info';
        lbZoomInfo.textContent = '100%';
        lbToolbar.appendChild(lbZoomInfo);

        var lbCloseBtn = document.createElement('button');
        lbCloseBtn.className = 'sn-bencao-lightbox-close';
        lbCloseBtn.textContent = '✕';
        lbCloseBtn.addEventListener('click', closeLightbox);
        lbToolbar.appendChild(lbCloseBtn);

        lbContainer.appendChild(lbToolbar);

        // 图片区域
        var lbImgWrap = document.createElement('div');
        lbImgWrap.className = 'sn-bencao-lightbox-img-wrap';

        var lbImg = document.createElement('img');
        lbImg.className = 'sn-bencao-lightbox-img';
        lbImg.src = src;
        lbImg.alt = name;
        lbImg.draggable = false;
        lbImgWrap.appendChild(lbImg);
        lbContainer.appendChild(lbImgWrap);

        // 底部提示
        var lbHint = document.createElement('div');
        lbHint.className = 'sn-bencao-lightbox-hint';
        lbHint.textContent = '滚轮缩放 · 拖拽移动 · ESC关闭';
        lbContainer.appendChild(lbHint);

        lbOverlay.appendChild(lbContainer);
        document.body.appendChild(lbOverlay);

        // 缩放和拖拽状态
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

        // 滚轮缩放
        lbImgWrap.addEventListener('wheel', function (e) {
          e.preventDefault();
          var delta = e.deltaY > 0 ? -0.15 : 0.15;
          scale = Math.max(0.3, Math.min(5, scale + delta));
          // 缩放后如果超出边界则归位
          if (scale <= 1) {
            translateX = 0;
            translateY = 0;
          }
          updateTransform();
        }, { passive: false });

        // 拖拽移动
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

        // 双击切换缩放
        lbImg.addEventListener('dblclick', function (e) {
          e.preventDefault();
          if (scale > 1) {
            scale = 1;
            translateX = 0;
            translateY = 0;
          } else {
            scale = 2.5;
          }
          updateTransform();
          lbImg.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
        });

        // ESC关闭灯箱
        function lbEscHandler(e) {
          if (e.key === 'Escape' || e.keyCode === 27) {
            closeLightbox();
          }
        }
        document.addEventListener('keydown', lbEscHandler);

        // 点击遮罩关闭
        lbOverlay.addEventListener('click', function (e) {
          if (e.target === lbOverlay || e.target === lbImgWrap) {
            closeLightbox();
          }
        });

        function closeLightbox() {
          document.removeEventListener('keydown', lbEscHandler);
          lbOverlay.remove();
        }
      }

      // 关闭模态窗口函数
      function closeModal() {
        document.body.style.overflow = '';
        overlay.remove();
        document.removeEventListener('keydown', escHandler);
      }

      // ESC键关闭
      function escHandler(e) {
        if (e.key === 'Escape' || e.keyCode === 27) {
          closeModal();
        }
      }
      document.addEventListener('keydown', escHandler);

      // 点击遮罩关闭（点击模态窗口外部）
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          closeModal();
        }
      });

      // 添加到body
      document.body.appendChild(overlay);
    }

    renderCards();
  }

  function getStyles() {
    return [
'.sn-bencao-root {',
'  --sn-bg: #1a1a2e;',
'  --sn-surface: #16213e;',
'  --sn-surface2: #0f3460;',
'  --sn-text: #e0e0e0;',
'  --sn-text-dim: #8892a4;',
'  --sn-gold: #d4a843;',
'  --sn-gold-bg: rgba(212,168,67,0.12);',
'  --sn-silver: #a8b4c4;',
'  --sn-silver-bg: rgba(168,180,196,0.12);',
'  --sn-red: #e74c3c;',
'  --sn-red-bg: rgba(231,76,60,0.12);',
'  --sn-border: #2a2a4a;',
'  --sn-accent: #4fc3f7;',
'  --sn-radius: 10px;',
'  font-family: "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif;',
'  color: var(--sn-text);',
'  max-width: 1200px;',
'  margin: 0 auto;',
'  padding: 16px;',
'}',
'.sn-bencao-toolbar { margin-bottom: 16px; }',
'.sn-bencao-tabs { display: flex; gap: 8px; margin-bottom: 12px; }',
'.sn-bencao-tab {',
'  padding: 8px 20px; border: 1px solid var(--sn-border); border-radius: var(--sn-radius);',
'  background: var(--sn-surface); color: var(--sn-text-dim); cursor: pointer; font-size: 14px; transition: all 0.2s;',
'}',
'.sn-bencao-tab:hover { background: var(--sn-surface2); color: var(--sn-text); }',
'.sn-bencao-tab.active { background: var(--sn-surface2); color: var(--sn-accent); border-color: var(--sn-accent); }',
'.sn-bencao-search {',
'  width: 100%; padding: 10px 16px; border: 1px solid var(--sn-border); border-radius: var(--sn-radius);',
'  background: var(--sn-surface); color: var(--sn-text); font-size: 14px; box-sizing: border-box; margin-bottom: 12px;',
'}',
'.sn-bencao-search::placeholder { color: var(--sn-text-dim); }',
'.sn-bencao-search:focus { outline: none; border-color: var(--sn-accent); }',
'.sn-bencao-filters { display: flex; gap: 10px; flex-wrap: wrap; }',
'.sn-bencao-filter {',
'  padding: 6px 12px; border: 1px solid var(--sn-border); border-radius: var(--sn-radius);',
'  background: var(--sn-surface); color: var(--sn-text); font-size: 13px; cursor: pointer;',
'}',
'.sn-bencao-filter:focus { outline: none; border-color: var(--sn-accent); }',
'.sn-bencao-stats { font-size: 13px; color: var(--sn-text-dim); margin-bottom: 12px; }',
'.sn-bencao-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 6px; padding: 20px; overflow: visible; background: #e8e0d0; background-image: url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.08\'/%3E%3C/svg%3E"); }',
'',
'/* ═══════════════════════════════════════════════════════',
'   活字印刷质感 — 复古凸版印刷 UI',
'   ═══════════════════════════════════════════════════════ */',
'',
'/* 宣纸底色 + 颗粒纹理背景 */',
'.sn-bencao-card {',
'  background: #f5f0e8;',
'  background-image: url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.06\'/%3E%3C/svg%3E");',
'  border: none;',
'  border-radius: 2px;',
'  padding: 10px 6px 8px;',
'  cursor: pointer; position: relative; overflow: hidden;',
'  display: flex; flex-direction: column; align-items: center; z-index: 1;',
'  box-shadow:',
'    2px 3px 0px #d4c9b8,',
'    3px 5px 0px #c4b9a8,',
'    4px 7px 8px rgba(0,0,0,0.15),',
'    inset 0 1px 0 rgba(255,255,255,0.5),',
'    inset 0 -1px 0 rgba(0,0,0,0.05);',
'  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, filter 0.3s ease, z-index 0s 0.15s;',
'  transform-origin: center bottom;',
'}',
'',
'/* 铅字凸版压印效果 — 顶部高光 + 底部阴影 */',
'.sn-bencao-card::before {',
'  content: ""; position: absolute; inset: 0; border-radius: 2px; pointer-events: none;',
'  background: linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 40%, rgba(0,0,0,0.03) 100%);',
'  z-index: 1;',
'}',
'',
'/* 墨迹晕染边缘 */',
'.sn-bencao-card::after {',
'  content: ""; position: absolute; inset: 0; border-radius: 2px; pointer-events: none;',
'  box-shadow: inset 0 0 12px rgba(0,0,0,0.06);',
'  z-index: 1;',
'}',
'',
'/* 错落排版 — 每张活字块有微小随机偏移 */',
'.sn-bencao-card:nth-child(5n+1) { transform: rotate(-1.8deg) translateY(2px); }',
'.sn-bencao-card:nth-child(5n+2) { transform: rotate(1.2deg) translateY(-2px); }',
'.sn-bencao-card:nth-child(5n+3) { transform: rotate(-0.8deg) translateY(3px); }',
'.sn-bencao-card:nth-child(5n+4) { transform: rotate(2.0deg) translateY(-3px); }',
'.sn-bencao-card:nth-child(5n+5) { transform: rotate(-1.5deg) translateY(1px); }',
'',
'/* hover — 聚光灯：周围暗淡 */',
'.sn-bencao-grid:hover .sn-bencao-card {',
'  filter: brightness(0.55) saturate(0.3) sepia(0.3);',
'  transform: scale(0.96) translateY(1px);',
'}',
'.sn-bencao-card:nth-child(5n+1),.sn-bencao-card:nth-child(5n+2),.sn-bencao-card:nth-child(5n+3),.sn-bencao-card:nth-child(5n+4),.sn-bencao-card:nth-child(5n+5) {',
'  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, filter 0.3s ease, z-index 0s 0.15s;',
'}',
'',
'/* hover — 被选中的活字块凸起 */',
'.sn-bencao-grid:hover .sn-bencao-card:hover {',
'  filter: brightness(1) saturate(1) sepia(0);',
'  transform: translateY(-8px) rotate(0deg) scale(1.02);',
'  z-index: 100;',
'  box-shadow:',
'    2px 3px 0px #d4c9b8,',
'    4px 8px 0px #c4b9a8,',
'    6px 14px 4px rgba(0,0,0,0.2),',
'    8px 20px 16px rgba(0,0,0,0.15),',
'    inset 0 2px 0 rgba(255,255,255,0.6),',
'    inset 0 -2px 0 rgba(0,0,0,0.08);',
'  background: #faf6ee;',
'  overflow: visible; pointer-events: auto;',
'}',
'.sn-bencao-card--upper { border-left: 3px solid #b8860b; }',
'.sn-bencao-card--middle { border-left: 3px solid #708090; }',
'.sn-bencao-card--lower { border-left: 3px solid #8b2500; }',
'.sn-bencao-tag { display: inline-block; padding: 1px 6px; border-radius: 1px; font-size: 9px; font-weight: bold; margin-bottom: 4px; letter-spacing: 2px; }',
'.sn-bencao-tag--upper { background: rgba(184,134,11,0.12); color: #8b6914; border: 1px solid rgba(184,134,11,0.3); }',
'.sn-bencao-tag--middle { background: rgba(112,128,144,0.12); color: #556677; border: 1px solid rgba(112,128,144,0.3); }',
'.sn-bencao-tag--lower { background: rgba(139,37,0,0.12); color: #8b2500; border: 1px solid rgba(139,37,0,0.3); }',
'.sn-bencao-card-thumb { width: 50px; height: 50px; margin-bottom: 4px; flex-shrink: 0; }',
'.sn-bencao-card-thumb img { width: 50px; height: 50px; border-radius: 2px; object-fit: cover; display: block; filter: sepia(0.45) contrast(1.1) brightness(0.95); border: 1px solid rgba(0,0,0,0.08); }',
'.sn-bencao-card-thumb-placeholder { width: 50px; height: 50px; border-radius: 2px; background: #e8e0d0; display: flex; align-items: center; justify-content: center; font-size: 22px; line-height: 1; border: 1px solid rgba(0,0,0,0.06); }',
'.sn-bencao-card-video-badge { position: absolute; top: 4px; right: 4px; width: 20px; height: 20px; border-radius: 50%; background: #8b2500; color: #f5f0e8; font-size: 9px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.2); z-index: 2; }',
'.sn-bencao-card-video-badge:hover { transform: scale(1.15); opacity: 0.9; }',
'.sn-bencao-card-name { font-size: 14px; font-weight: bold; margin-bottom: 0; text-align: center; white-space: nowrap; color: #2c1810; text-shadow: 0 1px 0 rgba(255,255,255,0.5); letter-spacing: 2px; z-index: 2; position: relative; }',
'.sn-bencao-card-detail { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); width: 220px; max-height: 0; overflow: hidden; opacity: 0; transition: max-height 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease 0.05s; z-index: 200; pointer-events: none; background: #faf6ee; border-radius: 2px; border: 1px solid #d4c9b8; box-shadow: 3px 5px 0px #c4b9a8, 6px 10px 16px rgba(0,0,0,0.12); padding: 0 12px; }',
'.sn-bencao-grid:hover .sn-bencao-card:hover .sn-bencao-card-detail { max-height: 400px; opacity: 1; pointer-events: auto; padding: 12px; }',
'.sn-bencao-card-pinyin { font-size: 11px; color: #8b7355; margin-bottom: 4px; text-align: center; z-index: 2; position: relative; }',
'.sn-bencao-card-nature { font-size: 12px; color: #5c3a1e; margin-bottom: 4px; text-align: center; font-weight: bold; z-index: 2; position: relative; }',
'.sn-bencao-card-meridian { display: flex; gap: 3px; flex-wrap: wrap; margin-bottom: 4px; justify-content: center; }',
'.sn-bencao-card-meridian span { font-size: 10px; padding: 1px 5px; background: rgba(0,0,0,0.04); border-radius: 1px; color: #6b5b4a; border: 1px solid rgba(0,0,0,0.06); }',
'.sn-bencao-card-effects { font-size: 11px; color: #5c4a3a; line-height: 1.5; text-align: center; white-space: normal; word-break: break-all; z-index: 2; position: relative; }',
'.sn-bencao-card-toxicity { font-size: 11px; color: #8b2500; margin-top: 4px; font-weight: bold; z-index: 2; position: relative; }',
'.sn-bencao-detail {',
'  background: var(--sn-surface); border: 1px solid var(--sn-border); border-radius: var(--sn-radius);',
'  padding: 24px; margin-top: 20px; position: relative; animation: snFadeIn 0.3s ease;',
'}',
'@keyframes snFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }',
'.sn-bencao-detail-close { position: absolute; top: 12px; right: 16px; background: none; border: none; color: var(--sn-text-dim); font-size: 24px; cursor: pointer; padding: 4px 8px; }',
'.sn-bencao-detail-close:hover { color: var(--sn-text); }',
'.sn-bencao-detail-title { font-size: 24px; margin: 0 0 16px 0; color: var(--sn-accent); }',
'.sn-bencao-detail-img { text-align: center; margin: 0 0 16px 0; }',
'.sn-bencao-detail-img img { max-width: 200px; max-height: 200px; border-radius: 12px; border: 2px solid var(--sn-border); object-fit: cover; }',
'.sn-bencao-detail-row { display: flex; padding: 8px 0; border-bottom: 1px solid var(--sn-border); font-size: 14px; line-height: 1.6; }',
'.sn-bencao-detail-row label { flex-shrink: 0; width: 80px; color: var(--sn-text-dim); font-weight: bold; }',
'.sn-bencao-detail-row span { flex: 1; }',
'.sn-bencao-botanical-row { background: rgba(212,168,67,0.06); margin: 4px -12px; padding: 8px 12px !important; border-radius: 6px; border-bottom: none !important; }',
'.sn-bencao-botanical-row label { width: 90px; color: var(--sn-gold); }',
'.sn-bencao-botanical-row span { color: #e8e8e8; }',
'.sn-bencao-detail-classic { margin-top: 16px; }',
'.sn-bencao-detail-classic label { display: block; font-size: 14px; color: var(--sn-gold); font-weight: bold; margin-bottom: 8px; }',
'.sn-bencao-detail-classic blockquote {',
'  margin: 0; padding: 12px 16px; background: var(--sn-gold-bg); border-left: 3px solid var(--sn-gold);',
'  border-radius: 0 var(--sn-radius) var(--sn-radius) 0; font-size: 14px; line-height: 1.8; color: var(--sn-text);',
'}',
'',
'/* 模态窗口遮罩 */',
'.sn-bencao-modal-overlay {',
'  position: fixed; top: 0; left: 0; right: 0; bottom: 0;',
'  background: rgba(0,0,0,0.7); z-index: 10000;',
'  display: flex; align-items: center; justify-content: center;',
'  animation: snModalFadeIn 0.2s ease;',
'}',
'@keyframes snModalFadeIn { from { opacity: 0; } to { opacity: 1; } }',
'',
'/* 模态窗口 */',
'.sn-bencao-modal {',
'  background: var(--sn-bg, #1a1a2e);',
'  border: 1px solid var(--sn-border, #2a2a4a);',
'  border-radius: 16px; width: 90%; max-width: 680px;',
'  max-height: 85vh; display: flex; flex-direction: column;',
'  box-shadow: 0 20px 60px rgba(0,0,0,0.5);',
'  animation: snModalScaleIn 0.25s ease;',
'}',
'@keyframes snModalScaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }',
'',
'/* 模态头部 */',
'.sn-bencao-modal-header {',
'  display: flex; align-items: center; padding: 16px 20px;',
'  border-bottom: 1px solid var(--sn-border, #2a2a4a);',
'  gap: 12px; flex-shrink: 0;',
'}',
'.sn-bencao-modal-header h2 {',
'  flex: 1; margin: 0; font-size: 20px; color: var(--sn-gold, #d4a843);',
'}',
'.sn-bencao-modal-close {',
'  background: none; border: none; color: var(--sn-text-dim, #8892a4);',
'  font-size: 24px; cursor: pointer; padding: 4px 8px; border-radius: 6px;',
'  line-height: 1; transition: all 0.2s;',
'}',
'.sn-bencao-modal-close:hover { background: var(--sn-surface2, #0f3460); color: var(--sn-text, #e0e0e0); }',
'',
'/* 模态内容区 */',
'.sn-bencao-modal-body {',
'  padding: 20px; overflow-y: auto; flex: 1;',
'}',
'',
'/* 媒体区域（图片+视频并排） */',
'.sn-bencao-modal-media {',
'  display: flex; gap: 16px; margin-bottom: 20px; flex-wrap: wrap;',
'}',
'.sn-bencao-modal-img {',
'  flex-shrink: 0; position: relative;',
'}',
'.sn-bencao-modal-img img {',
'  width: 180px; height: 180px; object-fit: cover; border-radius: 12px;',
'  border: 2px solid var(--sn-border, #2a2a4a);',
'  transition: transform 0.2s, box-shadow 0.2s;',
'}',
'.sn-bencao-modal-img img:hover {',
'  transform: scale(1.03); box-shadow: 0 4px 20px rgba(0,0,0,0.4);',
'}',
'.sn-bencao-img-hint {',
'  position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%);',
'  background: rgba(0,0,0,0.7); color: #ccc; font-size: 11px;',
'  padding: 2px 8px; border-radius: 10px; white-space: nowrap;',
'  opacity: 0; transition: opacity 0.2s; pointer-events: none;',
'}',
'.sn-bencao-modal-img:hover .sn-bencao-img-hint { opacity: 1; }',
'.sn-bencao-ai-tag {',
'  position: absolute; top: 8px; right: 8px;',
'  background: rgba(255,152,0,0.9); color: #fff; font-size: 11px; font-weight: bold;',
'  padding: 2px 8px; border-radius: 8px;',
'}',
'.sn-bencao-modal-video {',
'  flex: 1; min-width: 240px;',
'}',
'.sn-bencao-video-label {',
'  font-size: 12px; color: #888; margin-bottom: 6px; text-align: center;',
'}',
'.sn-bencao-modal-video iframe {',
'  width: 100%; aspect-ratio: 16/9; border: none; border-radius: 12px;',
'  background: #000;',
'}',
'',
'/* 信息区域 */',
'.sn-bencao-modal-info {',
'  /* 信息行复用已有的 sn-bencao-detail-row 样式 */',
'}',

'/* ═══════════════════════════════════════════════════════ */',
'/* 灯箱放大 */',
'/* ═══════════════════════════════════════════════════════ */',
'.sn-bencao-lightbox-overlay {',
'  position: fixed; top: 0; left: 0; width: 100%; height: 100%;',
'  background: rgba(0,0,0,0.92); z-index: 100000;',
'  display: flex; align-items: center; justify-content: center;',
'  animation: snLbFadeIn 0.2s ease;',
'}',
'@keyframes snLbFadeIn { from { opacity: 0; } to { opacity: 1; } }',
'.sn-bencao-lightbox-container {',
'  width: 90vw; height: 90vh; display: flex; flex-direction: column;',
'  background: rgba(20,20,40,0.95); border-radius: 16px; overflow: hidden;',
'  border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 20px 60px rgba(0,0,0,0.5);',
'}',
'.sn-bencao-lightbox-toolbar {',
'  display: flex; align-items: center; justify-content: space-between;',
'  padding: 12px 20px; background: rgba(0,0,0,0.3); flex-shrink: 0;',
'}',
'.sn-bencao-lightbox-title {',
'  color: #e0e0e0; font-size: 16px; font-weight: 600;',
'}',
'.sn-bencao-lightbox-zoom-info {',
'  color: #8892a4; font-size: 13px; font-family: monospace;',
'}',
'.sn-bencao-lightbox-close {',
'  background: none; border: none; color: #8892a4; font-size: 20px;',
'  cursor: pointer; padding: 4px 10px; border-radius: 8px; transition: all 0.2s;',
'}',
'.sn-bencao-lightbox-close:hover { background: rgba(255,255,255,0.1); color: #fff; }',
'.sn-bencao-lightbox-img-wrap {',
'  flex: 1; overflow: hidden; display: flex; align-items: center; justify-content: center;',
'  cursor: zoom-in; position: relative;',
'}',
'.sn-bencao-lightbox-img {',
'  max-width: 100%; max-height: 100%; object-fit: contain;',
'  transition: transform 0.1s ease-out; user-select: none; -webkit-user-drag: none;',
'}',
'.sn-bencao-lightbox-hint {',
'  text-align: center; padding: 8px; color: #555; font-size: 12px; flex-shrink: 0;',
'}'
    ].join('\n');
  }

  /* =========================================================================
   * 暴露全局接口
   * ========================================================================= */
  var ShenNongBenCao = {
    getAll: getAll,
    getByPinLei: getByPinLei,
    getByNature: getByNature,
    getByMeridian: getByMeridian,
    search: search,
    getById: getById,
    render: render,
    _herbImageMap: herbImageMap,
    _herbVideoMap: herbVideoMap
  };

  global.ShenNongBenCao = ShenNongBenCao;

})(window);
