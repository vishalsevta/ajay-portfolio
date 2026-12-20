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
    { id: 'makeup',  category: 'Makeup Video',   icon: 'makeup',  file: 'makeup.mp4',      poster: 'makeup.jpg' },
    { id: 'doctor',  category: 'Doctor Video',   icon: 'doctor',  file: 'doctor.mp4', instagram: 'DfPMVu4kiuD',      poster: 'doctor.jpg' },
    { id: 'podcast', category: 'Podcast Video',  icon: 'podcast', file: 'podcast.mp4', instagram: 'DhIBFG3I1q3',     poster: 'podcast.jpg' },
    { id: 'ai',      category: 'AI Plywood Ad',  icon: 'ai',      file: 'ai-plywood.mp4', instagram: 'DerPnJtgg54',  poster: 'ai.jpg' },
    { id: 'sweets',  category: 'Sweets Video',   icon: 'sweets',  file: 'sweets.mp4', instagram: 'DcjR4PYlXBS',      poster: 'sweets.jpg' }
  ],

  /* Carousel rows: har row me kaun-kaun si videos (id) aur kis order me */
  rows: [
    ['makeup', 'doctor', 'podcast'],
    ['ai', 'sweets']
  ]
};
