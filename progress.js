(function () {
  // 旧版本只有汇总值，作为共享起点。升级后每台设备只累加自己的部分。
  function parts(topic) {
    return topic.parts || { legacy: [topic.total || 0, topic.wrong || 0] };
  }

  function mergeTopic(a, b) {
    const counts = new Map(Object.entries(parts(a)));
    for (const [id, [total, wrong]] of Object.entries(parts(b))) {
      const old = counts.get(id) || [0, 0];
      counts.set(id, [Math.max(old[0], total), Math.max(old[1], wrong)]);
    }
    let total = 0, wrong = 0;
    for (const [n, w] of counts.values()) { total += n; wrong += w; }
    return { category: a.category, subType: a.subType, parts: Object.fromEntries(counts),
      total, wrong, lastAt: Math.max(a.lastAt || 0, b.lastAt || 0) };
  }

  function record(topic, device, ok, now) {
    const counts = parts(topic);
    const [total, wrong] = counts[device] || [0, 0];
    counts[device] = [total + 1, wrong + (ok ? 0 : 1)];
    return { ...topic, parts: counts, total: topic.total + 1,
      wrong: topic.wrong + (ok ? 0 : 1), lastAt: now };
  }

  function merge(local, remote) {
    const rs = remote.stats || {};
    if ((rs.streakAt || 0) > (local.stats.streakAt || 0)) {
      local.stats.streak = rs.streak || 0;
      local.stats.streakAt = rs.streakAt;
    }
    local.seenIds = [...new Set([...local.seenIds, ...(remote.seenIds || [])])];
    for (const [id, value] of Object.entries(remote.notes || {})) {
      const updated = remote.noteTimes?.[id] || 0;
      if (!Object.hasOwn(local.notes, id) || updated > (local.noteTimes[id] || 0)) {
        local.notes[id] = value;
        local.noteTimes[id] = updated;
      }
    }
    for (const [key, topic] of Object.entries(remote.weakMap || {})) {
      if (!topic?.category) continue;
      local.weakMap[key] = Object.hasOwn(local.weakMap, key)
        ? mergeTopic(local.weakMap[key], topic) : topic;
    }
    for (const [id, plan] of Object.entries(remote.reviews || {})) {
      if (plan?.at > (local.reviews[id]?.at || 0)) local.reviews[id] = plan;
    }
  }

  function schedule(previous, ok, now) {
    const minutes = [10, 1440, 4320, 10080, 21600, 43200];
    const level = ok ? Math.min((previous?.level || 0) + 1, minutes.length - 1) : 0;
    return { level, at: now, due: now + minutes[level] * 60000 };
  }

  function optionKey(text) {
    return String(text).trim().replace(/^\$+|\$+$/g, '').trim();
  }

  function valid(q) {
    if (!q?.id || !q.prompt) return false;
    if (!q.options?.length) return !!q.isLong;
    if (!Array.isArray(q.options)) return false;
    const keys = q.options.map(optionKey);
    return keys.length >= 2 && keys.every(Boolean) && new Set(keys).size === keys.length
      && Number.isInteger(q.correctIndex) && !!keys[q.correctIndex];
  }

  window.MathProgress = { record, merge, schedule, valid, optionKey };
})();
