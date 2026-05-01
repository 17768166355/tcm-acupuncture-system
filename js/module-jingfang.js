/**
 * ============================================================================
 * 中医经方库模块 - module-jingfang.js
 * ============================================================================
 * 基于《伤寒论》《金匮要略》等中医经典，收录100+首经方
 *
 * 全局接口: window.JingFang
 *
 * 核心函数:
 *   getAll()           - 获取所有经方
 *   getByCategory(cat) - 按分类获取
 *   getById(id)        - 按ID获取
 *   search(keyword)    - 关键词搜索
 *   getCategories()    - 获取所有分类
 *   render(container)  - 渲染完整UI
 * ============================================================================
 */

;(function (global) {
  'use strict';

  /* =========================================================================
   * 经方数据库 - 基于《伤寒论》《金匮要略》等经典
   * ========================================================================= */
  var FORMULAS = [
    // ==================== 解表剂 ====================
    {
      id: 'jf-001', name: '桂枝汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服，服后啜热稀粥一碗，温覆取微汗',
      effects: ['解肌发表', '调和营卫'],
      indications: '太阳中风证，头痛发热，汗出恶风，鼻鸣干呕，苔白不渴，脉浮缓',
      syndrome: ['太阳中风证'],
      formulaAnalysis: '桂枝为君，解肌发表，散外感风寒；芍药为臣，益阴敛营。桂芍相合，一散一收，调和营卫。生姜助桂枝解表，大枣助芍药和营，甘草调和诸药。',
      clinicalUse: '感冒、流感、上呼吸道感染、产后发热、自汗症、荨麻疹等属营卫不和者',
      caution: '表实无汗者禁用；温病初起忌用'
    },
    {
      id: 'jf-002', name: '麻黄汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '麻黄', dose: '三两（9g）', role: '君药' },
        { herb: '桂枝', dose: '二两（6g）', role: '臣药' },
        { herb: '杏仁', dose: '七十个（6g）', role: '佐药' },
        { herb: '甘草', dose: '一两（3g）', role: '使药' }
      ],
      preparation: '水煎服，覆取微似汗',
      effects: ['发汗解表', '宣肺平喘'],
      indications: '太阳伤寒证，恶寒发热，头身疼痛，无汗而喘，舌苔薄白，脉浮紧',
      syndrome: ['太阳伤寒证'],
      formulaAnalysis: '麻黄为君，发汗解表，宣肺平喘；桂枝为臣，解肌发表，助麻黄发汗；杏仁为佐，降利肺气，助麻黄平喘；甘草为使，调和诸药，缓和麻桂峻烈之性。',
      clinicalUse: '感冒、流感、支气管炎、哮喘等属外感风寒表实证者',
      caution: '表虚自汗者禁用；高血压、心脏病患者慎用'
    },
    {
      id: 'jf-003', name: '葛根汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '葛根', dose: '四两（12g）', role: '君药' },
        { herb: '麻黄', dose: '三两（9g）', role: '臣药' },
        { herb: '桂枝', dose: '二两（6g）', role: '臣药' },
        { herb: '芍药', dose: '二两（6g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服，覆取微似汗',
      effects: ['发汗解表', '升津舒筋'],
      indications: '太阳病，项背强几几，无汗恶风，或自下利，苔薄白，脉浮紧',
      syndrome: ['太阳伤寒兼项背强证', '太阳阳明合病下利证'],
      formulaAnalysis: '葛根为君，解肌退热，升发脾胃清阳之气；麻黄、桂枝为臣，发汗解表；芍药为佐，敛阴和营，配甘草缓急止痛。',
      clinicalUse: '感冒、颈椎病、肩周炎、腹泻、痢疾等属外感风寒表实兼项背强急者',
      caution: '表虚自汗者慎用'
    },
    {
      id: 'jf-004', name: '大青龙汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '麻黄', dose: '六两（12g）', role: '君药' },
        { herb: '桂枝', dose: '二两（6g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '杏仁', dose: '四十枚（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十枚', role: '佐药' },
        { herb: '石膏', dose: '如鸡子大（30g）', role: '佐药' }
      ],
      preparation: '水煎服，取微似汗',
      effects: ['发汗解表', '清热除烦'],
      indications: '外感风寒，不汗出而烦躁，身疼痛，脉浮紧',
      syndrome: ['外寒内热证'],
      formulaAnalysis: '麻黄用量倍于桂枝汤，发汗力强；石膏清透里热，除烦躁。全方发汗解表兼清里热，为表寒里热之峻剂。',
      clinicalUse: '流感、支气管炎等属外寒内热者',
      caution: '发汗力强，不可过剂；汗出即停服'
    },
    {
      id: 'jf-005', name: '小青龙汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '麻黄', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '细辛', dose: '三两（3g）', role: '臣药' },
        { herb: '干姜', dose: '三两（6g）', role: '臣药' },
        { herb: '甘草', dose: '三两（6g）', role: '佐药' },
        { herb: '桂枝', dose: '三两（9g）', role: '佐药' },
        { herb: '五味子', dose: '半升（6g）', role: '佐药' },
        { herb: '半夏', dose: '半升（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['解表散寒', '温肺化饮'],
      indications: '外寒内饮证，恶寒发热，无汗，咳喘痰多清稀，甚则喘息不得卧，舌苔白滑，脉浮',
      syndrome: ['外寒内饮证'],
      formulaAnalysis: '麻黄、桂枝为君，发汗解表；干姜、细辛为臣，温肺化饮；五味子敛肺止咳，芍药敛阴和营，防发汗太过；半夏燥湿化痰，降逆止咳。',
      clinicalUse: '支气管炎、支气管哮喘、慢性阻塞性肺疾病、过敏性鼻炎等属外寒内饮者',
      caution: '阴虚干咳者禁用'
    },
    {
      id: 'jf-006', name: '麻黄附子细辛汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '麻黄', dose: '二两（6g）', role: '君药' },
        { herb: '细辛', dose: '二两（3g）', role: '臣药' },
        { herb: '附子', dose: '一枚（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['助阳解表'],
      indications: '少阴病始得之，反发热，脉沉者',
      syndrome: ['少阴兼表证'],
      formulaAnalysis: '麻黄发汗解表，附子温经助阳，细辛搜剔阴寒、通达内外。三药合用，助阳解表，为少阴兼表证之主方。',
      clinicalUse: '感冒、支气管炎、心动过缓、病态窦房结综合征等属阳虚外感者',
      caution: '阴虚火旺者禁用'
    },
    {
      id: 'jf-007', name: '桂枝加葛根汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '葛根', dose: '四两（12g）', role: '臣药' }
      ],
      preparation: '水煎服，覆取微似汗',
      effects: ['解肌发表', '升津舒筋'],
      indications: '太阳病，项背强几几，反汗出恶风者',
      syndrome: ['太阳中风兼项背强证'],
      formulaAnalysis: '桂枝汤调和营卫，加葛根升津液、舒筋脉，解项背强急。',
      clinicalUse: '颈椎病、落枕、感冒等属太阳中风兼项背强急者',
      caution: '表实无汗者不宜'
    },
    {
      id: 'jf-008', name: '桂枝麻黄各半汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '一两十六铢（5g）', role: '君药' },
        { herb: '芍药', dose: '一两十六铢（5g）', role: '臣药' },
        { herb: '麻黄', dose: '一两（3g）', role: '臣药' },
        { herb: '甘草', dose: '一两（3g）', role: '佐药' },
        { herb: '生姜', dose: '一两（3g）', role: '佐药' },
        { herb: '大枣', dose: '四枚', role: '佐药' },
        { herb: '杏仁', dose: '二十四枚（3g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['发汗解表', '调和营卫'],
      indications: '太阳病八九日，面色反有热色者，身必痒',
      syndrome: ['太阳病表郁轻证'],
      formulaAnalysis: '桂枝汤与麻黄汤各取三分之一量合方，小发其汗，以解太阳表郁之轻证。',
      clinicalUse: '皮肤瘙痒症、荨麻疹、感冒等属表郁轻证者',
      caution: '表虚多汗者慎用'
    },
    {
      id: 'jf-075', name: '桂枝加附子汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '附子', dose: '一枚（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['调和营卫', '扶阳固表'],
      indications: '太阳病发汗太过，遂漏不止，其人恶风，小便难，四肢微急，难以屈伸',
      syndrome: ['太阳病汗漏不止证'],
      formulaAnalysis: '桂枝汤调和营卫，加附子温经扶阳，固表止汗。',
      clinicalUse: '感冒、自汗症、阳虚感冒等属营卫不和兼阳虚者',
      caution: '表实无汗者禁用'
    },
    {
      id: 'jf-076', name: '桂枝加厚朴杏子汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '厚朴', dose: '二两（6g）', role: '佐药' },
        { herb: '杏仁', dose: '五十枚（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['解肌发表', '降气平喘'],
      indications: '太阳病兼喘证，桂枝汤证兼见喘息',
      syndrome: ['太阳中风兼喘证'],
      formulaAnalysis: '桂枝汤解肌发表，调和营卫，加厚朴、杏仁降气平喘。',
      clinicalUse: '感冒兼支气管炎等属太阳中风兼喘者',
      caution: '表实无汗者不宜'
    },
    {
      id: 'jf-077', name: '桂枝加芍药汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '六两（18g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['调和营卫', '缓急止痛'],
      indications: '太阳病误下，腹满时痛者',
      syndrome: ['太阴腹痛证'],
      formulaAnalysis: '桂枝汤倍芍药，重在缓急止痛，调和肝脾。',
      clinicalUse: '肠痉挛、消化不良等属太阴腹痛者',
      caution: '实热腹痛者禁用'
    },
    {
      id: 'jf-078', name: '桂枝加大黄汤', source: '伤寒论', category: '解表剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '六两（18g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '大黄', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['调和营卫', '通腑缓痛'],
      indications: '太阳病误下，大实痛者',
      syndrome: ['太阳太阴合病实证'],
      formulaAnalysis: '桂枝加芍药汤加大黄，兼通腑泻实，治太阳病误下后大实痛者。',
      clinicalUse: '肠梗阻、急性肠炎等属太阳太阴合病实证者',
      caution: '孕妇慎用'
    },
    // ==================== 泻下剂 ====================
    {
      id: 'jf-009', name: '大承气汤', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '大黄', dose: '四两（12g）', role: '君药' },
        { herb: '厚朴', dose: '八两（15g）', role: '臣药' },
        { herb: '枳实', dose: '五枚（12g）', role: '臣药' },
        { herb: '芒硝', dose: '三合（9g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮厚朴枳实，后下大黄，去滓纳芒硝',
      effects: ['峻下热结'],
      indications: '阳明腑实证，大便不通，频转矢气，脘腹痞满，腹痛拒按，按之硬，甚或潮热谵语，手足濈然汗出，舌苔黄燥起刺或焦黑燥裂，脉沉实',
      syndrome: ['阳明腑实证', '热结旁流证', '里热实证之热厥', '痉病', '发狂'],
      formulaAnalysis: '大黄苦寒泄热通便，荡涤肠胃为君；芒硝咸寒润下，助大黄泄热通便为臣；厚朴行气消满，枳实破气消痞为佐使。四药合用，峻下热结，为寒下之峻剂。',
      clinicalUse: '急性肠梗阻、急性胆囊炎、急性胰腺炎、急性阑尾炎等属阳明腑实者',
      caution: '孕妇禁用；体虚者慎用；中病即止'
    },
    {
      id: 'jf-010', name: '小承气汤', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '大黄', dose: '四两（12g）', role: '君药' },
        { herb: '厚朴', dose: '二两（6g）', role: '臣药' },
        { herb: '枳实', dose: '三枚（9g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['轻下热结'],
      indications: '阳明腑实轻证，谵语潮热，大便硬，谵语，脘腹痞满，舌苔老黄，脉滑数',
      syndrome: ['阳明腑实轻证'],
      formulaAnalysis: '大黄泄热通便，厚朴行气除满，枳实破气消痞。三药合用，轻下热结，无芒硝之润下，故泻下之力较大承气汤为缓。',
      clinicalUse: '便秘、肠麻痹、术后肠梗阻等属阳明腑实轻证者',
      caution: '孕妇禁用'
    },
    {
      id: 'jf-011', name: '调胃承气汤', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '大黄', dose: '四两（12g）', role: '君药' },
        { herb: '芒硝', dose: '半升（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮大黄甘草，去滓纳芒硝',
      effects: ['缓下热结'],
      indications: '阳明病胃肠燥热证，大便不通，口渴心烦，蒸蒸发热，或腹中胀满，舌苔黄燥，脉滑数',
      syndrome: ['阳明燥热内结证'],
      formulaAnalysis: '大黄泄热通便，芒硝润燥软坚，甘草和中缓急。三药合用，缓下热结而不伤胃气。',
      clinicalUse: '便秘、口腔溃疡、牙龈肿痛等属胃肠燥热者',
      caution: '孕妇慎用'
    },
    {
      id: 'jf-012', name: '桃核承气汤', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '桃仁', dose: '五十个（12g）', role: '君药' },
        { herb: '大黄', dose: '四两（12g）', role: '臣药' },
        { herb: '桂枝', dose: '二两（6g）', role: '佐药' },
        { herb: '芒硝', dose: '二两（6g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '使药' }
      ],
      preparation: '水煎服，先煮四味，去滓纳芒硝',
      effects: ['逐瘀泻热'],
      indications: '下焦蓄血证，少腹急结，小便自利，其人如狂，甚则发狂，至夜发热，舌红苔黄或有瘀斑，脉沉实而涩',
      syndrome: ['下焦蓄血证'],
      formulaAnalysis: '桃仁活血化瘀为君；大黄下瘀泄热为臣；桂枝通行血脉，芒硝泻热软坚为佐；甘草护胃安中为使。',
      clinicalUse: '急性盆腔炎、子宫内膜异位症、精神分裂症等属瘀热互结下焦者',
      caution: '孕妇禁用；体虚者慎用'
    },
    {
      id: 'jf-013', name: '大黄附子汤', source: '金匮要略', category: '泻下剂',
      composition: [
        { herb: '大黄', dose: '三两（9g）', role: '君药' },
        { herb: '附子', dose: '三枚（12g）', role: '臣药' },
        { herb: '细辛', dose: '二两（3g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温里散寒', '通便止痛'],
      indications: '寒积里实证，腹痛便秘，胁下偏痛，发热，手足厥冷，舌苔白腻，脉弦紧',
      syndrome: ['寒积里实证'],
      formulaAnalysis: '大黄泻下通便，附子温里散寒，细辛散寒止痛。大黄性虽苦寒，得附子、细辛之大热，则寒性去而走泄之性存，为温下之祖方。',
      clinicalUse: '慢性便秘、肠梗阻、慢性胰腺炎等属寒积内结者',
      caution: '热积便秘者禁用'
    },
    {
      id: 'jf-014', name: '麻子仁丸', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '麻子仁', dose: '二升（30g）', role: '君药' },
        { herb: '芍药', dose: '半斤（15g）', role: '臣药' },
        { herb: '枳实', dose: '半斤（15g）', role: '臣药' },
        { herb: '大黄', dose: '一斤（15g）', role: '臣药' },
        { herb: '厚朴', dose: '一尺（9g）', role: '佐药' },
        { herb: '杏仁', dose: '一升（10g）', role: '佐药' }
      ],
      preparation: '上六味，蜜和丸如梧桐子大，饮服十丸，日三服',
      effects: ['润肠泄热', '行气通便'],
      indications: '肠胃燥热，脾约便秘证，大便干结，小便频数，苔黄少津',
      syndrome: ['脾约证'],
      formulaAnalysis: '麻子仁润肠通便为君；大黄泄热通便，杏仁降气润肠为臣；芍药养阴和里，枳实、厚朴行气破滞为佐。蜜丸缓下，为润下缓通之剂。',
      clinicalUse: '习惯性便秘、产后便秘、老年人便秘等属肠胃燥热者',
      caution: '虚寒便秘者禁用'
    },
    {
      id: 'jf-015', name: '十枣汤', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '芫花', dose: '等份', role: '君药' },
        { herb: '甘遂', dose: '等份', role: '臣药' },
        { herb: '大戟', dose: '等份', role: '臣药' },
        { herb: '大枣', dose: '十枚', role: '佐药' }
      ],
      preparation: '三药为末，以大枣十枚煎汤送服',
      effects: ['攻逐水饮'],
      indications: '悬饮，咳唾胸胁引痛，心下痞硬，干呕短气，头痛目眩，或胸背掣痛不得息，舌苔滑，脉沉弦',
      syndrome: ['悬饮证'],
      formulaAnalysis: '芫花、甘遂、大戟均为峻下逐水之品，合用攻逐水饮之力甚强；大枣煎汤送服，益气护胃，缓和峻药之毒。',
      clinicalUse: '渗出性胸膜炎、肝硬化腹水、肾病综合征等属水饮内停实证者',
      caution: '攻逐之力峻猛，体虚者禁用；孕妇禁用；严格掌握剂量'
    },
    {
      id: 'jf-089', name: '大陷胸丸', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '大黄', dose: '半斤（15g）', role: '君药' },
        { herb: '芒硝', dose: '半升（9g）', role: '臣药' },
        { herb: '甘遂', dose: '一钱匕（1g）', role: '佐药' },
        { herb: '葶苈子', dose: '半升（9g）', role: '佐药' },
        { herb: '杏仁', dose: '半升（9g）', role: '佐药' }
      ],
      preparation: '上药捣筛，合治之，蜜和丸如弹子大',
      effects: ['泻热逐水', '峻药缓攻'],
      indications: '结胸证偏上者，胸中结硬，气上冲咽喉不得息',
      syndrome: ['小结胸偏上证'],
      formulaAnalysis: '大陷胸汤加葶苈子、杏仁泻肺逐水，蜜丸缓攻，治结胸偏上者。',
      clinicalUse: '胸膜炎、肺水肿等属水热互结偏上者',
      caution: '体虚者禁用；孕妇禁用'
    },
    {
      id: 'jf-090', name: '三物白散', source: '伤寒论', category: '泻下剂',
      composition: [
        { herb: '桔梗', dose: '三分（9g）', role: '君药' },
        { herb: '贝母', dose: '三分（9g）', role: '臣药' },
        { herb: '巴豆', dose: '一分（1g）', role: '佐药' }
      ],
      preparation: '上三味为散，白饮和服',
      effects: ['温下寒实', '涤痰破结'],
      indications: '寒实结胸证，胸中痞硬，无热证，或咳喘，痰涎壅盛',
      syndrome: ['寒实结胸证'],
      formulaAnalysis: '巴豆温下寒实，破结通便为君；桔梗开提肺气，贝母化痰散结为臣佐。',
      clinicalUse: '胸腔积液、肺脓肿等属寒实结胸者',
      caution: '巴豆有大毒，严格掌握剂量；热实结胸禁用'
    },
    // ==================== 和解剂 ====================
    {
      id: 'jf-016', name: '小柴胡汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '柴胡', dose: '半斤（24g）', role: '君药' },
        { herb: '黄芩', dose: '三两（9g）', role: '臣药' },
        { herb: '人参', dose: '三两（9g）', role: '佐药' },
        { herb: '半夏', dose: '半升（9g）', role: '佐药' },
        { herb: '甘草', dose: '三两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服，去滓再煎',
      effects: ['和解少阳'],
      indications: '少阳病证，往来寒热，胸胁苦满，默默不欲饮食，心烦喜呕，口苦，咽干，目眩，舌苔薄白，脉弦',
      syndrome: ['少阳病证'],
      formulaAnalysis: '柴胡为君，透泄少阳之邪，疏泄气机；黄芩为臣，清泄少阳半表半里之热；半夏、生姜降逆止呕，人参、大枣益气扶正，甘草调和诸药。',
      clinicalUse: '感冒、疟疾、慢性肝炎、胆囊炎、胃炎、支气管炎等属少阳证者',
      caution: '阴虚吐血及肝阳上亢者慎用'
    },
    {
      id: 'jf-017', name: '大柴胡汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '柴胡', dose: '半斤（15g）', role: '君药' },
        { herb: '黄芩', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '半夏', dose: '半升（9g）', role: '佐药' },
        { herb: '生姜', dose: '五两（15g）', role: '佐药' },
        { herb: '枳实', dose: '四枚（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '大黄', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['和解少阳', '内泻热结'],
      indications: '少阳阳明合病，往来寒热，胸胁苦满，呕不止，郁郁微烦，心下痞硬或心下急痛，大便不解或协热下利，舌苔黄，脉弦数有力',
      syndrome: ['少阳阳明合病证'],
      formulaAnalysis: '小柴胡汤去人参、甘草，加大黄、枳实、芍药。柴胡、黄芩和解少阳，大黄、枳实内泻阳明热结，芍药缓急止痛。',
      clinicalUse: '急性胆囊炎、胆石症、急性胰腺炎、消化性溃疡等属少阳阳明合病者',
      caution: '孕妇慎用'
    },
    {
      id: 'jf-018', name: '柴胡加龙骨牡蛎汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '柴胡', dose: '四两（12g）', role: '君药' },
        { herb: '龙骨', dose: '一两半（15g）', role: '臣药' },
        { herb: '黄芩', dose: '一两半（9g）', role: '臣药' },
        { herb: '生姜', dose: '一两半（6g）', role: '佐药' },
        { herb: '铅丹', dose: '一两半（3g）', role: '佐药' },
        { herb: '人参', dose: '一两半（6g）', role: '佐药' },
        { herb: '桂枝', dose: '一两半（6g）', role: '佐药' },
        { herb: '茯苓', dose: '一两半（9g）', role: '佐药' },
        { herb: '半夏', dose: '二合半（9g）', role: '佐药' },
        { herb: '大黄', dose: '二两（6g）', role: '佐药' },
        { herb: '牡蛎', dose: '一两半（15g）', role: '佐药' },
        { herb: '大枣', dose: '六枚', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['和解少阳', '通阳泄热', '重镇安神'],
      indications: '伤寒下后，胸满烦惊，小便不利，谵语，一身尽重，不可转侧者',
      syndrome: ['少阳兼烦惊谵语证'],
      formulaAnalysis: '小柴胡汤去甘草，加龙骨、牡蛎、铅丹重镇安神，桂枝通阳，茯苓利湿，大黄泄热。全方和解少阳兼镇惊安神。',
      clinicalUse: '抑郁症、焦虑症、神经官能症、癫痫等属少阳兼痰热扰心者',
      caution: '铅丹有毒，现代多用代赭石代替'
    },
    {
      id: 'jf-019', name: '半夏泻心汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '半夏', dose: '半升（12g）', role: '君药' },
        { herb: '黄芩', dose: '三两（9g）', role: '臣药' },
        { herb: '干姜', dose: '三两（9g）', role: '臣药' },
        { herb: '人参', dose: '三两（9g）', role: '佐药' },
        { herb: '甘草', dose: '三两（6g）', role: '佐药' },
        { herb: '黄连', dose: '一两（3g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服，去滓再煎',
      effects: ['寒热平调', '消痞散结'],
      indications: '寒热互结之痞证，心下痞满但不痛，呕吐，肠鸣下利，舌苔薄黄而腻',
      syndrome: ['寒热互结之痞证'],
      formulaAnalysis: '半夏散结消痞、降逆止呕为君；黄芩、黄连苦寒泄热，干姜辛温散寒为臣；人参、大枣益气扶正为佐；甘草调和诸药为使。辛开苦降，寒热并用，为调和肠胃之主方。',
      clinicalUse: '慢性胃炎、消化性溃疡、慢性肠炎、胃肠神经官能症等属寒热错杂者',
      caution: '阴虚火旺者慎用'
    },
    {
      id: 'jf-020', name: '生姜泻心汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '生姜', dose: '四两（12g）', role: '君药' },
        { herb: '半夏', dose: '半升（9g）', role: '臣药' },
        { herb: '黄芩', dose: '三两（9g）', role: '臣药' },
        { herb: '干姜', dose: '一两（3g）', role: '佐药' },
        { herb: '人参', dose: '三两（9g）', role: '佐药' },
        { herb: '甘草', dose: '三两（6g）', role: '佐药' },
        { herb: '黄连', dose: '一两（3g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服，去滓再煎',
      effects: ['和胃消痞', '散结除水'],
      indications: '水热互结之痞证，心下痞硬，干噫食臭，腹中雷鸣下利',
      syndrome: ['水热互结之痞证'],
      formulaAnalysis: '半夏泻心汤减干姜用量，加生姜为君。重用生姜散水气之结，兼和胃降逆。',
      clinicalUse: '慢性胃炎、胃肠功能紊乱等属水热互结者',
      caution: '同半夏泻心汤'
    },
    {
      id: 'jf-021', name: '甘草泻心汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '甘草', dose: '四两（12g）', role: '君药' },
        { herb: '半夏', dose: '半升（9g）', role: '臣药' },
        { herb: '黄芩', dose: '三两（9g）', role: '臣药' },
        { herb: '干姜', dose: '三两（9g）', role: '臣药' },
        { herb: '人参', dose: '三两（9g）', role: '佐药' },
        { herb: '黄连', dose: '一两（3g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服，去滓再煎',
      effects: ['和胃消痞', '益气和中'],
      indications: '胃气虚弱之痞证，下利日数十行，谷不化，腹中雷鸣，心下痞硬而满，干呕心烦不得安',
      syndrome: ['胃气虚弱之痞证'],
      formulaAnalysis: '半夏泻心汤加重甘草用量为君，重在益气和中，缓急止痛。',
      clinicalUse: '白塞病、复发性口腔溃疡、慢性结肠炎等属脾胃虚弱、寒热错杂者',
      caution: '湿热壅滞者慎用'
    },
    {
      id: 'jf-022', name: '黄芩汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '黄芩', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['清热止利', '和中止痛'],
      indications: '太阳少阳合病，身热口苦，腹痛下利，舌红苔黄，脉弦数',
      syndrome: ['太阳少阳合病下利证'],
      formulaAnalysis: '黄芩清热燥湿为君；芍药敛阴和营、缓急止痛为臣；甘草、大枣和中缓急为佐使。',
      clinicalUse: '急性肠炎、细菌性痢疾等属热利者',
      caution: '虚寒下利者禁用'
    },
    {
      id: 'jf-087', name: '柴胡桂枝汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '柴胡', dose: '四两（12g）', role: '君药' },
        { herb: '桂枝', dose: '一两半（5g）', role: '臣药' },
        { herb: '黄芩', dose: '一两半（5g）', role: '臣药' },
        { herb: '人参', dose: '一两半（5g）', role: '佐药' },
        { herb: '半夏', dose: '二合半（5g）', role: '佐药' },
        { herb: '芍药', dose: '一两半（5g）', role: '佐药' },
        { herb: '甘草', dose: '一两（3g）', role: '佐药' },
        { herb: '生姜', dose: '一两半（5g）', role: '佐药' },
        { herb: '大枣', dose: '六枚', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['和解少阳', '调和营卫'],
      indications: '太阳少阳合病，发热微恶寒，肢节烦疼，微呕，心下支结，外证未去者',
      syndrome: ['太阳少阳合病证'],
      formulaAnalysis: '小柴胡汤与桂枝汤各取半量合方，和解少阳兼解太阳表邪。',
      clinicalUse: '感冒、癫痫、慢性肝炎等属太阳少阳合病者',
      caution: '表虚自汗者慎用'
    },
    {
      id: 'jf-088', name: '柴胡桂枝干姜汤', source: '伤寒论', category: '和解剂',
      composition: [
        { herb: '柴胡', dose: '半斤（15g）', role: '君药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '干姜', dose: '二两（6g）', role: '臣药' },
        { herb: '瓜蒌根', dose: '四两（12g）', role: '佐药' },
        { herb: '黄芩', dose: '三两（9g）', role: '佐药' },
        { herb: '牡蛎', dose: '二两（6g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['和解少阳', '温阳生津'],
      indications: '少阳兼水饮内结证，往来寒热，心烦，胸胁满微结，小便不利，渴而不呕，但头汗出',
      syndrome: ['少阳兼水饮内结证'],
      formulaAnalysis: '柴胡、黄芩和解少阳为君臣；桂枝通阳化气，干姜温中散寒为佐；瓜蒌根生津止渴，牡蛎软坚散结为佐；甘草调和为使。',
      clinicalUse: '慢性肝炎、肝硬化、糖尿病等属少阳兼水饮者',
      caution: '阴虚火旺者慎用'
    },
    // ==================== 清热剂 ====================
    {
      id: 'jf-023', name: '白虎汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '石膏', dose: '一斤（50g）', role: '君药' },
        { herb: '知母', dose: '六两（18g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '粳米', dose: '六合（9g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮石膏',
      effects: ['清热生津'],
      indications: '阳明气分热盛证，壮热面赤，烦渴引饮，汗出恶热，脉洪大有力',
      syndrome: ['阳明气分热盛证'],
      formulaAnalysis: '石膏清阳明气分大热为君；知母清热滋阴为臣；甘草、粳米益胃护津为佐使。四药合用，清热生津，为清气分热之代表方。',
      clinicalUse: '大叶性肺炎、乙型脑炎、流行性出血热、中暑等属气分热盛者',
      caution: '表证未解、阴盛格阳者禁用'
    },
    {
      id: 'jf-024', name: '白虎加人参汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '石膏', dose: '一斤（50g）', role: '君药' },
        { herb: '知母', dose: '六两（18g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '粳米', dose: '六合（9g）', role: '佐药' },
        { herb: '人参', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮石膏',
      effects: ['清热', '益气', '生津'],
      indications: '阳明气分热盛，气阴两伤证，大汗出，大烦渴，脉洪大者',
      syndrome: ['阳明热盛气阴两伤证'],
      formulaAnalysis: '白虎汤清热生津，加人参益气生津，治热盛伤津耗气之证。',
      clinicalUse: '糖尿病、中暑、甲亢等属气分热盛兼气阴两伤者',
      caution: '同白虎汤'
    },
    {
      id: 'jf-025', name: '竹叶石膏汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '竹叶', dose: '二把（6g）', role: '君药' },
        { herb: '石膏', dose: '一斤（30g）', role: '臣药' },
        { herb: '人参', dose: '三两（6g）', role: '佐药' },
        { herb: '麦冬', dose: '一升（12g）', role: '佐药' },
        { herb: '半夏', dose: '半升（9g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '粳米', dose: '半升（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['清热生津', '益气和胃'],
      indications: '热病后期，余热未清，气津两伤证，身热多汗，心胸烦闷，气逆欲呕，口干喜饮，虚烦不眠，舌红少苔，脉虚数',
      syndrome: ['热病后期余热未清证'],
      formulaAnalysis: '竹叶、石膏清热除烦为君；人参、麦冬益气养阴为臣；半夏降逆止呕为佐；甘草、粳米和中为使。',
      clinicalUse: '中暑、流脑后期、无名低热等属余热未清、气津两伤者',
      caution: '湿热证禁用'
    },
    {
      id: 'jf-026', name: '黄连解毒汤', source: '外台秘要', category: '清热剂',
      composition: [
        { herb: '黄连', dose: '三两（9g）', role: '君药' },
        { herb: '黄芩', dose: '二两（6g）', role: '臣药' },
        { herb: '黄柏', dose: '二两（6g）', role: '臣药' },
        { herb: '栀子', dose: '十四枚（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['泻火解毒'],
      indications: '三焦火毒证，大热烦躁，口燥咽干，错语不眠，热病吐衄，热甚发斑，或身热下利，或外科痈疽疔毒，小便黄赤，舌红苔黄，脉数有力',
      syndrome: ['三焦火毒证'],
      formulaAnalysis: '黄连泻心火为君；黄芩泻肺火、上焦之热为臣；黄柏泻下焦之火为佐；栀子通泻三焦之火，导热下行为使。三黄合栀子，苦寒直折，泻火解毒。',
      clinicalUse: '败血症、脓毒血症、痢疾、肺炎等属火毒炽盛者',
      caution: '苦寒败胃，中病即止，不可久服'
    },
    {
      id: 'jf-027', name: '栀子豉汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '栀子', dose: '十四个（9g）', role: '君药' },
        { herb: '香豉', dose: '四合（12g）', role: '臣药' }
      ],
      preparation: '水煎服，先煮栀子，后纳香豉',
      effects: ['清热除烦'],
      indications: '发汗吐下后，虚烦不得眠，心中懊憹，或反复颠倒，心中结痛，舌苔微黄',
      syndrome: ['热扰胸膈证'],
      formulaAnalysis: '栀子清泄胸膈之热为君；香豉宣散胸中郁结为臣。二药合用，清热除烦，为治疗虚烦懊憹之主方。',
      clinicalUse: '神经官能症、胃炎、食管炎等属热扰胸膈者',
      caution: '大便溏泄者慎用'
    },
    {
      id: 'jf-028', name: '茵陈蒿汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '茵陈蒿', dose: '六两（18g）', role: '君药' },
        { herb: '栀子', dose: '十四枚（9g）', role: '臣药' },
        { herb: '大黄', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['清热', '利湿', '退黄'],
      indications: '湿热黄疸，一身面目俱黄，黄色鲜明，发热，无汗或但头汗出，口渴欲饮，恶心呕吐，腹微满，小便短赤，大便不爽或秘结，舌红苔黄腻，脉沉数',
      syndrome: ['湿热黄疸证'],
      formulaAnalysis: '茵陈蒿清热利湿退黄为君；栀子清热降火，通利三焦为臣；大黄泄热通便，导湿热从大便而出为佐。三药合用，利湿与泄热并进，为治湿热黄疸之第一要方。',
      clinicalUse: '急性黄疸型肝炎、胆囊炎、胆石症等属湿热黄疸者',
      caution: '阴黄者禁用'
    },
    {
      id: 'jf-029', name: '白头翁汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '白头翁', dose: '二两（15g）', role: '君药' },
        { herb: '黄柏', dose: '三两（12g）', role: '臣药' },
        { herb: '黄连', dose: '三两（6g）', role: '臣药' },
        { herb: '秦皮', dose: '三两（12g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['清热解毒', '凉血止痢'],
      indications: '热毒痢疾，下利脓血，赤多白少，腹痛，里急后重，肛门灼热，渴欲饮水，舌红苔黄，脉弦数',
      syndrome: ['热毒痢疾证'],
      formulaAnalysis: '白头翁清热解毒凉血为君；黄连清热燥湿，黄柏泻下焦湿热为臣；秦皮清热涩肠为佐。四药合用，清热解毒，凉血止痢。',
      clinicalUse: '细菌性痢疾、阿米巴痢疾、溃疡性结肠炎等属热毒痢疾者',
      caution: '虚寒痢疾者禁用'
    },
    {
      id: 'jf-079', name: '泻心汤', source: '金匮要略', category: '清热剂',
      composition: [
        { herb: '大黄', dose: '二两（6g）', role: '君药' },
        { herb: '黄连', dose: '一两（3g）', role: '臣药' },
        { herb: '黄芩', dose: '一两（3g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['泻火解毒', '燥湿泄热'],
      indications: '邪火内炽证，心下痞满，吐血，衄血，目赤肿痛，口舌生疮，大便秘结，舌红苔黄，脉数有力',
      syndrome: ['心胃火炽证'],
      formulaAnalysis: '大黄泻火通便为君；黄连泻心火，黄芩泻肺火为臣。三黄合用，苦寒直折，泻火解毒。',
      clinicalUse: '上消化道出血、高血压、口腔溃疡等属心胃火炽者',
      caution: '脾胃虚寒者禁用'
    },
    {
      id: 'jf-080', name: '葛根芩连汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '葛根', dose: '半斤（15g）', role: '君药' },
        { herb: '黄芩', dose: '三两（9g）', role: '臣药' },
        { herb: '黄连', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮葛根',
      effects: ['解表清里'],
      indications: '协热下利证，身热下利，胸脘烦热，口干作渴，喘而汗出，舌红苔黄，脉数或促',
      syndrome: ['太阳阳明合病下利证'],
      formulaAnalysis: '葛根解肌退热，升发脾胃清阳为君；黄芩、黄连清热燥湿为臣；甘草和中调药为佐。',
      clinicalUse: '急性肠炎、细菌性痢疾等属表邪未解、里热下利者',
      caution: '虚寒下利者禁用'
    },
    {
      id: 'jf-081', name: '黄连阿胶汤', source: '伤寒论', category: '清热剂',
      composition: [
        { herb: '黄连', dose: '四两（12g）', role: '君药' },
        { herb: '黄芩', dose: '二两（6g）', role: '臣药' },
        { herb: '芍药', dose: '二两（6g）', role: '臣药' },
        { herb: '阿胶', dose: '三两（9g）', role: '佐药' },
        { herb: '鸡子黄', dose: '二枚', role: '佐药' }
      ],
      preparation: '水煎服，去滓纳胶烊尽，小冷纳鸡子黄搅令相得',
      effects: ['滋阴降火', '除烦安神'],
      indications: '少阴热化证，心烦不得卧，口燥咽干，舌红少苔，脉细数',
      syndrome: ['少阴热化证'],
      formulaAnalysis: '黄连、黄芩清热泻火为君臣；芍药、阿胶滋阴养血为佐；鸡子黄滋阴清热为佐。全方滋阴与清热并举。',
      clinicalUse: '失眠症、焦虑症、神经官能症等属阴虚火旺者',
      caution: '脾虚便溏者禁用'
    },
    // ==================== 温里剂 ====================
    {
      id: 'jf-031', name: '四逆汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '附子', dose: '一枚（15g）', role: '君药' },
        { herb: '干姜', dose: '一两半（6g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['回阳救逆'],
      indications: '少阴病，四肢厥逆，恶寒蜷卧，神衰欲寐，呕吐下利，腹痛，冷汗自出，舌淡苔白滑，脉微细',
      syndrome: ['少阴寒化证', '亡阳证'],
      formulaAnalysis: '附子大辛大热，温肾回阳为君；干姜温中散寒，助附子回阳救逆为臣；甘草益气和中，缓和附姜燥烈之性为佐。三药合用，回阳救逆，为温里回阳之第一方。',
      clinicalUse: '心力衰竭、休克、心肌梗死等属亡阳证者',
      caution: '真热假寒者禁用；附子有毒，宜先煎'
    },
    {
      id: 'jf-032', name: '四逆加人参汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '附子', dose: '一枚（15g）', role: '君药' },
        { herb: '干姜', dose: '一两半（6g）', role: '臣药' },
        { herb: '人参', dose: '一两（6g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['回阳救逆', '益气固脱'],
      indications: '四逆汤证兼气虚，利止亡血脱液者',
      syndrome: ['亡阳兼气阴两伤证'],
      formulaAnalysis: '四逆汤回阳救逆，加人参益气生津，固脱救逆。',
      clinicalUse: '休克、脱水等属亡阳兼气阴两伤者',
      caution: '同四逆汤'
    },
    {
      id: 'jf-033', name: '理中汤（理中丸）', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '人参', dose: '三两（9g）', role: '君药' },
        { herb: '干姜', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '三两（6g）', role: '佐药' },
        { herb: '白术', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服；亦可蜜丸',
      effects: ['温中散寒', '补气健脾'],
      indications: '脾胃虚寒证，自利不渴，呕吐腹痛，不欲饮食，中寒霍乱，阳虚失血，胸痹，病后喜唾，小儿慢惊，舌淡苔白，脉沉细或沉迟无力',
      syndrome: ['脾胃虚寒证'],
      formulaAnalysis: '人参益气健脾为君；干姜温中散寒为臣；白术健脾燥湿为佐；甘草益气和中为使。四药合用，温中散寒，补气健脾，为温中焦之主方。',
      clinicalUse: '慢性胃炎、消化性溃疡、慢性腹泻、慢性结肠炎等属脾胃虚寒者',
      caution: '湿热内蕴者禁用'
    },
    {
      id: 'jf-034', name: '附子理中汤', source: '阎氏小儿方论', category: '温里剂',
      composition: [
        { herb: '附子', dose: '一枚（9g）', role: '君药' },
        { herb: '人参', dose: '三两（9g）', role: '臣药' },
        { herb: '干姜', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '三两（6g）', role: '佐药' },
        { herb: '白术', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温阳散寒', '益气健脾'],
      indications: '脾胃虚寒较甚，或脾肾阳虚证，脘腹冷痛，呕吐泄泻，手足不温',
      syndrome: ['脾肾阳虚证'],
      formulaAnalysis: '理中汤加附子，温肾助阳，以助脾阳。脾肾双温，温阳散寒之力较理中汤更强。',
      clinicalUse: '慢性腹泻、五更泻、慢性胃炎等属脾肾阳虚者',
      caution: '阴虚火旺者禁用'
    },
    {
      id: 'jf-035', name: '小建中汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '饴糖', dose: '一升（30g）', role: '君药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '六两（18g）', role: '臣药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服，去滓纳饴糖，更上微火令消',
      effects: ['温中补虚', '和里缓急'],
      indications: '中焦虚寒，肝脾不和证，腹中拘急疼痛，喜温喜按，神疲乏力，虚怯少气，或心中悸动，虚烦不宁，面色无华，舌质淡，脉细弦',
      syndrome: ['中焦虚寒证', '虚劳里急证'],
      formulaAnalysis: '饴糖温中补虚，缓急止痛为君；桂枝温阳气，芍药益阴血，二者调和阴阳为臣；生姜温胃散寒，大枣补脾益气为佐；甘草调和诸药为使。本方为桂枝汤倍芍药加饴糖而成，重在温中补虚。',
      clinicalUse: '消化性溃疡、慢性胃炎、慢性肝炎、神经衰弱等属中焦虚寒者',
      caution: '呕吐、中满者不宜使用'
    },
    {
      id: 'jf-036', name: '大建中汤', source: '金匮要略', category: '温里剂',
      composition: [
        { herb: '蜀椒', dose: '二合（6g）', role: '君药' },
        { herb: '干姜', dose: '四两（12g）', role: '臣药' },
        { herb: '人参', dose: '二两（6g）', role: '佐药' },
        { herb: '饴糖', dose: '一升（30g）', role: '佐药' }
      ],
      preparation: '水煎服，去滓纳饴糖，微火更煎',
      effects: ['温中补虚', '降逆止痛'],
      indications: '中阳衰弱，阴寒内盛证，心胸中大寒痛，呕不能食，腹中寒，上冲皮起，出见有头足，上下痛而不可触近，舌苔白滑，脉沉紧',
      syndrome: ['中阳衰弱阴寒内盛证'],
      formulaAnalysis: '蜀椒温中散寒，降逆止痛为君；干姜温中散寒为臣；人参益气扶正为佐；饴糖温中补虚缓急为佐。全方温中散寒之力较小建中汤更强。',
      clinicalUse: '慢性胃炎、肠痉挛、蛔虫性肠梗阻等属中阳虚弱、阴寒内盛者',
      caution: '阴虚火旺者禁用'
    },
    {
      id: 'jf-037', name: '吴茱萸汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '吴茱萸', dose: '一升（9g）', role: '君药' },
        { herb: '人参', dose: '三两（9g）', role: '臣药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '生姜', dose: '六两（18g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温中补虚', '降逆止呕'],
      indications: '肝胃虚寒证，食谷欲呕，或胃脘痛，吞酸嘈杂，或颠顶头痛，干呕吐涎沫，舌淡苔白滑，脉沉弦或迟',
      syndrome: ['肝胃虚寒证', '阳明寒呕证', '少阴吐利证'],
      formulaAnalysis: '吴茱萸温肝暖胃，降逆止呕为君；人参益气健脾为臣；生姜温胃散寒，降逆止呕为佐；大枣益气健脾为佐。重用生姜，合吴茱萸温降并行。',
      clinicalUse: '慢性胃炎、神经性头痛、梅尼埃病等属肝胃虚寒者',
      caution: '胃热呕吐者禁用'
    },
    {
      id: 'jf-038', name: '当归四逆汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '当归', dose: '三两（12g）', role: '君药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '细辛', dose: '三两（3g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '通草', dose: '二两（6g）', role: '佐药' },
        { herb: '大枣', dose: '二十五枚', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温经散寒', '养血通脉'],
      indications: '血虚寒厥证，手足厥寒，舌淡苔白，脉细欲绝或细而迟',
      syndrome: ['血虚寒厥证'],
      formulaAnalysis: '当归养血和血为君；桂枝温经散寒，芍药益阴和营为臣；细辛散寒通脉，通草通经脉为佐；甘草、大枣益气健脾为佐。全方温经散寒与养血通脉并举。',
      clinicalUse: '雷诺综合征、血栓闭塞性脉管炎、冻疮、痛经等属血虚寒凝者',
      caution: '湿热证禁用'
    },
    {
      id: 'jf-039', name: '真武汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '附子', dose: '一枚（15g）', role: '君药' },
        { herb: '茯苓', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '白术', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温阳利水'],
      indications: '阳虚水泛证，畏寒肢冷，小便不利，四肢沉重疼痛，下利，或肢体浮肿，心悸，舌淡胖苔白滑，脉沉细',
      syndrome: ['脾肾阳虚水泛证'],
      formulaAnalysis: '附子温肾助阳，化气行水为君；茯苓利水渗湿为臣；白术健脾燥湿，生姜温散水气为佐；芍药敛阴和营，防利水伤阴为佐。全方温阳利水，为治疗阳虚水泛之主方。',
      clinicalUse: '慢性肾炎、心力衰竭、肝硬化腹水、慢性肠炎等属阳虚水泛者',
      caution: '阴虚火旺者禁用'
    },
    {
      id: 'jf-040', name: '附子汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '附子', dose: '二枚（15g）', role: '君药' },
        { herb: '茯苓', dose: '三两（9g）', role: '臣药' },
        { herb: '人参', dose: '二两（6g）', role: '臣药' },
        { herb: '白术', dose: '四两（12g）', role: '佐药' },
        { herb: '芍药', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温经助阳', '祛寒化湿'],
      indications: '阳虚寒湿证，身体痛，手足寒，骨节疼痛，口不渴，脉沉者',
      syndrome: ['阳虚寒湿身痛证'],
      formulaAnalysis: '附子温经助阳，散寒止痛为君；人参益气助阳为臣；白术、茯苓健脾除湿为佐；芍药和营止痛为佐。与真武汤相比，去生姜加人参，重白术，重在温经祛寒。',
      clinicalUse: '风湿性关节炎、类风湿关节炎等属阳虚寒湿者',
      caution: '阴虚者禁用'
    },
    {
      id: 'jf-083', name: '通脉四逆汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '附子', dose: '大者一枚（15g）', role: '君药' },
        { herb: '干姜', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['回阳通脉'],
      indications: '少阴病，阴盛格阳证，下利清谷，里寒外热，手足厥逆，脉微欲绝，身反不恶寒，面色赤，或利止脉不出者',
      syndrome: ['阴盛格阳证'],
      formulaAnalysis: '四逆汤倍干姜，加重附子用量，温阳之力更强，能回阳通脉，治阴盛格阳之重证。',
      clinicalUse: '休克、心力衰竭等属阴盛格阳者',
      caution: '真热假寒者禁用'
    },
    {
      id: 'jf-085', name: '干姜附子汤', source: '伤寒论', category: '温里剂',
      composition: [
        { herb: '干姜', dose: '一两（6g）', role: '君药' },
        { herb: '附子', dose: '一枚（9g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['急救回阳'],
      indications: '下之后，复发汗，昼日烦躁不得眠，夜而安静，不呕不渴，无表证，脉沉微，身无大热者',
      syndrome: ['肾阳虚烦躁证'],
      formulaAnalysis: '干姜温中散寒，附子温肾回阳。二药合用，辛热纯阳，急救回阳，顿服取效。',
      clinicalUse: '休克、心衰等属急性阳气暴脱者',
      caution: '阴虚火旺者禁用'
    },
    // ==================== 补益剂 ====================
    {
      id: 'jf-041', name: '炙甘草汤', source: '伤寒论', category: '补益剂',
      composition: [
        { herb: '甘草', dose: '四两（12g）', role: '君药' },
        { herb: '生姜', dose: '三两（9g）', role: '臣药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '人参', dose: '二两（6g）', role: '佐药' },
        { herb: '生地黄', dose: '一斤（30g）', role: '佐药' },
        { herb: '阿胶', dose: '二两（6g）', role: '佐药' },
        { herb: '麦冬', dose: '半升（12g）', role: '佐药' },
        { herb: '麻仁', dose: '半升（12g）', role: '佐药' },
        { herb: '大枣', dose: '三十枚', role: '佐药' }
      ],
      preparation: '水煎服，以清酒七升水八升合煎',
      effects: ['益气滋阴', '通阳复脉'],
      indications: '气阴两虚之心动悸，脉结代，虚羸少气，舌光少苔，或虚热咳嗽，痰中带血',
      syndrome: ['气阴两虚证'],
      formulaAnalysis: '重用炙甘草益气养心为君；人参、大枣益气健脾为臣；生地黄、麦冬、阿胶、麻仁滋阴养血为佐；桂枝、生姜通阳行气为佐；清酒温通血脉。全方益气养血，滋阴复脉。',
      clinicalUse: '心律失常、病毒性心肌炎、冠心病等属气阴两虚者',
      caution: '痰湿壅盛者慎用'
    },
    {
      id: 'jf-042', name: '芍药甘草汤', source: '伤寒论', category: '补益剂',
      composition: [
        { herb: '芍药', dose: '四两（12g）', role: '君药' },
        { herb: '甘草', dose: '四两（12g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['调和肝脾', '缓急止痛'],
      indications: '腿脚挛急，腹中疼痛，或四肢拘急疼痛',
      syndrome: ['肝阴不足证', '筋脉失养证'],
      formulaAnalysis: '芍药酸收，养肝血，敛阴柔肝为君；甘草甘缓，益气和中为臣。二药合用，酸甘化阴，缓急止痛。',
      clinicalUse: '腓肠肌痉挛、消化性溃疡、痛经等属阴血不足、筋脉失养者',
      caution: '湿盛者慎用'
    },
    {
      id: 'jf-043', name: '黄芪桂枝五物汤', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '黄芪', dose: '三两（15g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '生姜', dose: '六两（18g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['益气温经', '和血通痹'],
      indications: '血痹证，肌肤麻木不仁，或肢节疼痛，舌淡苔白，脉微涩而紧',
      syndrome: ['血痹证'],
      formulaAnalysis: '黄芪益气固表为君；桂枝温经散寒为臣；芍药养血和营为佐；生姜助桂枝散寒通痹，大枣助黄芪益气为佐。本方为桂枝汤去甘草倍生姜加黄芪，重在益气温经。',
      clinicalUse: '末梢神经炎、颈椎病、中风后遗症等属气虚血滞者',
      caution: '阴虚火旺者慎用'
    },
    {
      id: 'jf-044', name: '肾气丸', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '干地黄', dose: '八两（24g）', role: '君药' },
        { herb: '山药', dose: '四两（12g）', role: '臣药' },
        { herb: '山茱萸', dose: '四两（12g）', role: '臣药' },
        { herb: '泽泻', dose: '三两（9g）', role: '佐药' },
        { herb: '茯苓', dose: '三两（9g）', role: '佐药' },
        { herb: '牡丹皮', dose: '三两（9g）', role: '佐药' },
        { herb: '桂枝', dose: '一两（3g）', role: '佐药' },
        { herb: '附子', dose: '一两（3g）', role: '佐药' }
      ],
      preparation: '上八味，末之，炼蜜和丸梧子大',
      effects: ['温补肾阳'],
      indications: '肾阳不足证，腰痛脚软，下半身常有冷感，少腹拘急，小便不利，或小便反多，入夜尤甚，阳痿早泄，舌淡而胖，脉虚弱尺部沉细',
      syndrome: ['肾阳不足证'],
      formulaAnalysis: '干地黄滋阴补肾为君；山药、山茱萸补肝肾为臣；少佐桂枝、附子温补肾阳，"少火生气"；泽泻、茯苓利水渗湿，牡丹皮清泻肝火为佐。全方阴中求阳，为温补肾阳之祖方。',
      clinicalUse: '慢性肾炎、前列腺增生、糖尿病、高血压等属肾阳不足者',
      caution: '阴虚火旺者禁用'
    },
    {
      id: 'jf-045', name: '酸枣仁汤', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '酸枣仁', dose: '二升（30g）', role: '君药' },
        { herb: '茯苓', dose: '二两（6g）', role: '臣药' },
        { herb: '知母', dose: '二两（6g）', role: '臣药' },
        { herb: '川芎', dose: '二两（6g）', role: '佐药' },
        { herb: '甘草', dose: '一两（3g）', role: '使药' }
      ],
      preparation: '水煎服，先煮酸枣仁',
      effects: ['养血安神', '清热除烦'],
      indications: '肝血不足，虚热内扰证，虚烦失眠，心悸不安，头目眩晕，咽干口燥，舌红，脉弦细',
      syndrome: ['肝血不足虚烦不眠证'],
      formulaAnalysis: '酸枣仁养肝血、安心神为君；茯苓宁心安神，知母清虚热为臣；川芎调畅气血，疏达肝气为佐；甘草和中缓急为使。',
      clinicalUse: '神经衰弱、失眠症、焦虑症等属肝血不足者',
      caution: '实热证禁用'
    },
    {
      id: 'jf-046', name: '当归建中汤', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '当归', dose: '四两（12g）', role: '君药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '六两（18g）', role: '臣药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '饴糖', dose: '一升（30g）', role: '佐药' }
      ],
      preparation: '水煎服，去滓纳饴糖',
      effects: ['温中补虚', '和血缓急'],
      indications: '产后虚羸不足，腹中疼痛不止，或小腹拘急，痛引腰背，不能饮食',
      syndrome: ['产后虚寒腹痛证'],
      formulaAnalysis: '小建中汤加当归，重在养血和血，温中补虚。为产后虚寒腹痛之常用方。',
      clinicalUse: '产后腹痛、痛经等属血虚寒凝者',
      caution: '湿热腹痛者禁用'
    },
    {
      id: 'jf-091', name: '芍药甘草附子汤', source: '伤寒论', category: '补益剂',
      composition: [
        { herb: '芍药', dose: '三两（9g）', role: '君药' },
        { herb: '甘草', dose: '三两（9g）', role: '臣药' },
        { herb: '附子', dose: '一枚（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['扶阳益阴', '缓急止痛'],
      indications: '发汗病不解，反恶寒者，或脚挛急',
      syndrome: ['阴阳两虚证'],
      formulaAnalysis: '芍药甘草汤酸甘化阴，缓急止痛，加附子温经扶阳。阴阳双补。',
      clinicalUse: '腓肠肌痉挛、风湿性关节炎等属阴阳两虚者',
      caution: '湿热者慎用'
    },
    {
      id: 'jf-092', name: '甘草干姜汤', source: '伤寒论', category: '补益剂',
      composition: [
        { herb: '甘草', dose: '四两（12g）', role: '君药' },
        { herb: '干姜', dose: '二两（6g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['温中复阳'],
      indications: '伤寒脉浮，自汗出，小便数，心烦，微恶寒，脚挛急，误用桂枝汤后厥逆，咽中干',
      syndrome: ['脾阳虚证'],
      formulaAnalysis: '甘草益气和中，干姜温中散寒。二药合用，辛甘化阳，温复脾阳。',
      clinicalUse: '慢性胃炎、慢性腹泻等属脾阳虚者',
      caution: '阴虚火旺者禁用'
    },
    // ==================== 理血剂 ====================
    {
      id: 'jf-048', name: '抵当汤', source: '伤寒论', category: '理血剂',
      composition: [
        { herb: '水蛭', dose: '三十个（10g）', role: '君药' },
        { herb: '虻虫', dose: '三十个（3g）', role: '臣药' },
        { herb: '桃仁', dose: '二十个（9g）', role: '佐药' },
        { herb: '大黄', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['破血逐瘀'],
      indications: '下焦蓄血证，少腹硬满，小便自利，其人如狂或发狂，善忘，大便色黑易解，舌紫暗或有瘀斑，脉沉结',
      syndrome: ['下焦蓄血重证'],
      formulaAnalysis: '水蛭、虻虫破血逐瘀为君臣；桃仁活血化瘀，大黄下瘀泄热为佐。四药合用，破血逐瘀之力甚强。',
      clinicalUse: '子宫内膜异位症、子宫肌瘤、精神分裂症等属瘀血内结重证者',
      caution: '孕妇禁用；体虚者禁用；出血倾向者禁用'
    },
    {
      id: 'jf-049', name: '桂枝茯苓丸', source: '金匮要略', category: '理血剂',
      composition: [
        { herb: '桂枝', dose: '等份', role: '君药' },
        { herb: '茯苓', dose: '等份', role: '臣药' },
        { herb: '牡丹皮', dose: '等份', role: '臣药' },
        { herb: '桃仁', dose: '等份', role: '佐药' },
        { herb: '芍药', dose: '等份', role: '佐药' }
      ],
      preparation: '上五味，末之，炼蜜和丸如兔屎大',
      effects: ['活血', '化瘀', '消癥'],
      indications: '瘀阻胞宫证，妇人素有癥块，妊娠漏下不止，胎动不安，血色紫黑晦暗，腹痛拒按',
      syndrome: ['瘀阻胞宫证'],
      formulaAnalysis: '桂枝温通血脉为君；茯苓渗湿健脾为臣；牡丹皮凉血散瘀，桃仁活血化瘀为佐；芍药养血和血、缓急止痛为佐。全方活血化瘀，缓消癥块。',
      clinicalUse: '子宫肌瘤、卵巢囊肿、子宫内膜异位症、盆腔炎等属瘀血阻滞者',
      caution: '孕妇慎用；出血量多者禁用'
    },
    {
      id: 'jf-050', name: '大黄䗪虫丸', source: '金匮要略', category: '理血剂',
      composition: [
        { herb: '大黄', dose: '十分（10g）', role: '君药' },
        { herb: '䗪虫（土鳖虫）', dose: '一升（6g）', role: '臣药' },
        { herb: '干漆', dose: '一两（3g）', role: '臣药' },
        { herb: '地黄', dose: '十两（30g）', role: '佐药' },
        { herb: '芍药', dose: '四两（12g）', role: '佐药' },
        { herb: '甘草', dose: '三两（9g）', role: '佐药' },
        { herb: '黄芩', dose: '二两（6g）', role: '佐药' },
        { herb: '桃仁', dose: '一升（9g）', role: '佐药' },
        { herb: '杏仁', dose: '一升（6g）', role: '佐药' },
        { herb: '虻虫', dose: '一升（3g）', role: '佐药' },
        { herb: '水蛭', dose: '百枚（6g）', role: '佐药' },
        { herb: '蛴螬', dose: '一升（6g）', role: '佐药' }
      ],
      preparation: '上十二味，末之，炼蜜和丸小豆大',
      effects: ['祛瘀生新'],
      indications: '五劳虚极，形体羸瘦，腹满不能饮食，肌肤甲错，两目黯黑，内有干血',
      syndrome: ['虚劳有干血证'],
      formulaAnalysis: '大黄泻下逐瘀为君；䗪虫、水蛭、虻虫、蛴螬、干漆破血逐瘀为臣；地黄、芍药养血和血为佐；桃仁、杏仁润燥活血为佐；黄芩清热，甘草调和为使。全方破血逐瘀而不伤正。',
      clinicalUse: '肝硬化、慢性肝炎、子宫肌瘤等属瘀血内停者',
      caution: '孕妇禁用；体虚甚者慎用'
    },
    {
      id: 'jf-051', name: '黄土汤', source: '金匮要略', category: '理血剂',
      composition: [
        { herb: '灶心黄土（伏龙肝）', dose: '半斤（30g）', role: '君药' },
        { herb: '白术', dose: '三两（9g）', role: '臣药' },
        { herb: '附子', dose: '三两（9g）', role: '臣药' },
        { herb: '干地黄', dose: '三两（9g）', role: '佐药' },
        { herb: '阿胶', dose: '三两（9g）', role: '佐药' },
        { herb: '黄芩', dose: '三两（9g）', role: '佐药' },
        { herb: '甘草', dose: '三两（6g）', role: '使药' }
      ],
      preparation: '水煎服，先煮灶心黄土取汤代水',
      effects: ['温阳健脾', '养血止血'],
      indications: '脾阳不足，脾不统血证，先便后血，或吐血、衄血、妇人崩漏，血色暗淡，四肢不温，面色萎黄，舌淡苔白，脉沉细无力',
      syndrome: ['脾阳不足出血证'],
      formulaAnalysis: '灶心黄土温中止血为君；白术、附子温阳健脾为臣；地黄、阿胶养血止血为佐；黄芩苦寒止血，防温燥动血为佐；甘草调和诸药为使。',
      clinicalUse: '上消化道出血、功能性子宫出血、过敏性紫癜等属脾阳不足者',
      caution: '热盛出血者禁用'
    },
    {
      id: 'jf-052', name: '柏叶汤', source: '金匮要略', category: '理血剂',
      composition: [
        { herb: '柏叶', dose: '三两（9g）', role: '君药' },
        { herb: '干姜', dose: '三两（6g）', role: '臣药' },
        { herb: '艾叶', dose: '三把（9g）', role: '佐药' },
        { herb: '马通汁', dose: '一升', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温中止血'],
      indications: '中焦虚寒之吐血、衄血，血色暗淡',
      syndrome: ['中焦虚寒出血证'],
      formulaAnalysis: '柏叶收敛止血为君；干姜温中散寒，艾叶温经止血为臣佐；马通汁（可用童便代）引血下行。',
      clinicalUse: '上消化道出血、鼻出血等属中焦虚寒者',
      caution: '热盛出血者禁用'
    },
    // ==================== 祛湿剂 ====================
    {
      id: 'jf-053', name: '五苓散', source: '伤寒论', category: '祛湿剂',
      composition: [
        { herb: '泽泻', dose: '一两半（15g）', role: '君药' },
        { herb: '茯苓', dose: '三两（9g）', role: '臣药' },
        { herb: '猪苓', dose: '三两（9g）', role: '臣药' },
        { herb: '白术', dose: '三两（9g）', role: '佐药' },
        { herb: '桂枝', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '捣为散，以白饮和服方寸匕，日三服；亦可水煎服',
      effects: ['利水渗湿', '温阳化气'],
      indications: '膀胱气化不利之蓄水证，小便不利，头痛微热，烦渴欲饮，甚则水入即吐，或脐下动悸，吐涎沫而头眩，或短气而咳，或水肿，舌苔白，脉浮或浮数',
      syndrome: ['太阳蓄水证'],
      formulaAnalysis: '泽泻利水渗湿为君；茯苓、猪苓淡渗利湿为臣；白术健脾利水为佐；桂枝温阳化气，解表散邪为佐。全方利水渗湿与温阳化气并举。',
      clinicalUse: '肾炎水肿、肝硬化腹水、脑积水、急性胃肠炎等属水湿内停者',
      caution: '阴虚津伤者慎用'
    },
    {
      id: 'jf-054', name: '猪苓汤', source: '伤寒论', category: '祛湿剂',
      composition: [
        { herb: '猪苓', dose: '一两（9g）', role: '君药' },
        { herb: '茯苓', dose: '一两（9g）', role: '臣药' },
        { herb: '泽泻', dose: '一两（9g）', role: '臣药' },
        { herb: '阿胶', dose: '一两（9g）', role: '佐药' },
        { herb: '滑石', dose: '一两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['利水', '清热', '养阴'],
      indications: '水热互结证，小便不利，发热，口渴欲饮，或心烦不寐，或兼有咳嗽，呕恶，下利，舌红苔白或微黄，脉细数',
      syndrome: ['水热互结伤阴证'],
      formulaAnalysis: '猪苓利水渗湿为君；茯苓、泽泻利水渗湿为臣；滑石清热利水为佐；阿胶滋阴润燥为佐。全方利水而不伤阴。',
      clinicalUse: '泌尿系感染、肾炎、肾结石等属水热互结伤阴者',
      caution: '脾虚便溏者慎用'
    },
    {
      id: 'jf-055', name: '苓桂术甘汤', source: '伤寒论', category: '祛湿剂',
      composition: [
        { herb: '茯苓', dose: '四两（12g）', role: '君药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '白术', dose: '三两（9g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '使药' }
      ],
      preparation: '水煎服',
      effects: ['温阳化饮', '健脾利湿'],
      indications: '中阳不足之痰饮，胸胁支满，目眩，心悸，短气而咳，舌苔白滑，脉弦滑',
      syndrome: ['痰饮证'],
      formulaAnalysis: '茯苓健脾利水渗湿为君；桂枝温阳化气为臣；白术健脾燥湿为佐；甘草益气和中为使。全方温阳化饮，健脾利湿，为治痰饮病之主方。',
      clinicalUse: '慢性支气管炎、心力衰竭、美尼尔综合征等属脾阳不足、痰饮内停者',
      caution: '阴虚火旺者慎用'
    },
    {
      id: 'jf-056', name: '防己黄芪汤', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '防己', dose: '一两（12g）', role: '君药' },
        { herb: '黄芪', dose: '一两一分（15g）', role: '臣药' },
        { herb: '白术', dose: '三钱（9g）', role: '佐药' },
        { herb: '甘草', dose: '半两（3g）', role: '使药' }
      ],
      preparation: '水煎服',
      effects: ['益气祛风', '健脾利水'],
      indications: '风水或风湿证，汗出恶风，身重，小便不利，舌淡苔白，脉浮',
      syndrome: ['风水证', '风湿证'],
      formulaAnalysis: '防己祛风利水为君；黄芪益气固表为臣；白术健脾利湿为佐；甘草调和诸药为使。全方益气固表与祛风利水并举。',
      clinicalUse: '急性肾炎、慢性肾炎、风湿性关节炎等属气虚湿盛者',
      caution: '湿热证慎用'
    },
    {
      id: 'jf-057', name: '麻黄连轺赤小豆汤', source: '伤寒论', category: '祛湿剂',
      composition: [
        { herb: '麻黄', dose: '二两（6g）', role: '君药' },
        { herb: '连轺（连翘）', dose: '二两（6g）', role: '臣药' },
        { herb: '杏仁', dose: '四十个（6g）', role: '臣药' },
        { herb: '赤小豆', dose: '一升（30g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '生梓白皮', dose: '一升（15g）', role: '佐药' },
        { herb: '生姜', dose: '二两（6g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '使药' }
      ],
      preparation: '水煎服',
      effects: ['解表散邪', '清热利湿退黄'],
      indications: '湿热发黄兼表证，发热恶寒，无汗，身目发黄，小便不利',
      syndrome: ['湿热黄疸兼表证'],
      formulaAnalysis: '麻黄、杏仁解表宣肺为君；连翘、生梓白皮清热解毒为臣；赤小豆利湿退黄为佐；生姜、大枣调和营卫为佐；甘草调和诸药为使。',
      clinicalUse: '急性黄疸型肝炎、荨麻疹等属湿热兼表者',
      caution: '表虚有汗者禁用'
    },
    {
      id: 'jf-058', name: '茵陈五苓散', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '茵陈蒿', dose: '十分（15g）', role: '君药' },
        { herb: '五苓散', dose: '五分', role: '臣药' }
      ],
      preparation: '上二物捣为散，食前方寸匕饮和服',
      effects: ['利湿退黄'],
      indications: '湿热黄疸湿重于热者，身目发黄，小便不利，纳呆脘痞',
      syndrome: ['湿重于热黄疸证'],
      formulaAnalysis: '茵陈蒿利湿退黄，五苓散利水渗湿。两方合用，利湿退黄之力更强。',
      clinicalUse: '急性黄疸型肝炎、胆囊炎等属湿重于热者',
      caution: '阴黄者禁用'
    },
    {
      id: 'jf-059', name: '当归芍药散', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '当归', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '一斤（30g）', role: '臣药' },
        { herb: '川芎', dose: '三两（6g）', role: '臣药' },
        { herb: '茯苓', dose: '四两（12g）', role: '佐药' },
        { herb: '白术', dose: '四两（12g）', role: '佐药' },
        { herb: '泽泻', dose: '半斤（15g）', role: '佐药' }
      ],
      preparation: '水煎服；亦可捣为散',
      effects: ['养血调肝', '健脾利湿'],
      indications: '肝脾不和证，妇人妊娠腹中疼痛，或月经不调，痛经，或带下量多，舌淡苔白腻',
      syndrome: ['肝脾不和证'],
      formulaAnalysis: '当归、芍药、川芎养血调肝为君臣；白术、茯苓、泽泻健脾利湿为佐。全方肝脾同调，养血与利湿并举。',
      clinicalUse: '妊娠腹痛、慢性肝炎、月经不调、痛经等属肝脾不和者',
      caution: '湿热重者慎用'
    },
    {
      id: 'jf-095', name: '甘姜苓术汤（肾着汤）', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '甘草', dose: '二两（6g）', role: '君药' },
        { herb: '干姜', dose: '四两（12g）', role: '臣药' },
        { herb: '茯苓', dose: '四两（12g）', role: '臣药' },
        { herb: '白术', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温脾胜湿'],
      indications: '肾着病，身重，腰以下冷痛，腰重如带五千钱，饮食如故，小便自利',
      syndrome: ['寒湿腰痛证'],
      formulaAnalysis: '干姜温中散寒，甘草和中缓急为君臣；茯苓、白术健脾利湿为佐。全方温脾散寒，除湿止痛。',
      clinicalUse: '慢性腰肌劳损、腰椎间盘突出等属寒湿腰痛者',
      caution: '湿热腰痛者禁用'
    },
    {
      id: 'jf-096', name: '木防己汤', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '木防己', dose: '三两（9g）', role: '君药' },
        { herb: '石膏', dose: '如鸡子大（30g）', role: '臣药' },
        { herb: '桂枝', dose: '二两（6g）', role: '佐药' },
        { herb: '人参', dose: '四两（12g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['行气散结', '清热通阳', '益气补虚'],
      indications: '膈间支饮，其人喘满，心下痞坚，面色黧黑，其脉沉紧',
      syndrome: ['支饮证'],
      formulaAnalysis: '木防己行气利水为君；石膏清热为臣；桂枝通阳化气，人参益气扶正为佐。',
      clinicalUse: '肺源性心脏病、心力衰竭等属支饮者',
      caution: '脾胃虚寒者慎用'
    },
    // ==================== 祛痰剂 ====================
    {
      id: 'jf-060', name: '小陷胸汤', source: '伤寒论', category: '祛痰剂',
      composition: [
        { herb: '黄连', dose: '一两（3g）', role: '君药' },
        { herb: '半夏', dose: '半升（9g）', role: '臣药' },
        { herb: '瓜蒌实', dose: '大者一枚（30g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮瓜蒌',
      effects: ['清热化痰', '宽胸散结'],
      indications: '痰热互结证，胸脘痞闷，按之则痛，或咳痰黄稠，舌苔黄腻，脉滑数',
      syndrome: ['痰热互结证'],
      formulaAnalysis: '黄连清热燥湿为君；半夏化痰散结，降逆止呕为臣；瓜蒌实清热化痰，宽胸理气为佐。三药合用，辛开苦降，清热化痰，宽胸散结。',
      clinicalUse: '急性支气管炎、肺炎、冠心病、肋间神经痛等属痰热互结者',
      caution: '脾胃虚寒者慎用'
    },
    {
      id: 'jf-061', name: '大陷胸汤', source: '伤寒论', category: '祛痰剂',
      composition: [
        { herb: '大黄', dose: '六两（12g）', role: '君药' },
        { herb: '芒硝', dose: '一升（9g）', role: '臣药' },
        { herb: '甘遂', dose: '一钱匕（1g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮大黄，去滓纳芒硝，煮一二沸，纳甘遂末',
      effects: ['泻热逐水'],
      indications: '结胸证，从心下至少腹硬满而痛不可近，大便秘结，日晡小有潮热，短气烦躁，舌上燥而渴，脉沉紧',
      syndrome: ['大结胸证'],
      formulaAnalysis: '大黄泻热通便，芒硝软坚泻热，甘遂峻下逐水。三药合用，泻热逐水，为治疗大结胸证之峻剂。',
      clinicalUse: '急性腹膜炎、肠梗阻等属水热互结重证者',
      caution: '体虚者禁用；孕妇禁用；严格掌握剂量'
    },
    {
      id: 'jf-062', name: '半夏厚朴汤', source: '金匮要略', category: '祛痰剂',
      composition: [
        { herb: '半夏', dose: '一升（12g）', role: '君药' },
        { herb: '厚朴', dose: '三两（9g）', role: '臣药' },
        { herb: '茯苓', dose: '四两（12g）', role: '臣药' },
        { herb: '生姜', dose: '五两（9g）', role: '佐药' },
        { herb: '苏叶', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['行气散结', '降逆化痰'],
      indications: '梅核气，咽中如有炙脔，咯之不出，吞之不下，胸膈满闷，或咳或呕，舌苔白润或白腻，脉弦缓或弦滑',
      syndrome: ['梅核气证'],
      formulaAnalysis: '半夏化痰散结，降逆和胃为君；厚朴行气开郁为臣；茯苓健脾渗湿，生姜降逆散寒为佐；苏叶芳香行气，理肺疏肝为佐。',
      clinicalUse: '咽异感症、慢性咽炎、癔球症、抑郁症等属痰气互结者',
      caution: '阴虚津伤者慎用'
    },
    {
      id: 'jf-063', name: '苓甘五味姜辛汤', source: '金匮要略', category: '祛痰剂',
      composition: [
        { herb: '茯苓', dose: '四两（12g）', role: '君药' },
        { herb: '甘草', dose: '三两（6g）', role: '臣药' },
        { herb: '干姜', dose: '三两（9g）', role: '臣药' },
        { herb: '细辛', dose: '三两（3g）', role: '佐药' },
        { herb: '五味子', dose: '半升（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['温肺化饮'],
      indications: '寒饮咳嗽，咳痰量多色白清稀，或喜唾，胸满不舒，舌苔白滑，脉弦滑',
      syndrome: ['寒饮伏肺证'],
      formulaAnalysis: '茯苓健脾渗湿为君；干姜温肺化饮为臣；细辛温肺散寒，五味子敛肺止咳为佐；甘草和中调药为使。',
      clinicalUse: '慢性支气管炎、支气管扩张等属寒饮伏肺者',
      caution: '阴虚肺热者禁用'
    },
    {
      id: 'jf-064', name: '射干麻黄汤', source: '金匮要略', category: '祛痰剂',
      composition: [
        { herb: '射干', dose: '三两（9g）', role: '君药' },
        { herb: '麻黄', dose: '四两（9g）', role: '臣药' },
        { herb: '生姜', dose: '四两（9g）', role: '佐药' },
        { herb: '细辛', dose: '三两（3g）', role: '佐药' },
        { herb: '紫菀', dose: '三两（6g）', role: '佐药' },
        { herb: '款冬花', dose: '三两（6g）', role: '佐药' },
        { herb: '大枣', dose: '七枚', role: '佐药' },
        { herb: '半夏', dose: '半升（9g）', role: '佐药' },
        { herb: '五味子', dose: '半升（6g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['宣肺祛痰', '下气止咳'],
      indications: '寒痰郁肺夹饮证，咳嗽，气喘，喉中有水鸡声，舌苔白腻，脉弦紧',
      syndrome: ['寒痰郁肺证'],
      formulaAnalysis: '射干消痰利咽为君；麻黄宣肺平喘为臣；细辛、生姜温肺散寒，半夏化痰降逆，紫菀、款冬花止咳化痰，五味子敛肺止咳为佐；大枣和中为佐。',
      clinicalUse: '支气管哮喘、慢性支气管炎、小儿支气管炎等属寒痰伏肺者',
      caution: '热哮者禁用'
    },
    {
      id: 'jf-097', name: '小半夏汤', source: '金匮要略', category: '祛痰剂',
      composition: [
        { herb: '半夏', dose: '一升（12g）', role: '君药' },
        { herb: '生姜', dose: '半斤（9g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['化痰散结', '降逆止呕'],
      indications: '痰饮呕吐证，呕吐，谷不得下，心下痞',
      syndrome: ['痰饮呕吐证'],
      formulaAnalysis: '半夏化痰降逆止呕为君；生姜温胃散寒，降逆止呕为臣。二药合用，为治呕吐之祖方。',
      clinicalUse: '急慢性胃炎、神经性呕吐、妊娠呕吐等属痰饮呕吐者',
      caution: '热呕者加竹茹、黄连'
    },
    {
      id: 'jf-098', name: '小半夏加茯苓汤', source: '金匮要略', category: '祛痰剂',
      composition: [
        { herb: '半夏', dose: '一升（12g）', role: '君药' },
        { herb: '生姜', dose: '半斤（9g）', role: '臣药' },
        { herb: '茯苓', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['化痰降逆', '止呕散饮'],
      indications: '痰饮呕吐兼眩悸证，卒呕吐，心下痞，眩悸',
      syndrome: ['痰饮呕吐兼眩悸证'],
      formulaAnalysis: '小半夏汤加茯苓，增强健脾利水之力，治痰饮呕吐兼眩悸。',
      clinicalUse: '美尼尔综合征、神经性呕吐等属痰饮内停者',
      caution: '热呕者禁用'
    },
    // ==================== 治风剂 ====================
    {
      id: 'jf-066', name: '侯氏黑散', source: '金匮要略', category: '治风剂',
      composition: [
        { herb: '菊花', dose: '四十分（40g）', role: '君药' },
        { herb: '白术', dose: '十分（10g）', role: '臣药' },
        { herb: '细辛', dose: '三分（3g）', role: '佐药' },
        { herb: '茯苓', dose: '三分（3g）', role: '佐药' },
        { herb: '牡蛎', dose: '三分（3g）', role: '佐药' },
        { herb: '桔梗', dose: '八分（8g）', role: '佐药' },
        { herb: '防风', dose: '十分（10g）', role: '佐药' },
        { herb: '人参', dose: '三分（3g）', role: '佐药' },
        { herb: '矾石', dose: '三分（3g）', role: '佐药' },
        { herb: '黄芩', dose: '五分（5g）', role: '佐药' },
        { herb: '当归', dose: '三分（3g）', role: '佐药' },
        { herb: '干姜', dose: '三分（3g）', role: '佐药' },
        { herb: '川芎', dose: '三分（3g）', role: '佐药' },
        { herb: '桂枝', dose: '三分（3g）', role: '佐药' }
      ],
      preparation: '上十四味，杵为散，酒服方寸匕',
      effects: ['清肝祛风', '化痰通络', '益气养血'],
      indications: '大风四肢烦重，心中恶寒不足',
      syndrome: ['风邪侵袭证'],
      formulaAnalysis: '菊花清肝祛风为君；白术、人参益气健脾为臣；防风、桂枝祛风通络，当归、川芎养血活血为佐。',
      clinicalUse: '高血压、脑血管病后遗症等属风邪侵袭者',
      caution: '矾石有毒，现代慎用'
    },
    {
      id: 'jf-067', name: '风引汤', source: '金匮要略', category: '治风剂',
      composition: [
        { herb: '大黄', dose: '四两（12g）', role: '君药' },
        { herb: '干姜', dose: '四两（12g）', role: '臣药' },
        { herb: '龙骨', dose: '四两（12g）', role: '臣药' },
        { herb: '桂枝', dose: '三两（9g）', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '牡蛎', dose: '二两（6g）', role: '佐药' },
        { herb: '寒水石', dose: '六两（18g）', role: '佐药' },
        { herb: '滑石', dose: '六两（18g）', role: '佐药' },
        { herb: '赤石脂', dose: '六两（18g）', role: '佐药' },
        { herb: '白石脂', dose: '六两（18g）', role: '佐药' },
        { herb: '紫石英', dose: '六两（18g）', role: '佐药' },
        { herb: '石膏', dose: '六两（18g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['清热息风', '镇惊安神'],
      indications: '风热内动证，癫痫，风瘫，突然仆倒，筋脉拘急',
      syndrome: ['风热内动证'],
      formulaAnalysis: '大黄泻热通便，石膏、寒水石、滑石清热泻火为君；龙骨、牡蛎、紫石英镇惊安神为臣；赤石脂、白石脂收敛固涩为佐。',
      clinicalUse: '癫痫、高热惊厥等属风热内动者',
      caution: '虚寒证禁用'
    },
    {
      id: 'jf-068', name: '防己地黄汤', source: '金匮要略', category: '治风剂',
      composition: [
        { herb: '防己', dose: '一钱（3g）', role: '君药' },
        { herb: '桂枝', dose: '三钱（9g）', role: '臣药' },
        { herb: '防风', dose: '三钱（9g）', role: '臣药' },
        { herb: '甘草', dose: '一钱（3g）', role: '佐药' },
        { herb: '生地黄', dose: '二斤（60g）', role: '佐药' }
      ],
      preparation: '水煎服，先煮地黄取汁',
      effects: ['祛风清热', '养阴凉血'],
      indications: '风邪化热伤阴证，病如狂状，妄行，独语不休，无寒热，其脉浮',
      syndrome: ['风邪化热伤阴证'],
      formulaAnalysis: '重用生地黄养阴清热凉血为君；防己祛风除湿，桂枝、防风祛风通络为臣佐；甘草调和为使。',
      clinicalUse: '风湿性关节炎、精神疾病等属风邪化热伤阴者',
      caution: '阳虚寒湿者禁用'
    },
    // ==================== 涌吐剂 ====================
    {
      id: 'jf-069', name: '瓜蒂散', source: '伤寒论', category: '涌吐剂',
      composition: [
        { herb: '瓜蒂', dose: '一分（3g）', role: '君药' },
        { herb: '赤小豆', dose: '一分（3g）', role: '臣药' }
      ],
      preparation: '上二味，各别捣筛，为散已，合治之，取一钱匕，以香豉一合用热汤七合煮作稀糜，去滓取汁和散',
      effects: ['涌吐痰食'],
      indications: '痰涎宿食壅滞胸脘证，胸中痞硬，气上冲咽喉不得息，寸脉微浮',
      syndrome: ['痰食壅膈证'],
      formulaAnalysis: '瓜蒂涌吐痰食为君；赤小豆利水消肿为臣；香豉轻清宣泄为佐。三药合用，涌吐痰涎宿食。',
      clinicalUse: '食物中毒、精神疾病等属痰食壅滞者',
      caution: '体虚者、孕妇禁用；药力峻猛，严格掌握剂量'
    },
    // ==================== 消导剂 ====================
    {
      id: 'jf-070', name: '厚朴三物汤', source: '金匮要略', category: '消导剂',
      composition: [
        { herb: '厚朴', dose: '八两（15g）', role: '君药' },
        { herb: '大黄', dose: '四两（12g）', role: '臣药' },
        { herb: '枳实', dose: '五枚（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['行气除满', '泄热通便'],
      indications: '气滞便秘证，痛而闭，脘腹胀满疼痛，大便秘结',
      syndrome: ['气滞便秘证'],
      formulaAnalysis: '重用厚朴行气除满为君；大黄泄热通便为臣；枳实破气消痞为佐。与小承气汤药味相同但用量不同，本方重在行气。',
      clinicalUse: '肠梗阻、肠麻痹等属气滞便秘者',
      caution: '孕妇禁用'
    },
    {
      id: 'jf-071', name: '厚朴七物汤', source: '金匮要略', category: '消导剂',
      composition: [
        { herb: '厚朴', dose: '半斤（15g）', role: '君药' },
        { herb: '甘草', dose: '三两（6g）', role: '臣药' },
        { herb: '大黄', dose: '三两（9g）', role: '臣药' },
        { herb: '大枣', dose: '十枚', role: '佐药' },
        { herb: '枳实', dose: '五枚（9g）', role: '佐药' },
        { herb: '桂枝', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '五两（15g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['解肌发表', '行气通便'],
      indications: '外感表证兼里实积滞，腹满，发热，脉浮数',
      syndrome: ['太阳阳明合病腹满证'],
      formulaAnalysis: '厚朴三物汤合桂枝去芍药汤。厚朴、枳实、大黄行气通便，桂枝、生姜解表散邪。表里双解。',
      clinicalUse: '肠梗阻、肠麻痹兼外感者',
      caution: '孕妇禁用'
    },
    {
      id: 'jf-072', name: '枳术汤', source: '金匮要略', category: '消导剂',
      composition: [
        { herb: '枳实', dose: '七枚（12g）', role: '君药' },
        { herb: '白术', dose: '二两（6g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['行气消痞', '健脾化饮'],
      indications: '气滞水停证，心下坚大如盘，边如旋杯',
      syndrome: ['气滞水停证'],
      formulaAnalysis: '枳实行气消痞为君；白术健脾化饮为臣。二药合用，行气消痞与健脾化饮并举。',
      clinicalUse: '胃下垂、消化不良、肝硬化腹水等属气滞水停者',
      caution: '阴虚津伤者慎用'
    },
    // ==================== 固涩剂 ====================
    {
      id: 'jf-073', name: '赤石脂禹余粮汤', source: '伤寒论', category: '固涩剂',
      composition: [
        { herb: '赤石脂', dose: '一斤（30g）', role: '君药' },
        { herb: '禹余粮', dose: '一斤（30g）', role: '臣药' }
      ],
      preparation: '水煎服',
      effects: ['涩肠止泻'],
      indications: '久泻不止，滑脱不禁，下利便脓血',
      syndrome: ['久泻滑脱证'],
      formulaAnalysis: '赤石脂、禹余粮均为涩肠止泻之品，二药合用，涩肠固脱之力尤强。',
      clinicalUse: '慢性结肠炎、慢性痢疾等属久泻滑脱者',
      caution: '湿热痢疾初起禁用'
    },
    // ==================== 安神剂 ====================
    {
      id: 'jf-074', name: '桂枝去芍药加蜀漆牡蛎龙骨救逆汤', source: '伤寒论', category: '安神剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '甘草', dose: '二两（6g）', role: '臣药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '牡蛎', dose: '五两（15g）', role: '佐药' },
        { herb: '龙骨', dose: '四两（12g）', role: '佐药' },
        { herb: '蜀漆', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['镇惊安神', '通阳泄浊'],
      indications: '伤寒脉浮，医以火迫劫之，亡阳必惊狂，卧起不安者',
      syndrome: ['心阳虚惊狂证'],
      formulaAnalysis: '桂枝去芍药汤通阳扶正，加龙骨、牡蛎重镇安神，蜀漆涤痰化浊。',
      clinicalUse: '精神分裂症、癫痫等属心阳虚兼痰浊者',
      caution: '蜀漆有毒，现代多用常山代替'
    },
    // ==================== 补益剂（续） ====================
    {
      id: 'jf-099', name: '天雄散', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '天雄', dose: '三两（9g）', role: '君药' },
        { herb: '白术', dose: '八两（24g）', role: '臣药' },
        { herb: '桂枝', dose: '六两（18g）', role: '佐药' },
        { herb: '龙骨', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '上四味，杵为散，酒服半钱匕，日三服',
      effects: ['补阳益精', '固涩'],
      indications: '男子失精，腰痛，小便不利',
      syndrome: ['肾阳虚精关不固证'],
      formulaAnalysis: '天雄（附子之长而大者）温肾壮阳为君；白术健脾益气为臣；桂枝通阳化气为佐；龙骨固涩收敛为佐。',
      clinicalUse: '遗精、阳痿、腰痛等属肾阳虚者',
      caution: '阴虚火旺者禁用'
    },
    {
      id: 'jf-100', name: '薯蓣丸', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '薯蓣（山药）', dose: '三十分（30g）', role: '君药' },
        { herb: '人参', dose: '七分（6g）', role: '臣药' },
        { herb: '白术', dose: '六分（5g）', role: '臣药' },
        { herb: '茯苓', dose: '五分（4g）', role: '臣药' },
        { herb: '甘草', dose: '二十八分（6g）', role: '臣药' },
        { herb: '当归', dose: '十分（8g）', role: '佐药' },
        { herb: '干地黄', dose: '十分（8g）', role: '佐药' },
        { herb: '芍药', dose: '六分（5g）', role: '佐药' },
        { herb: '川芎', dose: '六分（5g）', role: '佐药' },
        { herb: '麦冬', dose: '六分（5g）', role: '佐药' },
        { herb: '阿胶', dose: '七分（6g）', role: '佐药' },
        { herb: '干姜', dose: '三分（2g）', role: '佐药' },
        { herb: '大豆黄卷', dose: '十分（8g）', role: '佐药' },
        { herb: '柴胡', dose: '五分（4g）', role: '佐药' },
        { herb: '桂枝', dose: '十分（8g）', role: '佐药' },
        { herb: '神曲', dose: '十分（8g）', role: '佐药' },
        { herb: '杏仁', dose: '六分（5g）', role: '佐药' },
        { herb: '白蔹', dose: '二分（2g）', role: '佐药' },
        { herb: '防风', dose: '六分（5g）', role: '佐药' },
        { herb: '大枣', dose: '百枚', role: '佐药' }
      ],
      preparation: '上二十一味，末之，炼蜜和丸如弹子大',
      effects: ['益气养血', '祛风散邪'],
      indications: '虚劳诸不足，风气百疾，形体瘦弱，头晕目眩，心悸气短，食少乏力，易感风寒',
      syndrome: ['虚劳风气百疾证'],
      formulaAnalysis: '重用山药为君，平补脾胃；人参、白术、茯苓、甘草四君子益气；当归、地黄、芍药、川芎四物养血；麦冬、阿胶滋阴；柴胡、桂枝、防风祛风散邪。全方气血阴阳并补，扶正祛邪兼顾。',
      clinicalUse: '慢性消耗性疾病、体质虚弱、易感冒者',
      caution: '外感实证不宜'
    },
    {
      id: 'jf-101', name: '桂枝加黄芪汤', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '黄芪', dose: '二两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['调和营卫', '益气扶正'],
      indications: '黄汗证，身体肿，发热汗出而渴，状如风水，汗沾衣色正黄如柏汁',
      syndrome: ['黄汗证'],
      formulaAnalysis: '桂枝汤调和营卫，加黄芪益气固表，利水消肿。',
      clinicalUse: '黄汗病、多汗症等属营卫不和兼气虚者',
      caution: '湿热实证慎用'
    },
    {
      id: 'jf-102', name: '黄芪建中汤', source: '金匮要略', category: '补益剂',
      composition: [
        { herb: '黄芪', dose: '一两半（15g）', role: '君药' },
        { herb: '饴糖', dose: '一升（30g）', role: '臣药' },
        { herb: '桂枝', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '六两（18g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' }
      ],
      preparation: '水煎服，去滓纳饴糖',
      effects: ['温中补气', '和里缓急'],
      indications: '虚劳里急，诸不足，腹中时痛，自汗出，身重不仁',
      syndrome: ['虚劳里急证'],
      formulaAnalysis: '小建中汤加黄芪，增强益气补虚之力，为治疗虚劳里急之常用方。',
      clinicalUse: '消化性溃疡、慢性胃炎、慢性肝炎等属中焦虚寒、气血两虚者',
      caution: '呕吐、中满者不宜'
    },
    {
      id: 'jf-103', name: '桂枝甘草汤', source: '伤寒论', category: '补益剂',
      composition: [
        { herb: '桂枝', dose: '四两（12g）', role: '君药' },
        { herb: '甘草', dose: '二两（6g）', role: '臣药' }
      ],
      preparation: '水煎服，顿服',
      effects: ['温通心阳', '平冲降逆'],
      indications: '发汗过多，其人叉手自冒心，心下悸，欲得按者',
      syndrome: ['心阳虚悸动证'],
      formulaAnalysis: '桂枝温通心阳为君；甘草益气和中为臣。二药合用，辛甘化阳，温通心阳。',
      clinicalUse: '心律失常、心悸等属心阳虚者',
      caution: '阴虚火旺者慎用'
    },
    {
      id: 'jf-104', name: '茯苓桂枝甘草大枣汤', source: '伤寒论', category: '补益剂',
      composition: [
        { herb: '茯苓', dose: '半斤（15g）', role: '君药' },
        { herb: '桂枝', dose: '四两（12g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '大枣', dose: '十五枚', role: '佐药' }
      ],
      preparation: '水煎服，以甘澜水先煮茯苓',
      effects: ['温通心阳', '平冲降逆'],
      indications: '心阳虚欲作奔豚证，脐下悸，欲作奔豚',
      syndrome: ['心阳虚欲作奔豚证'],
      formulaAnalysis: '重用茯苓利水宁心为君；桂枝温通心阳为臣；甘草、大枣培土制水为佐。',
      clinicalUse: '神经官能症、焦虑症等属心阳虚者',
      caution: '阴虚火旺者慎用'
    },
    {
      id: 'jf-105', name: '桂枝加龙骨牡蛎汤', source: '金匮要略', category: '安神剂',
      composition: [
        { herb: '桂枝', dose: '三两（9g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '三两（9g）', role: '佐药' },
        { herb: '大枣', dose: '十二枚', role: '佐药' },
        { herb: '龙骨', dose: '三两（9g）', role: '佐药' },
        { herb: '牡蛎', dose: '三两（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['调和阴阳', '潜阳固涩'],
      indications: '阴阳失调证，男子失精，女子梦交，少腹弦急，阴头寒，目眩，发落，脉极虚芤迟',
      syndrome: ['阴阳失调证'],
      formulaAnalysis: '桂枝汤调和阴阳，加龙骨、牡蛎潜阳固涩，交通心肾。',
      clinicalUse: '神经衰弱、遗精、失眠、自汗等属阴阳失调者',
      caution: '湿热下注者禁用'
    },
    {
      id: 'jf-106', name: '麻黄杏仁薏苡甘草汤', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '麻黄', dose: '半两（6g）', role: '君药' },
        { herb: '杏仁', dose: '十个（6g）', role: '臣药' },
        { herb: '薏苡仁', dose: '半两（12g）', role: '佐药' },
        { herb: '甘草', dose: '一两（3g）', role: '使药' }
      ],
      preparation: '水煎服',
      effects: ['发汗解表', '祛风除湿'],
      indications: '风湿在表，一身尽痛，发热，日晡所剧者',
      syndrome: ['风湿在表证'],
      formulaAnalysis: '麻黄发汗解表为君；杏仁利肺气为臣；薏苡仁利湿除痹为佐；甘草和中为使。',
      clinicalUse: '风湿性关节炎、急性痛风性关节炎等属风湿在表者',
      caution: '表虚自汗者禁用'
    },
    {
      id: 'jf-107', name: '桂枝芍药知母汤', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '桂枝', dose: '四两（12g）', role: '君药' },
        { herb: '芍药', dose: '三两（9g）', role: '臣药' },
        { herb: '知母', dose: '三两（9g）', role: '臣药' },
        { herb: '甘草', dose: '二两（6g）', role: '佐药' },
        { herb: '麻黄', dose: '二两（6g）', role: '佐药' },
        { herb: '生姜', dose: '五两（15g）', role: '佐药' },
        { herb: '白术', dose: '五两（15g）', role: '佐药' },
        { herb: '防风', dose: '四两（12g）', role: '佐药' },
        { herb: '附子', dose: '二枚（9g）', role: '佐药' }
      ],
      preparation: '水煎服',
      effects: ['祛风除湿', '温经散寒', '滋阴清热'],
      indications: '风寒湿痹日久化热伤阴证，诸肢节疼痛，身体尪羸，脚肿如脱，头眩短气，温温欲吐',
      syndrome: ['风寒湿痹化热伤阴证'],
      formulaAnalysis: '桂枝、麻黄、防风祛风散寒通络为君；附子温经散寒止痛，白术健脾燥湿为臣；芍药、知母滋阴清热为佐；生姜、甘草调和为使。',
      clinicalUse: '类风湿关节炎、痛风性关节炎等属风寒湿痹化热伤阴者',
      caution: '阴虚火旺甚者慎用'
    },
    {
      id: 'jf-108', name: '乌头汤', source: '金匮要略', category: '祛湿剂',
      composition: [
        { herb: '川乌', dose: '五枚（9g）', role: '君药' },
        { herb: '麻黄', dose: '三两（9g）', role: '臣药' },
        { herb: '芍药', dose: '三两（9g）', role: '佐药' },
        { herb: '黄芪', dose: '三两（9g）', role: '佐药' },
        { herb: '甘草', dose: '三两（9g）', role: '使药' }
      ],
      preparation: '水煎服，先煮川乌，后纳诸药',
      effects: ['温经散寒', '祛风除湿'],
      indications: '寒湿历节证，关节剧痛，不可屈伸，畏寒喜暖，舌苔白，脉沉紧',
      syndrome: ['寒湿历节证'],
      formulaAnalysis: '川乌温经散寒止痛为君；麻黄散寒通络为臣；黄芪益气固表为佐；芍药敛阴和营，甘草缓急止痛、解乌头之毒为佐使。',
      clinicalUse: '类风湿关节炎、坐骨神经痛等属寒湿痹痛者',
      caution: '川乌有大毒，必须先煎久煎；孕妇禁用；热痹禁用'
    }
  ];

  /* =========================================================================
   * 分类配置
   * ========================================================================= */
  var CATEGORY_CONFIG = {
    '解表剂': { icon: '☁', color: '#4FC3F7' },
    '泻下剂': { icon: '⬇', color: '#EF5350' },
    '和解剂': { icon: '⚖', color: '#AB47BC' },
    '清热剂': { icon: '🔥', color: '#FF7043' },
    '温里剂': { icon: '☀', color: '#FFA726' },
    '补益剂': { icon: '♥', color: '#66BB6A' },
    '理血剂': { icon: '●', color: '#EC407A' },
    '祛湿剂': { icon: '💧', color: '#26C6DA' },
    '祛痰剂': { icon: '◉', color: '#78909C' },
    '治风剂': { icon: '◎', color: '#8D6E63' },
    '涌吐剂': { icon: '▲', color: '#FFCA28' },
    '消导剂': { icon: '◇', color: '#9CCC65' },
    '固涩剂': { icon: '■', color: '#7E57C2' },
    '安神剂': { icon: '◆', color: '#42A5F5' }
  };

  /* =========================================================================
   * 核心函数
   * ========================================================================= */

  /** 获取所有经方 */
  function getAll() {
    return FORMULAS.slice();
  }

  /** 按分类获取经方 */
  function getByCategory(cat) {
    return FORMULAS.filter(function (f) { return f.category === cat; });
  }

  /** 按ID获取经方 */
  function getById(id) {
    for (var i = 0; i < FORMULAS.length; i++) {
      if (FORMULAS[i].id === id) return FORMULAS[i];
    }
    return null;
  }

  /** 关键词搜索（搜索方名、组成、功效、主治、证型） */
  function search(keyword) {
    if (!keyword) return FORMULAS.slice();
    var kw = keyword.toLowerCase();
    return FORMULAS.filter(function (f) {
      var fields = [f.name, f.source, f.category, f.indications, f.clinicalUse, f.preparation].join(' ');
      if (f.effects) fields += ' ' + f.effects.join(' ');
      if (f.syndrome) fields += ' ' + f.syndrome.join(' ');
      if (f.composition) {
        f.composition.forEach(function (c) { fields += ' ' + c.herb; });
      }
      return fields.toLowerCase().indexOf(kw) !== -1;
    });
  }

  /** 获取所有分类及其数量 */
  function getCategories() {
    var map = {};
    FORMULAS.forEach(function (f) {
      if (!map[f.category]) map[f.category] = 0;
      map[f.category]++;
    });
    var result = [];
    for (var key in map) {
      if (map.hasOwnProperty(key)) {
        result.push({ name: key, count: map[key] });
      }
    }
    return result;
  }

  /* =========================================================================
   * render - 渲染完整UI
   * ========================================================================= */
  function render(container) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container) return;

    // 注入CSS
    injectStyles();

    var wrapper = document.createElement('div');
    wrapper.className = 'jf-root';
    wrapper.innerHTML = buildHTML();
    container.appendChild(wrapper);

    bindEvents(wrapper);
  }

  function injectStyles() {
    if (document.getElementById('jf-styles')) return;
    var style = document.createElement('style');
    style.id = 'jf-styles';
    style.textContent = [
      '.jf-root {',
      '  --bg-primary: #0f1419;',
      '  --bg-secondary: #1a2332;',
      '  --bg-card: #1e2d3d;',
      '  --bg-card-hover: #243447;',
      '  --bg-sidebar: #141e2b;',
      '  --text-primary: #e8eaed;',
      '  --text-secondary: #9aa0a6;',
      '  --text-muted: #5f6b7a;',
      '  --accent-gold: #d4a853;',
      '  --accent-gold-dim: rgba(212,168,83,0.15);',
      '  --accent-gold-glow: rgba(212,168,83,0.3);',
      '  --border-color: #2a3a4a;',
      '  --border-light: #344960;',
      '  --scrollbar-bg: #1a2332;',
      '  --scrollbar-thumb: #3a4a5a;',
      '  --radius: 8px;',
      '  --radius-lg: 12px;',
      '  --shadow: 0 2px 12px rgba(0,0,0,0.3);',
      '  --shadow-lg: 0 4px 24px rgba(0,0,0,0.4);',
      '  --transition: all 0.25s ease;',
      '',
      '  font-family: "PingFang SC","Hiragino Sans GB","Microsoft YaHei","WenQuanYi Micro Hei",sans-serif;',
      '  color: var(--text-primary);',
      '  background: var(--bg-primary);',
      '  min-height: 500px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  overflow: hidden;',
      '}',
      '',
      '/* 顶部搜索栏 */',
      '.jf-header {',
      '  padding: 16px 20px;',
      '  background: var(--bg-secondary);',
      '  border-bottom: 1px solid var(--border-color);',
      '  flex-shrink: 0;',
      '}',
      '.jf-header h2 {',
      '  margin: 0 0 12px 0;',
      '  font-size: 20px;',
      '  font-weight: 600;',
      '  color: var(--accent-gold);',
      '  letter-spacing: 2px;',
      '}',
      '.jf-search-box {',
      '  position: relative;',
      '}',
      '.jf-search-box input {',
      '  width: 100%;',
      '  padding: 10px 16px 10px 40px;',
      '  border: 1px solid var(--border-color);',
      '  border-radius: var(--radius);',
      '  background: var(--bg-primary);',
      '  color: var(--text-primary);',
      '  font-size: 14px;',
      '  outline: none;',
      '  transition: var(--transition);',
      '  box-sizing: border-box;',
      '}',
      '.jf-search-box input:focus {',
      '  border-color: var(--accent-gold);',
      '  box-shadow: 0 0 0 3px var(--accent-gold-dim);',
      '}',
      '.jf-search-box input::placeholder {',
      '  color: var(--text-muted);',
      '}',
      '.jf-search-icon {',
      '  position: absolute;',
      '  left: 12px;',
      '  top: 50%;',
      '  transform: translateY(-50%);',
      '  color: var(--text-muted);',
      '  font-size: 16px;',
      '  pointer-events: none;',
      '}',
      '',
      '/* 主体布局 */',
      '.jf-body {',
      '  display: flex;',
      '  flex: 1;',
      '  overflow: hidden;',
      '}',
      '',
      '/* 左侧分类导航 */',
      '.jf-sidebar {',
      '  width: 180px;',
      '  min-width: 180px;',
      '  background: var(--bg-sidebar);',
      '  border-right: 1px solid var(--border-color);',
      '  overflow-y: auto;',
      '  flex-shrink: 0;',
      '}',
      '.jf-sidebar::-webkit-scrollbar { width: 4px; }',
      '.jf-sidebar::-webkit-scrollbar-track { background: var(--scrollbar-bg); }',
      '.jf-sidebar::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border-radius: 2px; }',
      '',
      '.jf-cat-all {',
      '  padding: 12px 16px;',
      '  cursor: pointer;',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '  border-bottom: 1px solid var(--border-color);',
      '  transition: var(--transition);',
      '  font-weight: 500;',
      '  color: var(--accent-gold);',
      '}',
      '.jf-cat-all:hover, .jf-cat-all.active {',
      '  background: var(--accent-gold-dim);',
      '}',
      '.jf-cat-item {',
      '  padding: 10px 16px;',
      '  cursor: pointer;',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '  transition: var(--transition);',
      '  border-bottom: 1px solid rgba(42,58,74,0.5);',
      '  font-size: 13px;',
      '}',
      '.jf-cat-item:hover {',
      '  background: rgba(255,255,255,0.04);',
      '}',
      '.jf-cat-item.active {',
      '  background: var(--accent-gold-dim);',
      '  color: var(--accent-gold);',
      '  border-left: 3px solid var(--accent-gold);',
      '}',
      '.jf-cat-icon { margin-right: 6px; font-size: 14px; }',
      '.jf-cat-name { flex: 1; }',
      '.jf-cat-count {',
      '  font-size: 11px;',
      '  color: var(--text-muted);',
      '  background: var(--bg-primary);',
      '  padding: 1px 6px;',
      '  border-radius: 10px;',
      '}',
      '',
      '/* 右侧方剂列表 */',
      '.jf-content {',
      '  flex: 1;',
      '  overflow-y: auto;',
      '  padding: 16px;',
      '}',
      '.jf-content::-webkit-scrollbar { width: 6px; }',
      '.jf-content::-webkit-scrollbar-track { background: var(--scrollbar-bg); }',
      '.jf-content::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border-radius: 3px; }',
      '',
      '.jf-count-info {',
      '  font-size: 12px;',
      '  color: var(--text-muted);',
      '  margin-bottom: 12px;',
      '}',
      '',
      '/* 方剂卡片 */',
      '.jf-card {',
      '  background: var(--bg-card);',
      '  border: 1px solid var(--border-color);',
      '  border-radius: var(--radius-lg);',
      '  margin-bottom: 12px;',
      '  overflow: hidden;',
      '  transition: var(--transition);',
      '  cursor: pointer;',
      '}',
      '.jf-card:hover {',
      '  border-color: var(--border-light);',
      '  box-shadow: var(--shadow);',
      '  transform: translateY(-1px);',
      '}',
      '.jf-card-header {',
      '  padding: 14px 16px;',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '}',
      '.jf-card-title {',
      '  font-size: 16px;',
      '  font-weight: 600;',
      '  color: var(--text-primary);',
      '}',
      '.jf-card-meta {',
      '  display: flex;',
      '  gap: 8px;',
      '  align-items: center;',
      '  font-size: 12px;',
      '}',
      '.jf-card-source {',
      '  color: var(--text-muted);',
      '}',
      '.jf-card-cat {',
      '  padding: 2px 8px;',
      '  border-radius: 10px;',
      '  font-size: 11px;',
      '  color: #fff;',
      '}',
      '.jf-card-brief {',
      '  padding: 0 16px 12px;',
      '  font-size: 13px;',
      '  color: var(--text-secondary);',
      '  line-height: 1.6;',
      '}',
      '.jf-card-effects {',
      '  display: flex;',
      '  gap: 6px;',
      '  flex-wrap: wrap;',
      '  padding: 0 16px 12px;',
      '}',
      '.jf-effect-tag {',
      '  padding: 2px 10px;',
      '  border-radius: 12px;',
      '  font-size: 12px;',
      '  background: var(--accent-gold-dim);',
      '  color: var(--accent-gold);',
      '  border: 1px solid rgba(212,168,83,0.25);',
      '}',
      '.jf-card-expand-icon {',
      '  color: var(--text-muted);',
      '  font-size: 12px;',
      '  transition: var(--transition);',
      '}',
      '.jf-card.expanded .jf-card-expand-icon {',
      '  transform: rotate(180deg);',
      '}',
      '',
      '/* 展开详情 */',
      '.jf-card-detail {',
      '  display: none;',
      '  border-top: 1px solid var(--border-color);',
      '  padding: 16px;',
      '  background: rgba(0,0,0,0.15);',
      '}',
      '.jf-card.expanded .jf-card-detail {',
      '  display: block;',
      '}',
      '.jf-detail-section {',
      '  margin-bottom: 14px;',
      '}',
      '.jf-detail-section:last-child { margin-bottom: 0; }',
      '.jf-detail-label {',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  color: var(--accent-gold);',
      '  margin-bottom: 8px;',
      '  padding-bottom: 4px;',
      '  border-bottom: 1px solid var(--border-color);',
      '}',
      '.jf-detail-text {',
      '  font-size: 13px;',
      '  color: var(--text-secondary);',
      '  line-height: 1.8;',
      '}',
      '',
      '/* 组成表格 */',
      '.jf-comp-table {',
      '  width: 100%;',
      '  border-collapse: collapse;',
      '  font-size: 13px;',
      '}',
      '.jf-comp-table th {',
      '  text-align: left;',
      '  padding: 6px 10px;',
      '  background: var(--bg-secondary);',
      '  color: var(--accent-gold);',
      '  font-weight: 500;',
      '  border: 1px solid var(--border-color);',
      '}',
      '.jf-comp-table td {',
      '  padding: 6px 10px;',
      '  border: 1px solid var(--border-color);',
      '  color: var(--text-secondary);',
      '}',
      '.jf-comp-table tr:nth-child(even) td {',
      '  background: rgba(255,255,255,0.02);',
      '}',
      '.jf-role-jun { color: #ef5350; font-weight: 600; }',
      '.jf-role-chen { color: #ffa726; font-weight: 500; }',
      '.jf-role-zuo { color: #66bb6a; }',
      '.jf-role-shi { color: #42a5f5; }',
      '',
      '/* 煎服法 */',
      '.jf-prep-text {',
      '  padding: 8px 12px;',
      '  background: var(--bg-secondary);',
      '  border-radius: var(--radius);',
      '  border-left: 3px solid var(--accent-gold);',
      '}',
      '',
      '/* 注意事项 */',
      '.jf-caution {',
      '  padding: 8px 12px;',
      '  background: rgba(239,83,80,0.1);',
      '  border-radius: var(--radius);',
      '  border-left: 3px solid #ef5350;',
      '  color: #ef9a9a;',
      '  font-size: 13px;',
      '}',
      '',
      '/* 空状态 */',
      '.jf-empty {',
      '  text-align: center;',
      '  padding: 40px 20px;',
      '  color: var(--text-muted);',
      '}',
      '.jf-empty-icon { font-size: 40px; margin-bottom: 12px; }',
      '',
      '@media (max-width: 640px) {',
      '  .jf-sidebar { width: 140px; min-width: 140px; }',
      '  .jf-cat-item { padding: 8px 10px; font-size: 12px; }',
      '  .jf-content { padding: 10px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function buildHTML() {
    var cats = getCategories();
    var html = '';
    // Header
    html += '<div class="jf-header">';
    html += '  <h2>经方库</h2>';
    html += '  <div class="jf-search-box">';
    html += '    <span class="jf-search-icon">\u{1F50D}</span>';
    html += '    <input type="text" class="jf-search-input" placeholder="搜索方名、药物、功效、证型...">';
    html += '  </div>';
    html += '</div>';
    // Body
    html += '<div class="jf-body">';
    // Sidebar
    html += '<div class="jf-sidebar">';
    html += '  <div class="jf-cat-all active" data-cat="all">';
    html += '    <span>全部方剂</span>';
    html += '    <span class="jf-cat-count">' + FORMULAS.length + '</span>';
    html += '  </div>';
    cats.forEach(function (c) {
      var cfg = CATEGORY_CONFIG[c.name] || {};
      html += '<div class="jf-cat-item" data-cat="' + c.name + '">';
      html += '  <span><span class="jf-cat-icon">' + (cfg.icon || '') + '</span><span class="jf-cat-name">' + c.name + '</span></span>';
      html += '  <span class="jf-cat-count">' + c.count + '</span>';
      html += '</div>';
    });
    html += '</div>';
    // Content
    html += '<div class="jf-content">';
    html += '  <div class="jf-count-info">共 ' + FORMULAS.length + ' 首经方</div>';
    html += '  <div class="jf-card-list"></div>';
    html += '</div>';
    html += '</div>';
    return html;
  }

  function bindEvents(wrapper) {
    var input = wrapper.querySelector('.jf-search-input');
    var cardList = wrapper.querySelector('.jf-card-list');
    var countInfo = wrapper.querySelector('.jf-count-info');
    var currentCat = 'all';

    function renderCards(formulas) {
      if (!formulas.length) {
        cardList.innerHTML = '<div class="jf-empty"><div class="jf-empty-icon">\u{1F50C}</div><div>未找到匹配的经方</div></div>';
        countInfo.textContent = '无匹配结果';
        return;
      }
      countInfo.textContent = '共 ' + formulas.length + ' 首经方';
      var html = '';
      formulas.forEach(function (f) {
        var cfg = CATEGORY_CONFIG[f.category] || {};
        html += '<div class="jf-card" data-id="' + f.id + '">';
        html += '  <div class="jf-card-header">';
        html += '    <div>';
        html += '      <span class="jf-card-title">' + f.name + '</span>';
        html += '    </div>';
        html += '    <div class="jf-card-meta">';
        html += '      <span class="jf-card-source">' + f.source + '</span>';
        html += '      <span class="jf-card-cat" style="background:' + (cfg.color || '#666') + '">' + f.category + '</span>';
        html += '      <span class="jf-card-expand-icon">\u25BC</span>';
        html += '    </div>';
        html += '  </div>';
        html += '  <div class="jf-card-brief">' + truncate(f.indications, 60) + '</div>';
        if (f.effects && f.effects.length) {
          html += '  <div class="jf-card-effects">';
          f.effects.forEach(function (e) {
            html += '<span class="jf-effect-tag">' + e + '</span>';
          });
          html += '  </div>';
        }
        // Detail
        html += '  <div class="jf-card-detail">';
        // 组成
        html += '    <div class="jf-detail-section">';
        html += '      <div class="jf-detail-label">方剂组成</div>';
        html += '      <table class="jf-comp-table"><thead><tr><th>药物</th><th>用量</th><th>君臣佐使</th></tr></thead><tbody>';
        f.composition.forEach(function (c) {
          var roleClass = 'jf-role-zuo';
          if (c.role === '君药') roleClass = 'jf-role-jun';
          else if (c.role === '臣药') roleClass = 'jf-role-chen';
          else if (c.role === '使药') roleClass = 'jf-role-shi';
          html += '<tr><td>' + c.herb + '</td><td>' + c.dose + '</td><td class="' + roleClass + '">' + c.role + '</td></tr>';
        });
        html += '      </tbody></table>';
        html += '    </div>';
        // 煎服法
        html += '    <div class="jf-detail-section">';
        html += '      <div class="jf-detail-label">煎服法</div>';
        html += '      <div class="jf-prep-text">' + f.preparation + '</div>';
        html += '    </div>';
        // 方解
        html += '    <div class="jf-detail-section">';
        html += '      <div class="jf-detail-label">方解</div>';
        html += '      <div class="jf-detail-text">' + f.formulaAnalysis + '</div>';
        html += '    </div>';
        // 临床应用
        html += '    <div class="jf-detail-section">';
        html += '      <div class="jf-detail-label">临床应用</div>';
        html += '      <div class="jf-detail-text">' + f.clinicalUse + '</div>';
        html += '    </div>';
        // 注意事项
        if (f.caution) {
          html += '    <div class="jf-detail-section">';
          html += '      <div class="jf-detail-label">注意事项</div>';
          html += '      <div class="jf-caution">' + f.caution + '</div>';
          html += '    </div>';
        }
        html += '  </div>';
        html += '</div>';
      });
      cardList.innerHTML = html;
    }

    function getFilteredFormulas() {
      var keyword = input.value.trim();
      var formulas;
      if (currentCat === 'all') {
        formulas = keyword ? search(keyword) : getAll();
      } else {
        formulas = getByCategory(currentCat);
        if (keyword) {
          var kw = keyword.toLowerCase();
          formulas = formulas.filter(function (f) {
            var fields = [f.name, f.source, f.indications, f.clinicalUse].join(' ');
            if (f.effects) fields += ' ' + f.effects.join(' ');
            if (f.syndrome) fields += ' ' + f.syndrome.join(' ');
            if (f.composition) f.composition.forEach(function (c) { fields += ' ' + c.herb; });
            return fields.toLowerCase().indexOf(kw) !== -1;
          });
        }
      }
      return formulas;
    }

    // Initial render
    renderCards(getAll());

    // Search
    input.addEventListener('input', function () {
      renderCards(getFilteredFormulas());
    });

    // Category click
    wrapper.querySelectorAll('.jf-cat-all, .jf-cat-item').forEach(function (el) {
      el.addEventListener('click', function () {
        wrapper.querySelectorAll('.jf-cat-all, .jf-cat-item').forEach(function (e) { e.classList.remove('active'); });
        el.classList.add('active');
        currentCat = el.getAttribute('data-cat');
        renderCards(getFilteredFormulas());
      });
    });

    // Card expand/collapse
    cardList.addEventListener('click', function (e) {
      var card = e.target.closest('.jf-card');
      if (card) {
        card.classList.toggle('expanded');
      }
    });
  }

  function truncate(str, len) {
    if (!str) return '';
    return str.length > len ? str.substring(0, len) + '...' : str;
  }

  /* =========================================================================
   * 暴露全局接口
   * ========================================================================= */
  global.JingFang = {
    getAll: getAll,
    getByCategory: getByCategory,
    getById: getById,
    search: search,
    getCategories: getCategories,
    render: render
  };

})(window);