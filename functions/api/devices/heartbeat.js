import {json,digest,readJson} from "../auth/_shared.js";
export async function onRequestPost({request,env}) {
  const auth=request.headers.get("Authorization")||"",token=auth.startsWith("Bearer ")?auth.slice(7).trim():"";
  if(token.length<32||token.length>256)return json({error:"Требуется токен устройства"},401);
  const body=await readJson(request)||{};
  const telemetry={
    wifi_rssi:Number.isFinite(body.wifi_rssi)?Math.max(-127,Math.min(0,body.wifi_rssi)):null,
    ip:String(body.ip||"").slice(0,48),gps_valid:body.gps_valid===true,
    latitude:Number.isFinite(body.latitude)?Math.max(-90,Math.min(90,body.latitude)):null,
    longitude:Number.isFinite(body.longitude)?Math.max(-180,Math.min(180,body.longitude)):null,
    altitude:Number.isFinite(body.altitude)?Math.max(-1000,Math.min(100000,body.altitude)):null,
    gps_satellites:Number.isFinite(body.gps_satellites)?Math.max(0,Math.min(99,Math.round(body.gps_satellites))):null,
    gps_satellites_in_view:Number.isFinite(body.gps_satellites_in_view)?Math.max(0,Math.min(96,Math.round(body.gps_satellites_in_view))):null,
    gps_model:String(body.gps_model||"QUEScan AN251 / u-blox M10").slice(0,64),
    firmware:String(body.firmware||"").slice(0,40),
    hardware_id:/^CYD-[A-F0-9]{12}$/.test(String(body.hardware_id||""))?String(body.hardware_id):null,
    gps_connected:body.gps_connected===true,
    angle_sensor_connected:body.angle_sensor_connected===true,
    compass_connected:body.compass_connected===true,
    motor_drivers_connected:body.motor_drivers_connected===true,
    limit_switches_connected:body.limit_switches_connected===true
  };
  if(body.gnss&&typeof body.gnss==="object"&&!Array.isArray(body.gnss)) {
    const source=body.gnss,rawSystems=source.systems&&typeof source.systems==="object"?source.systems:{};
    const clampCount=value=>Number.isFinite(value)?Math.max(0,Math.min(96,Math.round(value))):0;
    const systems={};
    for(const key of ["gps","glonass","galileo","beidou","qzss","sbas","navic"])systems[key]=clampCount(rawSystems[key]);
    const allowedSystems=new Set(["GPS","GLONASS","GALILEO","BEIDOU","QZSS","SBAS","NAVIC"]);
    const satellites=Array.isArray(source.satellites)?source.satellites.slice(0,96).map(sat=>{
      const system=String(sat?.system||"").toUpperCase();
      const svid=Number(sat?.svid);
      if(!allowedSystems.has(system)||!Number.isInteger(svid)||svid<1||svid>999)return null;
      const bounded=(value,min,max,fallback)=>Number.isFinite(value)?Math.max(min,Math.min(max,Math.round(value))):fallback;
      return {
        system,svid,
        elevation_deg:bounded(sat.elevation_deg,-1,90,-1),
        azimuth_deg:bounded(sat.azimuth_deg,-1,359,-1),
        cn0_dbhz:bounded(sat.cn0_dbhz,0,99,0),
        age_ms:bounded(sat.age_ms,0,60000,0)
      };
    }).filter(Boolean):[];
    telemetry.gnss={
      receiver:"QUEScan AN251 / u-blox M10",
      protocol:"NMEA 4.11",
      baud_rate:115200,
      data_valid:source.data_valid===true,
      satellites_in_view:clampCount(source.satellites_in_view),
      satellites_in_use:clampCount(source.satellites_in_use),
      systems,satellites
    };
  }
  const tokenHash=await digest(token),now=Math.floor(Date.now()/1000);
  const result=await env.DB.prepare("UPDATE device_links SET last_seen_at=?,telemetry_json=?,telemetry_at=? WHERE token_hash=? AND revoked_at IS NULL AND linked_at IS NOT NULL").bind(now,JSON.stringify(telemetry),now,tokenHash).run();
  if(!(result.meta?.changes||0))return json({error:"Устройство не авторизовано или отключено"},401);
  return json({ok:true,server_time:now});
}
export function onRequest({request}){return json({error:"Method not allowed"},405,{Allow:"POST"});}
