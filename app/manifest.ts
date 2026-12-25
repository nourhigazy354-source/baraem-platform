import type {MetadataRoute} from "next";
export default function manifest():MetadataRoute.Manifest{
  return {
    name:"منصة براعم إتقان",
    short_name:"براعم إتقان",
    description:"ألعاب وبطاقات وحفلات لبراعم القرآن ٤–٧",
    id:"/",
    start_url:"/",
    scope:"/",
    display:"standalone",
    dir:"rtl",
    lang:"ar",
    background_color:"#fff8ec",
    theme_color:"#0f766e",
    icons:[
      {src:"/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},
      {src:"/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},
      {src:"/icon-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"},
    ],
  };
}
