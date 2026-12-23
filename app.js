import {StatsigClient} from '@statsig/js-client'
const by=id=>document.getElementById(id)
const user=sessionStorage.getItem('shopper')
by('login').onsubmit=e=>{
 e.preventDefault()
 const id=e.submitter.value||by('id').value.trim()
 if(!/^[a-zA-Z0-9_-]{1,40}$/.test(id)){by('error').textContent='Use a demo ID with letters, numbers, underscores or dashes.';return}
 sessionStorage.setItem('shopper',id);location.reload()
}
function leave(){sessionStorage.removeItem('shopper');location.reload()}
by('out').onclick=leave
by('retry').onclick=()=>location.reload()
async function openShop(){
 by('login').hidden=true
 by('profile').hidden=false
 by('who').textContent=user
 by('loading').hidden=false
 const native=window.fetch.bind(window)
 window.fetch=(url,...args)=>{
  const u=new URL(url.url||url,location.href)
  if(u.origin!=='https://featureassets.org'||u.pathname!=='/v1/initialize') throw Error('Only initialization is permitted')
  return native(url,...args)
 }
 const client=new StatsigClient(CLIENT_KEY,{userID:user,country:'AE',custom:{name:'SE_Team',market:'UAE',platform:'Web',vip:true,acquisition:'Direct'}},{loggingEnabled:'disabled',disableStorage:true,networkConfig:{initializeUrl:'https://featureassets.org/v1/initialize'}})
 const result=await client.initializeAsync()
 if(!result.success)throw Error('initialize')
 const store=client.getParameterStore('retail_demo_store',{disableExposureLog:true})
 const settings={}
 for(const name of ['title','color','discount','button','threshold','progress']){
  settings[name]=store.get(name,null)
 }
 if(!settings.title&&user!=='SE_demo_007'&&user!=='SE_demo_008'){
  settings.title='From the market';settings.color='green';settings.discount=0
 }
 const {title,color,discount,button,threshold,progress}=settings
 if(!title||!button||typeof progress!=='boolean'||typeof discount!=='number'||discount<0||discount>100||!Number.isFinite(threshold)||threshold<=0||!CSS.supports('color',color))throw Error('parameters '+Object.keys(settings).filter(k=>settings[k]==null).join(','))
 by('loading').hidden=true
 render(settings)
}
if(user)openShop().catch(e=>{
 by('status').textContent='Could not load your offer. Check your connection or Statsig settings.'
 by('status').dataset.reason=e.message.slice(0,90)
 by('retry').hidden=false
})
const items=[['Market box','Family selection',120],['Honey mangoes','2 pieces',24],['Strawberries','250 g',18],['Hass avocados','2 pieces',16],['Country sourdough','500 g',20],['Blueberries','125 g',14],['Pink pineapple','1 piece',38],['Bananas','1 kg',9],['Green grapes','500 g',15]]
function render({title,color,discount,button,threshold,progress}){
 const money=v=>'AED '+Number(v.toFixed(2))
 const theme={green:'#095541',purple:'#62349b'}[color]||color
 document.body.style.setProperty('--offer',theme)
 by('title').textContent=title
 by('cta').textContent=button+'  ↓'
 by('deal').textContent=discount?discount+'% off your basket':'Daily selection'
 by('limit').textContent='Free delivery from '+money(threshold)+' before discounts'
 by('shop').hidden=false
 const cart=JSON.parse(sessionStorage.getItem('cart:'+user)||'{}')
 function refresh(){
  let total=0,count=0
  by('lines').replaceChildren()
  items.forEach(([label,unit,price],i)=>{
   const qty=cart[i]||0
   by('add'+i).textContent=qty?'Added · '+qty+'  +':'+ Add'
   if(!qty)return
   total+=price*qty;count+=qty
   const line=document.createElement('div')
   line.innerHTML='<span>'+label+'<small>'+money(price*qty)+'</small></span><button aria-label="Remove '+label+'">−</button>'+qty+'<button aria-label="Add '+label+'">+</button>'
   line.firstElementChild.nextElementSibling.onclick=()=>{cart[i]--;refresh()}
   line.lastElementChild.onclick=()=>{cart[i]++;refresh()}
   by('lines').append(line)
  })
  sessionStorage.setItem('cart:'+user,JSON.stringify(cart))
  by('count').textContent=count
  by('empty').hidden=!!count
  by('invoice').hidden=!count
  by('meter').hidden=!progress
  by('track').value=Math.min(100,total/threshold*100)
  by('remaining').textContent=total>=threshold?'Free delivery unlocked!':money(threshold-total)+' to free delivery'
  by('subtotal').textContent=money(total)
  by('savings').textContent='− '+money(total*discount/100)
  by('savingRow').hidden=!discount
  by('shipping').textContent=total>=threshold?'Free':'AED 10'
  by('total').textContent=money(total*(1-discount/100)+(total>=threshold?0:10))
 }
 items.forEach(([label,unit,price],i)=>{
  const card=document.createElement('article')
  card.innerHTML='<div class="fruit" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></div><h3>'+label+'</h3><small>'+unit+'</small><footer>'+money(price)+'<button id="add'+i+'"></button></footer>'
  card.querySelector('button').onclick=()=>{cart[i]=(cart[i]||0)+1;refresh()}
  by('products').append(card)
 })
 by('basket').onclick=()=>by('drawer').showModal()
 by('close').onclick=()=>by('drawer').close()
 by('checkout').onclick=()=>{
  for(const k in cart)delete cart[k]
  refresh();by('drawer').close();by('done').showModal()
 }
 refresh()
}
