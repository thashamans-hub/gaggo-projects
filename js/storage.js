/* ============================================================
   TERRARIUM — lagringslager
   Tre adaptrar: local (IndexedDB-demo), supabase, cloudinary.
   Alla exponerar: init, upload(file, onProgress), remove(meta),
   list(), getUrl(meta), canDelete.
   ============================================================ */
(function () {
  'use strict';

  var LS_SETTINGS = 'terrarium.settings.v1';
  var LS_FILES = 'terrarium.files.v1';
  var LS_ACTIVITY = 'terrarium.activity.v1';
  var LS_ACHIEVEMENTS = 'terrarium.achievements.v1';
  var LS_TRASH = 'terrarium.trash.v1';
  var LS_RECENT = 'terrarium.recent.v1';
  var LS_TOUR = 'terrarium.tour.v1';
  var LS_PENDING_UPLOADS = 'terrarium.pending-uploads.v1';
  var LS_ALBUMS = 'terrarium.albums.v1';
  var LS_SAVED = 'terrarium.saved-collections.v1';
  var LS_SESSION = 'terrarium.session.v1';
  var LS_STREAK = 'terrarium.streak.v1';
  var DB_NAME = 'terrarium-files';
  var STORE = 'files';

  var base = window.TERRARIUM_CONFIG || {};
  var settings = merge(base, readJSON(LS_SETTINGS, {}));
  var objectUrls = {}; // id -> blob url (local adapter)

  function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  // Djup merge där b alltid vinner (tidigare ignorerades befintliga nycklar,
  // vilket gjorde att sparade inställningar aldrig tog effekt).
  function merge(a, b) {
    var out = {};
    Object.keys(a || {}).forEach(function (k) {
      out[k] = isPlainObject(a[k]) ? merge(a[k], {}) : a[k];
    });
    Object.keys(b || {}).forEach(function (k) {
      out[k] = (isPlainObject(b[k]) && isPlainObject(out[k]))
        ? merge(out[k], b[k]) : b[k];
    });
    return out;
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'f_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  function safeName(name) {
    return String(name || 'file').replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '') || 'file';
  }

  function encPath(path) {
    return String(path).split('/').map(encodeURIComponent).join('/');
  }

  function fmtBytes(n) {
    if (!n && n !== 0) return '–';
    var units = ['B', 'KB', 'MB', 'GB', 'TB'];
    var i = 0;
    n = Number(n);
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
    return (i === 0 ? n : n.toFixed(n < 10 ? 1 : 0)) + ' ' + units[i];
  }

  /* ---------- Smart kategorisering & auto-organize ---------- */
  function categoryOf(type, name) {
    var t = String(type || '').toLowerCase();
    var n = String(name || '').toLowerCase();
    if (t.indexOf('image/') === 0 || /\.(png|jpe?g|gif|webp|svg|avif|heic)$/.test(n)) return 'image';
    if (t.indexOf('video/') === 0 || /\.(mp4|mov|webm|mkv|avi)$/.test(n)) return 'video';
    if (t.indexOf('audio/') === 0 || /\.(mp3|wav|ogg|m4a|flac)$/.test(n)) return 'audio';
    if (/\.(zip|rar|7z|tar|gz)$/.test(n) || t.indexOf('zip') >= 0) return 'archive';
    if (/\.(js|ts|jsx|tsx|html|css|json|md|py|rs|go|java|swift|kt|sh|yml|yaml|xml)$/.test(n)) return 'code';
    if (/\.(pdf|doc|docx|txt|rtf|xls|xlsx|ppt|pptx|csv)$/.test(n) || t.indexOf('pdf') >= 0) return 'doc';
    return 'other';
  }

  function folderForCategory(cat) {
    var map = { image: 'Bilder', video: 'Video', audio: 'Ljud', code: 'Kod', doc: 'Dokument', archive: 'Arkiv', other: 'Övrigt' };
    return map[cat] || 'Övrigt';
  }

  function suggestTagsFor(f) {
    var out = [], n = String(f.name || '').toLowerCase(), c = categoryOf(f.type, f.name);
    if (c === 'image') out.push('bilder');
    if (c === 'video') out.push('video');
    if (c === 'audio') out.push('ljud');
    if (c === 'code') out.push('kod');
    if (c === 'doc') out.push('dokument');
    if (c === 'archive') out.push('arkiv');
    if (/screen|skärm|shot|capture/.test(n)) out.push('skärmdump');
    if (/rapport|report/.test(n)) out.push('rapport');
    if (/backup|säkerhet/.test(n)) out.push('backup');
    var year = new Date(f.createdAt).getFullYear();
    if (year) out.push(String(year));
    return out.filter(function (t, i) { return out.indexOf(t) === i; });
  }

  function localFiles() {
    var files = readJSON(LS_FILES, []);
    // Optimera – ta bort tomma poster
    var clean = files.filter(function (f) { return f && f.id; });
    if (clean.length !== files.length) writeJSON(LS_FILES, clean);
    return clean;
  }
  function saveLocalFiles(list) { writeJSON(LS_FILES, list); }

  function upsertLocal(meta) {
    var list = localFiles();
    var i = list.findIndex(function (f) { return f.id === meta.id; });
    if (i >= 0) list[i] = meta; else list.unshift(meta);
    saveLocalFiles(list);
    return meta;
  }

  function removeLocal(id) {
    saveLocalFiles(localFiles().filter(function (f) { return f.id !== id; }));
  }

  /* ---------- IndexedDB-hjälp ---------- */
  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error('IndexedDB stöds inte'));
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('DB-fel')); };
    });
  }

  function idbPut(key, value) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function idbGet(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var r = tx.objectStore(STORE).get(key);
        r.onsuccess = function () { resolve(r.result); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }

  function idbDelete(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  /* ---------- XHR med progress ---------- */
  function xhrSend(opts) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      if (opts.signal) {
        if (opts.signal.aborted) return reject(new DOMException('Avbruten', 'AbortError'));
        opts.signal.addEventListener('abort', function () { xhr.abort(); }, { once: true });
      }
      xhr.onabort = function () { reject(new DOMException('Avbruten', 'AbortError')); };
      xhr.responseType = opts.responseType || '';
      xhr.open(opts.method || 'GET', opts.url);
      Object.keys(opts.headers || {}).forEach(function (k) {
        xhr.setRequestHeader(k, opts.headers[k]);
      });
      if (opts.onProgress) {
        xhr.upload.onprogress = function (e) {
          if (e.lengthComputable) opts.onProgress(Math.min(100, Math.round(e.loaded / e.total * 100)));
        };
      }
      xhr.onload = function () {
        if (xhr.responseType === 'arraybuffer') {
          if (xhr.status >= 200 && xhr.status < 300) resolve(new Uint8Array(xhr.response));
          else reject(new Error('HTTP ' + xhr.status));
          return;
        }
        var body = null;
        try { body = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch (e) { body = xhr.responseText; }
        if (xhr.status >= 200 && xhr.status < 300) resolve(body || {});
        else reject(new Error((body && (body.message || body.error)) || ('HTTP ' + xhr.status)));
      };
      xhr.onerror = function () { reject(new Error('Nätverksfel – kolla uppkoppling och CORS.')); };
      xhr.send(opts.body || null);
    });
  }

  /* ============================================================
     LOKAL ADAPTER (demo, filer stannar i webbläsaren)
     ============================================================ */
  var LocalAdapter = {
    id: 'local',
    name: 'Lokal demo',
    canDelete: true,
    isDemo: true,

    init: function () { return Promise.resolve(true); },

    upload: function (file, onProgress) {
      var id = uid();
      onProgress && onProgress(6);
      return new Promise(function (r) { setTimeout(r, 90); }).then(function () {
        onProgress && onProgress(62);
        return idbPut(id, file);
      }).then(function () {
        onProgress && onProgress(100);
        var url = URL.createObjectURL(file);
        objectUrls[id] = url;
        return upsertLocal({
          id: id,
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          path: id,
          url: url,
          local: true,
          createdAt: new Date().toISOString(),
          starred: false,
          tags: []
        });
      });
    },

    list: function () {
      var metas = localFiles();
      return Promise.all(metas.map(function (m) {
        if (!m.local) return m;
        return idbGet(m.id).then(function (blob) {
          if (blob) {
            if (!objectUrls[m.id]) objectUrls[m.id] = URL.createObjectURL(blob);
            m.url = objectUrls[m.id];
          }
          return m;
        }).catch(function () { return m; });
      }));
    },

    remove: function (meta) {
      if (objectUrls[meta.id]) { URL.revokeObjectURL(objectUrls[meta.id]); delete objectUrls[meta.id]; }
      removeLocal(meta.id);
      return idbDelete(meta.id).catch(function () {});
    },

    getUrl: function (meta) { return Promise.resolve(meta.url || ''); }
  };

  /* ============================================================
     SUPABASE ADAPTER
     ============================================================ */
  function sbConfig() { return settings.supabase || {}; }

  function sbHeaders(extra) {
    var c = sbConfig();
    var h = {
      'apikey': c.anonKey || '',
      'Authorization': 'Bearer ' + (c.anonKey || '')
    };
    Object.keys(extra || {}).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  var SupabaseAdapter = {
    id: 'supabase',
    name: 'Supabase',
    canDelete: true,
    isDemo: false,

    init: function () {
      var c = sbConfig();
      if (!c.url || !c.anonKey) return Promise.reject(new Error('Supabase-URL och anon-nyckel saknas.'));
      return Promise.resolve(true);
    },

    upload: function (file, onProgress, signal) {
      var c = sbConfig();
      var id = uid();
      var path = new Date().getFullYear() + '/' +
        String(new Date().getMonth() + 1).padStart(2, '0') + '/' +
        id + '-' + safeName(file.name);
      var objectUrl = String(c.url).replace(/\/$/, '') +
        '/storage/v1/object/' + encodeURIComponent(c.bucket || 'vault') + '/' + encPath(path);
      var publicUrl = String(c.url).replace(/\/$/, '') +
        '/storage/v1/object/public/' + encodeURIComponent(c.bucket || 'vault') + '/' + encPath(path);

      return xhrSend({
        method: 'POST',
        url: objectUrl,
        headers: sbHeaders({
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'false',
          'cache-control': '3600'
        }),
        body: file,
        onProgress: onProgress,
        signal: signal
      }).then(function () {
        var meta = {
          id: id,
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          path: path,
          url: publicUrl,
          createdAt: new Date().toISOString(),
          starred: false,
          tags: []
        };
        upsertLocal(meta);
        if (c.syncMetadata) {
          return xhrSend({
            method: 'POST',
            url: String(c.url).replace(/\/$/, '') + '/rest/v1/vault_files',
            headers: sbHeaders({ 'Content-Type': 'application/json', 'Prefer': 'return=minimal' }),
            body: JSON.stringify({
              id: meta.id, name: meta.name, size: meta.size, type: meta.type,
              path: meta.path, url: meta.url, createdAt: meta.createdAt,
              starred: false, tags: []
            })
          }).then(function () { return meta; }).catch(function (e) {
            console.warn('[Terrarium] Metadata kunde inte synkas:', e.message);
            meta.syncWarning = true;
            upsertLocal(meta);
            return meta;
          });
        }
        return meta;
      });
    },

    list: function () {
      var c = sbConfig();
      if (!c.syncMetadata) return Promise.resolve(localFiles());
      return xhrSend({
        method: 'GET',
        url: String(c.url).replace(/\/$/, '') + '/rest/v1/vault_files?select=*&order=createdAt.desc',
        headers: sbHeaders()
      }).then(function (rows) {
        if (Array.isArray(rows)) {
          saveLocalFiles(rows);
          var bucket = c.bucket || 'vault';
          var baseUrl = String(c.url).replace(/\/$/, '');
          return Promise.all(rows.map(function (r) {
            if (r.local) return r;
            var objUrl = baseUrl + '/storage/v1/object/public/' + encodeURIComponent(bucket) + '/' + encPath(r.path || '');
            return xhrSend({ method: 'GET', url: objUrl, responseType: 'arraybuffer' }).then(function (buf) {
              var blob = new Blob([buf], { type: (r.type || 'application/octet-stream') });
              return idbPut(r.id, blob).then(function () { return r; });
            }).catch(function () { return r; });
          })).then(function (rs) { return rs; });
        }
        return localFiles();
      }).catch(function (e) {
        console.warn('[Terrarium] Kunde inte hämta metadata:', e.message);
        return localFiles();
      });
    },

    getBlob: function (meta) {
      var c = sbConfig();
      var baseUrl = String(c.url || '').replace(/\/$/, '');
      var url = baseUrl + '/storage/v1/object/public/' + encodeURIComponent(c.bucket || 'vault') + '/' + encPath(meta.path || meta.url || '');
      return xhrSend({ method: 'GET', url: url, responseType: 'arraybuffer' }).then(function (buf) {
        return new Blob([buf], { type: meta.type || 'application/octet-stream' });
      });
    },

    remove: function (meta) {
      var c = sbConfig();
      var baseUrl = String(c.url).replace(/\/$/, '');
      removeLocal(meta.id);
      var p1 = xhrSend({
        method: 'DELETE',
        url: baseUrl + '/storage/v1/object/' + encodeURIComponent(c.bucket || 'vault') + '/' + encPath(meta.path),
        headers: sbHeaders()
      }).catch(function () {});
      var p2 = c.syncMetadata
        ? xhrSend({
            method: 'DELETE',
            url: baseUrl + '/rest/v1/vault_files?id=eq.' + encodeURIComponent(meta.id),
            headers: sbHeaders()
          }).catch(function () {})
        : Promise.resolve();
      return Promise.all([p1, p2]);
    },

    getUrl: function (meta) { return Promise.resolve(meta.url || ''); }
  };

  /* ============================================================
     CLOUDINARY ADAPTER (unsigned upload)
     ============================================================ */
  function ccConfig() { return settings.cloudinary || {}; }

  var CloudinaryAdapter = {
    id: 'cloudinary',
    name: 'Cloudinary',
    canDelete: true, // appen gör mjuk radering till papperskorgen; permanent rensning sker explicit
    isDemo: false,

    init: function () {
      var c = ccConfig();
      if (!c.cloudName || !c.uploadPreset) {
        return Promise.reject(new Error('Cloudinary cloud name och upload preset saknas.'));
      }
      return Promise.resolve(true);
    },

    upload: function (file, onProgress, signal) {
      var c = ccConfig();
      var id = uid();
      var fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', c.uploadPreset);
      fd.append('folder', c.folder || 'terrarium');
      fd.append('public_id', id + '-' + safeName(file.name).replace(/\.[^.]+$/, ''));
      fd.append('resource_type', 'auto');

      return xhrSend({
        method: 'POST',
        url: 'https://api.cloudinary.com/v1_1/' + encodeURIComponent(c.cloudName) + '/auto/upload',
        body: fd,
        onProgress: onProgress,
        signal: signal
      }).then(function (res) {
        if (!res || !res.secure_url) throw new Error('Cloudinary returnerade ingen URL.');
        var meta = {
          id: id,
          name: file.name,
          size: res.bytes || file.size,
          type: res.resource_type === 'image' ? (res.format ? 'image/' + res.format : file.type)
                : (file.type || 'application/octet-stream'),
          path: res.public_id || id,
          url: res.secure_url,
          createdAt: new Date().toISOString(),
          starred: false,
          tags: []
        };
        upsertLocal(meta);
        return meta;
      });
    },

    list: function () { return Promise.resolve(localFiles()); },

    remove: function (meta) {
      removeLocal(meta.id);
      return Promise.resolve(true);
    },

    getUrl: function (meta) { return Promise.resolve(meta.url || ''); }
  };

  /* ============================================================
     TMPFILES — gratis moln utan konto (publika länkar)
     ============================================================ */
  var TmpFilesAdapter = {
    id: 'tmpfiles',
    name: 'Gratis moln · TmpFiles',
    canDelete: true,
    isDemo: false,

    init: function () { return Promise.resolve(true); },

    upload: function (file, onProgress, signal) {
      var fd = new FormData();
      fd.append('file', file, file.name || 'fil');
      var onNetlify = typeof location !== 'undefined' && /netlify\.app$/i.test(location.hostname || '');
      var urls = [];
      if (onNetlify) urls.push('api/tmpfiles');
      urls.push('https://tmpfiles.org/api/v1/upload', 'https://tmpfiles.org/api/v1/upload');
      function attempt(i) {
        if (i >= urls.length) return Promise.reject(new Error('TmpFiles accepterade inte uppladdningen'));
        return xhrSend({ method: 'POST', url: urls[i], body: fd, onProgress: onProgress, signal: signal })
          .catch(function (e) {
            if (signal && signal.aborted) throw e;
            return attempt(i + 1);
          });
      }
      return attempt(0).then(function (res) {
        var shareUrl = res && res.data && res.data.url;
        if (!shareUrl) throw new Error('TmpFiles returnerade ingen länk');
        var direct = String(shareUrl).replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
        var meta = {
          id: uid(),
          name: file.name || 'fil',
          size: file.size,
          type: file.type || 'application/octet-stream',
          path: shareUrl,
          url: direct,
          createdAt: new Date().toISOString(),
          starred: false,
          tags: []
        };
        upsertLocal(meta);
        return meta;
      });
    },

    list: function () { return Promise.resolve(localFiles()); },

    remove: function (meta) {
      removeLocal(meta.id);
      return Promise.resolve(true);
    },

    getUrl: function (meta) { return Promise.resolve(meta.url || ''); }
  };

  /* ============================================================
     CATBOX — permanent gratislagring via same-origin proxy
     ============================================================ */
  var catboxReady = false;
  var sbClientCache = null;

  var CatboxAdapter = {
    id: 'catbox',
    name: 'Permanent gratis · Catbox',
    canDelete: true,
    isDemo: false,

    init: function () {
      if (catboxReady) return Promise.resolve(true);
      return checkCatbox().then(function (ok) {
        catboxReady = ok;
        return ok ? true : Promise.reject(new Error('Proxy till Catbox saknas'));
      });
    },

    upload: function (file, onProgress, signal) {
      var fd = new FormData();
      fd.append('reqtype', 'fileupload');
      fd.append('fileToUpload', file, file.name || 'fil');
      return xhrSend({
        method: 'POST',
        url: 'api/filehost',
        body: fd,
        onProgress: onProgress,
        signal: signal
      }).then(function (res) {
        var url = String(res || '').trim();
        if (!/^https?:\/\//i.test(url)) throw new Error('Catbox returnerade ingen länk');
        var meta = {
          id: uid(),
          name: file.name || 'fil',
          size: file.size,
          type: file.type || 'application/octet-stream',
          path: url,
          url: url,
          permanent: true,
          createdAt: new Date().toISOString(),
          starred: false,
          tags: []
        };
        upsertLocal(meta);
        return meta;
      });
    },

    list: function () { return Promise.resolve(localFiles()); },

    remove: function (meta) {
      removeLocal(meta.id);
      return Promise.resolve(true);
    },

    getUrl: function (meta) { return Promise.resolve(meta.url || ''); }
  };

  function checkCatbox() {
    var fd = new FormData();
    fd.append('reqtype', 'fileupload');
    fd.append('fileToUpload', new File(['ping'], 'ping.txt', { type: 'text/plain' }), 'ping.txt');
    return xhrSend({ method: 'POST', url: 'api/filehost', body: fd })
      .then(function (res) { catboxReady = /^https?:\/\//i.test(String(res || '').trim()); return catboxReady; })
      .catch(function () { catboxReady = false; return false; });
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  var adapters = { local: LocalAdapter, supabase: SupabaseAdapter, cloudinary: CloudinaryAdapter, tmpfiles: TmpFilesAdapter, catbox: CatboxAdapter };

  var Store = {
    settings: settings,
    adapters: adapters,
    fmtBytes: fmtBytes,

    saveSettings: function (patch) {
      settings = merge(settings, patch || {});
      writeJSON(LS_SETTINGS, settings);
      Store.settings = settings;
      return settings;
    },

    resetSettings: function () {
      localStorage.removeItem(LS_SETTINGS);
      settings = merge(base, {});
      Store.settings = settings;
      return settings;
    },

    checkCatbox: checkCatbox,

    // Validera sparad konfiguration. Felaktiga/ofsäkrade nycklar ska aldrig
    // låsa användaren i ett läge där uppladdningar tyst misslyckas.
    // Testar en molnkonfiguration innan den sparas.
    testConnection: function (provider, config) {
      config = config || {};
      if (provider === 'tmpfiles') return Promise.resolve({ ok: true, text: 'TmpFiles behöver inget konto – klart.' });
      if (provider === 'catbox') {
        return checkCatbox().then(function (ok) {
          return ok ? { ok: true, text: 'Permanentlagring ansluten – filer stannar kvar.' }
                    : { ok: false, text: 'Proxy saknas. Publicera på Netlify med _redirects, eller använd TmpFiles.' };
        });
      }
      if (provider === 'cloudinary') {
        var c = config.cloudinary || {};
        if (!/^[a-z0-9_-]{2,}$/i.test(c.cloudName || '')) return Promise.resolve({ ok: false, text: 'Cloud name saknas eller är ogiltig.' });
        if (!(c.uploadPreset || '').trim()) return Promise.resolve({ ok: false, text: 'Upload preset saknas.' });
        return Promise.resolve({ ok: true, text: 'Cloudinary-konfigurationen ser giltig ut.' });
      }
      if (provider === 'supabase') {
        var s = config.supabase || {};
        if (!/^https?:\/\//i.test(s.url || '')) return Promise.resolve({ ok: false, text: 'Project URL saknas eller är ogiltig.' });
        if (!(s.anonKey || '').trim()) return Promise.resolve({ ok: false, text: 'Anon-nyckel saknas.' });
        return xhrSend({
          method: 'GET',
          url: String(s.url).replace(/\/$/, '') + '/rest/v1/vault_files?select=id&limit=1',
          headers: { apikey: s.anonKey, Authorization: 'Bearer ' + s.anonKey }
        }).then(function () {
          return { ok: true, text: 'Ansluten till Supabase.' };
        }).catch(function (e) {
          var msg = String(e.message || '');
          if (/404/.test(msg)) return { ok: true, text: 'Ansluten – kör SQL-filen för att skapa tabellen.' };
          return { ok: false, text: 'Kunde inte ansluta: ' + msg };
        });
      }
      return Promise.resolve({ ok: false, text: 'Okänd leverantör.' });
    },

    getAdapter: function () {
      var id = settings.provider || 'tmpfiles';
      if (id === 'supabase') {
        var s = settings.supabase || {};
        if (!/^https?:\/\//i.test(s.url || '') || !(s.anonKey || '').trim()) id = 'tmpfiles';
      }
      if (id === 'cloudinary') {
        var c = settings.cloudinary || {};
        if (!/^[a-z0-9_-]{2,}$/i.test(c.cloudName || '') || !(c.uploadPreset || '').trim()) id = 'tmpfiles';
      }
      if (id === 'catbox' && !catboxReady) id = 'tmpfiles';
      return adapters[id] || TmpFilesAdapter;
    },

    categoryOf: categoryOf,
    folderForCategory: folderForCategory,
    suggestTags: suggestTagsFor,

    // Smart auto-organize: tilldela filer en typbaserad mapp + lägg till
    // saknade typtaggar. Returnerar { moved, tagged, unchanged, count }.
    autoOrganize: function (files) {
      var source = Array.isArray(files) ? files : localFiles();
      var moved = 0, tagged = 0, unchanged = 0;
      var dirty = [];
      source.forEach(function (f) {
        if (!f || !f.id) return;
        var cat = categoryOf(f.type, f.name);
        var want = folderForCategory(cat);
        var wantTags = suggestTagsFor(f).map(function (t) { return String(t).toLowerCase(); });
        var haveTags = (f.tags || []).map(function (t) { return String(t).toLowerCase(); });
        var adds = wantTags.filter(function (t) { return t && haveTags.indexOf(t) < 0; });
        if (String(f.folder || '').trim() === want && !adds.length) { unchanged++; return; }
        if (String(f.folder || '').trim() !== want) moved++;
        f.folder = want;
        if (adds.length) {
          f.tags = (f.tags || []).slice();
          adds.forEach(function (t) { if (f.tags.map(String).indexOf(t) < 0) f.tags.push(t); });
          tagged++;
        }
        dirty.push(f);
      });
      return Promise.all(dirty.map(function (f) { return Store.updateMeta(f); })).then(function () {
        return { moved: moved, tagged: tagged, unchanged: unchanged, count: dirty.length };
      });
    },

    // Session/användare (Supabase auth) – håller kvar sessionen lokalt.
    getSessionUser: function () { return readJSON(LS_SESSION, null); },
    setSessionUser: function (u) { writeJSON(LS_SESSION, u); return u; },
    clearSessionUser: function () { try { localStorage.removeItem(LS_SESSION); } catch (e) {} return null; },

    sbClient: function () {
      var c = settings.supabase || {};
      if (!c.url || !c.anonKey) return null;
      if (sbClientCache) return sbClientCache;
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        try {
          sbClientCache = window.supabase.createClient(String(c.url).replace(/\/$/, ''), c.anonKey, {
            auth: { persistSession: true, autoRefreshToken: true, storageKey: 'gaggo-supabase' }
          });
          return sbClientCache;
        } catch (e) { sbClientCache = null; }
      }
      return null;
    },

    signInWithPassword: function (email, password) {
      var c = Store.sbClient();
      if (!c || !c.auth) return Promise.reject(new Error('Supabase-klient kunde inte initieras.'));
      return c.auth.signInWithPassword({ email: email, password: password });
    },

    signOutSupabase: function () {
      var c = Store.sbClient();
      if (!c || !c.auth) return Promise.resolve();
      return c.auth.signOut();
    },

    onAuthStateChange: function (cb) {
      var c = Store.sbClient();
      if (!c || !c.auth) return function () {};
      var h = c.auth.onAuthStateChange(function (event, session) {
        try { if (event === 'SIGNED_IN' && session) Store.setSessionUser({ email: session.user && session.user.email, id: session.user && session.user.id }); else if (event === 'SIGNED_OUT') Store.clearSessionUser(); } catch (e) {}
        cb(event, session);
      });
      return function () { if (h && h.subscription && h.subscription.unsubscribe) h.subscription.unsubscribe(); };
    },

    // Fullständig backup-export: filer + inställningar + achievements + aktivitet.
    exportFullBackup: function () {
      return JSON.stringify({
        version: 1,
        exportedAt: new Date().toISOString(),
        files: localFiles(),
        settings: settings,
        achievements: Store.getAchievements(),
        activity: Store.getActivity()
      }, null, 2);
    },

    // Kryptera full backup med AES-GCM (PBKDF2 + lösenord) och returnera base64.
    encryptBackup: function (json, password) {
      return new Promise(function (resolve, reject) {
        if (!window.crypto || !crypto.subtle) return reject(new Error('WebCrypto stöds inte i denna webbläsare'));
        var enc = new TextEncoder();
        crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
          .then(function (baseKey) {
            return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('gaggo-terrarium-salt'), iterations: 250000, hash: 'SHA-256' }, baseKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
          })
          .then(function (key) {
            var iv = crypto.getRandomValues(new Uint8Array(12));
            return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(json)).then(function (buf) {
              var bytes = new Uint8Array(buf);
              var withIv = new Uint8Array(12 + bytes.length);
              withIv.set(iv, 0);
              withIv.set(bytes, 12);
              var bin = [];
              for (var i = 0; i < withIv.length; i++) bin.push(String.fromCharCode(withIv[i]));
              resolve(btoa(String.fromCharCode.apply(null, bin)));
            });
          })
          .catch(reject);
      });
    },

    // Dekryptera base64-lagrad full backup med AES-GCM + lösenord.
    decryptBackup: function (b64, password) {
      return new Promise(function (resolve, reject) {
        if (!window.crypto || !crypto.subtle) return reject(new Error('WebCrypto stöds inte i denna webbläsare'));
        var bin = atob(b64 || '');
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var enc = new TextEncoder();
        crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
          .then(function (baseKey) {
            return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('gaggo-terrarium-salt'), iterations: 250000, hash: 'SHA-256' }, baseKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
          })
          .then(function (key) {
            return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12)).then(function (buf) {              return new TextDecoder().decode(buf);
            });
          })
          .catch(reject);
      });
    },

    // Flytta metadata mellan adaptrar (t.ex. lokal demo -> moln)
    exportMetadata: function () {
      return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), files: localFiles() }, null, 2);
    },

    // Exportera full backup med integritetsalternativ
    exportFullBackup: function (options) {
      var opts = options || {};
      var json = JSON.stringify({
        version: 1,
        exportedAt: new Date().toISOString(),
        files: localFiles(),
        settings: settings,
        achievements: Store.getAchievements(),
        activity: Store.getActivity()
      }, null, 2);
      // Filtrera bort känslig information om så begärs
      if (!opts.includeTags) json = JSON.parse(json); json.files = json.files.map(function (f) { var filtered = { id: f.id, name: f.name, size: f.size, type: f.type }; if (!opts.includeTags) delete f.tags; if (!opts.includeNotes) delete f.note; if (!opts.includeFolder) delete f.folder; return filtered; }); json = JSON.stringify(json, null, 2);
      return json;
    },

    importMetadata: function (json) {
      var data = JSON.parse(json);
      var incoming = Array.isArray(data) ? data : (data.files || []);
      var merged = localFiles().slice();
      incoming.forEach(function (f) {
        if (!f || !f.id) return;
        var i = merged.findIndex(function (x) { return x.id === f.id; });
        if (i >= 0) merged[i] = f; else merged.unshift(f);
      });
      saveLocalFiles(merged);
      return merged.length;
    },

    // Import med strategi: merge (standard), replace eller keep-newest.
    importMetadataWithStrategy: function (json, strategy) {
      var data = JSON.parse(json);
      var incoming = (Array.isArray(data) ? data : (data.files || [])).filter(function (f) { return f && f.id; });
      var strat = strategy || 'merge';
      if (strat === 'replace') {
        saveLocalFiles(incoming);
        return incoming.length;
      }
      if (strat === 'keep-newest') {
        var merged = localFiles().slice();
        incoming.forEach(function (f) {
          var i = merged.findIndex(function (x) { return x.id === f.id; });
          if (i < 0) { merged.unshift(f); return; }
          var oldAt = Date.parse(merged[i].createdAt || '') || 0;
          var newAt = Date.parse(f.createdAt || '') || 0;
          if (newAt >= oldAt) merged[i] = f;
        });
        saveLocalFiles(merged);
        return merged.length;
      }
      return Store.importMetadata(json);
    },

    clearMetadata: function () { saveLocalFiles([]); },
    dropMeta: function (id) { removeLocal(id); },

    // Aktivitetshistorik – senaste 100 händelserna sparas lokalt.
    getActivity: function () { return readJSON(LS_ACTIVITY, []); },

    logActivity: function (action, detail) {
      var list = readJSON(LS_ACTIVITY, []);
      list.unshift({ id: uid(), action: action, detail: String(detail || ''), at: new Date().toISOString() });
      if (list.length > 100) list = list.slice(0, 100);
      writeJSON(LS_ACTIVITY, list);
      try { Store.touchStreak(); } catch (e) {}
      return list;
    },

    // Streak – antal dagar i rad med registrerad aktivitet.
    getStreak: function () { return readJSON(LS_STREAK, { streak: 0, lastDay: '' }); },
    touchStreak: function () {
      var s = Store.getStreak() || { streak: 0, lastDay: '' };
      var today = new Date().toISOString().slice(0, 10);
      if (s.lastDay === today) return s;
      var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      var streak = (s.lastDay === yesterday) ? (s.streak || 0) + 1 : 1;
      var next = { streak: streak, lastDay: today };
      writeJSON(LS_STREAK, next);
      return next;
    },

    // Aktivitetsrotation – begränsa eller rensa loggen.
    pruneActivity: function (keep) {
      var n = Math.max(0, Number(keep) || 50);
      var list = Store.getActivity();
      var kept = list.slice(0, n);
      writeJSON(LS_ACTIVITY, kept);
      return { removed: list.length - kept.length, kept: kept.length };
    },
    clearActivity: function () { writeJSON(LS_ACTIVITY, []); return []; },
    exportActivity: function () {
      return JSON.stringify({
        app: 'GaGGos Projects',
        exportedAt: new Date().toISOString(),
        activity: Store.getActivity()
      }, null, 2);
    },

    exportCSV: function () {
      var cols = ['id', 'name', 'size', 'type', 'path', 'url', 'createdAt', 'starred', 'pinned', 'folder', 'tags', 'note', 'activity', 'backup', 'slideshow'];
      function cell(v) {
        var s = Array.isArray(v) ? v.join('; ') : (v == null ? '' : String(v));
        return '"' + s.replace(/"/g, '""') + '"';
      }
      var lines = [cols.join(',')];
      localFiles().forEach(function (f) {
        var activity = Store.getActivity().filter(function (a) { return a.id === f.id; }).length;
        var backup = Store.getActivity().some(function (a) { return a.action === 'backup'; });
        var slideshow = Store.getActivity().some(function (a) { return a.action === 'slideshow'; });
        lines.push([cell(f.id), cell(f.name), cell(f.size), cell(f.type), cell(f.path), cell(f.url), cell(f.createdAt), cell(f.starred), cell(f.pinned), cell(f.folder), cell(f.tags), cell(f.note), cell(activity), cell(backup), cell(slideshow)].join(','));
      });
      return '\ufeff' + lines.join('\r\n');
    },

    getAchievements: function () { return readJSON(LS_ACHIEVEMENTS, []); },

    unlockAchievement: function (id) {
      var list = readJSON(LS_ACHIEVEMENTS, []);
      if (list.indexOf(id) >= 0) return false;
      list.push(id);
      writeJSON(LS_ACHIEVEMENTS, list);
      return true;
    },

    /* Papperskorg – metadata flyttas, blobar och molnobjekt lämnas kvar
       tills användaren rensar dem permanent. */
    getTrash: function () { return readJSON(LS_TRASH, []); },
    saveTrash: function (list) { writeJSON(LS_TRASH, list || []); return list || []; },

    // Permanent rensning av papperskorgsposter äldre än N dagar (default 30).
    purgeTrashOlderThan: function (days) {
      var d = Number(days);
      if (!isFinite(d) || d < 0) d = 30;
      var cutoff = Date.now() - d * 86400000;
      var kept = [];
      var removed = 0;
      Store.getTrash().forEach(function (t) {
        var at = Date.parse((t && t.deletedAt) || '') || 0;
        if (at && at < cutoff) removed++; else kept.push(t);
      });
      writeJSON(LS_TRASH, kept);
      return { removed: removed, kept: kept.length };
    },

    softDelete: function (meta) {
      var list = readJSON(LS_TRASH, []);
      list.unshift({ id: meta.id, meta: meta, deletedAt: new Date().toISOString() });
      if (list.length > 50) list = list.slice(0, 50);
      writeJSON(LS_TRASH, list);
      removeLocal(meta.id);
      return list;
    },

    restoreFromTrash: function (id) {
      var list = readJSON(LS_TRASH, []);
      var item = list.find(function (t) { return t.id === id; });
      if (!item) return null;
      writeJSON(LS_TRASH, list.filter(function (t) { return t.id !== id; }));
      return upsertLocal(item.meta);
    },

    dropFromTrash: function (id) {
      var list = readJSON(LS_TRASH, []);
      writeJSON(LS_TRASH, list.filter(function (t) { return t.id !== id; }));
    },

    /* Egen bakgrundsbild sparas som blob i samma IndexedDB. */
    setWallpaperBlob: function (blob) { return idbPut('__wallpaper__', blob); },
    getWallpaperBlob: function () { return idbGet('__wallpaper__'); },
    deleteWallpaperBlob: function () { return idbDelete('__wallpaper__'); },

    // Används av backup-restore för att lägga tillbaka lokala filblobar.
    putFileBlob: function (id, blob) { return idbPut(id, blob); },
    getFileBlob: function (id) { return idbGet(id); },

    // Egna album (samlingslista med id/namn/färg/ikon).
    getAlbums: function () { return readJSON(LS_ALBUMS, []); },
    saveAlbums: function (list) { writeJSON(LS_ALBUMS, list); return list; },

    // Sparade sökningar (smart collections) med query + filter.
    getSavedCollections: function () { return readJSON(LS_SAVED, []); },
    saveSavedCollections: function (list) { writeJSON(LS_SAVED, list); return list; },
    saveSavedCollection: function (c) {
      var list = readJSON(LS_SAVED, []);
      var i = list.findIndex(function (x) { return x.id === c.id; });
      if (i >= 0) list[i] = c; else list.unshift(c);
      writeJSON(LS_SAVED, list);
      return list;
    },
    deleteSavedCollection: function (id) {
      var list = readJSON(LS_SAVED, []).filter(function (x) { return x.id !== id; });
      writeJSON(LS_SAVED, list);
      return list;
    },

    // Byter namn på en tagg över alla filer (merge om måltaggen redan finns).
    renameTag: function (from, to) {
      var a = String(from || '').trim();
      var b = String(to || '').trim();
      if (!a || !b || a === b) return { changed: 0 };
      var changed = 0;
      var files = localFiles().map(function (f) {
        var tags = Array.isArray(f.tags) ? f.tags.slice() : [];
        if (tags.indexOf(a) < 0) return f;
        tags = tags.map(function (t) { return t === a ? b : t; });
        f.tags = tags.filter(function (t, i) { return tags.indexOf(t) === i; });
        changed++;
        return f;
      });
      if (changed) saveLocalFiles(files);
      return { changed: changed };
    },

    // Offline-uppladdningar sparas i IndexedDB + localStorage.
    getPendingUploads: function () { return readJSON(LS_PENDING_UPLOADS, []); },
    savePendingUploads: function (list) { writeJSON(LS_PENDING_UPLOADS, list); return list; },
    deletePendingUpload: function (qid) { return idbDelete('__pending_' + qid); },
    clearPendingUploads: function () {
      try { localStorage.removeItem(LS_PENDING_UPLOADS); } catch (e) {}
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          try {
            var tx = db.transaction(STORE, 'readwrite');
            var store = tx.objectStore(STORE);
            var keysReq = store.getAllKeys();
            keysReq.onsuccess = function () {
              var keys = keysReq.result || [];
              var dels = keys.filter(function (k) { return String(k).indexOf('__pending_') === 0; }).map(function (k) { return store.delete(k); });
              if (!dels.length) return resolve(true);
              Promise.all(dels.map(function (r) { return new Promise(function (res) { r.onsuccess = function () { res(); }; }); })).then(function () { resolve(true); }, reject);
            };
            keysReq.onerror = function () { reject(keysReq.error); };
          } catch (e) { resolve(true); }
        });
      });
    },
    clearLocalCache: function () {
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).clear();
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { reject(tx.error); };
        });
      });
    },
    getFileBlob: function (id) { return idbGet(id); },
    // Optimera fil-listan i localStorage – ta bort referenser till borttagna filer.
    optimizeLocalFiles: function () {
      var files = localFiles().filter(function (f) { return f && f.id; });
      writeJSON(LS_FILES, files);
      return files.length;
    },
    // Hämta storage-statistik (storlek, poster, etc.)
    getStorageStats: function () {
      var files = localFiles();
      var totalSize = files.reduce(function (sum, f) { return sum + (f.size || 0); }, 0);
      var tagSet = new Set();
      var folderSet = new Set();
      files.forEach(function (f) {
        (f.tags || []).forEach(function (t) { tagSet.add(t); });
        if (f.folder) folderSet.add(f.folder);
      });
      return {
        fileCount: files.length,
        totalSize: totalSize,
        tagCount: tagSet.size,
        folderCount: folderSet.size,
        activityCount: Store.getActivity().length,
        streak: (Store.getStreak() || { streak: 0 }).streak
      };
    },
    // Hälsokontroll av hela den lokala datan.
    diagnostics: function () {
      var files = localFiles();
      var badFiles = files.filter(function (f) { return !f || !f.id || !f.name; });
      var ids = {};
      files.forEach(function (f) { if (f && f.id) ids[f.id] = (ids[f.id] || 0) + 1; });
      var duplicateIds = Object.keys(ids).filter(function (k) { return ids[k] > 1; }).length;
      var settingsOk = !!(settings && settings.brand && settings.provider);
      return {
        ok: settingsOk && badFiles.length === 0 && duplicateIds === 0,
        settingsOk: settingsOk,
        files: files.length,
        invalidFiles: badFiles.length,
        duplicateIds: duplicateIds,
        trash: Store.getTrash().length,
        pendingUploads: Store.getPendingUploads().length,
        activity: Store.getActivity().length,
        achievements: Store.getAchievements().length,
        savedCollections: Store.getSavedCollections().length,
        albums: Store.getAlbums().length,
        streak: (Store.getStreak() || { streak: 0 }).streak,
        totalSize: files.reduce(function (sum, f) { return sum + (Number(f.size) || 0); }, 0),
        checkedAt: new Date().toISOString()
      };
    },
    // Städar metadata: tar bort poster utan id/namn, dubbletter på id och dubblett-taggar.
    validateMetadata: function () {
      var seen = {};
      var cleaned = [];
      var dropped = 0;
      localFiles().forEach(function (f) {
        if (!f || !f.id || !f.name || seen[f.id]) { dropped++; return; }
        seen[f.id] = 1;
        f.tags = Array.isArray(f.tags) ? f.tags.filter(function (t, i, arr) { return t && arr.indexOf(t) === i; }) : [];
        cleaned.push(f);
      });
      saveLocalFiles(cleaned);
      return { kept: cleaned.length, dropped: dropped };
    },

    // Senaste kommandona i paletten.
    getRecentCommands: function () { return readJSON(LS_RECENT, []); },
    rememberCommand: function (name) {
      var list = readJSON(LS_RECENT, []).filter(function (x) { return x !== name; });
      list.unshift(name);
      writeJSON(LS_RECENT, list.slice(0, 6));
    },

    // Onboarding-tour (first run).
    getTourDone: function () { return readJSON(LS_TOUR, false); },
    setTourDone: function (v) { writeJSON(LS_TOUR, !!v); return !!v; },

    // Uppdatera en metadata-post (stjärnmärkning etc.) lokalt och i molnet.
    updateMeta: function (meta) {
      var prev = localFiles().find(function (f) { return f.id === meta.id; });
      if (prev) {
        var fields = ['name', 'tags', 'note', 'starred', 'pinned', 'folder', 'icon'];
        var changes = fields.filter(function (k) { return JSON.stringify(prev[k]) !== JSON.stringify(meta[k]); });
        if (changes.length) {
          var snapshot = { at: new Date().toISOString(), changes: changes, value: {} };
          changes.forEach(function (k) { snapshot.value[k] = prev[k]; });
          meta.versions = (prev.versions || []).slice(-19).concat([snapshot]);
        } else {
          meta.versions = prev.versions || [];
        }
      }
      upsertLocal(meta);
      var c = sbConfig();
      if (settings.provider === 'supabase' && c.syncMetadata && c.url && c.anonKey) {
        return xhrSend({
          method: 'PATCH',
          url: String(c.url).replace(/\/$/, '') + '/rest/v1/vault_files?id=eq.' + encodeURIComponent(meta.id),
          headers: sbHeaders({ 'Content-Type': 'application/json', 'Prefer': 'return=minimal' }),
          body: JSON.stringify({ name: meta.name, starred: !!meta.starred, pinned: !!meta.pinned, tags: meta.tags || [], folder: meta.folder || null, note: meta.note || '', albums: meta.albums || [] })
        }).catch(function (e) { console.warn('[Terrarium] Uppdatering misslyckades:', e.message); });
      }
      return Promise.resolve(true);
    }
  };

  window.TerrariumStore = Store;
})();
