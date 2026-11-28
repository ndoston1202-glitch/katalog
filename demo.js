// DEMO REJIM: config.js da Supabase sozlanmagan bo'lsa ishlaydi.
// Ma'lumotlar faqat shu brauzerda saqlanadi. Loginlar: admin / admin123, ali / ali123
(function(){
  if (window.CONFIG && /^https:\/\//.test(window.CONFIG.SUPABASE_URL) && !/SIZNING/.test(window.CONFIG.SUPABASE_URL + window.CONFIG.SUPABASE_ANON_KEY)) return; // haqiqiy baza sozlangan
  window.__SEED = {"users":[{"id":"u-admin","email":"admin@katalog.local","password":"admin123"},{"id":"u-ali","email":"ali@katalog.local","password":"ali123"}],"profiles":[{"id":"u-admin","username":"admin","full_name":"Bosh admin","role":"admin","created_at":"2026-01-01"},{"id":"u-ali","username":"ali","full_name":"Ali Valiyev","role":"staff","created_at":"2026-01-02"}],"settings":[{"key":"companyName","value":"Katalog (demo)"}],"categories":[{"id":"ichimliklar","icon":"svg:bottle","name":{"uz":"Ichimliklar","ru":"Напитки","en":"Drinks"},"subcategories":[{"id":"gazli","name":{"uz":"Gazli","ru":"Газированные","en":"Sparkling"}},{"id":"gazsiz","name":{"uz":"Gazsiz","ru":"Негазированные","en":"Still"}},{"id":"spirtli","name":{"uz":"Spirtli","ru":"Алкогольные","en":"Alcoholic"}},{"id":"bankali","name":{"uz":"Bankali","ru":"В банке","en":"Canned"}},{"id":"shishali","name":{"uz":"Shishali","ru":"В бутылке","en":"Bottled"}}],"sort":0},{"id":"shirinliklar","icon":"svg:chocolate","name":{"uz":"Shirinliklar","ru":"Сладости","en":"Sweets"},"subcategories":[{"id":"shokolad","name":{"uz":"Shokolad","ru":"Шоколад","en":"Chocolate"}},{"id":"pechenye","name":{"uz":"Pechenye","ru":"Печенье","en":"Cookies"}},{"id":"konfet","name":{"uz":"Konfet","ru":"Конфеты","en":"Candy"}}],"sort":1},{"id":"sut","icon":"svg:milk","name":{"uz":"Sut mahsulotlari","ru":"Молочные продукты","en":"Dairy"},"subcategories":[{"id":"sut-ichimlik","name":{"uz":"Sut","ru":"Молоко","en":"Milk"}},{"id":"qatiq","name":{"uz":"Qatiq","ru":"Катык","en":"Yogurt"}},{"id":"pishloq","name":{"uz":"Pishloq","ru":"Сыр","en":"Cheese"}}],"sort":2}],"products":[{"id":"kola-banka","name":{"uz":"Kola","ru":"","en":""},"description":{"uz":"Klassik ta'mli gazli ichimlik. Sovuq holda iste'mol qilish tavsiya etiladi. Alyumin bankada.","ru":"","en":""},"category":"ichimliklar","tags":["gazli","bankali"],"price":7000,"old_price":8500,"volume":"0.33 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":0},{"id":"limonad-shisha","name":{"uz":"Limonad","ru":"","en":""},"description":{"uz":"Tabiiy limon sharbati qo'shilgan gazli limonad. Shisha idishda — ta'mi uzoq saqlanadi.","ru":"","en":""},"category":"ichimliklar","tags":["gazli","shishali"],"price":9000,"old_price":null,"volume":"0.5 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":1},{"id":"mineral-suv","name":{"uz":"Mineral suv (gazli)","ru":"","en":""},"description":{"uz":"Tog' bulog'idan olingan tabiiy mineral suv. Tarkibida foydali minerallar mavjud.","ru":"","en":""},"category":"ichimliklar","tags":["gazli","shishali"],"price":6000,"old_price":null,"volume":"1 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":2},{"id":"toza-suv","name":{"uz":"Toza ichimlik suvi","ru":"","en":""},"description":{"uz":"Ko'p bosqichli filtrlangan gazsiz ichimlik suvi.","ru":"","en":""},"category":"ichimliklar","tags":["gazsiz"],"price":3000,"old_price":null,"volume":"1.5 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":3},{"id":"olma-sharbat","name":{"uz":"Olma sharbati","ru":"","en":""},"description":{"uz":"100% tabiiy olma sharbati, shakar qo'shilmagan. Vitaminlarga boy.","ru":"","en":""},"category":"ichimliklar","tags":["gazsiz","shishali"],"price":15000,"old_price":null,"volume":"1 L","is_new":true,"active":true,"images":[],"spin":[],"model":"","sort":4},{"id":"muzli-choy","name":{"uz":"Muzli choy (limonli)","ru":"","en":""},"description":{"uz":"Qora choy va limon ta'mli yengil, gazsiz ichimlik.","ru":"","en":""},"category":"ichimliklar","tags":["gazsiz","bankali"],"price":8000,"old_price":null,"volume":"0.45 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":5},{"id":"pivo-banka","name":{"uz":"Pivo (och rangli)","ru":"","en":""},"description":{"uz":"Och rangli pivo, spirt miqdori 4.5%. Faqat 18 yoshdan katta shaxslarga sotiladi.","ru":"","en":""},"category":"ichimliklar","tags":["spirtli","bankali"],"price":14000,"old_price":null,"volume":"0.5 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":6},{"id":"vino-shisha","name":{"uz":"Qizil vino (quruq)","ru":"","en":""},"description":{"uz":"Mahalliy uzumdan tayyorlangan quruq qizil vino, spirt miqdori 12%. Faqat 18 yoshdan katta shaxslarga sotiladi.","ru":"","en":""},"category":"ichimliklar","tags":["spirtli","shishali"],"price":85000,"old_price":null,"volume":"0.75 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":7},{"id":"sutli-shokolad","name":{"uz":"Sutli shokolad","ru":"","en":""},"description":{"uz":"Yumshoq ta'mli sutli shokolad plitkasi.","ru":"","en":""},"category":"shirinliklar","tags":["shokolad"],"price":18000,"old_price":21000,"volume":"100 g","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":8},{"id":"achchiq-shokolad","name":{"uz":"Achchiq shokolad 70%","ru":"","en":""},"description":{"uz":"Tarkibida 70% kakao bo'lgan achchiq shokolad.","ru":"","en":""},"category":"shirinliklar","tags":["shokolad"],"price":22000,"old_price":null,"volume":"90 g","is_new":true,"active":true,"images":[],"spin":[],"model":"","sort":9},{"id":"sariyog-pechenye","name":{"uz":"Sariyog'li pechenye","ru":"","en":""},"description":{"uz":"Choy bilan ajoyib mos keladigan mayin sariyog'li pechenye.","ru":"","en":""},"category":"shirinliklar","tags":["pechenye"],"price":12000,"old_price":null,"volume":"250 g","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":10},{"id":"karamel-konfet","name":{"uz":"Karamel konfet","ru":"","en":""},"description":{"uz":"Turli mevali ta'mlardagi karamel konfetlar aralashmasi.","ru":"","en":""},"category":"shirinliklar","tags":["konfet"],"price":25000,"old_price":null,"volume":"1 kg","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":11},{"id":"sut-1l","name":{"uz":"Sut 3.2%","ru":"","en":""},"description":{"uz":"Pasterizatsiyalangan sigir suti, yog'liligi 3.2%.","ru":"","en":""},"category":"sut","tags":["sut-ichimlik"],"price":11000,"old_price":null,"volume":"1 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":12},{"id":"qatiq","name":{"uz":"Qatiq","ru":"","en":""},"description":{"uz":"An'anaviy usulda tayyorlangan tabiiy qatiq.","ru":"","en":""},"category":"sut","tags":["qatiq"],"price":9000,"old_price":null,"volume":"0.5 L","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":13},{"id":"pishloq","name":{"uz":"Qattiq pishloq","ru":"","en":""},"description":{"uz":"Yetiltirilgan qattiq pishloq, yog'liligi 45%.","ru":"","en":""},"category":"sut","tags":["pishloq"],"price":45000,"old_price":null,"volume":"300 g","is_new":false,"active":true,"images":[],"spin":[],"model":"","sort":14}]};
  const LSK='demo_db_v1', SK='demo_session';
  const files = {};
  let db = JSON.parse(localStorage.getItem(LSK)||'null');
  if(!db){ db = JSON.parse(JSON.stringify(window.__SEED)); }
  const save=()=>localStorage.setItem(LSK,JSON.stringify(db));
  save();
  const listeners=[];
  const ok=(data)=>Promise.resolve({data,error:null});
  const err=(m)=>Promise.resolve({data:null,error:Object.assign(new Error(m),{message:m})});
  function builder(table){
    const st={op:'select',filters:[],order:null,single:false,maybe:false,rows:null};
    const b={
      select(){return b}, eq(c,v){st.filters.push(r=>r[c]===v);return b}, in(c,a){st.filters.push(r=>a.includes(r[c]));return b},
      order(c,o){st.order=[c,o&&o.ascending===false?-1:1];return b}, maybeSingle(){st.maybe=true;return b}, single(){st.single=true;return b},
      upsert(rows){st.op='upsert';st.rows=Array.isArray(rows)?rows:[rows];return b}, delete(){st.op='delete';return b},
      update(p){st.op='update';st.rows=p;return b},
      then(res,rej){ return run().then(res,rej) }
    };
    function run(){
      const t=db[table]||(db[table]=[]);
      const key=table==='settings'?'key':'id';
      if(st.op==='upsert'){ st.rows.forEach(r=>{const i=t.findIndex(x=>x[key]===r[key]); if(i>=0)t[i]=Object.assign({},t[i],r); else t.push(Object.assign({},r))}); save(); return ok(null)}
      if(st.op==='delete'){ db[table]=t.filter(r=>!st.filters.every(f=>f(r))); save(); return ok(null)}
      if(st.op==='update'){ t.filter(r=>st.filters.every(f=>f(r))).forEach(r=>Object.assign(r,st.rows)); save(); return ok(null)}
      let out=t.filter(r=>st.filters.every(f=>f(r))).map(r=>JSON.parse(JSON.stringify(r)));
      if(st.order){const[c,d]=st.order;out.sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*d)}
      if(st.maybe||st.single) return ok(out[0]||null);
      return ok(out);
    }
    return b;
  }
  const client={
    auth:{
      async getSession(){const s=JSON.parse(localStorage.getItem(SK)||'null');return {data:{session:s}}},
      async signInWithPassword({email,password}){const u=db.users.find(u=>u.email===email&&u.password===password); if(!u) return err('Invalid login credentials'); const s={user:{id:u.id,email}}; localStorage.setItem(SK,JSON.stringify(s)); return {data:{session:s},error:null}},
      async signOut(){localStorage.removeItem(SK); listeners.forEach(f=>f('SIGNED_OUT'))},
      onAuthStateChange(cb){listeners.push(cb)},
      async updateUser({password}){const s=JSON.parse(localStorage.getItem(SK));db.users.find(u=>u.id===s.user.id).password=password;save();return {data:{},error:null}},
    },
    from:builder,
    storage:{from(){return{ async upload(p,blob){ files[p]=URL.createObjectURL(blob); if(blob.size<400000){ try{ const r=new FileReader(); r.onload=()=>{ try{ const k=JSON.parse(localStorage.getItem('demo_files')||'{}'); k[p]=r.result; localStorage.setItem('demo_files',JSON.stringify(k)); }catch(_){} }; r.readAsDataURL(blob);}catch(_){} } return{data:{path:p},error:null}}, async remove(p){window.__removed=(window.__removed||[]).concat(p);return{data:[],error:null}} }}},
    rpc(name, a){
      const map={admin_create_user:()=>({action:'create',username:a.p_username,password:a.p_password,full_name:a.p_full_name,role:a.p_role}),
        admin_set_password:()=>({action:'update',id:a.p_id,password:a.p_password}),admin_set_role:()=>({action:'update',id:a.p_id,role:a.p_role}),
        admin_delete_user:()=>({action:'delete',id:a.p_id})};
      return client.functions.invoke('x',{body:map[name]()}).then(r=>r.data&&r.data.error?{data:null,error:new Error(r.data.error)}:{data:null,error:null});
    },
    functions:{ async invoke(name,{body}){
      const a=body.action;
      if(a==='list') return {data:{users:db.profiles},error:null};
      if(a==='create'){ if(db.users.some(u=>u.email===body.username+'@katalog.local')) return {data:{error:'Bu login band'},error:null};
        const id='u-'+Math.random().toString(36).slice(2,8); db.users.push({id,email:body.username+'@katalog.local',password:body.password});
        db.profiles.push({id,username:body.username,full_name:body.full_name,role:body.role,created_at:new Date().toISOString()}); save(); return {data:{ok:true},error:null}}
      if(a==='update'){const p=db.profiles.find(p=>p.id===body.id); if(body.role)p.role=body.role; if(body.password)db.users.find(u=>u.id===body.id).password=body.password; save(); return {data:{ok:true},error:null}}
      if(a==='delete'){db.profiles=db.profiles.filter(p=>p.id!==body.id);db.users=db.users.filter(u=>u.id!==body.id);save();return {data:{ok:true},error:null}}
    }}
  };
  window.DEMO = { client, file(p){ if(files[p]) return files[p]; try{ return (JSON.parse(localStorage.getItem('demo_files')||'{}'))[p]||'' }catch(_){ return '' } } };
})();
