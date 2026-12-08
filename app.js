const translations={
en:{
workspace:"WORKSPACE",nav_overview:"Overview",nav_radar:"Radar",nav_control:"Antenna control",nav_satellites:"Satellites",nav_telemetry:"Telemetry",nav_connection:"Connection",nav_journal:"Event log",nav_apps:"Apps",nav_settings:"Settings",demo_active:"Demo mode active",station:"GROUND STATION",offline_demo:"Simulation",demo_title:"Demonstration mode",demo_desc:"All data is synthetic. No real hardware is connected and no commands are sent to ESP32.",eyebrow:"CONTROL CENTER · CYD ESP32",welcome:"Welcome to the station",welcome_desc:"Satellite monitoring, antenna position and equipment status.",open_control:"Open controls ↗",earth_view:"Orbital overview",orbit_demo:"Schematic orbit visualization",selected_sat:"Selected satellite",tracking_demo:"DEMO",azimuth:"AZIMUTH",elevation:"ELEVATION",next_pass:"NEXT PASS",in_12:"In 12 minutes",max_elev:"Maximum elevation: 78.4°",all_satellites:"Satellite catalog →",axis_az:"AZIMUTH AXIS",axis_el:"ELEVATION AXIS",motor_current:"MOTOR CURRENT",supply_voltage:"SUPPLY VOLTAGE",demo_value:"Synthetic value",nominal_demo:"Nominal · demo",system_health:"System health",details:"Details →",memory:"Memory",recent_events:"Recent events",all_events:"Full log →",event_track:"ISS tracking started",event_sat:"NOAA 19 satellite detected",event_wifi:"Demo connection active",radar_eyebrow:"OBSERVATION",radar_heading:"Satellite radar",radar_desc:"Schematic object positions relative to the ground station.",sky_radar:"Sky view",object_list:"Tracked objects",radar_note:"Demo radar: positions are not calculated from current TLE data and do not represent the real sky.",rotator_eyebrow:"DUAL-AXIS ROTATOR",control_heading:"Antenna control",control_desc:"Set azimuth and elevation axis positions.",simulation_only:"SIMULATION ONLY",antenna_model:"Antenna model",current_position:"CURRENT POSITION",mechanic_note:"Illustrative model. Geometry is not a mechanical drawing.",axis_settings:"Axis settings",az_axis:"Azimuth · AZ",el_axis:"Elevation · EL",target_for_control:"Target object",center_axes:"Center axes",track_target:"Point to target",stop_motion:"■ Stop",sim_ready:"Simulation ready",catalog_eyebrow:"OBJECT LIBRARY",catalog_heading:"Satellite catalog",catalog_desc:"Sample objects and reference radio frequencies.",station_type:"Station",weather_type:"Weather",amateur_type:"Amateur",downlink:"Receive",uplink:"Transmit",iss_desc:"International Space Station in low Earth orbit.",noaa_desc:"POES weather satellite for Earth observation.",ao_desc:"Amateur radio satellite with a communications repeater.",select_target:"Select object",freq_warning:"Frequencies are shown for demonstration and may be incomplete or outdated. Check current sources and amateur radio regulations before operating.",telemetry_eyebrow:"EQUIPMENT MONITORING",telemetry_heading:"Telemetry & diagnostics",telemetry_desc:"Example readings for power, drives and computing module.",voltage:"SUPPLY VOLTAGE",az_current:"AZ MOTOR CURRENT",el_current:"EL MOTOR CURRENT",temperature:"TEMPERATURE",voltage_ok:"Within demo reference range",temp_demo:"Simulated sensor",compute_load:"Controller load",motor_status:"Motor drivers",az_driver:"Azimuth drive",el_driver:"Elevation drive",normal:"NORMAL",telemetry_note:"All telemetry values are test data and are not read from a real CYD or motor drivers.",network_eyebrow:"NETWORK INTERFACE",connection_heading:"Connect to CYD",connection_desc:"Mock network connection panel for the ESP32 controller.",cyd_desc:"2.8″ color display · Wi-Fi · ESP32",demo_connected:"Demo connection",network_settings:"Network parameters",protocol:"Protocol",api_note:"* Proposed architecture only. The API and real network communication are not implemented yet.",test_connection:"Test demo connection",connection_arch:"Proposed connection architecture",client_app:"Mobile application",controller_fw:"Firmware and API",motor_driver:"Motor drivers",events_eyebrow:"SYSTEM EVENTS",journal_heading:"Event log",journal_desc:"History of actions in the demo interface.",clear_log:"Clear log",event_history:"Event history",mobile_eyebrow:"MOBILE ECOSYSTEM",apps_heading:"CYD Tracker apps",apps_desc:"A unified interface for station control from different devices.",one_app:"One station.<br>Any device.",app_copy:"The planned app will connect to CYD over Wi-Fi, select satellites, display telemetry and control the rotator.",app_feature1:"Wi-Fi connection to ESP32",app_feature2:"Satellite radar and catalog",app_feature3:"Manual control and tracking",app_feature4:"System status and event log",design_stage:"Design stage",ios_status:"iOS · Planned",ipad_status:"iPadOS · Planned",android_status:"Android · Planned",apps_note:"This is an app concept screen. Mobile builds and connection to a real controller are not available yet.",preferences:"PREFERENCES",settings_heading:"Interface settings",settings_desc:"Language and demo panel preferences.",language_settings:"Interface language",language_desc:"Choose the language for all dashboard sections.",demo_settings:"Demonstration mode",synthetic_data:"Synthetic data",synthetic_desc:"Use test readings and satellite positions.",safe_mode:"Safe mode",safe_desc:"Do not send commands to real hardware.",about_project:"About the project",about_desc:"Satellite ground station interface based on ESP32 CYD.",footer_note:"Demo interface · Not connected to real hardware",connection_test_ok:"Demo check complete: sample connection parameters are displayed.",log_cleared:"Event log cleared.",target_selected:"Selected target: ",stopped:"Demo motion stopped.",centered:"Demo axes centered.",tracking:"Demo target selected: "
},
ru:{}
};
const objectData={iss:{name:"МКС (ZARYA)",norad:"NORAD 25544 · НОО",az:132.4,el:67.8,real:false},noaa:{name:"NOAA 19",norad:"NORAD 33591 · МЕТЕОСПУТНИК",az:218.6,el:34.2,real:false},ao91:{name:"AO-91 (Fox-1B)",norad:"NORAD 43017 · ЛЮБИТЕЛЬСКИЙ",az:74.2,el:21.5,real:false},starlink:{name:"Starlink",norad:"ГРУППА · LEO",az:305,el:18,real:false}};
let lang="ru",selected="iss",logItems=[
["19:42:15","INFO","Сопровождение МКС запущено","ISS tracking started"],
["19:40:32","SCAN","Обнаружен спутник NOAA 19","NOAA 19 satellite detected"],
["19:38:20","NET","Демо-соединение активно","Demo connection active"],
["19:35:10","BOOT","Демонстрационная система запущена","Demo system started"],
["19:32:17","WIFI","Тестовый Wi-Fi сигнал стабилен","Demo Wi-Fi signal stable"]
];
const $=id=>document.getElementById(id);
window.renderGnssTelemetry=function(gnss,connected){
 const panel=$("gnssPanel");if(!panel)return;
 const english=lang==="en";
 const put=(id,value)=>{const node=$(id);if(node)node.textContent=value;};
 const systems=gnss&&gnss.systems&&typeof gnss.systems==="object"?gnss.systems:{};
 const satellites=gnss&&Array.isArray(gnss.satellites)?gnss.satellites:[];
 const inView=Number(gnss?.satellites_in_view??(connected?0:NaN));
 const inUse=Number(gnss?.satellites_in_use??(connected?0:NaN));
 put("gnssPanelTitle",english?"GNSS receiver satellites":"Спутники GNSS-приёмника");
 put("gnssPanelState",connected?(gnss?.data_valid?"CYD LIVE · GNSS":"CYD LIVE · SEARCHING"):(english?"NO CYD DATA":"НЕТ ДАННЫХ CYD"));
 put("gnssVisibleLabel",english?"IN VIEW":"В ПОЛЕ ВИДИМОСТИ");
 put("gnssUsedLabel",english?"USED IN FIX":"ИСПОЛЬЗУЮТСЯ В FIX");
 put("gnssInView",Number.isFinite(inView)?String(inView):"—");
 put("gnssInUse",Number.isFinite(inUse)?String(inUse):"—");
 put("gnssReceiver",gnss?.receiver||"QUEScan AN251 · u-blox M10");
 const root=$("gnssConstellationGroups");if(!root)return;
 const signature=JSON.stringify([connected,english,inView,inUse,systems,satellites.map(item=>[item.system,item.svid,item.cn0_dbhz])]);
 if(root.dataset.signature===signature)return;
 root.dataset.signature=signature;
 root.replaceChildren();
 const groups=[
  ["gps","GPS"],["glonass","GLONASS"],["galileo","GALILEO"],
  ["beidou","BeiDou"],["qzss","QZSS"],["sbas","SBAS"],["navic","NavIC"]
 ];
 for(const [key,label] of groups){
  const card=document.createElement("section");card.className="gnss-system-card";
  const head=document.createElement("div");head.className="gnss-system-head";
  const name=document.createElement("b");name.textContent=label;
  const count=document.createElement("strong");
  const detail=satellites.filter(item=>String(item.system||"").toLowerCase()===key||String(item.system||"").toUpperCase()===label.toUpperCase());
  const rawCount=systems[key];
  const n=Number(rawCount??detail.length);
  count.textContent=Number.isFinite(n)?String(n):"—";
  head.append(name,count);card.append(head);
  const chips=document.createElement("div");chips.className="gnss-sv-list";
  detail.sort((a,b)=>Number(a.svid)-Number(b.svid));
  for(const sat of detail){
   const chip=document.createElement("span");chip.className="gnss-sv-chip";
   const id=Number(sat.svid);
   const signal=Number(sat.cn0_dbhz);
   chip.textContent="PRN "+(Number.isFinite(id)?String(id):"—")+(Number.isFinite(signal)&&signal>0?" · "+signal:"");
   chips.append(chip);
  }
  if(!detail.length){
   const empty=document.createElement("span");empty.className="gnss-empty";
   empty.textContent=n>0?(english?"Satellite IDs not supplied":"Состав не передан"):(connected?(english?"None in view":"Нет видимых спутников"):(english?"Waiting for CYD":"Ожидание CYD"));
   chips.append(empty);
  }
  card.append(chips);root.append(card);
 }
 const note=$("gnssDataNote");
 if(note)note.textContent=english
  ?"In-view counts come from NMEA GSV; satellites used in the navigation fix come from GGA. These are different measurements. BeiDou B1C signal details may not be fully present in GSV."
  :"Видимые спутники поступают из NMEA GSV; спутники в навигационном решении — из GGA. Это разные показатели. Данные по сигналам BeiDou B1C могут быть неполными в GSV.";
};

document.querySelectorAll("[data-i18n]").forEach(el=>{translations.ru[el.dataset.i18n]=el.innerHTML;});
Object.assign(translations.ru,{centered:"Оси установлены в центр (демо).",stopped:"Движение остановлено (демо).",tracking:"Демонстрационное наведение на цель: ",connection_test_ok:"Проверка демо завершена: отображаются тестовые параметры подключения.",});
function t(key){return translations[lang][key]||translations.ru[key]||key}
function setLanguage(next){lang=next;document.documentElement.lang=lang;document.querySelectorAll("[data-i18n]").forEach(el=>{const val=t(el.dataset.i18n);if(val.includes("<br>"))el.innerHTML=val;else el.textContent=val});$("language").textContent=lang==="ru"?"EN":"RU";document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("selected",b.dataset.lang===lang));const active=document.querySelector(".view.active");if(active){const key=active.id.replace("view-","");const nav=document.querySelector('[data-view="'+key+'"]');$("crumbTitle").textContent=nav?nav.querySelector("i").textContent:"";}renderLog();renderRadarObjects(true);renderTarget();}
function go(view){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+view));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const nav=document.querySelector('[data-view="'+view+'"]');$("crumbTitle").textContent=nav?nav.querySelector("i").textContent:"";window.scrollTo({top:0,behavior:"smooth"});if(view==="connection"&&typeof refreshLiveDevice==="function")refreshLiveDevice();}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("language").addEventListener("click",()=>setLanguage(lang==="ru"?"en":"ru"));
document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.lang)));
function setAxes(az,el){az=Number(az);el=Number(el);$("azRange").value=az;$("elRange").value=el;const a=az.toFixed(1)+"°",e=el.toFixed(1)+"°";$("azOut").textContent=a;$("elOut").textContent=e;$("overviewAz").textContent=a;$("overviewEl").textContent=e;$("kpiAz").textContent=a;$("kpiEl").textContent=e;$("dishAz").textContent=a+" AZ";$("dishEl").textContent=e+" EL";}
$("azRange").addEventListener("input",()=>setAxes($("azRange").value,$("elRange").value));
$("elRange").addEventListener("input",()=>setAxes($("azRange").value,$("elRange").value));
function renderTarget(){const o=objectData[selected];$("selectedName").textContent=o.name;$("selectedNorad").textContent=lang==="en"?o.norad.replace("НОО","LEO").replace("МЕТЕОСПУТНИК","WEATHER SATELLITE").replace("ЛЮБИТЕЛЬСКИЙ","AMATEUR"):o.norad;}
function selectTarget(id){selected=id;const o=objectData[id];renderTarget();setAxes(o.az,o.el);$("targetSelect").value=id;addLog("SELECT",lang==="ru"?"Выбран объект "+o.name:"Selected target "+o.name);go("control");}
document.querySelectorAll("[data-select]").forEach(b=>b.addEventListener("click",()=>selectTarget(b.dataset.select)));
$("targetSelect").addEventListener("change",e=>{selected=e.target.value;renderTarget();const o=objectData[selected];setAxes(o.az,o.el);});
$("centerBtn").addEventListener("click",()=>{setAxes(180,45);$("controlStatus").textContent=t("centered");addLog("CTRL",t("centered"));});
$("trackBtn").addEventListener("click",()=>{const o=objectData[selected];setAxes(o.az,o.el);$("controlStatus").textContent=t("tracking")+o.name;addLog("CTRL",t("tracking")+o.name);});
$("stopBtn").addEventListener("click",()=>{$("controlStatus").textContent=t("stopped");addLog("STOP",t("stopped"));});
let mobileObserverLocation=null;
let activeObserverSource=null;
function applyObserverLocation(location,source){
 const valid=location&&Number.isFinite(location.latitude)&&Number.isFinite(location.longitude)&&location.latitude>=-90&&location.latitude<=90&&location.longitude>=-180&&location.longitude<=180;
 const next=valid?{latitude:location.latitude,longitude:location.longitude,height:Number.isFinite(location.height)?location.height:0,accuracy:location.accuracy??null,timestamp:location.timestamp??Date.now()}:null;
 const signature=next?source+":"+next.latitude.toFixed(6)+":"+next.longitude.toFixed(6):"none";
 if(signature===(window.cydObserverSignature||""))return;
 window.cydObserverSignature=signature;activeObserverSource=next?source:null;window.cydObserverLocation=next;
 if(next){
  if($("observerLat"))$("observerLat").value=next.latitude.toFixed(6);
  if($("observerLon"))$("observerLon").value=next.longitude.toFixed(6);
  if($("observerAltitude"))$("observerAltitude").value=Math.round(next.height*1000);
  $("gpsLat").textContent=Math.abs(next.latitude).toFixed(5)+"° "+(next.latitude>=0?"N":"S");
  $("gpsLon").textContent=Math.abs(next.longitude).toFixed(5)+"° "+(next.longitude>=0?"E":"W");
  $("gpsAlt").textContent=Math.round(next.height*1000)+" м";
  $("gpsAccuracy").textContent=Number.isFinite(next.accuracy)?"±"+Math.round(next.accuracy)+" м":"—";
  $("gpsTime").textContent=new Date(next.timestamp).toLocaleTimeString("ru-RU");
  $("gpsStatus").innerHTML="<i></i>"+(source==="CYD"?"GPS CYD · QUEScan M10":"GPS УСТРОЙСТВА");
  $("deviceSensorNote").textContent=source==="CYD"?"Используются координаты GNSS-приёмника QUEScan AN251 / u-blox M10 подключённой платы CYD.":"CYD не передаёт действительный GPS FIX. Используется геолокация планшета или телефона.";
 }else{$("gpsStatus").textContent="GPS НЕДОСТУПЕН";$("deviceSensorNote").textContent="Нет действительных координат ни от CYD, ни от геолокации устройства.";}
 window.dispatchEvent(new Event("cyd-observer-change"));
}
function selectObserverSource(device){
 const t=device?.telemetry||{};
 const fix=device?.status==="online"&&t.gps_valid===true&&Number.isFinite(t.latitude)&&Number.isFinite(t.longitude);
 if(fix)applyObserverLocation({latitude:t.latitude,longitude:t.longitude,height:Number.isFinite(t.altitude)?t.altitude/1000:0,timestamp:device.telemetry_at?Number(device.telemetry_at)*1000:Date.now()},"CYD");
 else if(mobileObserverLocation)applyObserverLocation(mobileObserverLocation,"DEVICE");
 else applyObserverLocation(null,null);
}
async function refreshLiveDevice(){
 const result=$("connectionResult");if(result)result.textContent="Запрос данных…";
 try{
  const response=await fetch("/api/devices/telemetry",{credentials:"same-origin",cache:"no-store"});
  const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||"Не удалось получить состояние");
  const device=(data.devices||[]).find(d=>d.status==="online")||(data.devices||[])[0];
  if(!device){$("liveDeviceBadge").querySelector("span").textContent="Нет привязанной платы";$("liveDeviceInfo").textContent="Создайте код в профиле → Мои устройства.";["liveDeviceIp","liveDeviceRssi","liveDeviceGps","liveDeviceCoords","liveDeviceSeen","liveGpsSats","liveGpsSatsUsed","gpsSatCount"].forEach(id=>{const node=$(id);if(node)node.textContent="—";});if(window.renderGnssTelemetry)window.renderGnssTelemetry(null,false);selectObserverSource(null);if(result)result.textContent="Сервер доступен. Устройство пока не передаёт телеметрию.";return;}
  const tdata=device.telemetry||{},online=device.status==="online";selectObserverSource(device);
  const gnss=tdata.gnss||null,visible=gnss?.satellites_in_view??tdata.gps_satellites_in_view??"—",used=gnss?.satellites_in_use??tdata.gps_satellites??"—";
  if(window.renderGnssTelemetry)window.renderGnssTelemetry(gnss,online);
  $("gpsSatCount").textContent=online?String(visible)+" вид. / "+String(used)+" FIX":"—";
  $("liveGpsSats").textContent=online?String(visible):"—";$("liveGpsSatsUsed").textContent=online?String(used):"—";
  $("liveDeviceBadge").querySelector("span").textContent=online?"Устройство в сети":"Устройство не в сети";
  $("liveDeviceInfo").textContent=device.device_name+" · "+(tdata.firmware||"прошивка не указана");
  $("liveDeviceIp").textContent=tdata.ip||"—";$("liveDeviceRssi").textContent=Number.isFinite(tdata.wifi_rssi)?tdata.wifi_rssi+" dBm":"—";
  $("liveDeviceGps").textContent=tdata.gps_valid?"FIX · "+String(visible)+" вид. / "+String(used)+" в FIX":"Нет FIX";
  $("liveDeviceCoords").textContent=tdata.gps_valid&&Number.isFinite(tdata.latitude)&&Number.isFinite(tdata.longitude)?tdata.latitude.toFixed(5)+", "+tdata.longitude.toFixed(5):"—";
  $("liveDeviceSeen").textContent=device.last_seen_at?new Date(device.last_seen_at*1000).toLocaleString():"—";
  if(result)result.textContent=online?"Телеметрия получена с устройства.":"Последняя связь: "+(device.last_seen_at?new Date(device.last_seen_at*1000).toLocaleString():"нет данных");
 }catch(e){if(window.renderGnssTelemetry)window.renderGnssTelemetry(null,false);selectObserverSource(null);if(result)result.textContent=e.message;}
}
$("testConnection").addEventListener("click",refreshLiveDevice);
refreshLiveDevice();setInterval(refreshLiveDevice,5000);
$("openDevicePairing").addEventListener("click",()=>{const trigger=$("accountProfileOpen");if(trigger)trigger.click();else $("connectionResult").textContent="Сначала войдите в аккаунт.";});

function renderRadarObjects(updateList=false){
 const list=$("radarObjects"),rotor=$("radarRotor"),cardinals=$("radarCardinals");
 if(!rotor||!cardinals)return;
 // Создаём строки один раз, затем добавляем только новые объекты из орбитальной сцены.
 if(list&&!list.dataset.initialized){list.dataset.initialized="1";}
 const ensureRow=(id)=>{
  let row=list&&list.querySelector('[data-radar-object="'+id+'"]');
  if(!row&&list){
   row=document.createElement("div");row.className="object-row";row.dataset.radarObject=id;
   const left=document.createElement("div"),title=document.createElement("b"),dot=document.createElement("i"),name=document.createElement("span"),meta=document.createElement("small"),position=document.createElement("strong");
   dot.className="radar-object-dot "+id;title.append(dot,name);left.append(title,meta);row.append(left,position);list.appendChild(row);
   row._name=name;row._meta=meta;row._position=position;
  }
  return row;
 };
 const heading=Number.isFinite(window.demoDeviceHeading)?window.demoDeviceHeading:0;
 [["N","С"],["E","В"],["S","Ю"],["W","З"]].forEach(([key,label],i)=>{
  const angle=(i*90-heading)*Math.PI/180,r=.465,el=cardinals.querySelector('[data-dir="'+key+'"]');
  if(el){el.textContent=label;el.style.left=(50+Math.sin(angle)*r*100)+"%";el.style.top=(50-Math.cos(angle)*r*100)+"%";}
 });
 Object.entries(objectData).forEach(([id,o])=>{
  const row=ensureRow(id);
  const visible=o.real&&o.aboveHorizon===true&&o.orbitVisible!==false;
  if(updateList&&row){
   const name=row._name||row.querySelector("[data-object-name]"),meta=row._meta||row.querySelector("[data-object-meta]"),position=row._position||row.querySelector("[data-object-position]");
   const nextMeta=(o.norad||"")+(o.norad?" · ":"")+(o.real?(o.aboveHorizon?"ВИДЕН":"НИЖЕ ГОРИЗОНТА"):"ОЖИДАНИЕ ОРБИТ");
   const nextPosition=o.real&&Number.isFinite(o.az)&&Number.isFinite(o.el)?o.az.toFixed(1)+"° / "+o.el.toFixed(1)+"°":"—";
   if(name&&name.textContent!==o.name)name.textContent=o.name;
   if(meta&&meta.textContent!==nextMeta)meta.textContent=nextMeta;
   if(position&&position.textContent!==nextPosition)position.textContent=nextPosition;
  }
  let dot=rotor.querySelector('.radar-dot[data-satellite="'+id+'"]');
  if(!visible){if(dot)dot.remove();return;}
  if(!dot){
   dot=document.createElement("span");dot.className="radar-dot "+id;dot.dataset.satellite=id;
   const label=document.createElement("span");label.className="radar-dot-label";label.textContent=o.name||id;
   dot.appendChild(label);rotor.appendChild(dot);
  }
  const rel=((o.az-heading+360)%360)*Math.PI/180,radius=.88-(Math.min(90,o.el)/90)*.65;
  dot.style.left=(50+Math.sin(rel)*radius*45)+"%";
  dot.style.top=(50-Math.cos(rel)*radius*45)+"%";
 });
}
window.addEventListener("cyd-orbit-scene-objects",event=>{
 const items=event.detail&&Array.isArray(event.detail.objects)?event.detail.objects:[];
 items.forEach(item=>{
  if(!item||!item.id)return;
  if(!objectData[item.id])objectData[item.id]={name:item.name||item.id,norad:item.norad?"NORAD "+item.norad:"",az:0,el:0,real:false,aboveHorizon:false,orbitVisible:item.orbitVisible!==false};
  const o=objectData[item.id];o.name=item.name||o.name;o.norad=item.norad?"NORAD "+item.norad:o.norad;o.orbitVisible=item.orbitVisible!==false;
  if(Number.isFinite(item.az)&&Number.isFinite(item.el)){
   o.az=item.az;o.el=item.el;o.real=item.real!==false;
   if(o.aboveHorizon===undefined)o.aboveHorizon=item.el>0.75;
   else if(o.aboveHorizon&&item.el< -0.75)o.aboveHorizon=false;
   else if(!o.aboveHorizon&&item.el>0.75)o.aboveHorizon=true;
  }
 });
 renderRadarObjects(true);
});
window.addEventListener("cyd-orbit-update",()=>{const positions=window.cydRadarPositions||{};Object.entries(positions).forEach(([id,p])=>{if(!Number.isFinite(p.az)||!Number.isFinite(p.el))return;if(!objectData[id])objectData[id]={name:id,norad:'',az:p.az,el:p.el,real:true,aboveHorizon:p.el>0.75,orbitVisible:true};objectData[id].az=p.az;objectData[id].el=p.el;objectData[id].real=true;if(objectData[id].aboveHorizon===undefined)objectData[id].aboveHorizon=p.el>0.75;else if(objectData[id].aboveHorizon&&p.el< -0.75)objectData[id].aboveHorizon=false;else if(!objectData[id].aboveHorizon&&p.el>0.75)objectData[id].aboveHorizon=true;});renderRadarObjects(true);});
const compassNames=["СЕВЕР","СЕВЕРО-ВОСТОК","ВОСТОК","ЮГО-ВОСТОК","ЮГ","ЮГО-ЗАПАД","ЗАПАД","СЕВЕРО-ЗАПАД"];
let deviceHeading=null,geoWatchId=null;
function setDeviceHeading(value){
 if(!Number.isFinite(value))return;deviceHeading=((value%360)+360)%360;window.demoDeviceHeading=deviceHeading;
 $("compassRose").style.transform="rotate("+(-deviceHeading)+"deg)";
 $("compassRose").querySelectorAll(".compass-label").forEach(el=>el.style.transform="translate(-50%,-50%) rotate("+deviceHeading+"deg)");
 const dir=compassNames[Math.round(deviceHeading/45)%8];$("radarHeading").textContent=deviceHeading.toFixed(1)+"°";$("compassDirection").textContent=dir;renderRadarObjects();
}
function startDeviceOrientation(){
 const onOrientation=e=>{
  let heading=null;
  if(Number.isFinite(e.webkitCompassHeading))heading=e.webkitCompassHeading;
  else if(e.absolute===true&&Number.isFinite(e.alpha))heading=(360-e.alpha)%360;
  if(heading!==null){setDeviceHeading(heading);$("deviceSensorNote").textContent="Компас и радар ориентированы по датчикам устройства; положение спутников рассчитывается по GPS и актуальным орбитальным данным.";}
 };
 window.addEventListener("deviceorientationabsolute",onOrientation,true);
 window.addEventListener("deviceorientation",onOrientation,true);
 if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){
  DeviceOrientationEvent.requestPermission().then(state=>{if(state!=="granted")throw Error("Доступ к компасу не разрешён");}).catch(err=>{$("deviceSensorNote").textContent="Компас недоступен: "+err.message+". Проверьте разрешение датчиков в настройках браузера.";});
 }
}
function startDeviceLocation(){
 const status=$("gpsStatus"),note=$("deviceSensorNote");
 if(!window.isSecureContext){if(activeObserverSource!=="CYD"){status.textContent="НУЖЕН HTTPS";note.textContent="Геолокация разрешена браузерами только в защищённом контексте. Откройте сайт по адресу https://cyd-satellite-tracker.pages.dev/.";}return;}
 if(!navigator.geolocation){if(activeObserverSource!=="CYD"){status.textContent="GPS НЕДОСТУПЕН";note.textContent="Браузер не предоставляет Geolocation API. Откройте сайт в Safari или Chrome на устройстве с включённой геолокацией.";}return;}
 if(geoWatchId!==null){navigator.geolocation.clearWatch(geoWatchId);geoWatchId=null;}
  if(activeObserverSource!=="CYD"){status.innerHTML="<i></i>ЗАПРОС GPS";note.textContent="Ожидаю разрешение браузера и координаты устройства. На телефоне включите системную геолокацию и разрешите доступ этому сайту."; }
  if(activeObserverSource!=="CYD")note.textContent="Ожидаю разрешение браузера и координаты устройства. На телефоне включите системную геолокацию и разрешите доступ этому сайту.";
 const onPosition=pos=>{
  const c=pos.coords,lat=c.latitude,lon=c.longitude;mobileObserverLocation={latitude:lat,longitude:lon,height:Number.isFinite(c.altitude)?c.altitude/1000:0,accuracy:c.accuracy,timestamp:pos.timestamp};if(activeObserverSource!=="CYD")selectObserverSource(null);
   if(activeObserverSource!=="CYD"){
 $("gpsLat").textContent=Math.abs(lat).toFixed(5)+"° "+(lat>=0?"N":"S");
 $("gpsLon").textContent=Math.abs(lon).toFixed(5)+"° "+(lon>=0?"E":"W");
 $("gpsAlt").textContent=Number.isFinite(c.altitude)?Math.round(c.altitude)+" м":"—";
 $("gpsAccuracy").textContent="±"+Math.round(c.accuracy)+" м";
 $("gpsTime").textContent=new Date(pos.timestamp).toLocaleTimeString("ru-RU");
 status.innerHTML="<i></i>GPS УСТРОЙСТВА";
 note.textContent="CYD без действительного FIX — используется геолокация планшета или телефона.";
   }
 };
 const onError=err=>{
  if(activeObserverSource==="CYD"){note.textContent="Используется GPS подключённой платы CYD; геолокация мобильного устройства недоступна.";return;}
  status.textContent=err.code===1?"ДОСТУП ЗАПРЕЩЁН":err.code===2?"НЕТ СИГНАЛА":"ТАЙМ-АУТ";
  const details=err.code===1?"Браузер или система запретили геолокацию. В настройках устройства откройте разрешения сайта и включите «Местоположение»."
   :err.code===2?"Устройство не смогло определить координаты. Включите службы геолокации, выйдите к открытому небу и повторите запрос."
   :"Поиск координат занял слишком много времени. Проверьте системную геолокацию и повторите запрос.";
  note.textContent=details+" Если ранее выбрали «Запретить», измените разрешение сайта в настройках браузера.";
 };
 try{
  geoWatchId=navigator.geolocation.watchPosition(onPosition,onError,{enableHighAccuracy:true,maximumAge:0,timeout:30000});
 }catch(err){if(activeObserverSource!=="CYD"){status.textContent="ОШИБКА GPS";note.textContent="Не удалось запустить геолокацию: "+err.message;}}
 if(navigator.permissions&&navigator.permissions.query){
  navigator.permissions.query({name:"geolocation"}).then(p=>{
   if(p.state==="denied"&&activeObserverSource!=="CYD"){status.textContent="ДОСТУП ЗАПРЕЩЁН";note.textContent="Доступ к местоположению заблокирован в настройках браузера. Разрешите геолокацию для cyd-satellite-tracker.pages.dev и нажмите кнопку ещё раз.";}
  }).catch(()=>{});
 }
}
$("enableDeviceSensors").addEventListener("click",()=>{startDeviceLocation();startDeviceOrientation();});
function updateDemoNavigation(){if(deviceHeading===null){$("radarHeading").textContent="—";$("compassDirection").textContent="Ожидание датчика ориентации";}}
function addLog(code,message){const d=new Date();logItems.unshift([d.toLocaleTimeString("ru-RU"),code,message,message]);logItems=logItems.slice(0,30);renderLog();}
function renderLog(){$("fullLog").innerHTML=logItems.map(row=>'<div class="log-row"><i class="event-dot '+(row[1]==="STOP"?"orange":row[1]==="NET"?"green":"blue")+'"></i><time>'+row[0]+'</time><code>'+row[1]+'</code><p>'+(lang==="en"?row[3]:row[2])+'</p></div>').join("");$("logCount").textContent=logItems.length+" EVENTS";}
$("clearLog").addEventListener("click",()=>{logItems=[];renderLog();});
function tick(){const d=new Date();$("clock").textContent=d.toLocaleTimeString(lang==="ru"?"ru-RU":"en-GB");$("today").textContent=d.toLocaleDateString(lang==="ru"?"ru-RU":"en-GB",{day:"2-digit",month:"long",year:"numeric"});}
tick();setInterval(tick,1000);setAxes(objectData.iss.az,objectData.iss.el);updateDemoNavigation();renderRadarObjects(true);renderLog();setLanguage("ru");