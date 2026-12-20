/* ===== YAHAN SE SAB BADLO ===== */
window.PORTFOLIO = {
  name: 'AJAY SINGH',

  /* Contact buttons: apni details yahan likho */
  contact: {
    whatsapp:  '919680813548',                       // country code ke saath number, bina + ke
    instagram: 'https://instagram.com/Obhanupratap01',
    email:     'as5939727@gmail.com'
  },

  /* Har video: file = videos folder me MP4. poster = jab tak MP4 na ho tab ka stand-in cover.
     MP4 daalte hi cover us video ke apne frame se ban jata hai aur video isi site me chalta hai. */
  videos: [
    { id: 'makeup',  category: 'Makeup Video',   icon: 'makeup',  file: 'videos/makeup.mp4',      poster: 'videos/makeup.jpg' },
    { id: 'doctor',  category: 'Doctor Video',   icon: 'doctor',  file: 'videos/doctor.mp4',      poster: 'videos/doctor.jpg' },
    { id: 'podcast', category: 'Podcast Video',  icon: 'podcast', file: 'videos/podcast.mp4',     poster: 'videos/podcast.jpg' },
    { id: 'ai',      category: 'AI Plywood Ad',  icon: 'ai',      file: 'videos/ai-plywood.mp4',  poster: 'videos/ai.jpg' },
    { id: 'sweets',  category: 'Sweets Video',   icon: 'sweets',  file: 'videos/sweets.mp4',      poster: 'videos/sweets.jpg' }
  ],

  /* Carousel rows: har row me kaun-kaun si videos (id) aur kis order me */
  rows: [
    ['makeup', 'doctor', 'podcast', 'ai', 'sweets'],
    ['sweets', 'ai', 'podcast', 'doctor', 'makeup']
  ]
};
