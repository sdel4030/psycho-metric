import { Questionnaire, ParticipantResult, PluginSettings } from './types';

export const INITIAL_SETTINGS: PluginSettings = {
  customPostTypeSlug: 'questionnaire',
  classicEditorByDefault: true,
  enableTags: true,
  requireAuthToTakeTest: false,
  permalinksFlushed: false,
};

export const INITIAL_QUESTIONNAIRES: Questionnaire[] = [
  {
    id: 'beck-anxiety',
    title: 'آزمون اضطراب بک (BAI)',
    slug: 'beck-anxiety-inventory',
    shortDescription: `<h3>توضیحات کلی آزمون اضطراب بک</h3><p>پرسشنامه اضطراب بک (BAI) یک ابزار خودگزارش‌دهی ۲۱ سوالی است که شدت اضطراب جسمانی و روانی را در افراد بزرگسال می‌سنجد. پاسخ‌های این پرسشنامه بر روی یک طیف ۴ درجه‌ای لیکرت از ۰ تا ۳ امتیازبندی می‌شوند.</p>`,
    status: 'publish',
    tags: ['اضطراب', 'بک', 'بالینی'],
    postType: 'questionnaire',
    userFields: [
      { name: 'fullName', label: 'نام و نام خانوادگی', enabled: true, required: true },
      { name: 'phone', label: 'شماره موبایل', enabled: true, required: true },
      { name: 'email', label: 'آدرس ایمیل', enabled: true, required: false },
      { name: 'age', label: 'سن', enabled: true, required: true },
      { name: 'education', label: 'مدرک تحصیلی', enabled: true, required: false },
      { name: 'gender', label: 'جنسیت', enabled: true, required: false },
    ],
    dimensions: [
      {
        id: 'overall-anxiety',
        name: 'اضطراب کلی',
        description: `<h3>تفسیر نمره کل اضطراب</h3><p>نمره کلی اضطراب نشان‌دهنده میزان درگیری سیستم عصبی خودمختار و علائم اضطرابی تجربه شده توسط مراجع در یک هفته گذشته است.</p>`,
        questionNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
      }
    ],
    answers: [
      { id: 'bai-ans-0', text: 'اصلاً', score: 0 },
      { id: 'bai-ans-1', text: 'خفیف (زیاد ناراحتم نکرده است)', score: 1 },
      { id: 'bai-ans-2', text: 'متوسط (خیلی ناخوشایند بود اما تحمل کردم)', score: 2 },
      { id: 'bai-ans-3', text: 'شدید (نمی‌توانستم آن را تحمل کنم)', score: 3 },
    ],
    questions: [
      { id: 'bai-q-1', number: 1, text: 'بی‌حسی یا مورمور شدن بدن' },
      { id: 'bai-q-2', number: 2, text: 'احساس داغی یا گرگرفتگی' },
      { id: 'bai-q-3', number: 3, text: 'سستی و لرزش زانوها' },
      { id: 'bai-q-4', number: 4, text: 'ناتوانی در آرام شدن یا شل کردن عضلات' },
      { id: 'bai-q-5', number: 5, text: 'ترس از وقوع حوادث ناگوار' },
      { id: 'bai-q-6', number: 6, text: 'سرگیجه یا منگی سر' },
      { id: 'bai-q-7', number: 7, text: 'تپش یا تند زدن قلب' },
      { id: 'bai-q-8', number: 8, text: 'احساس ناپایداری و تزلزل' },
      { id: 'bai-q-9', number: 9, text: 'وحشت‌زدگی یا ترس مفرط' },
      { id: 'bai-q-10', number: 10, text: 'عصبانیت و بی‌قراری مداوم' },
      { id: 'bai-q-11', number: 11, text: 'احساس خفگی یا تنگی نفس' },
      { id: 'bai-q-12', number: 12, text: 'لرزش دست‌ها' },
      { id: 'bai-q-13', number: 13, text: 'لرزش کل بدن یا تزلزل در قدم زدن' },
      { id: 'bai-q-14', number: 14, text: 'ترس از دست دادن کنترل عقلانی' },
      { id: 'bai-q-15', number: 15, text: 'دشواری در تنفس عمیق' },
      { id: 'bai-q-16', number: 16, text: 'ترس از مرگ' },
      { id: 'bai-q-17', number: 17, text: 'احساس هراس و وحشت' },
      { id: 'bai-q-18', number: 18, text: 'سوءهاضمه یا ناراحتی شکمی' },
      { id: 'bai-q-19', number: 19, text: 'ضعف جسمانی یا غش کردن نزدیک' },
      { id: 'bai-q-20', number: 20, text: 'سرخی و برافروختگی چهره' },
      { id: 'bai-q-21', number: 21, text: 'عرق کردن بیش از حد (خارج از گرما)' },
    ],
    createdAt: '2026-06-15T12:00:00Z',
  },
  {
    id: 'young-schema-mini',
    title: 'آزمون طرحواره‌های یانگ (نسخه کوتاه آموزشی)',
    slug: 'young-schema-mini',
    shortDescription: `<h3>شناخت طرحواره‌های ناسازگار اولیه</h3><p>طرحواره‌های ناسازگار اولیه، الگوهای فکری، عاطفی و رفتاری عمیقی هستند که در دوران کودکی شکل گرفته و در طول زندگی تکرار می‌شوند. این پرسشنامه کوتاه ۳ طرحواره کلیدی را مورد سنجش قرار می‌دهد.</p>`,
    status: 'publish',
    tags: ['طرحواره', 'یانگ', 'شخصیت'],
    postType: 'questionnaire',
    userFields: [
      { name: 'fullName', label: 'نام و نام خانوادگی', enabled: true, required: true },
      { name: 'phone', label: 'شماره موبایل', enabled: true, required: true },
      { name: 'email', label: 'آدرس ایمیل', enabled: true, required: false },
      { name: 'age', label: 'سن', enabled: true, required: false },
      { name: 'education', label: 'مدرک تحصیلی', enabled: true, required: false },
      { name: 'gender', label: 'جنسیت', enabled: true, required: false },
    ],
    dimensions: [
      {
        id: 'abandonment',
        name: 'رهاشدگی / بی‌ثباتی',
        description: `<h3>تفسیر طرحواره رهاشدگی</h3><p>نمره بالا در این بعد نشان‌دهنده ترس عمیق از رها شدن و از دست دادن عزیزان است. فرد همواره نگران است که دیگران او را ترک کنند یا بمیرند.</p>`,
        questionNumbers: [1, 2, 3, 4, 5],
      },
      {
        id: 'deprivation',
        name: 'محرومیت عاطفی',
        description: `<h3>تفسیر طرحواره محرومیت عاطفی</h3><p>نمره بالا در این بعد نشان می‌دهد فرد احساس می‌کند نیازهای عاطفی اولیه او (مانند توجه، محبت، همدلی و حمایت) هرگز توسط دیگران برآورده نخواهد شد.</p>`,
        questionNumbers: [6, 7, 8, 9, 10],
      },
      {
        id: 'mistrust',
        name: 'بی‌اعتمادی / بدرفتاری',
        description: `<h3>تفسیر طرحواره بی‌اعتمادی</h3><p>نمره بالا نشان‌دهنده این انتظار است که دیگران به فرد صدمه می‌زنند، در حق او اجحاف می‌کنند، دروغ می‌گویند یا از او سوءاستفاده می‌کنند.</p>`,
        questionNumbers: [11, 12, 13, 14, 15],
      },
    ],
    answers: [
      { id: 'ysq-ans-1', text: 'کاملاً غیر‌واقعی', score: 1 },
      { id: 'ysq-ans-2', text: 'غالب اوقات غیر‌واقعی', score: 2 },
      { id: 'ysq-ans-3', text: 'کمی واقعی', score: 3 },
      { id: 'ysq-ans-4', text: 'بیشتر اوقات واقعی', score: 4 },
      { id: 'ysq-ans-5', text: 'کاملاً واقعی', score: 5 },
    ],
    questions: [
      { id: 'ysq-q-1', number: 1, text: 'نگرانم کسانی را که دوست دارم بمیرند یا مرا ترک کنند.' },
      { id: 'ysq-q-2', number: 2, text: 'آدم‌ها را به این خاطر که مرا رها خواهند کرد، از خود دور نگه می‌دارم.' },
      { id: 'ysq-q-3', number: 3, text: 'احساس می‌کنم رابطه‌ام با نزدیکانم دوام نخواهد داشت.' },
      { id: 'ysq-q-4', number: 4, text: 'من به شدت به مردم وابسته می‌شوم چون از تنهایی می‌ترسم.' },
      { id: 'ysq-q-5', number: 5, text: 'در نهایت من تنها خواهم ماند و حامی ندارم.' },
      { id: 'ysq-q-6', number: 6, text: 'در زندگی من کسی نیست که واقعاً به من محبت کند.' },
      { id: 'ysq-q-7', number: 7, text: 'احساس می‌کنم مردم مرا درک نمی‌کنند و با من همدلی ندارند.' },
      { id: 'ysq-q-8', number: 8, text: 'کسی نیست که واقعاً راهنما یا حامی عاطفی من باشد.' },
      { id: 'ysq-q-9', number: 9, text: 'به ندرت احساسات عمیقم را با دیگران در میان می‌گذارم چون فایده‌ای ندارد.' },
      { id: 'ysq-q-10', number: 10, text: 'احساس تنهایی عاطفی عمیقی در درون خود دارم.' },
      { id: 'ysq-q-11', number: 11, text: 'احساس می‌کنم مردم می‌خواهند از من سوءاستفاده کنند.' },
      { id: 'ysq-q-12', number: 12, text: 'من نمی‌توانم گارد دفاعی خود را در برابر دیگران باز کنم.' },
      { id: 'ysq-q-13', number: 13, text: 'اگر با کسی صمیمی شوم، فکر می‌کنم به من صدمه خواهد زد.' },
      { id: 'ysq-q-14', number: 14, text: 'مردم عموماً غیرقابل اعتماد و خیانت‌کار هستند.' },
      { id: 'ysq-q-15', number: 15, text: 'احساس می‌کنم باید مدام حواسم جمع باشد تا سرم کلاه نرود.' },
    ],
    createdAt: '2026-06-20T08:30:00Z',
  }
];

export const INITIAL_RESULTS: ParticipantResult[] = [
  {
    id: 'res-1',
    questionnaireId: 'beck-anxiety',
    questionnaireTitle: 'آزمون اضطراب بک (BAI)',
    userInfo: {
      fullName: 'امیررضا علوی',
      phone: '09123456789',
      email: 'alavi.a@gmail.com',
      age: '28',
      education: 'کارشناسی ارشد',
      gender: 'مرد',
    },
    answers: {
      'bai-q-1': 1, 'bai-q-2': 2, 'bai-q-3': 0, 'bai-q-4': 2, 'bai-q-5': 3,
      'bai-q-6': 1, 'bai-q-7': 3, 'bai-q-8': 2, 'bai-q-9': 1, 'bai-q-10': 2,
      'bai-q-11': 2, 'bai-q-12': 1, 'bai-q-13': 0, 'bai-q-14': 2, 'bai-q-15': 1,
      'bai-q-16': 1, 'bai-q-17': 2, 'bai-q-18': 3, 'bai-q-19': 0, 'bai-q-20': 1,
      'bai-q-21': 2
    },
    dimensionScores: [
      {
        dimensionId: 'overall-anxiety',
        dimensionName: 'اضطراب کلی',
        score: 32,
        maxScore: 63,
        percentage: 51,
        interpretation: 'اضطراب شدید (نیاز مبرم به مشاوره روان‌شناسی و مداخله بالینی دارد. مراجع واکنش‌های فیزیولوژیک متعددی به موقعیت‌های استرس‌زا نشان می‌دهد.)',
      }
    ],
    date: '2026-07-01T15:42:00Z',
  },
  {
    id: 'res-2',
    questionnaireId: 'young-schema-mini',
    questionnaireTitle: 'آزمون طرحواره‌های یانگ (نسخه کوتاه آموزشی)',
    userInfo: {
      fullName: 'سارا کریمی',
      phone: '09198765432',
      email: 'sara.k@yahoo.com',
      age: '24',
      education: 'کارشناسی',
      gender: 'زن',
    },
    answers: {
      // abandonment (q1-5): high
      'ysq-q-1': 5, 'ysq-q-2': 4, 'ysq-q-3': 5, 'ysq-q-4': 4, 'ysq-q-5': 5,
      // deprivation (q6-10): low
      'ysq-q-6': 2, 'ysq-q-7': 2, 'ysq-q-8': 1, 'ysq-q-9': 2, 'ysq-q-10': 3,
      // mistrust (q11-15): medium
      'ysq-q-11': 3, 'ysq-q-12': 4, 'ysq-q-13': 3, 'ysq-q-14': 2, 'ysq-q-15': 3,
    },
    dimensionScores: [
      {
        dimensionId: 'abandonment',
        dimensionName: 'رهاشدگی / بی‌ثباتی',
        score: 23,
        maxScore: 25,
        percentage: 92,
        interpretation: 'طرحواره شدید و کاملاً فعال. فرد ترس مرضی عجیبی از طرد شدن دارد و رفتارهای چسبنده یا اجتنابی در روابط بین‌فردی از خود بروز می‌دهد.',
      },
      {
        dimensionId: 'deprivation',
        dimensionName: 'محرومیت عاطفی',
        score: 10,
        maxScore: 25,
        percentage: 40,
        interpretation: 'طرحواره غیرفعال یا بسیار ضعیف. فرد عموماً احساس عاطفی خوبی دارد و احساس بی‌مهری چندانی نمی‌کند.',
      },
      {
        dimensionId: 'mistrust',
        dimensionName: 'بی‌اعتمادی / بدرفتاری',
        score: 15,
        maxScore: 25,
        percentage: 60,
        interpretation: 'طرحواره فعال در سطح متوسط. فرد تا حدودی محافظه‌کار است و با کمی شکاکیت به رفتارهای دیگران می‌نگرد.',
      }
    ],
    date: '2026-07-02T10:15:00Z',
  }
];

export function calculateScores(
  questionnaire: Questionnaire,
  userAnswers: Record<string, number>
): {
  dimensionId: string;
  dimensionName: string;
  score: number;
  maxScore: number;
  percentage: number;
  interpretation: string;
}[] {
  return questionnaire.dimensions.map((dim) => {
    // find questions assigned to this dimension
    const dimQuestions = questionnaire.questions.filter((q) =>
      dim.questionNumbers.includes(q.number)
    );

    let totalScore = 0;
    // max score calculation
    // find max possible score for an option
    const maxOptionScore = Math.max(...questionnaire.answers.map((a) => a.score), 0);
    const minOptionScore = Math.min(...questionnaire.answers.map((a) => a.score), 0);
    const maxScore = dimQuestions.length * maxOptionScore;

    dimQuestions.forEach((q) => {
      const selectedScore = userAnswers[q.id] ?? 0;
      totalScore += selectedScore;
    });

    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    // generate interpretive text based on questionnaire types
    let interpretation = '';
    if (questionnaire.id === 'beck-anxiety') {
      if (totalScore <= 7) {
        interpretation = 'اضطراب حداقل (طبیعی): مراجع علائم اضطرابی معناداری را تجربه نمی‌کند. نیازی به مداخله نیست.';
      } else if (totalScore <= 15) {
        interpretation = 'اضطراب خفیف: علائم اضطرابی اندکی بالا رفته است. تکنیک‌های مدیریت استرس و خودکنترلی توصیه می‌شود.';
      } else if (totalScore <= 25) {
        interpretation = 'اضطراب متوسط: مراجع تنش‌های جسمانی و روانی مشخصی دارد. مشاوره فردی برای شناسایی عوامل اضطراب‌زا پیشنهاد می‌شود.';
      } else {
        interpretation = 'اضطراب شدید: میزان اضطراب مراجع در محدوده بالینی بالا قرار دارد. مراجعه به روان‌پزشک جهت ارزیابی دارویی و روان‌درمانی فشرده اکیداً توصیه می‌شود.';
      }
    } else if (questionnaire.id === 'young-schema-mini') {
      if (dim.id === 'abandonment') {
        if (totalScore <= 10) interpretation = 'طرحواره رهاشدگی غیرفعال (طبیعی): مراجع در روابط بین‌فردی احساس امنیت می‌کند و ترس شدیدی از طرد شدن ندارد.';
        else if (totalScore <= 17) interpretation = 'طرحواره رهاشدگی متوسط (نیمه فعال): مراجع در شرایط بحرانی یا دوری‌های موقت دچار ناامنی عاطفی و نگرانی از پایداری رابطه می‌شود.';
        else interpretation = 'طرحواره رهاشدگی شدید (فعال): مراجع به شدت نگران از دست دادن روابط است و ممکن است رفتارهای کنترل‌گرایانه یا چسبندگی عاطفی افراطی بروز دهد.';
      } else if (dim.id === 'deprivation') {
        if (totalScore <= 10) interpretation = 'طرحواره محرومیت عاطفی غیرفعال: مراجع احساس محبت، درک متقابل و حمایت کافی را در زندگی عاطفی خود تجربه می‌کند.';
        else if (totalScore <= 17) interpretation = 'طرحواره محرومیت عاطفی متوسط: فرد گهگاه احساس تنهایی عمیق یا بی‌توجهی از سوی عزیزان را حس می‌کند اما ناتوان‌کننده نیست.';
        else interpretation = 'طرحواره محرومیت عاطفی شدید: مراجع اعتقاد قلبی دارد که نیازهای اساسی او به توجه، همدردی و حفاظت عاطفی هرگز برآورده نخواهد شد.';
      } else {
        if (totalScore <= 10) interpretation = 'طرحواره بی‌اعتمادی غیرفعال: مراجع اعتماد سالمی به دنیای اطراف دارد و دیگران را ذاتاً آسیب‌رسان نمی‌داند.';
        else if (totalScore <= 17) interpretation = 'طرحواره بی‌اعتمادی متوسط: فرد با احتیاط زیاد به روابط صمیمی نگاه می‌کند و مدت طولانی نیاز دارد تا به شخصی اعتماد کند.';
        else interpretation = 'طرحواره بی‌اعتمادی شدید: مراجع همواره احساس می‌کند هدف سوءاستفاده یا آسیب دیگران واقع می‌شود و دیوارهای دفاعی شدیدی به دور خود کشیده است.';
      }
    } else {
      // Generic interpretation based on percentage
      if (percentage < 30) {
        interpretation = `نمره در سطح پایین (${percentage}%). در این بعد مراجع علائم خفیف یا پایینی نشان می‌دهد و نیازی به مداخله نیست.`;
      } else if (percentage < 70) {
        interpretation = `نمره در سطح متوسط (${percentage}%). علائم و خصوصیات این بعد به شکل نیمه‌فعال یا نسبی حضور دارند. پایش دوره‌ای توصیه می‌شود.`;
      } else {
        interpretation = `نمره در سطح بالا (${percentage}%). این بعد به عنوان یک ویژگی برجسته یا چالش جدی مراجع شناخته می‌شود که نیازمند توجه تخصصی روان‌شناس است.`;
      }
    }

    return {
      dimensionId: dim.id,
      dimensionName: dim.name,
      score: totalScore,
      maxScore,
      percentage,
      interpretation,
    };
  });
}
