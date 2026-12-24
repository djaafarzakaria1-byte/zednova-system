export const LEVANTALO_SECTION = {
  key: "levantalo",
  title: "بانر صفحة ليفنتالو",
  fields: [
    { k: "title", l: "عنوان البانر" },
    { k: "subtitle", l: "السطر التعريفي (التخصصات)" },
    { k: "banner", l: "رابط صورة خلفية البانر", type: "area" },
    { k: "arch", l: "رابط صورة القوس في الأعلى", type: "area" },
  ],
};

export const LEVANTALO_VISITORS_SECTION = {
  key: "levantalo_visitors",
  title: "المشاهير والضيوف",
  list: [
    { k: "name", l: "الاسم والصفة" },
    { k: "image", l: "رابط الصورة", type: "area" },
  ],
};

export const LEVANTALO_REVIEWS_SECTION = {
  key: "levantalo_reviews",
  title: "آراء العملاء",
  list: [
    { k: "name", l: "اسم العميل" },
    { k: "text", l: "نص الرأي", type: "area" },
  ],
};