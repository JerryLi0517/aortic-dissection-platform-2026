/**
 * ==========================================================================
 * 结构化数据层 (js/data.js)
 * 说明：采用全局变量挂载（window.AorticPlatform），严禁 ES Modules，
 *      确保本地 file:// 协议双击运行零报错。
 * 2027 架构升级预留：未来升级为《心血管危重症循证科普网》时，可在
 *      modules 对象下直接新增 congenitalHeart（先心病专区）等子模块数据。
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const AorticPlatform = (global.AorticPlatform = global.AorticPlatform || {});

  /* -------------------- 1. 站点导航与模块配置 -------------------- */
  AorticPlatform.navItems = [
    { id: 'index', label: '首页预警', href: 'index.html' },
    { id: 'pathology', label: '疾病与病因', href: 'pathology.html' },
    { id: 'treatment', label: '诊疗与手术', href: 'treatment.html' },
    { id: 'references', label: '权威文献库', href: 'references.html' },
    { id: 'contact', label: '风险自测与反馈', href: 'contact.html' }
  ];

  /**
   * 【2027 大赛升级预留接口】
   * 未来升级为《心血管危重症循证科普网》时，只需将 enabled 设为 true
   * 并在下方注册新疾病模块的路由、图谱与文献列表，即可无缝扩展。
   */
  AorticPlatform.futureModules = [
    {
      id: 'congenital-heart-disease',
      label: '先心病专区（2027扩展）',
      badge: '即将上线',
      enabled: false,
      plannedTopics: ['法洛四联症', '主动脉缩窄', '二叶式主动脉瓣与成人先心病随访']
    }
  ];

  /* -------------------- 2. Stanford 分型交互数据 -------------------- */
  AorticPlatform.stanfordTypes = {
    A: {
      code: 'Stanford A 型',
      subtitle: '累及升主动脉（无论原发破口位于何处）',
      severity: '极高危 · 需即刻急诊外科手术',
      severityClass: 'danger',
      proportion: '约占急性主动脉夹层的 60%–65%',
      anatomyScope:
        '内膜撕裂累及升主动脉（可同时累及主动脉弓及降主动脉）。由于紧邻心脏与冠状动脉开口，极易引发急性心包填塞、主动脉瓣重度关闭不全、急性心肌梗死或大面积脑卒中。',
      dangerLevel:
        '未接受及时手术治疗时，急性 A 型患者发病后每小时病死率约递增 1%–2%，48 小时内病死率极高，属于心血管科最高级别的急危重症之一。',
      treatmentPrinciple:
        '确诊后在严格控制心率与血压的同时，应立即启动绿色通道行急诊外科开放手术（切除含破口的升主动脉段并植入人工血管，必要时同期处理主动脉瓣或行全弓置换+象鼻支架手术）。'
    },
    B: {
      code: 'Stanford B 型',
      subtitle: '仅累及左锁骨下动脉开口以远的降主动脉',
      severity: '高危 · 药物稳压为主，复杂型/高危型行 TEVAR 介入',
      severityClass: 'primary',
      proportion: '约占急性主动脉夹层的 35%–40%',
      anatomyScope:
        '内膜破口及假腔剥离严格局限在左锁骨下动脉以远的胸降主动脉及腹主动脉，不累及升主动脉。需密切警惕内脏动脉（肾动脉、肠系膜动脉）及下肢灌注不良或主动脉破裂风险。',
      dangerLevel:
        '急性期总体院内病死率低于 A 型，但一旦合并顽固性疼痛、难控性高血压、器官缺血或先兆破裂（即“复杂性 B 型”），风险急剧升高。',
      treatmentPrinciple:
        '非复杂性 B 型首选强化药物控制心率与血压（OMT）并严密影像随访，若存在高危影像特征可在亚急性期考虑微创腔内修复术（TEVAR）；复杂性 B 型需紧急行 TEVAR 封闭破口、恢复真腔血流。'
    }
  };

  /* -------------------- 3. Canvas 数据可视化数据集 -------------------- */
  AorticPlatform.chartData = {
    // 图表 1：常见高危危险因素分布占比（源自 IRAD 及 Nature Reviews Cardiology 2021 流行病学综述）
    riskFactors: {
      labels: [
        '长期高血压病史',
        '动脉粥样硬化',
        '既往心脏手术史',
        '已知胸主动脉瘤',
        '马凡综合征等遗传病',
        '二叶式主动脉瓣畸形'
      ],
      values: [80, 31, 15, 13, 5, 4],
      colors: ['#D9383A', '#0F4C81', '#1D6FA5', '#2B85B8', '#4A9CC7', '#6EB3D6']
    },
    // 图表 2：不同年龄段发病主因对比（40岁以上高血压主导 vs 40岁以下遗传/先天畸形主导）
    ageComparison: {
      categories: ['高血压主导', '遗传结缔组织病', '二叶瓣/先天畸形', '妊娠/外伤等'],
      over40: [82, 3, 4, 11],
      under40: [34, 42, 16, 8]
    }
  };

  /* -------------------- 4. 诊疗与手术对比选项卡数据 -------------------- */
  AorticPlatform.treatmentTabs = [
    {
      id: 'medication',
      title: '急性期药物控制',
      shortTitle: '① 急性期药物控制',
      tag: '所有疑似与确诊患者的一线基础治疗',
      tagType: 'alert',
      summary:
        '核心原则是“降心率、降血压、降左室射血速率（dP/dt）”，通过降低主动脉壁血流剪切力阻止夹层继续向远端或近端撕裂。',
      metrics: [
        { label: '目标心率', value: '60 – 80 次/分' },
        { label: '目标收缩压', value: '100 – 120 mmHg' },
        { label: '首选一线药物', value: '静脉 β 受体阻滞剂' }
      ],
      points: [
        '先降心率、后降血压：优先静脉应用艾司洛尔、拉贝洛尔等 β 受体阻滞剂，避免单用血管扩张剂引发反射性心动过速，反而增加主动脉壁剪切力。',
        '联合降压策略：心率达标后若收缩压仍高于 120 mmHg，可联合静脉尼卡地平、乌拉地尔或硝普钠精细滴定血压。',
        '强效镇痛与镇静：剧烈疼痛会激活交感神经导致血压飙升，需在严密监护下规范使用静脉阿片类镇痛药（如吗啡或芬太尼）。',
        '双上肢血压监测：应以双侧上肢中血压较高的一侧作为降压达标参考，并建立有创动脉血压监测。'
      ]
    },
    {
      id: 'open-surgery',
      title: 'Stanford A 型外科开放手术',
      shortTitle: '② A 型外科开放手术',
      tag: '急性 A 型首选挽救生命的金标准方案',
      tagType: 'alert',
      summary:
        '急性 Stanford A 型主动脉夹层一旦确诊，应争分夺秒施行急诊开胸体外循环手术，核心目标是防止升主动脉破裂与心包填塞、封闭原发破口、恢复重要脏器灌注。',
      metrics: [
        { label: '手术时机', value: '确诊后即刻急诊' },
        { label: '核心术式', value: '升主动脉人工血管置换' },
        { label: '复杂累及处理', value: '全弓置换 + 象鼻支架' }
      ],
      points: [
        '破口切除与升主动脉置换：切除含原发内膜破口的病变升主动脉，置换为防渗漏涤纶人工血管，重建真腔血流通道。',
        '主动脉根部与瓣膜处理：若合并主动脉瓣关闭不全或马凡综合征等根部扩张，视情况行瓣膜悬吊修复、Bentall 手术（带瓣管道置换）或 David 保留瓣膜根部置换术。',
        '孙氏手术（全弓置换 + 支架象鼻植入）：当撕裂累及主动脉弓及降主动脉时，广泛采用四分支人工血管全弓置换联合降主动脉覆膜支架象鼻植入，显著促进远端假腔血栓化。',
        '脑保护与多学科协作：术中结合深/中低温停循环与选择性脑灌注技术，最大限度降低围术期脑卒中及脊髓缺血风险。'
      ]
    },
    {
      id: 'tevar',
      title: 'Stanford B 型腔内修复术（TEVAR）',
      shortTitle: '③ B 型腔内修复 (TEVAR)',
      tag: '微创介入 · 精准封堵原发破口',
      tagType: 'primary',
      summary:
        '胸主动脉腔内修复术（TEVAR）经股动脉微创导入覆膜支架，精准覆盖降主动脉原发破口，促使假腔血栓化并重塑真腔血流，创伤远小于传统开胸手术。',
      metrics: [
        { label: '入路方式', value: '股动脉微创介入' },
        { label: '复杂性 B 型', value: '急诊 TEVAR 介入' },
        { label: '非复杂性高危型', value: '亚急性期择期评估' }
      ],
      points: [
        '复杂性 B 型急诊指征：出现主动脉破裂或先兆破裂、内脏/肾脏/下肢灌注不良、药物难以控制的剧痛或顽固性高血压时，需紧急实施 TEVAR。',
        '非复杂性 B 型分层管理：若无并发症首选最佳药物治疗（OMT）；但当存在主动脉直径 >40 mm、假腔直径 >22 mm 或破口较大等高危特征时，2024 ESC 指南建议在亚急性期（发病 15–90 天）评估预防性 TEVAR。',
        '核心治疗机制：覆膜支架隔绝高压血流进入假腔，降低假腔压力、扩张受压真腔，从而改善远端脏器供血并降低远期动脉瘤样扩张风险。',
        '特殊解剖应对：若近端锚定区不足，可结合杂交手术（颈部血管旁路）或开窗/分支支架技术保留左锁骨下动脉血流。'
      ]
    },
    {
      id: 'followup',
      title: '终身随访与二级预防',
      shortTitle: '④ 终身随访与二级预防',
      tag: '出院不是终点 · 预防远期再撕裂与瘤变',
      tagType: 'success',
      summary:
        '无论接受药物保守治疗、开放手术还是 TEVAR 介入，主动脉夹层患者的残留夹层或其余主动脉段仍存在远期扩张与再撕裂风险，必须坚持规范的终身管理。',
      metrics: [
        { label: '长期血压目标', value: '< 130/80 mmHg' },
        { label: '影像复查手段', value: 'CTA / CMR 定期随访' },
        { label: '生活方式核心', value: '戒烟 · 禁剧烈负重' }
      ],
      points: [
        '严格达标控压与用药依从性：长期规律服用降压药物（通常以 β 受体阻滞剂为基础，联合 ARB/CCB 等），每日居家监测并记录血压心率，切忌自行停药。',
        '规律影像学随访计划：一般于出院后 1 个月、3 个月、6 个月、12 个月复查主动脉 CTA 或磁共振（CMR），病情稳定后每年复查 1 次，动态监测主动脉直径与假腔变化。',
        '科学运动与禁忌行为：建议进行散步等低至中等强度有氧运动；严禁举重、憋气用力、剧烈对抗性竞技运动及情绪极端波动，防止血压骤升。',
        '家族遗传筛查：若为年轻起病或疑似马凡、Loeys-Dietz 等遗传性胸主动脉疾病，建议直系亲属进行心脏超声及基因咨询筛查。'
      ]
    }
  ];

  /* -------------------- 5. 8 篇 2020 年后真实权威文献库 -------------------- */
  AorticPlatform.references = [
    {
      id: 'ref-1',
      year: 2025,
      source: 'Mayo Clinic',
      category: 'center',
      categoryLabel: '顶级医疗中心',
      title: 'Aortic dissection - Symptoms and causes',
      authors: 'Mayo Clinic Staff',
      summary:
        '系统梳理急性主动脉夹层的典型“撕裂样”胸背痛特征、易与心梗/卒中混淆的非典型表现，以及高血压、马凡综合征、二叶式主动脉瓣等核心致病危险因素。',
      url: 'https://www.mayoclinic.org/diseases-conditions/aortic-dissection/symptoms-causes/syc-20369496'
    },
    {
      id: 'ref-2',
      year: 2025,
      source: 'Mayo Clinic',
      category: 'center',
      categoryLabel: '顶级医疗中心',
      title: 'Aortic dissection - Diagnosis and treatment',
      authors: 'Mayo Clinic Staff',
      summary:
        '权威解析 CTA、TEE、MRA 等急诊确诊影像路径，以及针对 Stanford A 型外科开放手术、B 型腔内支架修复（TEVAR）和急性期降压控心率药物的标准方案。',
      url: 'https://www.mayoclinic.org/diseases-conditions/aortic-dissection/diagnosis-treatment/drc-20369499'
    },
    {
      id: 'ref-3',
      year: 2024,
      source: 'Cleveland Clinic',
      category: 'center',
      categoryLabel: '顶级医疗中心',
      title: 'Aortic Dissection: Symptoms & Treatment',
      authors: 'Cleveland Clinic Heart, Vascular & Thoracic Institute',
      summary:
        '面向公众与患者全面阐述主动脉壁三层剥离的病理过程、Stanford 与 DeBakey 分型差异、急诊救治时间窗及术后终身随访与运动康复注意事项。',
      url: 'https://my.clevelandclinic.org/health/diseases/16743-aortic-dissection'
    },
    {
      id: 'ref-4',
      year: 2024,
      source: 'European Heart Journal',
      category: 'journal',
      categoryLabel: '国际权威期刊',
      title: '2024 ESC Guidelines for the management of peripheral arterial and aortic diseases (Vol. 45, Issue 36, pp. 3538–3700)',
      authors: 'Mazzolai L, Teixido-Tura G, Lanzi S, Boc V, Bossone E, Brodmann M, et al.',
      summary:
        '欧洲心脏病学会（ESC）2024 年最新重磅临床指南，更新了急性主动脉综合征的快速影像诊断流程、A 型急诊手术策略、B 型高危人群亚急性期 TEVAR 指征及遗传筛查推荐。',
      url: 'https://academic.oup.com/eurheartj/article/45/36/3538/7738955'
    },
    {
      id: 'ref-5',
      year: 2023,
      source: 'Mass General Brigham',
      category: 'center',
      categoryLabel: '顶级医疗中心',
      title: 'Thoracic Aortic Program: Aortic Dissection & Multidisciplinary Care',
      authors: 'Mass General Brigham Heart and Vascular Institute',
      summary:
        '介绍哈佛医学院附属麻省总医院胸主动脉中心的多学科协同诊疗（MDT）模式，涵盖心脏外科、血管外科、遗传咨询与终身主动脉影像监测体系。',
      url: 'https://www.massgeneralbrigham.org/en/services/thoracic-aortic'
    },
    {
      id: 'ref-6',
      year: 2022,
      source: 'The Lancet / eClinicalMedicine',
      category: 'journal',
      categoryLabel: '国际权威期刊',
      title: 'Preoperative and intraoperative risk factors of postoperative stroke in total aortic arch replacement and stent elephant trunk implantation (Vol. 47, 101416)',
      authors: 'Lai H, Li J, Wang C, Sun Y, et al.',
      summary:
        '《柳叶刀》子刊 eClinicalMedicine 发表的大样本临床研究，深入分析急性 A 型夹层行全主动脉弓置换联合支架象鼻植入术后脑卒中的术前与术中关键危险因素。',
      url: 'https://doi.org/10.1016/j.eclinm.2022.101416'
    },
    {
      id: 'ref-7',
      year: 2021,
      source: 'Nature Reviews Cardiology',
      category: 'journal',
      categoryLabel: '国际权威期刊',
      title: 'Epidemiology and management of aortic disease: aortic aneurysms and acute aortic syndromes (Vol. 18, pp. 331–348)',
      authors: 'Bossone E, Eagle KA.',
      summary:
        '《自然综述：心脏病学》里程碑式综述，系统总结全球主动脉夹层的流行病学特征（高血压占比约 80%、男女比例及年龄分布规律）与循证诊疗进展。',
      url: 'https://doi.org/10.1038/s41569-020-00472-6'
    },
    {
      id: 'ref-8',
      year: 2020,
      source: 'Massachusetts General Hospital',
      category: 'center',
      categoryLabel: '顶级医疗中心',
      title: 'Frozen Elephant Trunk Procedure for Acute Type B Aortic Dissection (Mass General Advances in Motion)',
      authors: 'Axtell A, Jassar A, et al.',
      summary:
        '麻省总医院临床进展报告，探讨冷冻象鼻支架技术（Frozen Elephant Trunk）在累及主动脉弓的复杂急性 B 型主动脉夹层中的适应证与远期血管重塑效果。',
      url: 'https://advances.massgeneral.org/cardiovascular/journal.aspx?id=1612'
    }
  ];
})(window);
