// লেজার গ্লো কুইন | HijamaPlus — Clinic Content
const SITE_CONTENT = {
  siteVersion: 4,
  admin: { password: "LaserAdmin#2026!SecureKey", googleSheetWebAppUrl: "", pixelCode: "" },
  contact: {
    phone: "01913147248",
    whatsapp: "8801913147248",
    chamberTime: "শনি–বৃহস্পতি: সকাল ৯টা – রাত ৯টা (শুক্রবার বন্ধ)",
    address: "মক্কা হিজামা এন্ড লেজার স্কিন কেয়ার, ৪/ক, Azimpur Rd, Dhaka 1211",
    mapUrl: "https://maps.app.goo.gl/mpPNYT4m4DH4VpFZ9?g_st=ic"
  },
  topbar: { text: "🎯 প্রথম ভিজিটে ২০% ছাড়! সীমিত সময়ের বিশেষ অফার — আজই বুক করুন", btnText: "এখনই বুক করুন →" },
  brandName: "লেজার গ্লো কুইন | HijamaPlus",
  navMenu: [
    { id:"sec-banner", name:"হোম" }, { id:"sec-services", name:"সেবাসমূহ" },
    { id:"sec-about", name:"আমাদের সম্পর্কে" }, { id:"sec-reviews", name:"রোগীর অভিজ্ঞতা" },
    { id:"sec-map", name:"চেম্বারের ঠিকানা" }, { id:"sec-appointment", name:"অ্যাপয়েন্টমেন্ট" }
  ],
  categories: [
    { id:"all", name:"সকল সেবা" }, { id:"laser", name:"লেজার ট্রিটমেন্ট" },
    { id:"hijama", name:"হিজামা থেরাপি" }, { id:"facial", name:"ফেসিয়াল কেয়ার" },
    { id:"skinglow", name:"স্কিন গ্লো" }, { id:"scar", name:"স্কার ও দাগ অপসারণ" },
    { id:"consult", name:"ডাক্তার পরামর্শ" }
  ],
  services: [
    { id:1, cat:"facial", name:"Carbon Laser Facial", desc:"ব্ল্যাকহেডস, পোরস সঙ্কোচন ও ত্বক নিমিষেই এক্সফোলিয়েট করে ইনস্ট্যান্ট গ্লো।", price:"৳১,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:2, cat:"facial", name:"Hydrafacial Skin Care", desc:"ডিপ ক্লিনিং, এক্সফোলিয়েশন ও সিরাম ইনফিউশন দিয়ে ত্বককে করে সতেজ ও প্রাণবন্ত।", price:"৳১,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:3, cat:"laser", name:"Laser Hair Removal", desc:"শরীরের যেকোনো অংশের অবাঞ্ছিত লোম আধুনিক লেজারে স্থায়ী ও ব্যথামুক্ত সমাধান।", price:"৳২,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:4, cat:"scar", name:"CO2 Fractional Laser", desc:"গভীর ব্রণের গর্ত, পুরোনো স্কার ও ত্বকের টেক্সচার নিখুঁতভাবে রিসার্ফেসিং।", price:"৳৩,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:5, cat:"skinglow", name:"PRP + Microneedling", desc:"নিজস্ব রক্তরস (PRP) ও মাইক্রোনিডলিংয়ে কোলাজেন বৃদ্ধি এবং ত্বক ও চুলের পুনরুজ্জীবন।", price:"৳৩,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:6, cat:"skinglow", name:"BiBiGlow / Korean Glass Skin Facial", desc:"কোরিয়ান গ্লাস স্কিন এফেক্ট, ত্বকের উজ্জ্বলতা ও মসৃণ টেক্সচারের স্থায়ী ফাউন্ডেশন লুক।", price:"৳২,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:7, cat:"laser", name:"Mole / Wart / Skin Tag Removal", desc:"মুখ ও শরীরের তিল, আঁচিল ও স্কিন ট্যাগ কোনো কাটাছেঁড়া ছাড়া লেজারে অপসারণ।", price:"আলোচনা সাপেক্ষে" },
    { id:8, cat:"scar", name:"Freckles & Spot Removal", desc:"মুখের তিলাচিল, মেছতার পুরোনো দাগ ও পিগমেন্টেশন লেজার রশ্মির সাহায্যে দূরীকরণ।", price:"আলোচনা সাপেক্ষে" },
    { id:9, cat:"laser", name:"Laser Tattoo Removal", desc:"যেকোনো পুরোনো বা রঙিন ট্যাটু স্কিনের ক্ষতি না করে অত্যাধুনিক লেজারে মুছে ফেলা।", price:"আলোচনা সাপেক্ষে" },
    { id:10, cat:"skinglow", name:"Plasma Fibroblast Skin Tightening", desc:"ঝুলে পড়া ত্বক টানটান, বলিরেখা হ্রাস ও আইলিড লিফটিংয়ের অত্যাধুনিক প্লাজমা প্রযুক্তি।", price:"৳৪,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:11, cat:"scar", name:"Stretch Marks Removal", desc:"গর্ভাবস্থা বা ওজন পরিবর্তনের স্ট্রেচ মার্ক লেজার ও মাইক্রো-নিডলিংয়ে হালকা ও মসৃণকরণ।", price:"৳৩,০০০ (অফার মূল্য ৫০% ছাড়)" },
    { id:12, cat:"hijama", name:"ইসলামিক হিজামা থেরাপি (Cupping Therapy)", desc:"সুন্নতি পদ্ধতিতে পিঠের ব্যথা, মাইগ্রেন ও টক্সিন দূরীকরণে সম্পূর্ণ জীবাণুমুক্ত পরিবেশে হিজামা।", price:"আলোচনা সাপেক্ষে" },
    { id:13, cat:"consult", name:"MBBS ডাক্তার পরামর্শ (Consultation)", desc:"অভিজ্ঞ MBBS স্কিন স্পেশালিস্ট দ্বারা ত্বক ও চুলের সমস্যা পরীক্ষা এবং সঠিক পরামর্শ।", price:"আলোচনা সাপেক্ষে" }
  ],
  about: {
    tag:"⭐ আমাদের বিশেষত্ব",
    title:"আমাদের আধুনিক চিকিৎসা কেন্দ্র ও বিশেষজ্ঞ ডাক্তার দল",
    desc:"পরিষ্কার, স্বাস্থ্যসম্মত ও আন্তর্জাতিক মানের সর্বাধুনিক মেডিকেল গ্রেড সরঞ্জামে সজ্জিত আমাদের ক্লিনিক। অভিজ্ঞ MBBS ডাক্তারের সরাসরি তত্ত্বাবধানে পরিচালিত হয় প্রতিটি সেবা।",
    features:[
      { icon:"microscope", title:"MBBS ডাক্তার কর্তৃক পরিচালিত", desc:"সকল চিকিৎসা অভিজ্ঞ MBBS ডাক্তারের সরাসরি তত্ত্বাবধানে ও পরামর্শে পরিচালিত।" },
      { icon:"laser", title:"FDA অনুমোদিত আধুনিক লেজার", desc:"আন্তর্জাতিকভাবে স্বীকৃত ও সম্পূর্ণ নিরাপদ মেডিকেল গ্রেড প্রযুক্তি।" },
      { icon:"shield", title:"সম্পূর্ণ স্টেরাইল ও স্বাস্থ্যসম্মত", desc:"প্রতিটি চিকিৎসার পূর্বে সরঞ্জাম সম্পূর্ণ জীবাণুমুক্ত (Sterile) করা হয়।" },
      { icon:"hijama", title:"দৃশ্যমান ও স্থায়ী ফলাফল", desc:"মাত্র ১–৩টি সেশনের মাধ্যমেই দৃশ্যমান উন্নতি ও দীর্ঘস্থায়ী সমাধান।" },
      { icon:"support", title:"২৪/৭ ফলোআপ সাপোর্ট", desc:"চিকিৎসা পরবর্তী যেকোনো প্রয়োজনে WhatsApp বা কলে সার্বক্ষণিক ফলোআপ।" }
    ]
  },
  reviews:[
    { text:"আমার মুখে অনেকদিন ধরে আঁচিল ছিল। লেজার ট্রিটমেন্টের পর মাত্র এক সপ্তাহেই পুরোপুরি ভালো হয়ে গেছি। কোনো দাগ বা ব্যথা ছিল না। ডাক্তার সাহেব অনেক ভালো।", name:"রাফিয়া বেগম", location:"ঢাকা", stars:"★★★★★" },
    { text:"হিজামা থেরাপি নিয়ে আমার পিঠের ব্যথা অনেকটাই কমে গেছে। পরিবেশ পরিষ্কার এবং ডাক্তার অনেক দক্ষ। অবশ্যই রেকমেন্ড করব।", name:"করিম সাহেব", location:"চট্টগ্রাম", stars:"★★★★★" },
    { text:"ব্রণের সমস্যায় অনেক কষ্ট পাচ্ছিলাম। এখানে ট্রিটমেন্ট নেওয়ার পর স্কিন অনেক গ্লো করছে এবং গর্তগুলো মিলিয়ে গেছে। মূল্যও সাশ্রয়ী।", name:"নাফিসা আক্তার", location:"সিলেট", stars:"★★★★★" }
  ],
  customTexts: {},
  sectionOrder: [],
  sectionVisibility: {},
  hiddenElements: {
    categories: {},
    servicePhotos: {},
    banners: {},
    aboutFeatures: {},
    reviews: {},
    introHighlight: false,
    mapCard: false
  },
  logoSvgCustom: "",
  chatSettings: {
    autoOpenDelaySec: 5,
    welcomeMessage: "লেজার গ্লো কুইন-এ স্বাগতম! লেজার, স্কিন কেয়ার, হিজামা ও ডাক্তার পরামর্শ নিতে আমরা প্রস্তুত।",
    proactiveMessage: "",
    tawkUrl: "",
    crispId: "",
    tidioScriptOrUrl: "",
    chatwootUrl: "",
    jitsiRoomUrl: "",
    whatsappLink: "",
    messengerLink: "",
    telegramLink: "",
    customChatEmbedUrl: "",
    customWebhookUrl: ""
  }
};
