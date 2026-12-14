/* Basket state with persistence and cross-tab synchronization. */
(function(){
  "use strict";
  const KEY="justKeyboard.cart.v1";
  const listeners=new Set();
  let items=load();

  function load(){
    try{
      const raw=localStorage.getItem(KEY);
      if(!raw) return [];
      const parsed=JSON.parse(raw);
      return Array.isArray(parsed)?parsed.filter(x=>x&&typeof x.id==="string"&&Number.isInteger(x.quantity)&&x.quantity>0):[];
    }catch(error){
      return [];
    }
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(items));}catch(error){/* Storage may be unavailable. */}
  }
  function emit(){
    listeners.forEach(fn=>fn(items));
  }
  function setItems(next){
    items=next;
    save();
    emit();
  }
  window.CartStore={
    getItems(){return items.map(x=>({...x}));},
    count(){return items.reduce((sum,x)=>sum+x.quantity,0);},
    subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);},
    add(id,quantity=1,max=99){
      const existing=items.find(x=>x.id===id);
      const current=existing?existing.quantity:0;
      const next=Math.min(max,current+Math.max(1,quantity));
      if(next===current) return {ok:false,limit:true};
      setItems(existing?items.map(x=>x.id===id?{...x,quantity:next}:x):[...items,{id,quantity:next}]);
      return {ok:true,quantity:next};
    },
    setQuantity(id,quantity,max=99){
      const next=Math.max(1,Math.min(max,Math.floor(quantity)));
      const found=items.find(x=>x.id===id);
      if(!found) return {ok:false};
      setItems(items.map(x=>x.id===id?{...x,quantity:next}:x));
      return {ok:true,quantity:next,limit:next===max&&quantity>max};
    },
    remove(id){setItems(items.filter(x=>x.id!==id));},
    clear(){setItems([]);}
  };
  window.addEventListener("storage",event=>{
    if(event.key===KEY){
      items=load();
      emit();
    }
  });
})();
