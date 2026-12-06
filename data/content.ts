export type Translation = [string, string]
type Programme = {slug: string; title: Translation; summary: Translation; body: Translation; image: string}
type Section = {title: Translation; body: Translation}
type Page = {title: Translation; summary: Translation; sections: Section[]}

export const programmes: Programme[] = [
  {
    slug: 'health-and-nutrition',
    title: ['Health & Nutrition', 'الصحة والتغذية'],
    summary: ['Connecting families with health information, nutritious food and care close to home.', 'ربط الأسر بالمعلومات الصحية والغذاء المغذي وخدمات الرعاية القريبة منها.'],
    body: ['Our priorities include maternal and newborn health, child and adolescent health, nutrition and mental wellbeing. Community health workers can help families recognise when to seek care and connect them with local services. Nutrition education, screening and referrals are part of this approach.', 'تشمل أولوياتنا صحة الأمهات والمواليد والأطفال والمراهقين، إلى جانب التغذية والصحة النفسية. ويساعد العاملون الصحيون المجتمعيون الأسر على معرفة متى تحتاج إلى الرعاية وكيفية الوصول إلى الخدمات المحلية. ويشمل هذا النهج التثقيف الغذائي والفحص والإحالة.'],
    image: '/images/p1.webp'
  },
  {
    slug: 'water-sanitation-and-hygiene',
    title: ['Water, Sanitation & Hygiene', 'المياه والصرف الصحي والنظافة الصحية'],
    summary: ['Helping households and schools improve access to safe water and sanitation.', 'مساندة الأسر والمدارس في تحسين الوصول إلى المياه المأمونة وخدمات الصرف الصحي.'],
    body: ['Community-led sanitation, hygiene education and menstrual health are priorities in our WASH programme. Local committees can help identify access barriers, care for water facilities and involve families in decisions about shared services.', 'تُعطى الأولوية في برنامجنا لمبادرات الصرف الصحي التي يقودها المجتمع والتثقيف بشأن النظافة وصحة الدورة الشهرية. ويمكن للجان المحلية تحديد عوائق الوصول إلى المياه والمساهمة في صيانة المرافق وإشراك الأسر في القرارات المتعلقة بالخدمات المشتركة.'],
    image: '/images/p2.webp'
  },
  {
    slug: 'education-and-early-childhood',
    title: ['Education & Early Childhood Development', 'التعليم وتنمية الطفولة المبكرة'],
    summary: ['Supporting learning in childhood and building practical skills for young people.', 'دعم التعلم منذ الطفولة وتنمية المهارات العملية لدى الشباب.'],
    body: ['Our education work connects learning with participation in community life. Priorities include educational support for children and adolescents, mentorship, digital literacy, vocational skills and opportunities for young people to lead.', 'يربط عملنا في مجال التعليم بين التعلم والمشاركة في الحياة المجتمعية. وتشمل أولوياتنا دعم تعليم الأطفال والمراهقين والإرشاد ومحو الأمية الرقمية والتدريب المهني وإتاحة فرص القيادة للشباب.'],
    image: '/images/p3.webp'
  },
  {
    slug: 'livelihoods-and-resilience',
    title: ['Livelihoods & Resilience', 'سبل العيش والقدرة على الصمود'],
    summary: ['Supporting the skills, savings and local markets that households rely on.', 'دعم المهارات والادخار والأسواق المحلية التي تعتمد عليها الأسر.'],
    body: ['Smallholder farmers, women farmers and young entrepreneurs are among the groups this programme prioritises. Possible activities include agricultural training, community savings, links to markets and planning for climate-related disruptions.', 'يعطي هذا البرنامج الأولوية لصغار المزارعين والمزارعات ورواد الأعمال الشباب. وتشمل الأنشطة الممكنة التدريب الزراعي والادخار المجتمعي وربط المنتجين بالأسواق والتخطيط لمواجهة الاضطرابات المرتبطة بالمناخ.'],
    image: '/images/p4.webp'
  },
  {
    slug: 'gender-equality-and-inclusion',
    title: ['Gender Equality & Social Inclusion', 'المساواة بين الجنسين والإدماج الاجتماعي'],
    summary: ['Making community decisions and services more accessible to everyone.', 'تيسير مشاركة الجميع في القرارات المجتمعية ووصولهم إلى الخدمات.'],
    body: ['We encourage the participation of women and girls and the inclusion of people with disabilities. Priorities include removing barriers to services, reducing discrimination and strengthening safe ways to raise concerns or seek referrals.', 'نشجع مشاركة النساء والفتيات وإدماج الأشخاص ذوي الإعاقة. ومن أولوياتنا تذليل عوائق الوصول إلى الخدمات والحد من التمييز وتعزيز السبل الآمنة للإبلاغ عن المخاوف وطلب الإحالة.'],
    image: '/images/p5.webp'
  },
  {
    slug: 'child-protection',
    title: ['Child Protection', 'حماية الطفل'],
    summary: ['Placing children’s safety and dignity at the heart of community work.', 'وضع سلامة الأطفال وكرامتهم في صميم العمل المجتمعي.'],
    body: ['CAHD applies child safeguarding standards to recruitment, volunteering, field activities, communications and data collection. These commitments guide how staff and partners engage with children and how concerns about abuse, neglect or exploitation are raised.', 'تطبّق المنظمة معايير صون الأطفال في التوظيف والتطوع والأنشطة الميدانية والتواصل وجمع البيانات. وتوجّه هذه الالتزامات تعامل الموظفين والشركاء مع الأطفال وسبل الإبلاغ عن الإساءة أو الإهمال أو الاستغلال.'],
    image: '/images/p6.webp'
  },
  {
    slug: 'peacebuilding-and-community-development',
    title: ['Peacebuilding & Community Development', 'بناء السلام والتنمية المجتمعية'],
    summary: ['Creating space for neighbours to resolve differences and plan together.', 'إتاحة المجال لأفراد المجتمع لحل الخلافات والتخطيط معاً.'],
    body: ['Community dialogue, local conflict resolution and civic education are part of our peacebuilding approach. Women, young people and community leaders all have a role in setting shared priorities and strengthening relationships across communities.', 'يشمل نهجنا في بناء السلام الحوار المجتمعي وحل النزاعات محلياً والتثقيف المدني. وللنساء والشباب والقيادات المجتمعية دور في تحديد الأولويات المشتركة وتوطيد العلاقات بين المجتمعات.'],
    image: '/images/p7.webp'
  }
]

export const pages: Record<string, Page> = {
  about: {
    title: ['About us', 'من نحن'],
    summary: ['Community Action for Health & Development is a South Sudanese national non-profit founded in 2021 and based in Juba.', 'منظمة العمل المجتمعي من أجل الصحة والتنمية هي منظمة وطنية غير ربحية تأسست في جنوب السودان عام 2021، ويقع مقرها في جوبا.'],
    sections: [
      {title: ['Our vision', 'رؤيتنا'], body: ['Healthy, resilient and self-reliant communities. We envision communities where everyone can access essential services, protection, knowledge and opportunities.', 'مجتمعات تتمتع بالصحة والقدرة على الصمود والاعتماد على الذات. ونتطلع إلى أن يحصل الجميع على الخدمات الأساسية والحماية والمعرفة والفرص.']},
      {title: ['Our mission', 'رسالتنا'], body: ['We empower communities through inclusive health, development and humanitarian interventions that improve wellbeing, strengthen resilience and support community-led development.', 'نعمل على تمكين المجتمعات من خلال تدخلات صحية وتنموية وإنسانية شاملة تحسّن الرفاه وتعزز القدرة على الصمود وتدعم التنمية التي تقودها المجتمعات المحلية.']},
      {title: ['Values and objectives', 'القيم والأهداف'], body: ['Humanity, equity, accountability, transparency, integrity, participation, inclusion, respect, sustainability and professionalism guide our work. Our priorities include stronger local health systems, safe water, nutrition, women’s and youth participation, protection and peacebuilding.', 'تقود عملنا قيم الإنسانية والإنصاف والمساءلة والشفافية والنزاهة والمشاركة والشمول والاحترام والاستدامة والمهنية. وتشمل أولوياتنا تعزيز النظم الصحية المحلية والمياه المأمونة والتغذية ومشاركة النساء والشباب والحماية وبناء السلام.']},
      {title: ['Governance and leadership', 'الحوكمة والقيادة'], body: ['The General Assembly is CAHD’s highest decision-making body. Board Chairperson Data Alex Augustino leads the Board’s strategic oversight. Executive Director Yanani Richard Jimmy heads the Secretariat, which oversees daily operations, programme teams and support functions.', 'الجمعية العامة هي أعلى هيئة لصنع القرار في المنظمة. ويرأس داتا أليكس أوغستينو مجلس الإدارة الذي يتولى الإشراف الاستراتيجي. ويقود المدير التنفيذي ياناني ريتشارد جيمي الأمانة التنفيذية التي تشرف على العمليات اليومية وفرق البرامج ووحدات الدعم.']},
      {title: ['Registration', 'التسجيل'], body: ['CAHD is a national, non-profit, non-political organisation. Its organisational profile records registration number 3928, first registered on 14 January 2022 and renewed on 26 November 2026.', 'المنظمة وطنية وغير ربحية وغير سياسية. ووفقاً لملفها التعريفي سُجلت برقم 3928 في 14 يناير 2022، وجُدد تسجيلها في 26 نوفمبر 2026.']}
    ]
  },
  programmes: {
    title: ['Our programmes', 'برامجنا'],
    summary: ['Seven areas of work connect health, protection and opportunity across South Sudan.', 'تربط سبعة مجالات عمل بين الصحة والحماية والفرص في جنوب السودان.'],
    sections: []
  },
  projects: {
    title: ['Projects & activities', 'المشروعات والأنشطة'],
    summary: ['Explore project locations, activities and results as they are published by CAHD.', 'تعرّف على مواقع المشروعات وأنشطتها ونتائجها عند نشرها من قِبل المنظمة.'],
    sections: [{title: ['How projects are selected', 'كيف نختار المشروعات'], body: ['CAHD considers community needs, local consultations, funding and regulatory approvals when planning work in a county or state. Visit our programmes to explore our areas of focus.', 'تستند المنظمة في تخطيط عملها بالولايات والمقاطعات إلى احتياجات المجتمع والمشاورات المحلية والتمويل والموافقات التنظيمية. يمكنك زيارة صفحة البرامج للتعرّف على مجالات عملنا.']}]
  },
  impact: {
    title: ['Our impact', 'أثرنا'],
    summary: ['Community feedback and evidence guide how CAHD measures change.', 'توجّه آراء المجتمع والأدلة طريقة قياس التغيّر في عمل المنظمة.'],
    sections: [
      {title: ['What we measure', 'ما الذي نقيسه'], body: ['We track activities and outcomes against programme objectives. Indicators may cover people reached, women and children supported, communities served and access to health or development services.', 'نتابع الأنشطة والنتائج مقارنة بأهداف البرامج. وقد تشمل المؤشرات عدد المستفيدين والنساء والأطفال الذين تلقوا الدعم والمجتمعات المخدومة ومدى الوصول إلى خدمات الصحة والتنمية.']},
      {title: ['Learning with communities', 'التعلم مع المجتمعات'], body: ['Consultations, community committees and participatory monitoring help identify gaps. Families and community members can share feedback through our accountability page.', 'تساعد المشاورات واللجان المجتمعية والمتابعة التشاركية على تحديد الثغرات. ويمكن للأسر وأفراد المجتمع مشاركة آرائهم عبر صفحة المساءلة.']}
    ]
  },
  reports: {
    title: ['Reports & publications', 'التقارير والمنشورات'],
    summary: ['Read CAHD’s organisational profile and browse documents approved for publication.', 'اقرأ الملف التعريفي للمنظمة وتصفّح الوثائق المعتمدة للنشر.'],
    sections: []
  },
  partners: {
    title: ['Partners & donors', 'الشركاء والجهات المانحة'],
    summary: ['We welcome partnerships that strengthen community-led work in South Sudan.', 'نرحّب بالشراكات التي تعزّز العمل بقيادة المجتمعات المحلية في جنوب السودان.'],
    sections: [{title: ['Explore a partnership', 'فرص الشراكة'], body: ['CAHD seeks collaboration with community groups, public institutions, civil society organisations, researchers and donors. Contact the Juba office with your area of interest and the community or programme you hope to support.', 'تسعى المنظمة للتعاون مع المجموعات المجتمعية والمؤسسات العامة ومنظمات المجتمع المدني والباحثين والجهات المانحة. تواصل مع مكتب جوبا واذكر مجال اهتمامك والمجتمع أو البرنامج الذي تود دعمه.']}]
  },
  news: {
    title: ['News & updates', 'الأخبار والمستجدات'],
    summary: ['Announcements, events and field updates from Community Action for Health & Development.', 'إعلانات وفعاليات وأخبار ميدانية من منظمة العمل المجتمعي من أجل الصحة والتنمية.'],
    sections: []
  },
  contact: {
    title: ['Contact us', 'اتصل بنا'],
    summary: ['Get in touch with our team in Juba about programmes, partnerships and general enquiries.', 'تواصل مع فريقنا في جوبا للاستفسار عن البرامج والشراكات والمسائل العامة.'],
    sections: [
      {title: ['Head office', 'المقر الرئيسي'], body: ['Nyakuron West Extension, Block 3, Juba, Republic of South Sudan.', 'امتداد نياكورون غرب، المربع 3، جوبا، جمهورية جنوب السودان.']},
      {title: ['Telephone', 'الهاتف'], body: ['+211 914 513 900 / +211 911 858 609', '+211 914 513 900 / +211 911 858 609']},
      {title: ['Email', 'البريد الإلكتروني'], body: ['info@infocahd.org', 'info@infocahd.org']}
    ]
  },
  careers: {
    title: ['Work with us', 'اعمل معنا'],
    summary: ['Explore employment, volunteering and internship opportunities with CAHD.', 'اكتشف فرص العمل والتطوع والتدريب لدى المنظمة.'],
    sections: [{title: ['Applications and enquiries', 'الطلبات والاستفسارات'], body: ['Each advertised role will include its requirements, closing date and application instructions. For general questions about volunteering or internships, contact the Juba office and describe your area of interest.', 'يتضمن كل إعلان شروط الوظيفة والموعد النهائي وطريقة التقديم. للاستفسارات العامة حول التطوع أو التدريب، تواصل مع مكتب جوبا واذكر مجال اهتمامك.']}]
  },
  safeguarding: {
    title: ['Accountability & safeguarding', 'المساءلة والصون'],
    summary: ['Share feedback or raise a concern about CAHD’s work, staff, volunteers or partners.', 'شارك رأيك أو أبلغ عن مخاوف تتعلق بعمل المنظمة أو موظفيها أو متطوعيها أو شركائها.'],
    sections: [
      {title: ['Protection from sexual exploitation and abuse', 'الحماية من الاستغلال والانتهاك الجنسيين'], body: ['CAHD has zero tolerance for sexual exploitation, abuse and harassment. Its safeguarding commitments apply to staff, volunteers, partners and programme activities.', 'لا تتسامح المنظمة مع الاستغلال أو الانتهاك أو التحرش الجنسي. وتسري التزامات الصون على الموظفين والمتطوعين والشركاء والأنشطة البرنامجية.']},
      {title: ['Child safeguarding and conduct', 'صون الأطفال وقواعد السلوك'], body: ['Staff and volunteers are expected to protect children from harm and treat community members with dignity. Concerns can relate to conduct during recruitment, field activities, data collection or communications.', 'يُنتظر من الموظفين والمتطوعين حماية الأطفال من الأذى ومعاملة أفراد المجتمع بكرامة. ويمكن أن تتعلق البلاغات بالسلوك أثناء التوظيف أو الأنشطة الميدانية أو جمع البيانات أو التواصل.']},
      {title: ['Your privacy when reporting', 'خصوصيتك عند الإبلاغ'], body: ['Share only what is needed to describe your concern. Please leave out children’s names, identity numbers, medical records and other sensitive details. CAHD’s profile commits the organisation to confidentiality and protection from retaliation for good-faith reports.', 'شارك فقط ما يلزم لشرح مخاوفك. يرجى تجنّب ذكر أسماء الأطفال وأرقام الهوية والسجلات الطبية وأي تفاصيل حساسة أخرى. وتلتزم المنظمة وفق ملفها التعريفي بالسرية وحماية من يبلّغ بحسن نية من الانتقام.']}
    ]
  },
  donate: {
    title: ['Donate', 'تبرّع'],
    summary: ['Support community-led health and development in South Sudan.', 'ادعم الصحة والتنمية بقيادة المجتمعات المحلية في جنوب السودان.'],
    sections: [{title: ['How donations support our mission', 'كيف تدعم التبرعات رسالتنا'], body: ['CAHD uses donations and grants to advance its mission and approved programmes. For institutional giving or a programme-specific partnership, please contact our team.', 'تستخدم المنظمة التبرعات والمنح لدعم رسالتها وبرامجها المعتمدة. للتبرعات المؤسسية أو الشراكة في برنامج معين، يرجى التواصل مع فريقنا.']}]
  }
}
