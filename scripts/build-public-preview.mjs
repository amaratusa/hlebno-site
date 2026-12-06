import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from "node:fs";
const out="dist";
rmSync(out,{force:true,recursive:true});
mkdirSync(out);
for(const d of ["css","fonts","img","js"])cpSync(d,out+"/"+d,{recursive:true});
if(existsSync("favicon.ico"))cpSync("favicon.ico",out+"/favicon.ico");
const about='<section class="page"><div class="wrap"><h1>О ХЛЕБНО</h1><p class="lead">Хлеб на закваске, фокачча, пироги и фермерская гастрономия.</p><p>Готовим витрину к открытию. Здесь можно познакомиться с ассортиментом.</p></div></section>';
const contact='<section class="page"><div class="wrap"><h1>Контакты</h1><p><a class="btn ghost" href="mailto:info@xlebno.ru">info@xlebno.ru</a></p><p style="margin-top:18px">Адрес точки и график опубликуем перед открытием.</p></div></section>';
const delivery='<section class="page"><div class="wrap"><h1>Доставка и самовывоз</h1><p>Приём онлайн-заказов ещё не открыт. Опубликуем адрес самовывоза и условия доставки перед запуском.</p><p style="margin-top:20px"><a class="btn" href="catalog.html">Смотреть каталог</a></p></div></section>';
const info={"about.html":about,"contacts.html":contact,"delivery.html":delivery};
for(const name of ["index.html","catalog.html","product.html","about.html","contacts.html","delivery.html","404.html","menu.html","home.html"]){
  let html=readFileSync(name,"utf8");
  html=html.replace("</head>",'<link rel="stylesheet" href="css/launch-preview.css">\n</head>');
  if(info[name]) html=html.replace(/<main>[\s\S]*?<\/main>/,"<main>"+info[name]+"</main>");
  html=html.replace(/<p>Пекарня в Санкт-Петербурге\. Открываемся после Нового года\.<\/p>/g,"<p>Хлеб и фермерская гастрономия.</p>")
    .replace(/<p class="demo">Демо-версия:[^<]*<\/p>/g,'<p class="demo">Онлайн-заказы пока не принимаются.</p>')
    .replace(/<a[^>]*\bdata-account(?:\s|=)[^>]*>\s*(Кабинет|Войти)\s*<\/a>/g,"");
  if(name==="index.html")html=html.replace('Смотреть каталог</a></div>','Смотреть каталог</a></div><p class="launch-note">Витрина готовится к открытию. Онлайн-заказы пока недоступны.</p>');
  writeFileSync(out+"/"+name,html);
}
writeFileSync(out+"/css/launch-preview.css",`
/* Preview may be public: hide all mock purchases, account entries and prices. */
.hdr .tools,.drawer-foot,[data-account],.quick,[data-add],.pdp .act,.pdp .price,.pdp .stk,
.pdp .comp,.pdp .story,.pdp .dl,.caption .price,.card .meta,.card .bd {display:none!important}
.launch-note{font-size:13px;color:var(--soft);margin:6px auto 0}
`);
