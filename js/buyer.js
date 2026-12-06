(function () {
  "use strict";
  const root = document.querySelector("[data-buyer]");
  if (!root) return;
  const app = root.querySelector("#buyer-app"), feedback = root.querySelector("#buyer-status");
  const heading = root.querySelector(".buyer-heading");
  const requestedSection = () => location.hash==="#checkout" ? "checkout" : "profile";
  const endpoint = "/api/storefront-account/";
  const statuses = {NEW:"Получен",CONFIRMED:"Подтверждён",IN_PRODUCTION:"Готовится",READY:"Готов к выдаче",DELIVERING:"В пути",DONE:"Выполнен",CANCELLED:"Отменён"};
  const cash = new Intl.NumberFormat("ru-RU", {style:"currency",currency:"RUB"});
  const date = new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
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
        if(section==="checkout") await refreshCatalog();
        render();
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
  function profileView() {
    const p = el("section",null,{className:"cab buyer-cabinet"}), account=config.account;
    p.append(el("h1",account.name ? "Привет, "+account.name : "Личный кабинет",{className:"cab-hello"}));
    const person=el("div",null,{className:"cab-card cab-person"});
    const identity=el("span",null,{className:"cab-person-txt"});
    identity.append(el("b",account.name || "Профиль"),el("span",account.email || ""));
    person.append(el("span",(account.name || "Х").slice(0,1).toLocaleUpperCase("ru-RU"),{className:"cab-ava","aria-hidden":"true"}),identity);
    p.append(person);
    if(account.card?.number){
      const club=el("section",null,{className:"cab-sec"});
      club.append(el("h2","Хлебно клуб"));
      const card=el("div",null,{className:"cab-club-card"});
      const face=el("div",null,{className:"buyer-club-card"});
      face.append(el("strong","ХЛЕБНО"),el("span","Карта «Мякиш»"),el("small",account.card.number));
      card.append(face,el("p","Начисление и списание бонусов пока не подключены.",{className:"cab-empty"}));
      club.append(card);p.append(club);
    }
    const policy=privacyLink(); if(policy)p.append(policy);
    const exit=button("Выйти",()=>run(async()=>{
      notice("Завершаем сеанс…"); await call("logout",{});
      config.account=null;signInEmail="";activeChallenge=null;clearPrivateState();notice("Вы вышли.");welcome();
    }),true);
    exit.className="cab-btn-ghost";
    const actions=el("div",null,{className:"buyer-profile-actions"});actions.append(exit);p.append(actions);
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
          section="orders";render();await refreshHistory();render();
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
    const p=el("section",null,{className:"cab buyer-orders-page"});p.append(el("h1","Мои заказы",{className:"cab-hello"}));
    if (receipt) {
      const msg=receipt.isDelivery?"Запрос доставки №":"Заказ №";
      p.append(el("p",msg+receipt.number+" · "+price(receipt.totalKop),{className:"buyer-card-ref"}));
    }
    if(!history){
      p.append(el("p",historyError||"Загружаем историю…"));
      if(historyError)p.append(actionRow(button("Обновить историю",()=>select("orders",true),true)));
    }else if(!history.length)p.append(el("p","У вас пока нет заказов через сайт."));
    else{
      const list = el("ul",null,{className:"buyer-history cab-orders"});
      for(const o of history){
        const li=el("li",null,{className:"cab-order"}),desc=el("div",null),time=new Date(o.createdAt);
        const status=Object.hasOwn(statuses,o.status)?statuses[o.status]:"Статус уточняется";
        desc.append(el("strong","№"+o.number+" · "+(o.isDelivery?"Доставка":"Самовывоз")),el("small",status+(Number.isFinite(+time)?" · "+date.format(time):"")));
        li.append(desc,el("strong",price(o.totalKop))); list.append(li);
      }
      p.append(list,actionRow(button("Обновить историю",()=>select("orders",true),true)));
    }
    return p;
  }
  function select(next,force=false) {
    if(busy)return;
    section=next;notice();render();
    if(next==="checkout"&&(!catalog||force))run(async()=>{await refreshCatalog();render();});
    if(next==="orders"&&(!history||force))run(async()=>{await refreshHistory();render();});
  }
  function render() {
    if(!config?.account){welcome();return;}
    viewMode(true);
    const tabs=el("nav",null,{className:"buyer-tabs","aria-label":"Разделы кабинета"});
    for (const [code,label] of [["profile","Профиль"],["checkout","Новый заказ"],["orders","Мои заказы"]])
      tabs.append(button(label,()=>select(code),true,{"aria-pressed":String(section===code)}));
    app.replaceChildren(tabs,section==="profile"?profileView():section==="checkout"?checkoutView():ordersView());
  }
  async function boot() {
    notice("Проверяем доступность…");
    try { config=await call("session"); if(!config?.account)clearPrivateState(); else { section=requestedSection(); if(section==="checkout")await refreshCatalog(); } notice();render(); }
    catch(e) { config=null; clearPrivateState();unavailable();notice(e.message,true); }
  }
  window.addEventListener("hashchange",()=>{ if(config?.account) select(requestedSection()); });
  run(boot);
})();
