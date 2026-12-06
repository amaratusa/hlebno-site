(function () {
  "use strict";
  const root = document.querySelector("[data-buyer]");
  if (!root) return;
  const app = root.querySelector("#buyer-app"), feedback = root.querySelector("#buyer-status");
  const heading = root.querySelector(".buyer-heading");
  const requestedSection = () => location.hash==="#checkout" ? "checkout" : "profile";
  const PATTERN='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 63" preserveAspectRatio="none"><defs><pattern id="buyer-loy-wave1" width="48" height="10" patternUnits="userSpaceOnUse"><path d="M0 5C8 1 16 1 24 5S40 9 48 5" fill="none" stroke="#8A7350" stroke-width=".45" stroke-opacity=".38"/></pattern><pattern id="buyer-loy-wave2" width="72" height="16" patternUnits="userSpaceOnUse"><path d="M0 8C12 2 24 14 36 8S60 2 72 8" fill="none" stroke="#9A8060" stroke-width=".4" stroke-opacity=".28"/></pattern></defs><rect width="100%" height="100%" fill="url(#buyer-loy-wave1)"/><rect width="100%" height="100%" fill="url(#buyer-loy-wave2)" opacity=".85"/></svg>';
  const endpoint = "/api/storefront-account/";
  const statuses = {NEW:"Получен",CONFIRMED:"Подтверждён",IN_PRODUCTION:"Готовится",READY:"Готов к выдаче",DELIVERING:"В пути",DONE:"Выполнен",CANCELLED:"Отменён"};
  const cash = new Intl.NumberFormat("ru-RU", {style:"currency",currency:"RUB"});
  let config, section = "profile", activeChallenge = null, signInEmail = "", catalog, quantity = new Map(), pendingOrder = null;
  let busy = false, receipt = null, history = null, historyError = "", catalogError = "";
  const price = (kopecks) => cash.format(kopecks / 100);
  function el(tag, text, props = {}) {
    const node = document.createElement(tag);
    if (text !== null) node.textContent = text;
    for (const [key,value] of Object.entries(props)) {
      if (key === "className") node.className = value;
      else if (typeof value === "boolean") node[key] = value;
      else node.setAttribute(key,String(value));
    }
    return node;
  }
  function a(text,href) { return el("a",text,{href}); }
  function notice(text = "", error=false) {
    feedback.textContent = text;
    feedback.dataset.error = String(error);
  }
  function button(text,handler,ghost=false,props={}) {
    const b = el("button",text,{className:"btn sm"+(ghost ? " ghost":""),type:"button",...props});
    b.addEventListener("click",handler); return b;
  }
  function box(title) {
    const p = el("section",null,{className:"buyer-panel"});
    p.append(el("h2",title));
    return p;
  }
  function form() { return el("form",null,{className:"buyer-form"}); }
  function field(form, text, input) {
    const label = el("label",text);
    label.append(input); form.append(label); return input;
  }
  function actionRow(...children) {
    const row = el("div",null,{className:"buyer-actions"}); row.append(...children); return row;
  }
  async function call(path, data) {
    const init = {method:data === undefined ? "GET" : "POST",cache:"no-store",credentials:"same-origin",
      redirect:"error",signal:AbortSignal.timeout(22000)};
    if (data !== undefined) { init.headers = {"Content-Type":"application/json"}; init.body = JSON.stringify(data); }
    const res = await fetch(endpoint+path,init).catch(() => { throw Error("Не удалось связаться с кабинетом. Повторите позже."); });
    let json;
    try { json = await res.json(); } catch { throw Error("Кабинет пока не подключён."); }
    if (!res.ok || !json || typeof json !== "object") {
      const error = new Error(typeof json?.error === "string" ? json.error : "Не удалось выполнить действие.");
      error.status = res.status;
      throw error;
    }
    return json;
  }
  async function run(work) {
    if (busy) return;
    busy = true; app.setAttribute("aria-busy","true");
    try { await work(); } catch (error) { notice(error.message,true); }
    finally { busy = false; app.removeAttribute("aria-busy"); }
  }
  function documentLink(title, url, versionedPrefix) {
    try {
      const u = new URL(url);
      if (u.protocol !== "https:" || u.username || u.password) return null;
      if (location.hostname === "xlebno.ru") {
        if (u.origin !== location.origin) return null;
        const version = config?.privacyVersion;
        if (typeof version !== "string" || !/^v[1-9][0-9]{0,7}$/.test(version)
            || u.pathname !== "/" + versionedPrefix + "-" + version + ".html" || u.search || u.hash) return null;
      }
      return a(title,u.href);
    } catch { return null; }
  }
  function privacyLink() { return documentLink("Политика обработки персональных данных",config?.privacy,"privacy"); }
  function consentLink() { return documentLink("согласие на обработку персональных данных",config?.consentUrl,"consent"); }
  function unavailable() {
    viewMode(false);
    const p = box("Вход пока недоступен");
    p.append(el("p","Когда подключим кабинет, здесь можно будет войти по почте и оформить заказ."));
    const retry = () => run(boot);
    p.append(actionRow(button("Проверить снова",retry,true),a("К витрине","catalog.html")));
    app.replaceChildren(p);
  }
  function viewMode(loggedIn) {
    const label=document.querySelector("[data-live-drawer-account]");
    if(label)label.textContent=loggedIn?"Кабинет":"Войти";
    root.dataset.mode = loggedIn ? "account" : "login";
    if (heading) heading.hidden = true;
  }
  function welcome() {
    if (!config?.methods?.email || !privacyLink() || (location.hostname === "xlebno.ru" && !consentLink())) return unavailable();
    viewMode(false);
    const f = form(), p = el("section",null,{className:"login buyer-login"});
    p.append(el("h1",activeChallenge ? "Подтвердите почту" : "Вход"),
      el("p",activeChallenge ? "Код для входа в личный кабинет" : "В личный кабинет",{className:"lead"}));
    if (!activeChallenge) {
      const methods=el("div",null,{className:"auth-tabs","aria-label":"Способ входа"});
      methods.append(el("button","По телефону",{type:"button",disabled:true,title:"SMS пока не подключены"}),
        el("button","По почте",{type:"button",className:"on","aria-current":"true"}));
      p.append(methods);
    }
    if (activeChallenge) {
      p.append(el("p","Мы отправили шестизначный код на "+signInEmail+". Он действует 10 минут и подходит только для входа."));
      const input = field(f,"Код из письма",el("input",null,{name:"code",inputmode:"numeric",autocomplete:"one-time-code",pattern:"[0-9]{6}",maxlength:"6",required:true}));
      f.append(actionRow(button("Войти",()=>{},false,{type:"submit"}),button("Другая почта",()=>{activeChallenge=null;notice();welcome();},true)));
      f.addEventListener("submit",event=>{event.preventDefault();run(async()=>{
        notice("Проверяем код…");
        const result=await call("verify",{id:activeChallenge,code:input.value.trim()});
        if (!result.account) throw Error("Вход не подтверждён.");
        config.account = result.account; activeChallenge = null; signInEmail = "";
        clearPrivateState(); section=requestedSection(); notice("Вы вошли в кабинет.");
        render();
        if(section==="checkout") await refreshCatalog(); else await refreshHistory();
        render();scrollToAnchor();
      });});
    } else {

      const input = field(f,"Электронная почта",el("input",null,{type:"email",name:"email",autocomplete:"email",maxlength:"254",required:true}));
      input.value = signInEmail;
      const consent=el("input",null,{type:"checkbox",required:true});
      const label = el("label",null,{className:"buyer-check"});
      const consentDocument=consentLink();
      const terms = el("span",consentDocument ? "Принимаю " : "Согласен с обработкой тестовых данных. ");
      if (consentDocument) terms.append(consentDocument, document.createTextNode("."));
      else terms.append(privacyLink());
      label.append(consent,terms);f.append(label);
      if (consentDocument) {
        const privacy = el("p");
        privacy.append(privacyLink());
        f.append(privacy);
      }
      f.append(actionRow(button("Получить код",()=>{},false,{type:"submit"})));
      f.addEventListener("submit",event=>{event.preventDefault();run(async()=>{
        notice("Отправляем письмо…");
        signInEmail=input.value.trim();
        const r=await call("start",{channel:"email",contact:signInEmail,mode:"login",consent:consent.checked,policyVersion:config.privacyVersion});
        if(typeof r.id !== "string") throw Error("Код отправить не удалось.");
        activeChallenge=r.id;notice("Письмо отправлено. Проверьте входящие и спам.");welcome();
        f.querySelector("input")?.blur();
        app.querySelector('input[name="code"]')?.focus();
      });});
    }
    p.append(f);
    if(!activeChallenge) p.append(el("p","Первый вход? Кабинет создастся автоматически.",{className:"hint buyer-signup-hint"}));
    app.replaceChildren(p);
  }
  function icon(path, className) {
    const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg");
    for (const [key,value] of Object.entries({viewBox:"0 0 24 24",width:"24",height:"24",fill:"none",stroke:"currentColor","stroke-width":"1.75","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true",class:className||""})) svg.setAttribute(key,value);
    const line=document.createElementNS(ns,"path");line.setAttribute("d",path);svg.append(line);return svg;
  }
  function displayAmount(kopecks) {
    if (!Number.isSafeInteger(kopecks)||kopecks<0) return el("b","Сумма уточняется");
    const amount=el("b",new Intl.NumberFormat("ru-RU").format(Math.floor(kopecks/100)));
    amount.append(el("sup",String(kopecks%100).padStart(2,"0")),document.createTextNode(" ₽"));return amount;
  }
  function profileView() {
    const p=el("section",null,{className:"cab buyer-cabinet"}), account=config.account;
    const hour=new Date().getHours(), greeting=hour<6?"Доброй ночи":hour<12?"Доброе утро":hour<18?"Добрый день":"Добрый вечер";
    p.append(el("h1",account.name ? greeting+", "+account.name : greeting,{className:"cab-hello"}));
    const person=el("details",null,{className:"cab-card buyer-person-details"});
    const row=el("summary",null,{className:"cab-person"});
    const identity=el("span",null,{className:"cab-person-txt"});
    identity.append(el("b",account.name||"Профиль"),el("span",account.phone||account.email||""));
    row.append(el("span",(account.name||"Х").slice(0,1).toLocaleUpperCase("ru-RU"),{className:"cab-ava","aria-hidden":"true"}),identity,icon("M9 6l6 6-6 6","cab-chev"));
    const settings=el("div",null,{className:"buyer-profile-actions"});
    if(account.phone&&account.email)settings.append(el("p",account.email));
    const policy=privacyLink();if(policy) settings.append(policy);
    const exit=button("Выйти",()=>run(async()=>{
      notice("Завершаем сеанс…");await call("logout",{});
      config.account=null;signInEmail="";activeChallenge=null;clearPrivateState();notice("Вы вышли.");welcome();
    }),true,{className:"cab-btn-ghost"});
    settings.append(exit);person.append(row,settings);p.append(person);
    const club=el("section",null,{className:"cab-sec",id:"hlebno-club"});
    club.append(el("h2","Хлебно клуб"));
    const tiles=el("div",null,{className:"cab-tiles"});
    for(const [title,desc] of [["Бонусы","Начисление пока недоступно"],["Экономия за год","Статистика пока недоступна"]]){
      const tile=el("div",null,{className:"cab-tile"});tile.append(el("b",title),el("span",desc));tiles.append(tile);
    }
    club.append(tiles);
    if(account.card?.number){
      const card=el("div",null,{className:"cab-club-card"}),face=el("div",null,{className:"loy-card is-myakish"});
      const art=el("span",null,{className:"loy-card-bg","aria-hidden":"true"});
      art.innerHTML=PATTERN;
      const foot=el("span",null,{className:"loy-card-foot"});
      foot.append(el("span",account.name||"Ваша карта",{className:"loy-card-name"}),el("span","•••• "+String(account.card.number).slice(-4),{className:"loy-card-num"}));
      face.append(art,el("span",null,{className:"loy-card-sheen","aria-hidden":"true"}),el("span","ХЛЕБНО",{className:"loy-card-logo"}),el("span","Мякиш",{className:"loy-card-level"}),foot);
      card.append(face,el("p","Начисление и списание бонусов пока не подключены.",{className:"cab-empty"}));club.append(card);
    }
    p.append(club,ordersView());
    return p;
  }
  function syncDrawerCart() {
    const badge=document.querySelector("[data-live-drawer-cart]");
    const count=Array.from(quantity.values()).reduce((a,b)=>a+b,0);
    if(badge) badge.textContent=count ? count+" шт." : "Пусто";
  }
  function clearPrivateState() {
    catalog=null; history=null; catalogError=""; historyError=""; pendingOrder=null; receipt=null; quantity.clear();syncDrawerCart();
  }
  async function refreshCatalog() {
    catalogError="";
    try {
      const result = await call("catalog");
      catalog = {...result,products:Array.isArray(result.products) ? result.products.filter((p) => typeof p.id==="string" && typeof p.name==="string" && Number.isInteger(p.priceKop) && p.priceKop>0) : []};
      const ids = new Set(catalog.products.map(p=>p.id));
      for (const id of quantity.keys()) if (!ids.has(id)) quantity.delete(id);
    } catch (e) { catalog=null; catalogError=e.message; }
  }
  async function refreshHistory() {
    historyError="";
    try { const r=await call("orders"); history=Array.isArray(r.orders) ? r.orders : []; }
    catch(e){ history=null;historyError=e.message; }
  }
  function checkoutView() {
    const p = el("section",null,{className:"buyer-checkout-page"});
    p.append(el("h1","Оформление заказа"));
    if (!catalog) {
      p.append(el("p",catalogError || "Загружаем опубликованные товары…"));
      if(catalogError) p.append(actionRow(button("Обновить каталог",()=>select("checkout",true),true)));
      return p;
    }
    const methodBox=el("div",null,{className:"buyer-pickup cab-card"});
    methodBox.append(el("strong",catalog.outlet ? "Точка выдачи: "+catalog.outlet : "Самовывоз"));
    if (typeof catalog.pickupAddress==="string" && catalog.pickupAddress)
      methodBox.append(el("p","Адрес: "+catalog.pickupAddress));
    if (typeof catalog.pickupHours==="string" && catalog.pickupHours)
      methodBox.append(el("p","Часы выдачи: "+catalog.pickupHours));
    p.append(methodBox);
    if (!catalog.products.length) { p.append(el("p","Точка пока не опубликовала товары для заказа.")); return p; }
    const published=catalog.products;
    const products=el("ul",null,{className:"buyer-items"});
    const total=el("strong",null), ordering=form();
    const contactName=field(ordering,"Имя получателя",el("input",null,{name:"name",autocomplete:"name",maxlength:"120",required:true}));
    contactName.value = config.account.name || "";
    const phone=field(ordering,"Телефон получателя",el("input",null,{name:"phone",type:"tel",autocomplete:"tel",maxlength:"30",placeholder:"+7",required:true}));
    phone.value=config.account.phone || "";
    const saveName = el("input",null,{type:"checkbox"});
    if (!config.account.name) {
      const l = el("label",null,{className:"buyer-check"});
      l.append(saveName,document.createTextNode("Это моё имя. Сохранить в профиле"));
      ordering.append(l);
    }
    const method = el("select",null,{name:"method"}), address = el("input",null,{name:"address",autocomplete:"street-address",maxlength:"500"});
    method.append(el("option","Самовывоз",{value:"pickup"}));
    if (catalog.delivery) {
      method.append(el("option","Запросить доставку",{value:"delivery"}));
      field(ordering,"Получение",method);
      field(ordering,"Адрес доставки",address);address.parentElement.hidden=true;
      method.addEventListener("change",()=>{address.parentElement.hidden=method.value!=="delivery";address.required=method.value==="delivery";});
      ordering.append(el("small","Для доставки пекарня отдельно подтверждает зону и стоимость. Онлайн-оплаты нет."));
    } else {
      ordering.append(el("small","Самовывоз. Онлайн-оплаты нет."),a("Условия самовывоза","/delivery.html#pickup"));
    }
    const submit=button("Отправить заказ",()=>{},false,{type:"submit"});
    const summary=el("aside",null,{className:"sum buyer-checkout-summary"});
    summary.append(el("h2","Итого"),total,submit);
    const body=el("div",null,{className:"checkout buyer-checkout-grid"});
    const detail=el("div",null,{className:"buyer-checkout-detail"});
    const picks=el("section",null,{className:"cab-card buyer-choice"});
    picks.append(el("h2","Корзина"),products);
    ordering.append(summary);
    detail.append(picks,ordering);
    body.append(detail);
    function totalUp() {
      syncDrawerCart();
      let money = 0, lines = 0;
      for (const item of published) {
        const n = quantity.get(item.id) || 0;
        if(n) lines++;
        money += item.priceKop*n;
      }
      total.textContent="Итого: "+price(money);
      submit.disabled=!lines;
    }
    for (const item of published) {
      const li=el("li",null), desc=el("div",null), controls=el("div",null,{className:"buyer-item-controls"});
      const match=Array.isArray(window.HLEBNO_PRODUCTS) && window.HLEBNO_PRODUCTS.find(x=>x.name.trim().toLocaleLowerCase("ru-RU")===item.name.trim().toLocaleLowerCase("ru-RU"));
      if(match && /^img\/bread-collection\/[a-z0-9-]+\.webp$/.test(match.image)) {
        desc.classList.add("buyer-product-with-photo");
        desc.append(el("img",null,{src:match.image,alt:"",loading:"lazy"}));
      }
      const copy=el("div",null);
      copy.append(el("strong",item.name),el("small",price(item.priceKop)));desc.append(copy);
      const value=el("output",String(quantity.get(item.id)||0),{"aria-label":"Количество: "+item.name});
      const min=button("−",()=>update(-1),true,{"aria-label":"Убрать: "+item.name});min.className="";
      const plus=button("+",()=>update(1),true,{"aria-label":"Добавить: "+item.name});plus.className="";
      function update(diff) {
        const previous=quantity.get(item.id)||0,next=Math.max(0,Math.min(10,previous+diff));
        if (next===previous || (previous===0 && quantity.size>=20)) { if(!previous && diff>0) notice("Не более 20 разных товаров в заказе.",true);return; }
        if (next===0) quantity.delete(item.id); else quantity.set(item.id,next);
        value.textContent=String(next); min.disabled=next===0; plus.disabled=next===10; totalUp();
      }
      min.disabled=Number(value.textContent)===0;plus.disabled=Number(value.textContent)===10;
      controls.append(min,value,plus);li.append(desc,controls);products.append(li);
    }
    totalUp();
    ordering.addEventListener("submit",evt=>{
      evt.preventDefault();
      run(async()=>{
        const items = published.filter(p=>quantity.has(p.id)).map(p=>({id:p.id,qty:quantity.get(p.id),priceKop:p.priceKop}));
        if(!items.length)return;
        const payload={method:method.value,name:contactName.value.trim(),phone:phone.value.trim(),items,saveName:saveName.checked};
        if(method.value==="delivery")payload.address=address.value.trim();
        const draft=JSON.stringify(payload);
        // After a timeout, preserve the key for this unchanged shopping attempt.
        if (!pendingOrder || pendingOrder.draft !== draft) pendingOrder={draft,key:crypto.randomUUID()};
        submit.disabled=true;notice("Отправляем заказ…");
        try{
          const result=await call("order",{key:pendingOrder.key,...payload});
          if(!Number.isInteger(result.number) && typeof result.number!=="string") throw Error("Ответ не подтвердил заказ. Проверьте историю перед повтором.");
          receipt=result;pendingOrder=null;quantity.clear();syncDrawerCart();history=null;notice(result.isDelivery?"Запрос доставки передан. Дождитесь подтверждения пекарни.":"Заказ передан пекарне.");
          history=null;section="profile";render();await refreshHistory();render(); location.hash="#orders"; scrollToAnchor();
        } catch(e) {
          if(e.status===409){notice(e.message,true);await refreshCatalog();render();return;}
          if(e.status===401){await boot();return;}
          throw e;
        } finally { totalUp(); }
      });
    });
    p.append(body);
    return p;
  }
  function ordersView() {
    const p=el("section",null,{className:"cab-sec",id:"orders"});p.append(el("h2","Заказы"));
    if(receipt) p.append(el("p",(receipt.isDelivery?"Запрос доставки №":"Заказ №")+receipt.number+" · "+price(receipt.totalKop),{className:"buyer-card-ref"}));
    if(!history) {
      p.append(el("p",historyError||"Загружаем историю…",{className:"cab-empty"}));
      if(historyError)p.append(button("Обновить историю",()=>run(async()=>{await refreshHistory();render();}),true));
    } else if(!history.length) {
      p.append(el("p","Заказов пока нет. Когда оформите, они появятся здесь.",{className:"cab-empty"}),a("В каталог","catalog.html"));
    } else {
      const list=el("div",null,{className:"cab-orders"});
      for(const order of history){
        const article=el("article",null,{className:"cab-order"}), main=el("div",null,{className:"cab-order-main"}), desc=el("div",null,{className:"cab-order-info"});
        const status=Object.hasOwn(statuses,order.status)?statuses[order.status]:"Статус уточняется";
        const glyph=order.status==="DONE"?"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M8 12l3 3 5-5":"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2";
        const time=new Date(order.createdAt), title=el("div",null,{className:"cab-order-top"}), amt=displayAmount(order.totalKop);
        if(Number.isFinite(+time)) amt.prepend(document.createTextNode(new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long"}).format(time)+", "));
        title.append(amt);desc.append(title,el("span",status,{className:"cab-order-meta"}),el("span",(order.isDelivery?"Доставка":"Самовывоз")+" · №"+order.number,{className:"cab-order-addr"}));
        main.append(icon(glyph,"cab-order-ico"),desc);
        const foot=el("div",null,{className:"cab-order-foot"}), stars=el("div",null,{className:"cab-stars buyer-order-stars","aria-label":"Оценка пока недоступна"});
        for(let i=0;i<5;i++){const star=el("span",null,{className:"cab-star","aria-hidden":"true"});star.append(icon("m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1z"));stars.append(star);}
        const repeat=el("button","Повторить",{className:"cab-btn-ghost",type:"button",disabled:true});
        foot.append(stars,repeat,el("small","Оценка и повтор заказа пока недоступны.",{className:"cab-empty buyer-order-unavailable"}));article.append(main,foot);list.append(article);
      }
      p.append(list);
    }
    return p;
  }
  function scrollToAnchor(){if(location.hash==="#orders")document.getElementById("orders")?.scrollIntoView();}
  async function select(next) {
    if(busy)return;
    section=next;notice();render();
    await run(async()=>{if(next==="checkout"){if(!catalog)await refreshCatalog();}else if(!history)await refreshHistory();render();scrollToAnchor();});
  }
  function render() {
    if(!config?.account){welcome();return;}
    viewMode(true);app.replaceChildren(section==="checkout"?checkoutView():profileView());
  }
  async function boot() {
    notice("Проверяем доступность…");
    try { config=await call("session"); if(!config?.account)clearPrivateState(); else {section=requestedSection();notice();render();if(section==="checkout")await refreshCatalog();else await refreshHistory();} notice();render();scrollToAnchor(); }
    catch(e) { config=null; clearPrivateState();unavailable();notice(e.message,true); }
  }
  window.addEventListener("hashchange",()=>{ if(config?.account) select(requestedSection()); });
  run(boot);
})();
