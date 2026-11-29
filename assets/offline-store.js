(() => {
  'use strict';

  const DB_NAME = 'campo_inteligente_offline_v1';
  const DB_VERSION = 1;
  const FALLBACK_BUNDLE_KEY = 'campoInteligente.offlineBundle.v1';
  const FALLBACK_QUEUE_KEY = 'campoInteligente.syncQueue.v1';
  const FALLBACK_SYNCED_KEY = 'campoInteligente.syncedLogs.v1';

  function openDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains('kv_store')) {
          db.createObjectStore('kv_store', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('sync_queue')) {
          db.createObjectStore('sync_queue', { keyPath: 'client_uuid' });
        }
        if (!db.objectStoreNames.contains('synced_logs')) {
          db.createObjectStore('synced_logs', { keyPath: 'client_uuid' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
    });
  }

  function lsRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function lsWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  async function saveOfflineBundle(bundle) {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('kv_store', 'readwrite');
        tx.objectStore('kv_store').put({
          key: 'offline_bundle',
          saved_at: new Date().toISOString(),
          data: bundle,
        });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      lsWrite(FALLBACK_BUNDLE_KEY, bundle);
      return true;
    }
  }

  async function loadOfflineBundle() {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('kv_store', 'readonly');
        const req = tx.objectStore('kv_store').get('offline_bundle');
        req.onsuccess = () => resolve(req.result ? req.result.data : null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return lsRead(FALLBACK_BUNDLE_KEY, null);
    }
  }

  async function enqueueSyncAction(actionType, parcelId, payload) {
    const uuid = 'OFF-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const item = {
      client_uuid: uuid,
      parcel_id: parcelId ? Number(parcelId) : null,
      parcel_name: payload?.parcel_name || 'Parcela SCZ',
      action_type: actionType,
      payload,
      client_created_at: new Date().toISOString(),
    };

    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('sync_queue', 'readwrite');
        tx.objectStore('sync_queue').put(item);
        tx.oncomplete = () => resolve(item);
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      const q = lsRead(FALLBACK_QUEUE_KEY, []);
      q.unshift(item);
      lsWrite(FALLBACK_QUEUE_KEY, q);
      return item;
    }
  }

  async function getPendingSyncQueue() {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('sync_queue', 'readonly');
        const req = tx.objectStore('sync_queue').getAll();
        req.onsuccess = () => {
          const rows = req.result || [];
          rows.sort((a, b) => String(b.client_created_at).localeCompare(String(a.client_created_at)));
          resolve(rows);
        };
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return lsRead(FALLBACK_QUEUE_KEY, []);
    }
  }

  async function getSyncedLogs() {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('synced_logs', 'readonly');
        const req = tx.objectStore('synced_logs').getAll();
        req.onsuccess = () => {
          const rows = req.result || [];
          rows.sort((a, b) => String(b.synced_at).localeCompare(String(a.synced_at)));
          resolve(rows.slice(0, 30));
        };
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return lsRead(FALLBACK_SYNCED_KEY, []);
    }
  }

  async function syncPendingToLocalLog() {
    const pending = await getPendingSyncQueue();
    if (!pending.length) {
      return { synced_count: 0, synced_uuids: [] };
    }
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const syncedItems = pending.map((item) => ({
      ...item,
      synced_at: nowStr,
    }));

    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(['sync_queue', 'synced_logs'], 'readwrite');
        const qStore = tx.objectStore('sync_queue');
        const sStore = tx.objectStore('synced_logs');
        syncedItems.forEach((it) => {
          sStore.put(it);
          qStore.delete(it.client_uuid);
        });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      const existing = lsRead(FALLBACK_SYNCED_KEY, []);
      lsWrite(FALLBACK_SYNCED_KEY, [...syncedItems, ...existing].slice(0, 30));
      lsWrite(FALLBACK_QUEUE_KEY, []);
    }

    return {
      synced_count: syncedItems.length,
      synced_uuids: syncedItems.map((i) => i.client_uuid),
      items: syncedItems,
    };
  }

  window.SczOfflineStore = {
    saveOfflineBundle,
    loadOfflineBundle,
    enqueueSyncAction,
    getPendingSyncQueue,
    getSyncedLogs,
    syncPendingToLocalLog,
  };
})();
