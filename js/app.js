/* Just Keyboard UI controller */
(function(){
  "use strict";
  const products=window.PRODUCTS||[];
  const $=(s,c=document)=>c.querySelector(s);
  const $$=(s,c=document)=>Array.from(c.querySelectorAll(s));
  const money=n=>"$"+n.toFixed(2);
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  const storage={get(key,fallback){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback;}catch(e){return fallback;}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}}};
  const state={category:"",layout:"",switchType:"",connection:"",brand:"",maxPrice:500,search:"",sort:"newest",wishlist:storage.get("justKeyboard.wishlist",[]),promo:null};
  if(!Array.isArray(state.wishlist)) state.wishlist=[];

  function keyboardArt(p){
    const colors={violet:"#9f67ff",green:"#55d6a6",cyan:"#58d8ff",blue:"#5a7cff",red:"#ff6b85",amber:"#ffb45e",purple:"#bd78ff",lime:"#b6df62",pink:"#ff83b5"};
    const c=colors[p.image]||colors.violet;
    return `<svg class="keyboard-art" viewBox="0 0 260 150" role="img" aria-label="${escapeHtml(p.name)} keyboard illustration"><defs><linearGradient id="g${p.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="#17131f"/></linearGradient></defs><rect x="8" y="12" width="244" height="126" rx="14" fill="#17131f" stroke="${c}" stroke-opacity=".45"/><rect x="17" y="21" width="226" height="108" rx="9" fill="url(#g${p.id})" opacity=".22"/>${[0,1,2,3].map(r=>[0,1,2,3,4,5,6,7,8,9,10,11].map(k=>`<rect x="${19+k*18.2}" y="${28+r*22}" width="${k===11?14:15}" height="17" rx="3" fill="${c}" opacity="${.35+(k+r)%4*.12}"/>`).join("")).join("")}<rect x="55" y="118" width="150" height="9" rx="4" fill="${c}" opacity=".65"/></svg>`;
  }

  function toast(message,type=""){
    const el=document.createElement("div");
    el.className="toast "+type;
    el.textContent=message;
    $("#toasts").append(el);
    setTimeout(()=>el.remove(),2800);
  }

  function renderHeroKeyboard(){
    const keys=["ESC","1","2","3","4","5","6","7","8","9","0","DEL","TAB","Q","W","E","R","T","Y","U","I","O","P","⌫","CTRL","A","S","D","F","G","H","J","K","L",";","ENTER","SHIFT","Z","X","C","V","B","N","M",",",".","/", "SHIFT","FN","ALT","SPACE","ALT","←","↓","→"];
    $("#hero-keyboard").innerHTML=keys.map((k,i)=>`<button class="hero-key ${k==="SPACE"||k==="SHIFT"||k==="ENTER"?"wide":""}" style="animation-delay:-${(i*.08).toFixed(2)}s" data-key="${escapeHtml(k)}" aria-label="${escapeHtml(k)} key">${k==="SPACE"?"":escapeHtml(k)}</button>`).join("");
  }

  function setupTyping(){
    const input=$("#typing-input");
    const keys=$$(".hero-key");
    let start=0;
    input.addEventListener("input",()=>{
      const now=performance.now();
      if(!start) start=now;
      const char=input.value.slice(-1).toUpperCase();
      const match=keys.find(k=>k.dataset.key===char|| (char===" "&&k.dataset.key==="SPACE"));
      if(match){match.classList.add("active");setTimeout(()=>match.classList.remove("active"),180);}
      const minutes=Math.max((now-start)/60000,.01);
      const words=input.value.trim()?input.value.trim().split(/\s+/).length:0;
      $("#wpm").textContent=Math.round(words/minutes)+" WPM";
      $("#typing-message").textContent=input.value?"Keep going — your rhythm is live.":"Your keys light up as you type.";
    });
  }

  function filtered(){
    let list=products.filter(p=>
      (!state.category||p.category===state.category)&&
      (!state.layout||p.layout===state.layout)&&
      (!state.switchType||p.switchType===state.switchType)&&
      (!state.connection||p.connection===state.connection)&&
      (!state.brand||p.brand===state.brand)&&
      p.price<=state.maxPrice&&
      (!state.search||`${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(state.search))
    );
    if(state.sort==="price-low") list.sort((a,b)=>a.price-b.price);
    else if(state.sort==="price-high") list.sort((a,b)=>b.price-a.price);
    else if(state.sort==="rating") list.sort((a,b)=>b.rating-a.rating);
    else if(state.sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
    else list=[...list].reverse();
    return list;
  }

  function card(p){
    const saved=state.wishlist.includes(p.id);
    const stars="★".repeat(Math.round(p.rating))+"☆".repeat(5-Math.round(p.rating));
    return `<article class="product-card" data-id="${p.id}">
      <div class="product-image">${keyboardArt(p)}<button class="wish-btn ${saved?"saved":""}" data-action="wish" aria-label="${saved?"Remove":"Add"} ${escapeHtml(p.name)} ${saved?"from":"to"} wishlist" aria-pressed="${saved}">${saved?"♥":"♡"}</button></div>
      <div class="card-body"><span class="card-brand">${escapeHtml(p.brand)}</span><h3>${escapeHtml(p.name)}</h3><div class="badges"><span class="badge">${escapeHtml(p.layout)}</span><span class="badge">${escapeHtml(p.switchType)}</span><span class="badge">${escapeHtml(p.connection)}</span></div><div class="rating" aria-label="${p.rating} out of 5">${stars} <span>${p.rating}</span></div><div class="card-bottom"><span class="price">${money(p.price)}</span><span class="stock ${p.stock<6?"low":""}">${p.stock?`${p.stock} in stock`:"Out of stock"}</span></div><div class="card-actions"><button class="btn primary" data-action="add" ${p.stock?"":"disabled"}>${p.stock?"Add to Basket":"Out of stock"}</button><button class="btn secondary" data-action="quick">Quick View</button></div></div>
    </article>`;
  }

  function renderProducts(){
    const list=filtered();
    $("#product-grid").innerHTML=list.map(card).join("");
    $("#no-results").hidden=list.length>0;
    $("#result-count").textContent=`${list.length} keyboard${list.length===1?"":"s"} found`;
    $("#wishlist-count").textContent=`♡ ${state.wishlist.length} saved`;
  }

  function setupFilters(){
    const map={category:"#filter-category",layout:"#filter-layout",switchType:"#filter-switch",connection:"#filter-connection",brand:"#filter-brand"};
    Object.entries(map).forEach(([key,sel])=>$(sel).addEventListener("change",e=>{state[key]=e.target.value;renderProducts();}));
    $("#search").addEventListener("input",e=>{state.search=e.target.value.trim().toLowerCase();renderProducts();});
    $("#filter-price").addEventListener("input",e=>{state.maxPrice=Number(e.target.value);$("#price-output").textContent=money(state.maxPrice);renderProducts();});
    $("#sort").addEventListener("change",e=>{state.sort=e.target.value;renderProducts();});
    $("#clear-filters").addEventListener("click",clearFilters);
    $("#no-results-clear").addEventListener("click",clearFilters);
  }
  function clearFilters(){
    Object.assign(state,{category:"",layout:"",switchType:"",connection:"",brand:"",maxPrice:500,search:""});
    ["#filter-category","#filter-layout","#filter-switch","#filter-connection","#filter-brand"].forEach(s=>$(s).value="");
    $("#search").value="";$("#filter-price").value=500;$("#price-output").textContent="$500";
    renderProducts();
  }

  function openQuick(p){
    $("#quick-view-content").innerHTML=`<div class="quick-layout"><div class="product-image">${keyboardArt(p)}</div><div><span class="card-brand">${escapeHtml(p.brand)}</span><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.shortDescription)}</p><div class="badges"><span class="badge">${escapeHtml(p.layout)}</span><span class="badge">${escapeHtml(p.switchType)}</span><span class="badge">${escapeHtml(p.connection)}</span></div><ul class="spec-list">${p.keySpecs.map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul><p class="price">${money(p.price)}</p><div class="quick-buy"><label>Qty <input id="quick-qty" type="number" min="1" max="${p.stock}" value="1"></label><button class="btn primary" id="quick-add" ${p.stock?"":"disabled"}>${p.stock?"Add to Basket":"Out of stock"}</button></div></div></div>`;
    $("#quick-add").addEventListener("click",()=>{
      const qty=Math.max(1,Math.min(p.stock,Number($("#quick-qty").value)||1));
      addItem(p,qty);
      $("#quick-view").close();
    });
    $("#quick-view").showModal();
  }

  function addItem(p,qty=1){
    const result=window.CartStore.add(p.id,qty,p.stock);
    if(!result.ok){toast("Stock limit reached.", "error");return;}
    toast(`${p.name} added to basket.`);
  }

  function setupProductEvents(){
    $("#product-grid").addEventListener("click",e=>{
      const btn=e.target.closest("[data-action]");
      if(!btn) return;
      const cardEl=btn.closest(".product-card");
      const p=products.find(x=>x.id===cardEl.dataset.id);
      if(!p) return;
      if(btn.dataset.action==="wish"){
        const index=state.wishlist.indexOf(p.id);
        if(index>=0) state.wishlist.splice(index,1); else state.wishlist.push(p.id);
        storage.set("justKeyboard.wishlist",state.wishlist);
        renderProducts();
      }else if(btn.dataset.action==="add") addItem(p);
      else if(btn.dataset.action==="quick") openQuick(p);
    });
  }

  function openBasket(){
    $("#overlay").hidden=false;
    $("#basket-drawer").classList.add("open");
    $("#basket-drawer").setAttribute("aria-hidden","false");
    document.body.classList.add("no-scroll");
    $("#close-basket").focus();
  }
  function closeBasket(){
    $("#basket-drawer").classList.remove("open");
    $("#basket-drawer").setAttribute("aria-hidden","true");
    $("#overlay").hidden=true;
    document.body.classList.remove("no-scroll");
  }

  function renderBasket(){
    const cart=window.CartStore.getItems();
    const full=cart.map(x=>({product:products.find(p=>p.id===x.id),quantity:x.quantity})).filter(x=>x.product);
    $(".cart-count").textContent=window.CartStore.count();
    $(".cart-count").classList.remove("bump");requestAnimationFrame(()=>$(".cart-count").classList.add("bump"));
    if(!full.length){
      $("#basket-items").innerHTML=`<div class="basket-empty"><h3>Your basket is empty</h3><p>Every great typing day starts with a great keyboard.</p><button class="btn primary" id="continue-shopping">Continue Shopping</button></div>`;
      $("#continue-shopping").addEventListener("click",()=>{closeBasket();location.hash="#shop";});
    }else{
      $("#basket-items").innerHTML=full.map(({product:p,quantity:q})=>`<div class="basket-item" data-id="${p.id}"><div class="basket-item-art">${keyboardArt(p)}</div><div><h4>${escapeHtml(p.name)}</h4><p>${money(p.price)} each</p><div class="quantity"><button data-qty="-1" aria-label="Decrease quantity">−</button><span>${q}</span><button data-qty="1" aria-label="Increase quantity">+</button></div><button class="remove-btn" data-remove>Remove</button></div><strong>${money(p.price*q)}</strong></div>`).join("");
    }
    const subtotal=full.reduce((sum,x)=>sum+x.product.price*x.quantity,0);
    const discount=state.promo==="JUST10"?subtotal*.1:state.promo==="TYPE20"?subtotal*.2:0;
    const taxable=subtotal-discount;
    const tax=taxable*.0825;
    const shipping=subtotal===0||subtotal>=100?0:12;
    const total=taxable+tax+shipping;
    $("#subtotal").textContent=money(subtotal);$("#tax").textContent=money(tax);$("#shipping").textContent=shipping?"$12.00":"FREE";$("#total").textContent=money(total);
    $("#discount-row").hidden=!discount;$("#discount").textContent="-"+money(discount);
    $("#shipping-label").textContent=subtotal>=100?"Free shipping unlocked":`${money(Math.max(0,100-subtotal))} to free shipping`;
    $("#shipping-bar").style.width=Math.min(100,subtotal)+"%";
    $("#checkout-button").disabled=!full.length;
  }

  function setupBasket(){
    $$(".basket-trigger").forEach(b=>b.addEventListener("click",openBasket));
    $("#close-basket").addEventListener("click",closeBasket);
    $("#overlay").addEventListener("click",closeBasket);
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#basket-drawer").classList.contains("open"))closeBasket();});
    $("#basket-items").addEventListener("click",e=>{
      const item=e.target.closest(".basket-item");
      if(!item)return;
      const p=products.find(x=>x.id===item.dataset.id);
      if(e.target.closest("[data-remove]")){window.CartStore.remove(p.id);toast(`${p.name} removed.`);}
      else if(e.target.closest("[data-qty]")){
        const delta=Number(e.target.closest("[data-qty]").dataset.qty);
        const current=window.CartStore.getItems().find(x=>x.id===p.id);
        const result=window.CartStore.setQuantity(p.id,current.quantity+delta,p.stock);
        if(result.limit)toast("Stock limit reached.","error");
      }
    });
    $("#clear-basket").addEventListener("click",()=>{window.CartStore.clear();toast("Basket cleared.");});
    $("#promo-form").addEventListener("submit",e=>{
      e.preventDefault();
      const code=$("#promo-code").value.trim().toUpperCase();
      if(code==="JUST10"||code==="TYPE20"){state.promo=code;$("#promo-message").textContent=`${code} applied.`;$("#promo-message").style.color="var(--success)";renderBasket();}
      else{$("#promo-message").textContent="That code is not valid.";$("#promo-message").style.color="var(--danger)";}
    });
    window.CartStore.subscribe(renderBasket);
  }

  function checkoutSummary(){
    const full=window.CartStore.getItems().map(x=>({p:products.find(p=>p.id===x.id),q:x.quantity})).filter(x=>x.p);
    const subtotal=full.reduce((s,x)=>s+x.p.price*x.q,0);
    const discount=state.promo==="JUST10"?subtotal*.1:state.promo==="TYPE20"?subtotal*.2:0;
    const tax=(subtotal-discount)*.0825;
    const shipping=subtotal>=100||!subtotal?0:12;
    return {full,subtotal,discount,tax,shipping,total:subtotal-discount+tax+shipping};
  }
  function openCheckout(){
    if(!window.CartStore.count())return;
    const s=checkoutSummary();
    $("#checkout-content").innerHTML=`<div class="checkout-layout"><p class="eyebrow">Secure checkout</p><h2>Complete your order</h2><div class="checkout-grid"><form id="checkout-form" novalidate><label>Full name<input name="name" required minlength="2"></label><label>Email<input name="email" type="email" required></label><label>Shipping address<textarea name="address" required minlength="8"></textarea></label><button class="btn primary" type="submit">Place order</button></form><aside class="order-summary"><h3>Order summary</h3>${s.full.map(x=>`<p><span>${escapeHtml(x.p.name)} × ${x.q}</span><strong>${money(x.p.price*x.q)}</strong></p>`).join("")}<p><span>Tax</span><strong>${money(s.tax)}</strong></p><p><span>Shipping</span><strong>${s.shipping?money(s.shipping):"FREE"}</strong></p><p><span>Total</span><strong>${money(s.total)}</strong></p></aside></div></div>`;
    $("#checkout-form").addEventListener("submit",e=>{
      e.preventDefault();
      const form=e.currentTarget;
      if(!form.reportValidity())return;
      const order="JK-"+Math.random().toString(36).slice(2,8).toUpperCase();
      $("#checkout-content").innerHTML=`<div class="success-state"><p class="eyebrow">Order confirmed</p><h2>Thank you for typing with us.</h2><p>Your order number is</p><strong>${order}</strong><p>A confirmation was prepared for ${escapeHtml(new FormData(form).get("email"))}.</p><button class="btn primary" id="order-done">Done</button></div>`;
      window.CartStore.clear();state.promo=null;$("#promo-code").value="";$("#promo-message").textContent="";
      $("#order-done").addEventListener("click",()=>{$("#checkout-modal").close();closeBasket();});
    });
    $("#checkout-modal").showModal();
  }

  function setupForms(){
    $("#newsletter-form").addEventListener("submit",e=>{
      e.preventDefault();const form=e.currentTarget,input=$("#newsletter-email"),msg=$(".form-message",form);
      if(!form.reportValidity()){msg.textContent="Please enter a valid email.";msg.className="form-message error";return;}
      msg.textContent="Welcome to the keystroke — check your inbox.";msg.className="form-message";input.value="";
    });
    $("#contact-form").addEventListener("submit",e=>{
      e.preventDefault();const form=e.currentTarget,msg=$(".form-message",form);
      if(!form.reportValidity()){msg.textContent="Please complete every field.";msg.className="form-message error";return;}
      msg.textContent="Message sent. We’ll reply within one business day.";msg.className="form-message";form.reset();
    });
  }

  const reviews=[
    {quote:"The G Pro X TKL feels like an extension of my hands. Fast, precise, and somehow still comfortable after hours.",name:"Maya Chen · Competitive gamer"},
    {quote:"The switch guide made choosing effortless. My Q1 Pro is exactly the tactile rhythm I was looking for.",name:"Jon Bell · Writer"},
    {quote:"Beautifully curated, no noise, and checkout was genuinely simple. This is how keyboard shopping should feel.",name:"Sam Rivera · Designer"}
  ];
  let review=0;
  function renderReview(){
    const r=reviews[review];$("#testimonial").innerHTML=`<blockquote>“${r.quote}”</blockquote><cite>${r.name}</cite>`;
    $("#review-dots").innerHTML=reviews.map((_,i)=>`<button class="dot ${i===review?"active":""}" data-review="${i}" aria-label="Show review ${i+1}" ${i===review?'aria-current="true"':""}></button>`).join("");
  }

  function setupSwitches(){
    const data={
      Linear:{title:"Smooth and fast",copy:"A clean, uninterrupted press with no tactile bump. Ideal for rapid gaming and light, fluid typing.",feel:"Fast",sound:"Quiet",force:"Light"},
      Tactile:{title:"A clear checkpoint",copy:"A noticeable bump at actuation confirms each key without a loud click. The all-round favorite.",feel:"Balanced",sound:"Soft",force:"Medium"},
      Clicky:{title:"Audible feedback",copy:"A crisp tactile bump and an audible click. Satisfying, expressive and impossible to ignore.",feel:"Distinct",sound:"Loud",force:"Firm"}
    };
    function show(type){
      const d=data[type];$("#switch-card").innerHTML=`<div><p class="eyebrow">${type} switch</p><h3>${d.title}</h3><p>${d.copy}</p></div><div class="switch-meter"><div><span>Feel</span><span class="meter"><i style="width:${type==="Linear"?35:type==="Tactile"?65:92}%"></i></span></div><div><span>Sound</span><span class="meter"><i style="width:${type==="Linear"?30:type==="Tactile"?55:95}%"></i></span></div><div><span>Force</span><span class="meter"><i style="width:${type==="Linear"?35:type==="Tactile"?65:85}%"></i></span></div><p>${d.feel} · ${d.sound} · ${d.force}</p></div>`;
    }
    $$(".switch-tab").forEach(t=>t.addEventListener("click",()=>{$$(".switch-tab").forEach(x=>{x.classList.remove("active");x.setAttribute("aria-selected","false");});t.classList.add("active");t.setAttribute("aria-selected","true");show(t.dataset.switch);}));
    show("Linear");
  }

  function setupTheme(){
    const saved=storage.get("justKeyboard.theme","dark");
    document.documentElement.dataset.theme=saved==="light"?"light":"dark";
    function update(){const light=document.documentElement.dataset.theme==="light";$("#theme-toggle").setAttribute("aria-label",light?"Switch to dark theme":"Switch to light theme");}
    update();
    $("#theme-toggle").addEventListener("click",()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";storage.set("justKeyboard.theme",document.documentElement.dataset.theme);update();});
  }

  function setupDialogs(){
    $$(".modal-close").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
    $$("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close();}));
  }

  function init(){
    renderHeroKeyboard();setupTyping();setupTheme();
    const brands=[...new Set(products.map(p=>p.brand))].sort();
    $("#filter-brand").insertAdjacentHTML("beforeend",brands.map(b=>`<option>${escapeHtml(b)}</option>`).join(""));
    setupFilters();setupProductEvents();renderProducts();
    setupBasket();renderBasket();
    setupForms();setupSwitches();setupDialogs();
    $("#checkout-button").addEventListener("click",openCheckout);
    $("#header-search").addEventListener("click",()=>{$("#search").focus();$("#shop").scrollIntoView();});
    $("#typing-focus").addEventListener("click",()=>{$("#typing-input").focus();$("#typing-input").scrollIntoView({block:"center"});});
    $("#review-prev").addEventListener("click",()=>{review=(review-1+reviews.length)%reviews.length;renderReview();});
    $("#review-next").addEventListener("click",()=>{review=(review+1)%reviews.length;renderReview();});
    $("#review-dots").addEventListener("click",e=>{const d=e.target.closest("[data-review]");if(d){review=Number(d.dataset.review);renderReview();}});
    renderReview();$("#year").textContent=new Date().getFullYear();
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}),{threshold:.12});
    $$(".reveal").forEach(el=>observer.observe(el));
  }
  document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init):init();
})();
