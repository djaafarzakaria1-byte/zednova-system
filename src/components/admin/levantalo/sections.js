export const HERO_SECTION = {
  key: "levantalo",
  title: "الصورة الرئيسية",
  fields: [
    { k: "title", l: "عنوان الصفحة" },
    { k: "subtitle", l: "السطر التعريفي" },
    { k: "banner", l: "خلفية البانر", type: "media" },
    { k: "arch", l: "الصورة الرئيسية (القوس)", type: "media" },
  ],
};

export const OFFERS_SECTION = {
  key: "levantalo_offers",
  title: "العروض",
  list: [
    { k: "title", l: "العنوان بالعربي" },
    { k: "titleEn", l: "العنوان بالإنجليزي" },
    { k: "body", l: "الوصف بالعربي", type: "area" },
    { k: "bodyEn", l: "الوصف بالإنجليزي", type: "area" },
    { k: "image", l: "صورة أو فيديو العرض", type: "media" },
  ],
};

export const DOCTORS_SECTION = {
  key: "levantalo_doctors",
  title: "الأطباء",
  list: [
    { k: "name", l: "الاسم بالعربي" },
    { k: "nameEn", l: "الاسم بالإنجليزي" },
    { k: "role", l: "التخصص بالعربي" },
    { k: "roleEn", l: "التخصص بالإنجليزي" },
    { k: "image", l: "صورة أو فيديو الطبيب", type: "media" },
  ],
};

export const DEVICES_SECTION = {
  key: "levantalo_devices",
  title: "الأجهزة",
  list: [
    { k: "name", l: "اسم الجهاز بالعربي" },
    { k: "nameEn", l: "اسم الجهاز بالإنجليزي" },
    { k: "benefits", l: "الفوائد بالعربي (سطر لكل فائدة)", type: "lines" },
    { k: "benefitsEn", l: "الفوائد بالإنجليزي (سطر لكل فائدة)", type: "lines" },
    { k: "image", l: "صورة أو فيديو الجهاز", type: "media" },
  ],
};

export const RESULTS_SECTION = {
  key: "levantalo_results",
  title: "قبل وبعد",
  list: [
    { k: "label", l: "العنوان بالعربي" },
    { k: "labelEn", l: "العنوان بالإنجليزي" },
    {
      k: "category",
      l: "التصنيف",
      type: "select",
      options: [
        { v: "skin", l: "بشرة" },
        { v: "laser", l: "ليزر" },
        { v: "dental", l: "أسنان" },
      ],
    },
    { k: "before", l: "صورة أو فيديو قبل", type: "media" },
    { k: "after", l: "صورة أو فيديو بعد", type: "media" },
  ],
};

export const VISITORS_SECTION = {
  key: "levantalo_visitors",
  title: "المشاهير والضيوف",
  list: [
    { k: "name", l: "الاسم والصفة" },
    { k: "nameEn", l: "الاسم بالإنجليزي" },
    { k: "image", l: "صورة أو فيديو الضيف", type: "media" },
  ],
};

export const REVIEWS_SECTION = {
  key: "levantalo_reviews",
  title: "آراء العملاء",
  list: [
    { k: "name", l: "اسم العميل" },
    { k: "text", l: "الرأي بالعربي", type: "area" },
    { k: "textEn", l: "الرأي بالإنجليزي", type: "area" },
  ],
};

export const BRAND_SECTION = {
  key: "levantalo_brand",
  title: "بيانات العيادة والهوية",
  fields: [
    { k: "nameAr", l: "اسم العيادة بالعربي" },
    { k: "nameEn", l: "اسم العيادة بالإنجليزي" },
    { k: "eyebrow", l: "الشعار النصي أعلى البانر" },
    { k: "phone", l: "رقم واتساب العيادة" },
    { k: "instagram", l: "حساب انستقرام (بدون @)" },
    { k: "tiktok", l: "رابط تيك توك" },
    { k: "rating", l: "التقييم من 5" },
    { k: "reviews", l: "عدد التقييمات" },
    { k: "badgeAr", l: "بطاقة الموقع في البانر (عربي)" },
    { k: "badgeEn", l: "بطاقة الموقع في البانر (إنجليزي)" },
    { k: "addressAr", l: "العنوان (عربي)", type: "area" },
    { k: "addressEn", l: "العنوان (إنجليزي)", type: "area" },
    { k: "mapUrl", l: "رابط خرائط جوجل" },
    { k: "mapQuery", l: "عبارة البحث في الخريطة" },
    { k: "hoursAr", l: "ساعات العمل (عربي — سطر لكل سطر)", type: "lines" },
    { k: "hoursEn", l: "ساعات العمل (إنجليزي — سطر لكل سطر)", type: "lines" },
    { k: "amenitiesAr", l: "المزايا (عربي — سطر لكل ميزة)", type: "lines" },
    { k: "amenitiesEn", l: "المزايا (إنجليزي — سطر لكل ميزة)", type: "lines" },
    { k: "specialtiesAr", l: "التخصصات (عربي — سطر لكل تخصص)", type: "lines" },
    { k: "specialtiesEn", l: "التخصصات (إنجليزي — سطر لكل تخصص)", type: "lines" },
  ],
};

export const WHY_SECTION = {
  key: "levantalo_why",
  title: "لماذا العيادة",
  list: [
    { k: "title", l: "العنوان بالعربي" },
    { k: "titleEn", l: "العنوان بالإنجليزي" },
    { k: "body", l: "الوصف بالعربي", type: "area" },
    { k: "bodyEn", l: "الوصف بالإنجليزي", type: "area" },
  ],
};

export const FAQ_SECTION = {
  key: "levantalo_faq",
  title: "الأسئلة الشائعة",
  list: [
    { k: "q", l: "السؤال بالعربي" },
    { k: "qEn", l: "السؤال بالإنجليزي" },
    { k: "a", l: "الجواب بالعربي", type: "area" },
    { k: "aEn", l: "الجواب بالإنجليزي", type: "area" },
  ],
};