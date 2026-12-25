/**
 * @name 全自动感知环境伪装 (Level 14 - 策略组对齐 + 指纹保护版)
 * @author WilsonBryanz
 * @description 按目标域名所属策略组探测出口时区/国家/经纬度并注入伪装。
 * 修复 (2026-12-25):
 *  1. 探针用 $httpClient 的 node 参数指定策略组，出口与目标站点一致
 *     (旧版 ipinfo.io 走策略选择/香港，注入时区与 ChatGPT 美国出口相反)
 *  2. 缓存按策略组分开存，多策略并行互不覆盖
 *  3. Date 只改时区呈现，不偏移真实时间戳 (旧版 Date.now 被整体偏移)
 *  4. 移除 WebRTC 简陋桩与 hardwareConcurrency/deviceMemory 固定值
 *     (会弄坏 Discord 语音等功能，且本身即指纹)
 *  5. 语言表扩充至 20 国，未知国家只改时区不硬套 en-US/USD
 * 新增 (2026-12-25, 参考 omegaee/my-fingerprint 思路重写, 非原样移植):
 *  6. Canvas/WebGL/Audio 种子化微噪声 (按域名固定种子, 同站稳定跨站不可关联)
 *  7. WebGL 渲染器统一 Apple GPU; Fonts/DomRect 测量亚像素微扰
 *  8. Navigator 平台/厂商与 iPhone 一致; WebRTC 过滤 host 候选防局域网 IP 泄露
 *  未做: Worker/iframe 全覆盖注入 (Loon 响应改写做不到 document_start 主世界注入),
 *        屏幕尺寸伪造 (破坏布局), ServiceWorker/WebGPU (iOS 支持有限)
 */

try {
    const isResponse = typeof $response !== "undefined";
    const reqUrl = ($request && $request.url) || "";
    const host = (reqUrl.match(/^https?:\/\/([^\/:?#]+)/i) || [])[1] || "";

    // 域名 -> 策略组 (与 Wilson 配置分流一致；改分流时同步改这里)
    const GROUP_RULES = [
        [/(^|\.)(openai|chatgpt|anthropic|midjourney|grok|poe|character)\.com$|(^|\.)(claude|perplexity|mistral|character)\.ai$/, "ChatGPT"],
        [/(^|\.)(youtube|netflix|disneyplus|hulu|max|primevideo)\.com$|(^|\.)twitch\.tv$/, "国际媒体"],
        [/(^|\.)(facebook|instagram|twitter|reddit|discord|snapchat|pinterest|linkedin|meta)\.com$|(^|\.)x\.com$|(^|\.)threads\.net$/, "策略选择"],
        [/(^|\.)(browserleaks|ippure|ipkk)\.com$|(^|\.)(whoer|pixelscan)\.net$|(^|\.)ipip\.la$/, "策略选择"]
    ];
    let policy = "策略选择";
    for (const [re, p] of GROUP_RULES) { if (re.test(host)) { policy = p; break; } }
    const cachePrefix = "SRE13_" + policy + "_";

    const LANG = {
        US:["en-US","USD"], CA:["en-CA","CAD"], GB:["en-GB","GBP"], AU:["en-AU","AUD"],
        NZ:["en-NZ","NZD"], SG:["en-SG","SGD"], JP:["ja-JP","JPY"], KR:["ko-KR","KRW"],
        HK:["zh-HK","HKD"], TW:["zh-TW","TWD"], DE:["de-DE","EUR"], FR:["fr-FR","EUR"],
        NL:["nl-NL","EUR"], CH:["de-CH","CHF"], SE:["sv-SE","SEK"], IN:["en-IN","INR"],
        ID:["id-ID","IDR"], MY:["ms-MY","MYR"], TH:["th-TH","THB"], VN:["vi-VN","VND"],
        PH:["en-PH","PHP"]
    };

    function executeInject() {
        const targetTz = $persistentStore.read(cachePrefix + "TZ") || "America/Los_Angeles";
        const targetCc = $persistentStore.read(cachePrefix + "CC") || "US";
        const targetLoc = $persistentStore.read(cachePrefix + "LOC") || "34.0522,-118.2437";
        const lang = LANG[targetCc] || null;
        const [lat, lon] = targetLoc.split(",").map(Number);

        if (!isResponse) {
            const headers = $request.headers;
            const keys = {};
            for (const k in headers) keys[k.toLowerCase()] = k;
            if (lang && keys["accept-language"]) headers[keys["accept-language"]] = lang[0] + "," + lang[0].split("-")[0] + ";q=0.9";
            for (const h of ["x-timezone", "timezone", "tz"]) {
                if (keys[h]) headers[keys[h]] = targetTz;
            }
            $done({ headers });
            return;
        }

        const headers = $response.headers;
        const keys = {};
        for (const k in headers) keys[k.toLowerCase()] = k;
        const contentType = headers[keys["content-type"]] || "";
        if (!contentType.toLowerCase().includes("text/html")) { $done({ headers }); return; }

        headers[keys["cache-control"] || "Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0";
        if (keys["etag"]) delete headers[keys["etag"]];
        if (keys["last-modified"]) delete headers[keys["last-modified"]];

        const injectJS = `<script>
(function(){
  var targetTz = ${JSON.stringify(targetTz)};
  var fakeLat = ${isFinite(lat) ? lat : 34.0522};
  var fakeLon = ${isFinite(lon) ? lon : -118.2437};
  var lang = ${JSON.stringify(lang ? lang[0] : null)};
  var currency = ${JSON.stringify(lang ? lang[1] : null)};

  // 时区偏移 (分钟, 与 getTimezoneOffset 同号: UTC 以东为负)
  var targetOffsetMin = 0, fakeGmt = "+0000";
  try {
    var f = new Intl.DateTimeFormat("en-US",{timeZone:targetTz,timeZoneName:"longOffset"}).format(new Date());
    var m = f.match(/GMT([+-])(\\d{2}):?(\\d{2})?/);
    if (m) {
      targetOffsetMin = (m[1]==="+"?-1:1) * (parseInt(m[2],10)*60 + parseInt(m[3]||"0",10));
      fakeGmt = m[1] + m[2] + (m[3]||"00");
    }
  } catch(e) {}
  var fakeTzStr = "GMT" + fakeGmt + " (" + targetTz + ")";
  var tzRegex = /GMT[+-]\\d{4}\\s*\\(.*?\\)/;

  // 只改呈现, 不动 epoch 时间戳
  var DP = Date.prototype;
  var oToString = DP.toString, oToTime = DP.toTimeString;
  DP.getTimezoneOffset = function(){ return targetOffsetMin; };
  DP.toString = function(){ return oToString.call(this).replace(tzRegex, fakeTzStr); };
  DP.toTimeString = function(){ return oToTime.call(this).replace(tzRegex, fakeTzStr); };

  var oDTF = Intl.DateTimeFormat;
  Intl.DateTimeFormat = function(locales, opts){
    opts = Object.assign({}, opts || {});
    if (!opts.timeZone) opts.timeZone = targetTz;
    return new oDTF(locales || lang || undefined, opts);
  };
  Intl.DateTimeFormat.prototype = oDTF.prototype;
  Intl.DateTimeFormat.supportedLocalesOf = oDTF.supportedLocalesOf;

  if (lang) {
    var oNF = Intl.NumberFormat;
    Intl.NumberFormat = function(locales, opts){
      opts = Object.assign({}, opts || {});
      if (!opts.currency && opts.style === "currency" && currency) opts.currency = currency;
      return new oNF(locales || lang, opts);
    };
    Intl.NumberFormat.prototype = oNF.prototype;
    Intl.NumberFormat.supportedLocalesOf = oNF.supportedLocalesOf;

    try {
      var navProto = Object.getPrototypeOf(navigator);
      Object.defineProperty(navProto, "language", { get: function(){ return lang; } });
      Object.defineProperty(navProto, "languages", { get: function(){ return [lang, lang.split("-")[0]]; } });
    } catch(e) {}
  }

  if (navigator.geolocation) {
    var mock = { coords:{ latitude:fakeLat, longitude:fakeLon, accuracy:100,
      altitude:null, altitudeAccuracy:null, heading:null, speed:null }, timestamp: Date.now() };
    navigator.geolocation.getCurrentPosition = function(ok){ if(ok) setTimeout(function(){ ok(mock); }, 100); };
    navigator.geolocation.watchPosition = function(ok){ if(ok) setTimeout(function(){ ok(mock); }, 100); return 1; };
    navigator.geolocation.clearWatch = function(){};
  }

  // ===== 指纹保护 (Level 14 新增, 参考 omegaee/my-fingerprint 思路重写) =====
  // 种子按域名固定: 同站指纹稳定, 与真实值不同, 跨站不可关联
  var seed = 2166136261;
  var hn = location.hostname || "";
  for (var si = 0; si < hn.length; si++) { seed ^= hn.charCodeAt(si); seed = Math.imul(seed, 16777619); }
  function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 10000) / 10000; }
  var noiseAmp = 1 + Math.floor(rnd() * 3); // 1~3

  // Canvas: 导出/读像素时在副本上加微噪声, 不动页面可见画布
  try {
    var oToDataURL = HTMLCanvasElement.prototype.toDataURL;
    var oToBlob = HTMLCanvasElement.prototype.toBlob;
    function noisedCopy(src) {
      var c = document.createElement("canvas");
      c.width = src.width; c.height = src.height;
      var ctx = c.getContext("2d");
      ctx.drawImage(src, 0, 0);
      if (c.width && c.height) {
        var img = ctx.getImageData(0, 0, c.width, c.height);
        var d = img.data;
        for (var i = 0; i < d.length; i += 4) {
          if (d[i + 3] === 0) continue;
          d[i] = Math.max(0, Math.min(255, d[i] + ((i >> 2) % noiseAmp === 0 ? 1 : -1)));
        }
        ctx.putImageData(img, 0, 0);
      }
      return c;
    }
    HTMLCanvasElement.prototype.toDataURL = function() {
      try { return oToDataURL.apply(noisedCopy(this), arguments); }
      catch (e) { return oToDataURL.apply(this, arguments); }
    };
    if (oToBlob) HTMLCanvasElement.prototype.toBlob = function(cb) {
      try { return oToBlob.apply(noisedCopy(this), arguments); }
      catch (e) { return oToBlob.apply(this, arguments); }
    };
  } catch (e) {}

  // WebGL: readPixels 微噪声 + 渲染器信息统一为 Apple GPU (与 iPhone 一致)
  try {
    [window.WebGLRenderingContext, window.WebGL2RenderingContext].forEach(function(GL) {
      if (!GL) return;
      var oReadPixels = GL.prototype.readPixels;
      GL.prototype.readPixels = function() {
        var r = oReadPixels.apply(this, arguments);
        try {
          var px = arguments[6];
          if (px && px.length) {
            for (var i = 0; i < px.length; i += 4) {
              px[i] = Math.max(0, Math.min(255, px[i] + (i % (noiseAmp * 4) === 0 ? 1 : 0)));
            }
          }
        } catch (e) {}
        return r;
      };
      var oGetParam = GL.prototype.getParameter;
      GL.prototype.getParameter = function(p) {
        var ext = null;
        try { ext = this.getExtension("WEBGL_debug_renderer_info"); } catch (e) {}
        if (ext && p === ext.UNMASKED_VENDOR_WEBGL) return "Apple Inc.";
        if (ext && p === ext.UNMASKED_RENDERER_WEBGL) return "Apple GPU";
        return oGetParam.call(this, p);
      };
    });
  } catch (e) {}

  // Audio: 分析器/缓冲区数据加极微噪声
  try {
    if (window.AnalyserNode) {
      var oFloat = AnalyserNode.prototype.getFloatFrequencyData;
      AnalyserNode.prototype.getFloatFrequencyData = function(arr) {
        oFloat.call(this, arr);
        for (var i = 0; i < arr.length; i++) arr[i] += (rnd() - 0.5) * 0.0001;
      };
    }
    if (window.AudioBuffer) {
      var oChan = AudioBuffer.prototype.getChannelData;
      AudioBuffer.prototype.getChannelData = function() {
        var d = oChan.apply(this, arguments);
        var copy = new Float32Array(d);
        for (var i = 0; i < copy.length; i += 100) copy[i] += (rnd() - 0.5) * 0.0000001;
        return copy;
      };
    }
  } catch (e) {}

  // Fonts/DomRect: 测量结果亚像素微扰, 破坏字体枚举与布局指纹
  try {
    var oMeasure = CanvasRenderingContext2D.prototype.measureText;
    CanvasRenderingContext2D.prototype.measureText = function() {
      var m = oMeasure.apply(this, arguments);
      try {
        Object.defineProperty(m, "width", { value: m.width + (rnd() - 0.5) * 0.01 });
      } catch (e) {}
      return m;
    };
    var oRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function() {
      var r = oRect.call(this);
      var dx = (rnd() - 0.5) * 0.01, dy = (rnd() - 0.5) * 0.01;
      return { x: r.x + dx, y: r.y + dy, width: r.width + dx, height: r.height + dy,
        top: r.top + dy, left: r.left + dx, right: r.right + dx, bottom: r.bottom + dy,
        toJSON: function() { return this; } };
    };
  } catch (e) {}

  // Navigator: 与 iPhone Safari 一致的固定值 (不伪造桌面特征)
  try {
    var np = Object.getPrototypeOf(navigator);
    var defs = { platform: "iPhone", vendor: "Apple Computer, Inc.", maxTouchPoints: 5 };
    Object.keys(defs).forEach(function(k) {
      try { Object.defineProperty(np, k, { get: function() { return defs[k]; } }); } catch (e) {}
    });
  } catch (e) {}

  // WebRTC: 过滤 host 型 ICE 候选, 防局域网 IP 泄露 (不禁用功能)
  try {
    if (window.RTCPeerConnection) {
      var oRTC = window.RTCPeerConnection;
      window.RTCPeerConnection = function() {
        var pc = new (Function.prototype.bind.apply(oRTC, [null].concat([].slice.call(arguments))))();
        var oAdd = pc.addEventListener.bind(pc);
        pc.addEventListener = function(type, fn) {
          if (type === "icecandidate") {
            return oAdd(type, function(ev) {
              if (ev.candidate && / typ host/.test(ev.candidate.candidate || "")) return;
              fn(ev);
            });
          }
          return oAdd.apply(null, arguments);
        };
        return pc;
      };
      window.RTCPeerConnection.prototype = oRTC.prototype;
    }
  } catch (e) {}
})();
</script>`;

        let body = $response.body;
        if (body && typeof body === "string") {
            if (/<head[^>]*>/i.test(body)) body = body.replace(/(<head[^>]*>)/i, "$1" + injectJS);
            else if (/<html[^>]*>/i.test(body)) body = body.replace(/(<html[^>]*>)/i, "$1" + injectJS);
            else body = injectJS + body;
            $done({ body, headers });
        } else {
            $done({ headers });
        }
    }

    const lastCheck = parseInt($persistentStore.read(cachePrefix + "LAST") || "0", 10);
    const now = Date.now();
    if (now - lastCheck > 120000) {
        // node 指定策略组: 探针出口 = 目标站点出口
        $httpClient.get({ url: "https://ipinfo.io/json", timeout: 3000, node: policy }, function (error, response, data) {
            if (!error && data) {
                try {
                    const obj = JSON.parse(data);
                    if (obj.timezone && obj.country) {
                        $persistentStore.write(obj.timezone, cachePrefix + "TZ");
                        $persistentStore.write(obj.country, cachePrefix + "CC");
                        if (obj.loc) $persistentStore.write(obj.loc, cachePrefix + "LOC");
                        $persistentStore.write(now.toString(), cachePrefix + "LAST");
                    }
                } catch (e) {}
            }
            executeInject();
        });
    } else {
        executeInject();
    }
} catch (e) {
    if (typeof $response !== "undefined") $done({ body: $response.body, headers: $response.headers });
    else $done({ headers: $request.headers });
}
