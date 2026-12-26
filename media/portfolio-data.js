/* PHOTOS: put the picture in media/photos/ and add a line. The Photography section shows them as soon as there is one.
   e.g. {src:'photos/wedding-01.jpg', title:'Ceremony', category:'Weddings', alt:'What the picture shows'}
   category: Portraits, Events, Editorial or Weddings */
const PHOTOS = [
];

/* One line per video. To add or swap one:
   id     the long code in the Google Drive link (share it as "Anyone with the link")
   yt     use this instead of id for a YouTube video: the code after v= in its link
   img    a still from the video, saved in /img
   role   what you did on it, e.g. "Directed and shot". Leave it empty and nothing shows. */
const FEATURE = {id:'1hJLqV86rsnOJVdmRIizX6W4EZyCjiqej', title:"Ify's Kitchen with Falz", len:'18:49', img:'falz', role:''};

const FILMS = [
  {yt:'STYl2Q66L48', title:'OPay at 8, episode 4', kind:"On OPay Nigeria's channel, 2026", len:'20:11', img:'opay-4', role:''},
  {id:'1bYqMuHxJjgvzCUA3VLMXivG54At19MrY', title:'Sweet potato and egg stir-fry', kind:"Ify's Kitchen episode", len:'11:04', img:'stirfry', role:''},
  {yt:'FbcgfUV6Qrk', title:'OPay at 8, episode 3', kind:"On OPay Nigeria's channel, 2026", len:'19:40', img:'opay-3', role:''},
  {id:'1m5NhT9hSWuOjV6qRkcOHrACiZpDdxuqc', title:'HELP: first aid and CPR', kind:'Explainer with motion graphics', len:'1:27', img:'help', role:''},
  {id:'1V4iGQ11a_5zhA602yKoiRPvplyo6Kdtm', title:'Game night', kind:'Short spot', len:'0:30', img:'game', role:''},
  {id:'10VboNT-iRyQRGLh20heLJSdz5R4mtp5O', title:'ITSkillsCenter', kind:'Training centre film', len:'8:18', img:'its', role:''},
  {id:'1rjnybbXnnnDT17kx8QYyiV7vVhsuDKuq', title:'On a film set', kind:'Behind the scenes', len:'1:20', img:'bts', role:''},
  {id:'18TAKZROznqeSPyYV8aOxQ86Tb49KY3EJ', title:'A wedding, 2024', kind:'Full-length film', len:'1:22:13', img:'wedding', role:''}
];

const TALL = [
  {id:'1Z9eStX1NYUPDYEhaG2cutdyVM0TduAfc', title:'Office interview', kind:'Talking to camera', len:'0:59', img:'interview-red', role:''},
  {id:'1sba-IOuzrWh0nYHegga_SF856uCKctcG', title:'Lamplight interview', kind:'With cutaway shots', len:'0:45', img:'interview-blue', role:''},
  {id:'1pT-9D0Cv_cCXrHH6ZFx04aeoQRonOPCS', title:'Bookshelf interview', kind:'Talking to camera', len:'1:01', img:'interview-book', role:''},
  {id:'1mQB_mTanhI9o1FiftosMWHR2xqvlVHgG', title:'Conference recap', kind:'Event', len:'1:24', img:'conference', role:''},
  {id:'1hXqeljtXR5p7dAcJQCbLga93RR-dxhwm', title:'Event highlights', kind:'Event', len:'1:35', img:'event', role:''}
];
