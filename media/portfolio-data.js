/* PHOTOS: put the picture in media/photos/ and add a line. The Photography section shows them as soon as there is one.
   e.g. {src:'photos/wedding-01.jpg', title:'Ceremony', category:'Weddings', alt:'What the picture shows'}
   category: Portraits, Events, Editorial or Weddings */
const PHOTOS = [
];

/* One line per video. To add or swap one:
   id     the long code in the Google Drive link (share it as "Anyone with the link")
   yt     use this instead of id for a YouTube video: the code after v= in its link
   img    a still from the video, saved in /img
   role   what you did on it, e.g. "Directed and shot". Leave it empty and nothing shows.
   fr, pt the title and the line under it in French and Portuguese. Without them the English shows. */
const FEATURE = {id:'1hJLqV86rsnOJVdmRIizX6W4EZyCjiqej', title:"Ify's Kitchen with Falz", len:'18:49', img:'falz', role:'',
   fr:["Ify's Kitchen avec Falz"], pt:["Ify's Kitchen com Falz"]};

const FILMS = [
  {yt:'STYl2Q66L48', title:'OPay at 8, episode 4', kind:"On OPay Nigeria's channel, 2026", len:'20:11', img:'opay-4', role:'',
   fr:["OPay at 8, épisode 4", "Sur la chaîne d'OPay Nigeria, 2026"], pt:["OPay at 8, episódio 4", "No canal da OPay Nigeria, 2026"]},
  {id:'1bYqMuHxJjgvzCUA3VLMXivG54At19MrY', title:'Sweet potato and egg stir-fry', kind:"Ify's Kitchen episode", len:'11:04', img:'stirfry', role:'',
   fr:["Sauté de patate douce aux œufs", "Épisode d'Ify's Kitchen"], pt:["Salteado de batata-doce e ovo", "Episódio de Ify's Kitchen"]},
  {yt:'FbcgfUV6Qrk', title:'OPay at 8, episode 3', kind:"On OPay Nigeria's channel, 2026", len:'19:40', img:'opay-3', role:'',
   fr:["OPay at 8, épisode 3", "Sur la chaîne d'OPay Nigeria, 2026"], pt:["OPay at 8, episódio 3", "No canal da OPay Nigeria, 2026"]},
  {id:'1m5NhT9hSWuOjV6qRkcOHrACiZpDdxuqc', title:'HELP: first aid and CPR', kind:'Explainer with motion graphics', len:'1:27', img:'help', role:'',
   fr:["HELP\u00a0: premiers secours et RCP", "Vidéo explicative en motion design"], pt:["HELP: primeiros socorros e RCP", "Vídeo explicativo com animação gráfica"]},
  {id:'1V4iGQ11a_5zhA602yKoiRPvplyo6Kdtm', title:'Game night', kind:'Short spot', len:'0:30', img:'game', role:'',
   fr:["Soirée jeux", "Spot court"], pt:["Noite de jogos", "Spot curto"]},
  {id:'10VboNT-iRyQRGLh20heLJSdz5R4mtp5O', title:'ITSkillsCenter', kind:'Training centre video', len:'8:18', img:'its', role:'',
   fr:["ITSkillsCenter", "Présentation d'un centre de formation"], pt:["ITSkillsCenter", "Vídeo de um centro de formação"]},
  {id:'1rjnybbXnnnDT17kx8QYyiV7vVhsuDKuq', title:'On a film set', kind:'Behind the scenes', len:'1:20', img:'bts', role:'',
   fr:["Sur un plateau de tournage", "Coulisses"], pt:["Num local de filmagens", "Bastidores"]},
  {id:'18TAKZROznqeSPyYV8aOxQ86Tb49KY3EJ', title:'A wedding, 2024', kind:'Full-length video', len:'1:22:13', img:'wedding', role:'',
   fr:["Un mariage, 2024", "Version intégrale"], pt:["Um casamento, 2024", "Versão integral"]}
];

const TALL = [
  {id:'1Z9eStX1NYUPDYEhaG2cutdyVM0TduAfc', title:'Office interview', kind:'Talking to camera', len:'0:59', img:'interview-red', role:'',
   fr:["Interview au bureau", "Face caméra"], pt:["Entrevista no escritório", "A falar para a câmara"]},
  {id:'1sba-IOuzrWh0nYHegga_SF856uCKctcG', title:'Lamplight interview', kind:'With cutaway shots', len:'0:45', img:'interview-blue', role:'',
   fr:["Interview à la lampe", "Avec plans de coupe"], pt:["Entrevista à luz do candeeiro", "Com planos de corte"]},
  {id:'1pT-9D0Cv_cCXrHH6ZFx04aeoQRonOPCS', title:'Bookshelf interview', kind:'Talking to camera', len:'1:01', img:'interview-book', role:'',
   fr:["Interview devant la bibliothèque", "Face caméra"], pt:["Entrevista junto à estante", "A falar para a câmara"]},
  {id:'1mQB_mTanhI9o1FiftosMWHR2xqvlVHgG', title:'Conference recap', kind:'Event', len:'1:24', img:'conference', role:'',
   fr:["Retour sur une conférence", "Événement"], pt:["Resumo de uma conferência", "Evento"]},
  {id:'1hXqeljtXR5p7dAcJQCbLga93RR-dxhwm', title:'Event highlights', kind:'Event', len:'1:35', img:'event', role:'',
   fr:["Temps forts d'un événement", "Événement"], pt:["Melhores momentos de um evento", "Evento"]}
];
