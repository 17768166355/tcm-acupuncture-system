/**
 * ============================================================================
 * 倪海厦中医辨证问诊针灸系统 - 患者档案与问诊记录管理模块
 * ============================================================================
 * module-patients.js
 *
 * 功能概述:
 *   1. 患者档案管理：新建、编辑、删除、搜索、筛选、排序
 *   2. 问诊记录管理：自动创建记录、复诊追加、时间线展示
 *   3. 数据持久化：localStorage 存储，JSON 导入/导出
 *   4. 回溯联动：点击历史记录触发 tcm:load-diagnosis 还原系统状态
 *   5. 模态框UI：患者列表、新建/编辑表单、患者详情、确认删除
 *
 * 事件通信:
 *   触发 - tcm:patient-selected (选中患者)
 *          tcm:record-loaded    (加载记录)
 *   监听 - tcm:save-record    (保存记录)
 *          tcm:load-diagnosis  (加载辨证)
 *
 * 全局接口: window.TCM_Patients
 * ============================================================================
 */

;(function (global) {
  'use strict';

  /* =========================================================================
   * 常量与配置
   * ========================================================================= */

  /** localStorage 存储键名 */
  const STORAGE_KEY = 'tcm_patients_data';

  /** 患者ID前缀 */
  const PATIENT_PREFIX = 'P';

  /** 问诊记录ID前缀 */
  const RECORD_PREFIX = 'R';

  /** 模态框容器ID */
  const MODAL_CONTAINER_ID = 'tcm-patient-modal-root';

  /** 隐藏文件输入框ID（用于导入） */
  const IMPORT_INPUT_ID = 'tcm-patient-import-input';

  /** 每页显示条数（分页用） */
  const PAGE_SIZE = 10;

  /** 事件名称常量 */
  const EVENTS = {
    PATIENT_SELECTED: 'tcm:patient-selected',
    RECORD_LOADED:     'tcm:record-loaded',
    SAVE_RECORD:       'tcm:save-record',
    LOAD_DIAGNOSIS:    'tcm:load-diagnosis',
  };

  /* =========================================================================
   * 内部状态
   * ========================================================================= */

  /** 全部患者数据（内存副本，与 localStorage 同步） */
  let _patients = [];

  /** 当前搜索关键词 */
  let _searchQuery = '';

  /** 当前排序字段 */
  let _sortField = 'createdAt';

  /** 当前排序方向：'asc' | 'desc' */
  let _sortOrder = 'desc';

  /** 当前分页页码（从1开始） */
  let _currentPage = 1;

  /** 当前正在编辑的患者ID（null 表示新建模式） */
  let _editingPatientId = null;

  /** 事件监听器引用（用于销毁时移除） */
  let _boundListeners = {};

  /* =========================================================================
   * 工具函数
   * ========================================================================= */

  /**
   * 生成唯一患者ID
   * 格式：P + 日期(8位) + 3位序号，如 P20260424001
   * @returns {string}
   */
  function generatePatientId() {
    const now = new Date();
    const dateStr = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('');

    // 统计今天已有的患者数量，递增序号
    const todayPrefix = PATIENT_PREFIX + dateStr;
    const todayCount = _patients.filter(function (p) {
      return p.id.startsWith(todayPrefix);
    }).length;

    const seq = String(todayCount + 1).padStart(3, '0');
    return todayPrefix + seq;
  }

  /**
   * 生成唯一问诊记录ID
   * 格式：R + 日期(8位) + 3位序号
   * @returns {string}
   */
  function generateRecordId() {
    const now = new Date();
    const dateStr = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('');

    // 遍历所有患者，统计今天已有的记录数量
    const todayPrefix = RECORD_PREFIX + dateStr;
    let todayCount = 0;
    _patients.forEach(function (p) {
      if (p.records) {
        todayCount += p.records.filter(function (r) {
          return r.id.startsWith(todayPrefix);
        }).length;
      }
    });

    const seq = String(todayCount + 1).padStart(3, '0');
    return todayPrefix + seq;
  }

  /**
   * 获取当前 ISO 时间字符串
   * @returns {string}
   */
  function nowISO() {
    return new Date().toISOString();
  }

  /**
   * 格式化日期为可读字符串
   * @param {string} isoStr - ISO 时间字符串
   * @returns {string} 如 "2026-04-24 10:30"
   */
  function formatDate(isoStr) {
    if (!isoStr) return '-';
    var d = new Date(isoStr);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var h = String(d.getHours()).padStart(2, '0');
    var min = String(d.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + h + ':' + min;
  }

  /**
   * HTML 转义，防止 XSS
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 触发自定义事件
   * @param {string} name - 事件名称
   * @param {Object} detail - 事件数据
   */
  function emitEvent(name, detail) {
    try {
      var event = new CustomEvent(name, { detail: detail || {}, bubbles: true });
      document.dispatchEvent(event);
    } catch (e) {
      // 降级处理
      console.warn('[TCM_Patients] emitEvent 失败:', e);
    }
  }

  /**
   * 注册事件监听器（自动保存引用以便销毁）
   * @param {string} name - 事件名称
   * @param {Function} handler - 处理函数
   */
  function onEvent(name, handler) {
    document.addEventListener(name, handler);
    _boundListeners[name] = _boundListeners[name] || [];
    _boundListeners[name].push(handler);
  }

  /* =========================================================================
   * 数据持久化 (localStorage)
   * ========================================================================= */

  /**
   * 从 localStorage 加载患者数据
   * 如果数据损坏或不存在，返回空数组
   * @returns {Array}
   */
  function loadFromStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      // 数据校验：必须是数组
      if (!Array.isArray(parsed)) {
        console.warn('[TCM_Patients] localStorage 数据格式异常，已重置');
        return [];
      }
      return parsed;
    } catch (e) {
      console.error('[TCM_Patients] 读取 localStorage 失败:', e);
      return [];
    }
  }

  /**
   * 将患者数据写入 localStorage
   * @returns {boolean} 是否成功
   */
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_patients));
      return true;
    } catch (e) {
      // 可能是存储空间不足
      console.error('[TCM_Patients] 写入 localStorage 失败:', e);
      alert('数据保存失败，可能存储空间不足。请导出数据后清理浏览器存储。');
      return false;
    }
  }

  /* =========================================================================
   * 核心数据操作
   * ========================================================================= */

  /**
   * 新建患者
   * @param {Object} data - 患者基本信息
   * @param {string} data.name - 姓名
   * @param {string} data.gender - 性别
   * @param {number} data.age - 年龄
   * @param {string} [data.phone] - 联系电话
   * @param {string} [data.pastHistory] - 既往病史
   * @param {string} [data.allergies] - 过敏史
   * @returns {Object} 新建的患者对象
   */
  function createPatient(data) {
    // 参数校验
    if (!data || !data.name || !data.name.trim()) {
      throw new Error('患者姓名不能为空');
    }
    if (!data.gender) {
      throw new Error('请选择性别');
    }
    if (!data.age || data.age < 0 || data.age > 150) {
      throw new Error('请输入有效年龄（0-150）');
    }

    var patient = {
      id: generatePatientId(),
      name: data.name.trim(),
      gender: data.gender,
      age: parseInt(data.age, 10),
      phone: (data.phone || '').trim(),
      pastHistory: (data.pastHistory || '').trim(),
      allergies: (data.allergies || '').trim(),
      createdAt: nowISO(),
      records: [],
    };

    _patients.unshift(patient); // 新患者排在最前
    saveToStorage();
    return patient;
  }

  /**
   * 更新患者基本信息
   * @param {string} id - 患者ID
   * @param {Object} data - 要更新的字段
   * @returns {Object|null} 更新后的患者对象，未找到返回 null
   */
  function updatePatient(id, data) {
    var patient = _patients.find(function (p) { return p.id === id; });
    if (!patient) {
      console.warn('[TCM_Patients] 更新失败，患者不存在:', id);
      return null;
    }

    // 逐字段更新（仅更新提供的字段）
    if (data.name !== undefined) patient.name = String(data.name).trim();
    if (data.gender !== undefined) patient.gender = data.gender;
    if (data.age !== undefined) patient.age = parseInt(data.age, 10);
    if (data.phone !== undefined) patient.phone = String(data.phone).trim();
    if (data.pastHistory !== undefined) patient.pastHistory = String(data.pastHistory).trim();
    if (data.allergies !== undefined) patient.allergies = String(data.allergies).trim();

    saveToStorage();
    return patient;
  }

  /**
   * 删除患者及其所有关联记录
   * @param {string} id - 患者ID
   * @returns {boolean} 是否成功删除
   */
  function deletePatient(id) {
    var index = _patients.findIndex(function (p) { return p.id === id; });
    if (index === -1) {
      console.warn('[TCM_Patients] 删除失败，患者不存在:', id);
      return false;
    }

    _patients.splice(index, 1);
    saveToStorage();
    return true;
  }

  /**
   * 获取单个患者
   * @param {string} id - 患者ID
   * @returns {Object|null}
   */
  function getPatient(id) {
    return _patients.find(function (p) { return p.id === id; }) || null;
  }

  /**
   * 搜索患者（按姓名、电话、ID模糊匹配）
   * @param {string} query - 搜索关键词
   * @returns {Array} 匹配的患者列表
   */
  function searchPatients(query) {
    if (!query || !query.trim()) return getAllPatients();

    var q = query.trim().toLowerCase();
    return _patients.filter(function (p) {
      return (
        p.name.toLowerCase().indexOf(q) !== -1 ||
        p.phone.indexOf(q) !== -1 ||
        p.id.toLowerCase().indexOf(q) !== -1
      );
    });
  }

  /**
   * 获取所有患者（已排序）
   * @returns {Array}
   */
  function getAllPatients() {
    return sortPatients(_patients.slice());
  }

  /**
   * 对患者列表排序
   * @param {Array} list - 患者列表
   * @returns {Array} 排序后的新数组
   */
  function sortPatients(list) {
    var field = _sortField;
    var order = _sortOrder;

    return list.sort(function (a, b) {
      var va = a[field] || '';
      var vb = b[field] || '';
      if (va < vb) return order === 'asc' ? -1 : 1;
      if (va > vb) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }

  /**
   * 添加问诊记录
   * @param {string} patientId - 患者ID
   * @param {Object} record - 问诊记录数据
   * @returns {Object|null} 新建的记录对象
   */
  function addRecord(patientId, record) {
    var patient = _patients.find(function (p) { return p.id === patientId; });
    if (!patient) {
      console.warn('[TCM_Patients] 添加记录失败，患者不存在:', patientId);
      return null;
    }

    if (!patient.records) patient.records = [];

    var newRecord = {
      id: generateRecordId(),
      date: nowISO(),
      symptoms:     record.symptoms || {},
      tongue:       record.tongue || {},
      pulse:        record.pulse || {},
      diagnosis:    record.diagnosis || {},
      prescription: record.prescription || {},
      acupoints:    record.acupoints || [],
      notes:        record.notes || '',
    };

    patient.records.push(newRecord);
    saveToStorage();
    return newRecord;
  }

  /**
   * 获取指定问诊记录
   * @param {string} patientId - 患者ID
   * @param {string} recordId - 记录ID
   * @returns {Object|null}
   */
  function getRecord(patientId, recordId) {
    var patient = _patients.find(function (p) { return p.id === patientId; });
    if (!patient || !patient.records) return null;
    return patient.records.find(function (r) { return r.id === recordId; }) || null;
  }

  /* =========================================================================
   * 数据导入/导出
   * ========================================================================= */

  /**
   * 导出所有患者数据为 JSON 文件下载
   */
  function exportData() {
    if (_patients.length === 0) {
      alert('暂无数据可导出');
      return;
    }

    var json = JSON.stringify(_patients, null, 2);
    var blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);

    var a = document.createElement('a');
    a.href = url;
    // 文件名包含导出日期
    var dateStr = new Date().toISOString().slice(0, 10);
    a.download = 'tcm_patients_backup_' + dateStr + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    console.log('[TCM_Patients] 数据已导出，共', _patients.length, '名患者');
  }

  /**
   * 从 JSON 文件导入数据（智能合并）
   * 策略：按患者ID去重，已存在则保留最新版本（按 createdAt 比较）
   * @param {File} jsonFile - JSON 文件对象
   * @returns {Promise<Object>} 导入结果 { imported: number, skipped: number }
   */
  function importData(jsonFile) {
    return new Promise(function (resolve, reject) {
      if (!jsonFile) {
        reject(new Error('未选择文件'));
        return;
      }

      // 校验文件类型
      if (!jsonFile.name.endsWith('.json')) {
        reject(new Error('请选择 JSON 格式文件'));
        return;
      }

      var reader = new FileReader();
      reader.onload = function (e) {
        try {
          var imported = JSON.parse(e.target.result);

          // 数据校验
          if (!Array.isArray(imported)) {
            reject(new Error('JSON 格式错误：根元素必须是数组'));
            return;
          }

          var importedCount = 0;
          var skippedCount = 0;

          imported.forEach(function (incomingPatient) {
            if (!incomingPatient.id || !incomingPatient.name) {
              skippedCount++;
              return;
            }

            // 查找是否已存在相同ID的患者
            var existingIndex = _patients.findIndex(function (p) {
              return p.id === incomingPatient.id;
            });

            if (existingIndex !== -1) {
              // 已存在：比较 createdAt，保留较新的
              var existing = _patients[existingIndex];
              var existingTime = new Date(existing.createdAt).getTime();
              var incomingTime = new Date(incomingPatient.createdAt || 0).getTime();

              if (incomingTime > existingTime) {
                // 合并记录：将 existing 中独有的记录合并到 incomingPatient
                var existingRecordIds = {};
                (existing.records || []).forEach(function (r) {
                  existingRecordIds[r.id] = true;
                });

                incomingPatient.records = incomingPatient.records || [];
                (existing.records || []).forEach(function (r) {
                  if (!existingRecordIds[r.id]) {
                    incomingPatient.records.push(r);
                  }
                });

                // 用合并后的 incomingPatient 覆盖
                _patients[existingIndex] = incomingPatient;
                importedCount++;
              } else {
                skippedCount++;
              }
            } else {
              // 不存在：直接添加
              _patients.push(incomingPatient);
              importedCount++;
            }
          });

          saveToStorage();
          resolve({ imported: importedCount, skipped: skippedCount });
        } catch (err) {
          reject(new Error('JSON 解析失败: ' + err.message));
        }
      };

      reader.onerror = function () {
        reject(new Error('文件读取失败'));
      };

      reader.readAsText(jsonFile);
    });
  }

  /* =========================================================================
   * CSS 样式注入
   * ========================================================================= */

  /**
   * 注入模块所需的 CSS 样式
   */
  function injectStyles() {
    if (document.getElementById('tcm-patients-style')) return; // 避免重复注入

    var style = document.createElement('style');
    style.id = 'tcm-patients-style';
    style.textContent = [
      /* ---- 遮罩层 ---- */
      '#tcm-patient-modal-root {',
      '  position: fixed; top: 0; left: 0; width: 100%; height: 100%;',
      '  z-index: 10000; display: none;',
      '  font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);',
      '}',
      '#tcm-patient-modal-root .tcm-overlay {',
      '  position: absolute; top: 0; left: 0; width: 100%; height: 100%;',
      '  background: var(--bg-modal-overlay, rgba(0,0,0,0.75)); backdrop-filter: blur(4px);',
      '}',
      '#tcm-patient-modal-root .tcm-modal {',
      '  position: absolute; top: 50%; left: 50%;',
      '  transform: translate(-50%, -50%);',
      '  background: var(--bg-panel, #14141e); color: var(--text-primary, #e8e6e3); border-radius: var(--radius-xl, 16px);',
      '  box-shadow: var(--shadow-lg, 0 8px 32px rgba(0,0,0,0.6));',
      '  max-height: 85vh; overflow: hidden;',
      '  display: flex; flex-direction: column;',
      '  border: 1px solid var(--border-primary, #2a2a3a);',
      '}',

      /* ---- 模态框尺寸变体 ---- */
      '#tcm-patient-modal-root .tcm-modal--lg { width: 900px; }',
      '#tcm-patient-modal-root .tcm-modal--md { width: 600px; }',
      '#tcm-patient-modal-root .tcm-modal--sm { width: 420px; }',

      /* ---- 头部 ---- */
      '#tcm-patient-modal-root .tcm-modal-header {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  padding: 20px 24px; border-bottom: 1px solid var(--border-primary, #2a2a3a);',
      '  flex-shrink: 0;',
      '}',
      '#tcm-patient-modal-root .tcm-modal-title {',
      '  font-size: 18px; font-weight: 600; color: var(--text-primary, #e8e6e3);',
      '}',
      '#tcm-patient-modal-root .tcm-modal-close {',
      '  width: 32px; height: 32px; border: none; background: var(--bg-hover, #252538);',
      '  color: var(--text-tertiary, #6a6a7a); border-radius: var(--radius-sm, 4px); cursor: pointer; font-size: 18px;',
      '  display: flex; align-items: center; justify-content: center;',
      '  transition: all var(--transition-fast, 0.15s ease);',
      '}',
      '#tcm-patient-modal-root .tcm-modal-close:hover {',
      '  background: var(--accent-gold-subtle, rgba(201,169,110,0.1)); color: var(--accent-gold, #c9a96e);',
      '}',

      /* ---- 内容区 ---- */
      '#tcm-patient-modal-root .tcm-modal-body {',
      '  padding: 24px; overflow-y: auto; flex: 1;',
      '}',

      /* ---- 底部操作栏 ---- */
      '#tcm-patient-modal-root .tcm-modal-footer {',
      '  padding: 16px 24px; border-top: 1px solid var(--border-primary, #2a2a3a);',
      '  display: flex; justify-content: flex-end; gap: 12px;',
      '  flex-shrink: 0;',
      '}',

      /* ---- 按钮 ---- */
      '#tcm-patient-modal-root .tcm-btn {',
      '  padding: 8px 20px; border: none; border-radius: var(--radius-sm, 4px);',
      '  font-size: 14px; cursor: pointer; transition: all var(--transition-fast, 0.15s ease);',
      '  font-weight: 500;',
      '}',
      '#tcm-patient-modal-root .tcm-btn--primary {',
      '  background: var(--accent-gold, #c9a96e); color: #0a0a0f;',
      '}',
      '#tcm-patient-modal-root .tcm-btn--primary:hover { background: var(--accent-gold-light, #dfc088); }',
      '#tcm-patient-modal-root .tcm-btn--danger {',
      '  background: var(--accent-red, #c75050); color: #fff;',
      '}',
      '#tcm-patient-modal-root .tcm-btn--danger:hover { background: var(--accent-red-light, #e06060); }',
      '#tcm-patient-modal-root .tcm-btn--ghost {',
      '  background: var(--bg-hover, #252538); color: var(--text-secondary, #a0a0b0);',
      '}',
      '#tcm-patient-modal-root .tcm-btn--ghost:hover { background: var(--accent-gold-subtle, rgba(201,169,110,0.1)); color: var(--accent-gold, #c9a96e); }',
      '#tcm-patient-modal-root .tcm-btn--success {',
      '  background: var(--accent-green, #50b070); color: #fff;',
      '}',
      '#tcm-patient-modal-root .tcm-btn--success:hover { background: var(--accent-green-light, #60d080); }',
      '#tcm-patient-modal-root .tcm-btn--sm { padding: 4px 12px; font-size: 12px; }',

      /* ---- 表格 ---- */
      '#tcm-patient-modal-root .tcm-table {',
      '  width: 100%; border-collapse: collapse;',
      '}',
      '#tcm-patient-modal-root .tcm-table th,',
      '#tcm-patient-modal-root .tcm-table td {',
      '  padding: 12px 16px; text-align: left;',
      '  border-bottom: 1px solid var(--border-secondary, #222233);',
      '  font-size: 14px;',
      '}',
      '#tcm-patient-modal-root .tcm-table th {',
      '  color: var(--text-tertiary, #6a6a7a); font-weight: 500; font-size: 12px;',
      '  text-transform: uppercase; letter-spacing: 0.5px;',
      '  cursor: pointer; user-select: none;',
      '}',
      '#tcm-patient-modal-root .tcm-table th:hover { color: var(--accent-gold, #c9a96e); }',
      '#tcm-patient-modal-root .tcm-table tr:hover td { background: var(--accent-gold-subtle, rgba(201,169,110,0.05)); }',
      '#tcm-patient-modal-root .tcm-table .tcm-sort-icon { margin-left: 4px; font-size: 10px; }',

      /* ---- 表单 ---- */
      '#tcm-patient-modal-root .tcm-form-group { margin-bottom: 18px; }',
      '#tcm-patient-modal-root .tcm-form-label {',
      '  display: block; font-size: 13px; color: var(--text-tertiary, #6a6a7a); margin-bottom: 6px;',
      '}',
      '#tcm-patient-modal-root .tcm-form-input,',
      '#tcm-patient-modal-root .tcm-form-select,',
      '#tcm-patient-modal-root .tcm-form-textarea {',
      '  width: 100%; padding: 10px 14px; border: 1px solid var(--border-primary, #2a2a3a);',
      '  border-radius: var(--radius-sm, 4px); background: var(--bg-input, #1a1a28); color: var(--text-primary, #e8e6e3);',
      '  font-size: 14px; transition: border-color var(--transition-fast, 0.15s ease); box-sizing: border-box;',
      '}',
      '#tcm-patient-modal-root .tcm-form-input:focus,',
      '#tcm-patient-modal-root .tcm-form-select:focus,',
      '#tcm-patient-modal-root .tcm-form-textarea:focus {',
      '  outline: none; border-color: var(--accent-gold, #c9a96e);',
      '}',
      '#tcm-patient-modal-root .tcm-form-textarea { min-height: 80px; resize: vertical; }',
      '#tcm-patient-modal-root .tcm-form-row {',
      '  display: flex; gap: 16px;',
      '}',
      '#tcm-patient-modal-root .tcm-form-row .tcm-form-group { flex: 1; }',

      /* ---- 工具栏 ---- */
      '#tcm-patient-modal-root .tcm-toolbar {',
      '  display: flex; align-items: center; gap: 12px;',
      '  margin-bottom: 16px; flex-wrap: wrap;',
      '}',
      '#tcm-patient-modal-root .tcm-search {',
      '  flex: 1; min-width: 200px; padding: 8px 14px;',
      '  border: 1px solid var(--border-primary, #2a2a3a); border-radius: var(--radius-sm, 4px);',
      '  background: var(--bg-input, #1a1a28); color: var(--text-primary, #e8e6e3); font-size: 14px;',
      '}',
      '#tcm-patient-modal-root .tcm-search:focus {',
      '  outline: none; border-color: var(--accent-gold, #c9a96e);',
      '}',

      /* ---- 分页 ---- */
      '#tcm-patient-modal-root .tcm-pagination {',
      '  display: flex; align-items: center; justify-content: center;',
      '  gap: 8px; margin-top: 16px;',
      '}',
      '#tcm-patient-modal-root .tcm-pagination .tcm-btn:disabled {',
      '  opacity: 0.3; cursor: not-allowed;',
      '}',

      /* ---- 时间线 ---- */
      '#tcm-patient-modal-root .tcm-timeline { position: relative; padding-left: 28px; }',
      '#tcm-patient-modal-root .tcm-timeline::before {',
      '  content: ""; position: absolute; left: 10px; top: 0; bottom: 0;',
      '  width: 2px; background: var(--border-primary, #2a2a3a);',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-item {',
      '  position: relative; margin-bottom: 24px;',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-item::before {',
      '  content: ""; position: absolute; left: -22px; top: 6px;',
      '  width: 10px; height: 10px; border-radius: 50%;',
      '  background: var(--accent-gold, #c9a96e); border: 2px solid var(--bg-panel, #14141e);',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-date {',
      '  font-size: 12px; color: var(--text-tertiary, #6a6a7a); margin-bottom: 4px;',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-card {',
      '  background: var(--bg-card, #1e1e2e); border: 1px solid var(--border-primary, #2a2a3a);',
      '  border-radius: var(--radius-md, 8px); padding: 16px; cursor: pointer;',
      '  transition: all var(--transition-fast, 0.15s ease);',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-card:hover {',
      '  background: var(--bg-hover, #252538); border-color: var(--accent-gold, #c9a96e);',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-card h4 {',
      '  margin: 0 0 8px 0; font-size: 15px; color: var(--text-primary, #e8e6e3);',
      '}',
      '#tcm-patient-modal-root .tcm-timeline-card p {',
      '  margin: 4px 0; font-size: 13px; color: var(--text-secondary, #a0a0b0); line-height: 1.5;',
      '}',

      /* ---- 患者详情头部 ---- */
      '#tcm-patient-modal-root .tcm-patient-info {',
      '  display: flex; gap: 24px; margin-bottom: 24px;',
      '  padding: 20px; background: var(--bg-card, #1e1e2e);',
      '  border-radius: var(--radius-md, 8px); border: 1px solid var(--border-primary, #2a2a3a);',
      '}',
      '#tcm-patient-modal-root .tcm-patient-info .tcm-info-grid {',
      '  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));',
      '  gap: 12px; flex: 1;',
      '}',
      '#tcm-patient-modal-root .tcm-info-item label {',
      '  display: block; font-size: 11px; color: var(--text-muted, #4a4a5a); margin-bottom: 2px;',
      '}',
      '#tcm-patient-modal-root .tcm-info-item span {',
      '  font-size: 14px; color: var(--text-primary, #e8e6e3);',
      '}',

      /* ---- 确认对话框 ---- */
      '#tcm-patient-modal-root .tcm-confirm-text {',
      '  font-size: 15px; color: var(--text-primary, #e8e6e3); line-height: 1.6; text-align: center;',
      '  padding: 20px 0;',
      '}',
      '#tcm-patient-modal-root .tcm-confirm-warn {',
      '  color: var(--accent-red, #c75050); font-size: 13px; text-align: center; margin-top: 8px;',
      '}',

      /* ---- 空状态 ---- */
      '#tcm-patient-modal-root .tcm-empty {',
      '  text-align: center; padding: 48px 0; color: var(--text-muted, #4a4a5a);',
      '}',
      '#tcm-patient-modal-root .tcm-empty-icon { font-size: 48px; margin-bottom: 12px; }',

      /* ---- 标签 ---- */
      '#tcm-patient-modal-root .tcm-tag {',
      '  display: inline-block; padding: 2px 8px; border-radius: var(--radius-sm, 4px);',
      '  font-size: 12px; margin: 2px;',
      '}',
      '#tcm-patient-modal-root .tcm-tag--syndrome { background: rgba(201,169,110,0.15); color: var(--accent-gold, #c9a96e); }',
      '#tcm-patient-modal-root .tcm-tag--formula { background: rgba(80,176,112,0.15); color: var(--accent-green, #50b070); }',
      '#tcm-patient-modal-root .tcm-tag--acupoint { background: rgba(144,96,192,0.15); color: var(--accent-purple, #9060c0); }',

      /* ---- 操作按钮组 ---- */
      '#tcm-patient-modal-root .tcm-actions { display: flex; gap: 6px; }',
    ].join('\n');

    document.head.appendChild(style);
  }

  /* =========================================================================
   * 模态框管理
   * ========================================================================= */

  /**
   * 获取或创建模态框根容器
   * @returns {HTMLElement}
   */
  function getModalRoot() {
    var root = document.getElementById(MODAL_CONTAINER_ID);
    if (!root) {
      root = document.createElement('div');
      root.id = MODAL_CONTAINER_ID;
      document.body.appendChild(root);
    }
    return root;
  }

  /**
   * 打开模态框
   * @param {string} size - 尺寸变体: 'sm' | 'md' | 'lg'
   * @param {string} title - 标题
   * @param {string} bodyHtml - 内容区HTML
   * @param {string} [footerHtml] - 底部操作栏HTML
   */
  function openModal(size, title, bodyHtml, footerHtml) {
    var root = getModalRoot();
    var sizeClass = 'tcm-modal--' + (size || 'md');

    root.innerHTML = [
      '<div class="tcm-overlay"></div>',
      '<div class="tcm-modal ' + sizeClass + '">',
      '  <div class="tcm-modal-header">',
      '    <span class="tcm-modal-title">' + escapeHtml(title) + '</span>',
      '    <button class="tcm-modal-close" data-action="close">&times;</button>',
      '  </div>',
      '  <div class="tcm-modal-body">' + bodyHtml + '</div>',
      (footerHtml ? '  <div class="tcm-modal-footer">' + footerHtml + '</div>' : ''),
      '</div>',
    ].join('\n');

    root.style.display = 'block';

    // 绑定关闭事件
    root.querySelector('.tcm-overlay').addEventListener('click', closeModal);
    root.querySelector('.tcm-modal-close').addEventListener('click', closeModal);
  }

  /**
   * 关闭模态框
   */
  function closeModal() {
    var root = document.getElementById(MODAL_CONTAINER_ID);
    if (root) {
      root.style.display = 'none';
      root.innerHTML = '';
    }
  }

  /* =========================================================================
   * 患者列表模态框
   * ========================================================================= */

  /**
   * 显示患者列表模态框
   */
  function showPatientList() {
    _currentPage = 1;
    _searchQuery = '';
    renderPatientListModal();
  }

  /**
   * 渲染患者列表模态框
   */
  function renderPatientListModal() {
    var filtered = _searchQuery ? searchPatients(_searchQuery) : getAllPatients();
    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (_currentPage > totalPages) _currentPage = totalPages;

    var start = (_currentPage - 1) * PAGE_SIZE;
    var pageData = filtered.slice(start, start + PAGE_SIZE);

    // 构建表格行
    var rowsHtml = '';
    if (pageData.length === 0) {
      rowsHtml = '<tr><td colspan="6">'
        + '<div class="tcm-empty">'
        + '<div class="tcm-empty-icon">&#128100;</div>'
        + '<div>' + (_searchQuery ? '未找到匹配的患者' : '暂无患者记录') + '</div>'
        + '</div></td></tr>';
    } else {
      pageData.forEach(function (p) {
        var recordCount = (p.records || []).length;
        rowsHtml += '<tr>'
          + '<td><strong>' + escapeHtml(p.name) + '</strong></td>'
          + '<td>' + escapeHtml(p.gender) + '</td>'
          + '<td>' + escapeHtml(p.age) + '</td>'
          + '<td>' + escapeHtml(p.phone || '-') + '</td>'
          + '<td>' + recordCount + ' 条</td>'
          + '<td>'
          + '  <div class="tcm-actions">'
          + '    <button class="tcm-btn tcm-btn--ghost tcm-btn--sm" data-action="view" data-id="' + p.id + '">详情</button>'
          + '    <button class="tcm-btn tcm-btn--ghost tcm-btn--sm" data-action="edit" data-id="' + p.id + '">编辑</button>'
          + '    <button class="tcm-btn tcm-btn--danger tcm-btn--sm" data-action="delete" data-id="' + p.id + '">删除</button>'
          + '  </div>'
          + '</td>'
          + '</tr>';
      });
    }

    // 排序指示器
    function sortIcon(field) {
      if (_sortField !== field) return '<span class="tcm-sort-icon">&#9650;&#9660;</span>';
      return _sortOrder === 'asc'
        ? '<span class="tcm-sort-icon" style="color:#3498db;">&#9650;</span>'
        : '<span class="tcm-sort-icon" style="color:#3498db;">&#9660;</span>';
    }

    // 分页
    var paginationHtml = '<div class="tcm-pagination">'
      + '<button class="tcm-btn tcm-btn--ghost tcm-btn--sm" data-action="prev-page"' + (_currentPage <= 1 ? ' disabled' : '') + '>&laquo; 上一页</button>'
      + '<span style="color:#999;font-size:13px;">' + _currentPage + ' / ' + totalPages + ' (共 ' + filtered.length + ' 条)</span>'
      + '<button class="tcm-btn tcm-btn--ghost tcm-btn--sm" data-action="next-page"' + (_currentPage >= totalPages ? ' disabled' : '') + '>下一页 &raquo;</button>'
      + '</div>';

    var bodyHtml = [
      '<div class="tcm-toolbar">',
      '  <input class="tcm-search" type="text" placeholder="搜索姓名、电话、ID..." value="' + escapeHtml(_searchQuery) + '" data-action="search" />',
      '  <button class="tcm-btn tcm-btn--primary" data-action="new-patient">+ 新建患者</button>',
      '  <button class="tcm-btn tcm-btn--ghost" data-action="export">导出数据</button>',
      '  <button class="tcm-btn tcm-btn--ghost" data-action="import">导入数据</button>',
      '</div>',
      '<table class="tcm-table">',
      '  <thead>',
      '    <tr>',
      '      <th data-action="sort" data-field="name">姓名' + sortIcon('name') + '</th>',
      '      <th data-action="sort" data-field="gender">性别' + sortIcon('gender') + '</th>',
      '      <th data-action="sort" data-field="age">年龄' + sortIcon('age') + '</th>',
      '      <th>电话</th>',
      '      <th>记录</th>',
      '      <th>操作</th>',
      '    </tr>',
      '  </thead>',
      '  <tbody>' + rowsHtml + '</tbody>',
      '</table>',
      paginationHtml,
    ].join('\n');

    openModal('lg', '患者档案管理', bodyHtml);
    bindPatientListEvents();
  }

  /**
   * 绑定患者列表模态框内的事件
   */
  function bindPatientListEvents() {
    var root = getModalRoot();

    // 移除旧的事件监听器，防止重复绑定
    if (root._listClickHandler) {
      root.removeEventListener('click', root._listClickHandler);
    }
    if (root._listSearchHandler) {
      var searchInput = root.querySelector('[data-action="search"]');
      if (searchInput) searchInput.removeEventListener('input', root._listSearchHandler);
    }

    // 使用事件委托
    root._listClickHandler = handlePatientListClick;
    root.addEventListener('click', root._listClickHandler);

    // 搜索框实时搜索（防抖）
    var searchInput = root.querySelector('[data-action="search"]');
    if (searchInput) {
      var debounceTimer = null;
      root._listSearchHandler = function (e) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          _searchQuery = e.target.value;
          _currentPage = 1;
          renderPatientListModal();
        }, 300);
      };
      searchInput.addEventListener('input', root._listSearchHandler);
    }
  }

  /**
   * 患者列表点击事件处理
   * @param {Event} e
   */
  function handlePatientListClick(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;

    var action = target.getAttribute('data-action');
    var id = target.getAttribute('data-id');

    switch (action) {
      case 'new-patient':
        showPatientForm(null);
        break;
      case 'view':
        showPatientDetail(id);
        break;
      case 'edit':
        showPatientForm(id);
        break;
      case 'delete':
        showDeleteConfirm(id);
        break;
      case 'sort':
        var field = target.getAttribute('data-field');
        if (_sortField === field) {
          _sortOrder = _sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
          _sortField = field;
          _sortOrder = 'asc';
        }
        renderPatientListModal();
        break;
      case 'prev-page':
        if (_currentPage > 1) {
          _currentPage--;
          renderPatientListModal();
        }
        break;
      case 'next-page':
        _currentPage++;
        renderPatientListModal();
        break;
      case 'export':
        exportData();
        break;
      case 'import':
        triggerImport();
        break;
    }
  }

  /* =========================================================================
   * 新建/编辑患者模态框
   * ========================================================================= */

  /**
   * 显示新建/编辑患者表单
   * @param {string|null} patientId - 患者ID（null 为新建模式）
   */
  function showPatientForm(patientId) {
    var isEdit = !!patientId;
    var patient = isEdit ? getPatient(patientId) : null;

    if (isEdit && !patient) {
      alert('患者不存在');
      return;
    }

    _editingPatientId = patientId;

    var title = isEdit ? '编辑患者 - ' + patient.name : '新建患者';

    var bodyHtml = [
      '<div class="tcm-form-row">',
      '  <div class="tcm-form-group">',
      '    <label class="tcm-form-label">姓名 *</label>',
      '    <input class="tcm-form-input" id="tcm-pf-name" type="text" maxlength="20" placeholder="请输入患者姓名" value="' + escapeHtml(isEdit ? patient.name : '') + '" />',
      '  </div>',
      '  <div class="tcm-form-group">',
      '    <label class="tcm-form-label">性别 *</label>',
      '    <select class="tcm-form-select" id="tcm-pf-gender">',
      '      <option value="">请选择</option>',
      '      <option value="男"' + (isEdit && patient.gender === '男' ? ' selected' : '') + '>男</option>',
      '      <option value="女"' + (isEdit && patient.gender === '女' ? ' selected' : '') + '>女</option>',
      '    </select>',
      '  </div>',
      '</div>',
      '<div class="tcm-form-row">',
      '  <div class="tcm-form-group">',
      '    <label class="tcm-form-label">年龄 *</label>',
      '    <input class="tcm-form-input" id="tcm-pf-age" type="number" min="0" max="150" placeholder="0-150" value="' + (isEdit ? patient.age : '') + '" />',
      '  </div>',
      '  <div class="tcm-form-group">',
      '    <label class="tcm-form-label">联系电话</label>',
      '    <input class="tcm-form-input" id="tcm-pf-phone" type="tel" maxlength="20" placeholder="选填" value="' + escapeHtml(isEdit ? patient.phone : '') + '" />',
      '  </div>',
      '</div>',
      '<div class="tcm-form-group">',
      '  <label class="tcm-form-label">既往病史</label>',
      '  <textarea class="tcm-form-textarea" id="tcm-pf-history" placeholder="如：高血压3年、糖尿病5年...">' + escapeHtml(isEdit ? patient.pastHistory : '') + '</textarea>',
      '</div>',
      '<div class="tcm-form-group">',
      '  <label class="tcm-form-label">过敏史</label>',
      '  <textarea class="tcm-form-textarea" id="tcm-pf-allergies" placeholder="如：青霉素过敏、花粉过敏...">' + escapeHtml(isEdit ? patient.allergies : '') + '</textarea>',
      '</div>',
    ].join('\n');

    var footerHtml = [
      '<button class="tcm-btn tcm-btn--ghost" data-action="cancel-form">取消</button>',
      '<button class="tcm-btn tcm-btn--primary" data-action="save-form">' + (isEdit ? '保存修改' : '创建患者') + '</button>',
    ].join('\n');

    openModal('md', title, bodyHtml, footerHtml);

    // 绑定表单事件
    var root = getModalRoot();
    // 移除旧的事件监听器，防止重复绑定
    if (root._formClickHandler) {
      root.removeEventListener('click', root._formClickHandler);
    }
    if (root._formKeyHandler) {
      root.removeEventListener('keydown', root._formKeyHandler);
    }
    root._formClickHandler = handleFormClick;
    root.addEventListener('click', root._formClickHandler);
    // 回车提交
    root._formKeyHandler = function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSaveForm();
      }
    };
    root.addEventListener('keydown', root._formKeyHandler);
  }

  /**
   * 表单模态框点击处理
   * @param {Event} e
   */
  function handleFormClick(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;

    switch (target.getAttribute('data-action')) {
      case 'cancel-form':
        closeModal();
        break;
      case 'save-form':
        handleSaveForm();
        break;
    }
  }

  /**
   * 处理表单保存
   */
  function handleSaveForm() {
    var name = document.getElementById('tcm-pf-name').value.trim();
    var gender = document.getElementById('tcm-pf-gender').value;
    var age = document.getElementById('tcm-pf-age').value;
    var phone = document.getElementById('tcm-pf-phone').value.trim();
    var pastHistory = document.getElementById('tcm-pf-history').value.trim();
    var allergies = document.getElementById('tcm-pf-allergies').value.trim();

    // 校验
    if (!name) {
      alert('请输入患者姓名');
      document.getElementById('tcm-pf-name').focus();
      return;
    }
    if (!gender) {
      alert('请选择性别');
      return;
    }
    if (!age || age < 0 || age > 150) {
      alert('请输入有效年龄（0-150）');
      document.getElementById('tcm-pf-age').focus();
      return;
    }

    var data = { name: name, gender: gender, age: age, phone: phone, pastHistory: pastHistory, allergies: allergies };

    try {
      if (_editingPatientId) {
        updatePatient(_editingPatientId, data);
        console.log('[TCM_Patients] 患者已更新:', _editingPatientId);
      } else {
        var newPatient = createPatient(data);
        console.log('[TCM_Patients] 患者已创建:', newPatient.id);
        // 自动选中新创建的患者
        emitEvent(EVENTS.PATIENT_SELECTED, { patientId: newPatient.id, patient: newPatient });
      }
      closeModal();
      renderPatientListModal();
    } catch (err) {
      alert('保存失败: ' + err.message);
    }
  }

  /* =========================================================================
   * 删除确认模态框
   * ========================================================================= */

  /**
   * 显示删除确认对话框
   * @param {string} patientId - 患者ID
   */
  function showDeleteConfirm(patientId) {
    var patient = getPatient(patientId);
    if (!patient) {
      alert('患者不存在');
      return;
    }

    var recordCount = (patient.records || []).length;

    var bodyHtml = [
      '<div class="tcm-confirm-text">',
      '  确定要删除患者 <strong style="color:#fff;">' + escapeHtml(patient.name) + '</strong> 的档案吗？',
      '</div>',
      (recordCount > 0
        ? '<div class="tcm-confirm-warn">该患者有 ' + recordCount + ' 条问诊记录，删除后无法恢复！</div>'
        : ''),
    ].join('\n');

    var footerHtml = [
      '<button class="tcm-btn tcm-btn--ghost" data-action="cancel-delete">取消</button>',
      '<button class="tcm-btn tcm-btn--danger" data-action="confirm-delete" data-id="' + patientId + '">确认删除</button>',
    ].join('\n');

    openModal('sm', '确认删除', bodyHtml, footerHtml);

    var root = getModalRoot();
    // 移除旧的事件监听器，防止重复绑定
    if (root._deleteClickHandler) {
      root.removeEventListener('click', root._deleteClickHandler);
    }
    root._deleteClickHandler = handleDeleteClick;
    root.addEventListener('click', root._deleteClickHandler);
  }

  /**
   * 删除确认点击处理
   * @param {Event} e
   */
  function handleDeleteClick(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;

    switch (target.getAttribute('data-action')) {
      case 'cancel-delete':
        closeModal();
        break;
      case 'confirm-delete':
        var id = target.getAttribute('data-id');
        if (deletePatient(id)) {
          console.log('[TCM_Patients] 患者已删除:', id);
          closeModal();
          renderPatientListModal();
        } else {
          alert('删除失败，患者可能不存在');
        }
        break;
    }
  }

  /* =========================================================================
   * 患者详情模态框
   * ========================================================================= */

  /**
   * 显示患者详情（基本信息 + 问诊记录时间线）
   * @param {string} patientId - 患者ID
   */
  function showPatientDetail(patientId) {
    var patient = getPatient(patientId);
    if (!patient) {
      alert('患者不存在');
      return;
    }

    // 触发选中患者事件
    emitEvent(EVENTS.PATIENT_SELECTED, { patientId: patientId, patient: patient });

    // 基本信息
    var infoHtml = [
      '<div class="tcm-patient-info">',
      '  <div class="tcm-info-grid">',
      '    <div class="tcm-info-item"><label>患者ID</label><span>' + escapeHtml(patient.id) + '</span></div>',
      '    <div class="tcm-info-item"><label>姓名</label><span>' + escapeHtml(patient.name) + '</span></div>',
      '    <div class="tcm-info-item"><label>性别</label><span>' + escapeHtml(patient.gender) + '</span></div>',
      '    <div class="tcm-info-item"><label>年龄</label><span>' + escapeHtml(patient.age) + ' 岁</span></div>',
      '    <div class="tcm-info-item"><label>联系电话</label><span>' + escapeHtml(patient.phone || '-') + '</span></div>',
      '    <div class="tcm-info-item"><label>建档时间</label><span>' + formatDate(patient.createdAt) + '</span></div>',
      '    <div class="tcm-info-item" style="grid-column:span 2;"><label>既往病史</label><span>' + escapeHtml(patient.pastHistory || '无') + '</span></div>',
      '    <div class="tcm-info-item" style="grid-column:span 2;"><label>过敏史</label><span>' + escapeHtml(patient.allergies || '无') + '</span></div>',
      '  </div>',
      '</div>',
    ].join('\n');

    // 问诊记录时间线
    var records = patient.records || [];
    var timelineHtml = '';

    if (records.length === 0) {
      timelineHtml = '<div class="tcm-empty">'
        + '<div class="tcm-empty-icon">&#128203;</div>'
        + '<div>暂无问诊记录</div>'
        + '</div>';
    } else {
      // 按时间倒序显示（最新在前）
      var sortedRecords = records.slice().reverse();
      timelineHtml = '<h3 style="margin:0 0 16px 0;font-size:16px;color:#fff;">问诊记录 (' + records.length + ')</h3>'
        + '<div class="tcm-timeline">';

      sortedRecords.forEach(function (r) {
        // 提取辨证信息摘要
        var diagnosisName = (r.diagnosis && r.diagnosis.name) ? r.diagnosis.name : '未辨证';
        var formulaName = (r.prescription && r.prescription.name) ? r.prescription.name : '';
        var acupointList = (r.acupoints && r.acupoints.length > 0) ? r.acupoints.join('、') : '';

        var cardContent = '<h4>' + escapeHtml(diagnosisName) + '</h4>';
        if (formulaName) {
          cardContent += '<p>方剂: <span class="tcm-tag tcm-tag--formula">' + escapeHtml(formulaName) + '</span></p>';
        }
        if (acupointList) {
          // 最多显示前5个穴位
          var displayPoints = r.acupoints.slice(0, 5).map(function (p) {
            return '<span class="tcm-tag tcm-tag--acupoint">' + escapeHtml(p) + '</span>';
          }).join('');
          if (r.acupoints.length > 5) {
            displayPoints += '<span class="tcm-tag tcm-tag--acupoint">+' + (r.acupoints.length - 5) + '</span>';
          }
          cardContent += '<p>取穴: ' + displayPoints + '</p>';
        }
        if (r.notes) {
          cardContent += '<p style="color:#888;font-style:italic;">' + escapeHtml(r.notes) + '</p>';
        }

        timelineHtml += '<div class="tcm-timeline-item">'
          + '<div class="tcm-timeline-date">' + formatDate(r.date) + ' &middot; ' + escapeHtml(r.id) + '</div>'
          + '<div class="tcm-timeline-card" data-action="load-record" data-patient-id="' + patientId + '" data-record-id="' + r.id + '">'
          + cardContent
          + '</div>'
          + '</div>';
      });

      timelineHtml += '</div>';
    }

    var bodyHtml = infoHtml + timelineHtml;

    var footerHtml = [
      '<button class="tcm-btn tcm-btn--ghost" data-action="back-to-list">返回列表</button>',
      '<button class="tcm-btn tcm-btn--ghost" data-action="edit-patient" data-id="' + patientId + '">编辑信息</button>',
    ].join('\n');

    openModal('lg', '患者详情 - ' + patient.name, bodyHtml, footerHtml);

    // 绑定详情页事件
    var root = getModalRoot();
    // 移除旧的事件监听器，防止重复绑定
    if (root._detailClickHandler) {
      root.removeEventListener('click', root._detailClickHandler);
    }
    root._detailClickHandler = handleDetailClick;
    root.addEventListener('click', root._detailClickHandler);
  }

  /**
   * 详情页点击处理
   * @param {Event} e
   */
  function handleDetailClick(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;

    switch (target.getAttribute('data-action')) {
      case 'back-to-list':
        renderPatientListModal();
        break;
      case 'edit-patient':
        showPatientForm(target.getAttribute('data-id'));
        break;
      case 'load-record':
        var patientId = target.getAttribute('data-patient-id');
        var recordId = target.getAttribute('data-record-id');
        loadHistoricalRecord(patientId, recordId);
        break;
    }
  }

  /* =========================================================================
   * 回溯联动
   * ========================================================================= */

  /**
   * 加载历史问诊记录，触发系统状态还原
   * @param {string} patientId - 患者ID
   * @param {string} recordId - 记录ID
   */
  function loadHistoricalRecord(patientId, recordId) {
    var record = getRecord(patientId, recordId);
    if (!record) {
      console.warn('[TCM_Patients] 记录不存在:', patientId, recordId);
      return;
    }

    var patient = getPatient(patientId);

    console.log('[TCM_Patients] 加载历史记录:', recordId);

    // 触发记录加载事件（通知其他模块）
    emitEvent(EVENTS.RECORD_LOADED, {
      patientId: patientId,
      patient: patient,
      recordId: recordId,
      record: record,
    });

    // 触发辨证加载事件（还原系统状态：辨证结果、开方、3D模型高亮、知识图谱）
    emitEvent(EVENTS.LOAD_DIAGNOSIS, {
      patientId: patientId,
      recordId: recordId,
      symptoms: record.symptoms,
      tongue: record.tongue,
      pulse: record.pulse,
      diagnosis: record.diagnosis,
      prescription: record.prescription,
      acupoints: record.acupoints,
    });
  }

  /* =========================================================================
   * 导入功能
   * ========================================================================= */

  /**
   * 触发文件选择器进行导入
   */
  function triggerImport() {
    // 创建隐藏的文件输入框
    var existingInput = document.getElementById(IMPORT_INPUT_ID);
    if (existingInput) {
      existingInput.value = ''; // 重置，允许重复选择同一文件
      existingInput.click();
      return;
    }

    var input = document.createElement('input');
    input.type = 'file';
    input.id = IMPORT_INPUT_ID;
    input.accept = '.json';
    input.style.display = 'none';

    input.addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;

      importData(file).then(function (result) {
        var msg = '导入完成\n'
          + '新增/更新: ' + result.imported + ' 条\n'
          + '跳过: ' + result.skipped + ' 条';
        alert(msg);
        renderPatientListModal();
      }).catch(function (err) {
        alert('导入失败: ' + err.message);
      });
    });

    document.body.appendChild(input);
    input.click();
  }

  /* =========================================================================
   * 事件监听（来自其他模块）
   * ========================================================================= */

  /**
   * 监听 tcm:save-record 事件，自动保存问诊记录到当前患者
   * 事件 detail 格式：
   * {
   *   patientId: string,
   *   symptoms: Object,
   *   tongue: Object,
   *   pulse: Object,
   *   diagnosis: Object,
   *   prescription: Object,
   *   acupoints: Array,
   *   notes: string
   * }
   */
  function onSaveRecord(e) {
    var detail = e.detail || {};
    var patientId = detail.patientId;

    if (!patientId) {
      console.warn('[TCM_Patients] tcm:save-record 缺少 patientId');
      return;
    }

    var patient = getPatient(patientId);
    if (!patient) {
      console.warn('[TCM_Patients] tcm:save-record 指定的患者不存在:', patientId);
      return;
    }

    var record = addRecord(patientId, {
      symptoms: detail.symptoms,
      tongue: detail.tongue,
      pulse: detail.pulse,
      diagnosis: detail.diagnosis,
      prescription: detail.prescription,
      acupoints: detail.acupoints,
      notes: detail.notes,
    });

    if (record) {
      console.log('[TCM_Patients] 问诊记录已保存:', record.id, '-> 患者:', patientId);
    }
  }

  /**
   * 监听 tcm:load-diagnosis 事件（来自知识图谱或3D模块的回溯请求）
   * 用于处理跨模块的辨证状态还原
   */
  function onLoadDiagnosis(e) {
    var detail = e.detail || {};
    // 此处可扩展：如果 detail 中包含 patientId 和 recordId，则自动定位到该记录
    if (detail.patientId && detail.recordId) {
      console.log('[TCM_Patients] 收到外部加载辨证请求:', detail.patientId, detail.recordId);
      // 不自动打开模态框，仅记录日志
    }
  }

  /* =========================================================================
   * 初始化与销毁
   * ========================================================================= */

  /**
   * 初始化模块
   * - 注入样式
   * - 从 localStorage 加载数据
   * - 注册事件监听
   */
  function init() {
    console.log('[TCM_Patients] 初始化...');

    // 注入 CSS
    injectStyles();

    // 加载数据
    _patients = loadFromStorage();
    console.log('[TCM_Patients] 已加载', _patients.length, '名患者数据');

    // 注册事件监听
    onEvent(EVENTS.SAVE_RECORD, onSaveRecord);
    onEvent(EVENTS.LOAD_DIAGNOSIS, onLoadDiagnosis);

    console.log('[TCM_Patients] 初始化完成');
  }

  /**
   * 销毁模块
   * - 移除所有事件监听
   * - 清理 DOM
   */
  function dispose() {
    console.log('[TCM_Patients] 销毁...');

    // 移除事件监听
    Object.keys(_boundListeners).forEach(function (eventName) {
      (_boundListeners[eventName] || []).forEach(function (handler) {
        document.removeEventListener(eventName, handler);
      });
    });
    _boundListeners = {};

    // 移除模态框容器
    var root = document.getElementById(MODAL_CONTAINER_ID);
    if (root) root.remove();

    // 移除隐藏的文件输入框
    var importInput = document.getElementById(IMPORT_INPUT_ID);
    if (importInput) importInput.remove();

    // 移除样式
    var style = document.getElementById('tcm-patients-style');
    if (style) style.remove();

    // 清空内存数据
    _patients = [];
    _searchQuery = '';
    _sortField = 'createdAt';
    _sortOrder = 'desc';
    _currentPage = 1;
    _editingPatientId = null;

    console.log('[TCM_Patients] 已销毁');
  }

  /* =========================================================================
   * 导出全局接口
   * ========================================================================= */

  global.TCM_Patients = {
    /** 初始化模块 */
    init: init,

    /** 新建患者 @param {Object} data @returns {Object} */
    createPatient: createPatient,

    /** 更新患者 @param {string} id @param {Object} data @returns {Object|null} */
    updatePatient: updatePatient,

    /** 删除患者 @param {string} id @returns {boolean} */
    deletePatient: deletePatient,

    /** 获取单个患者 @param {string} id @returns {Object|null} */
    getPatient: getPatient,

    /** 搜索患者 @param {string} query @returns {Array} */
    searchPatients: searchPatients,

    /** 获取所有患者 @returns {Array} */
    getAllPatients: getAllPatients,

    /** 添加问诊记录 @param {string} patientId @param {Object} record @returns {Object|null} */
    addRecord: addRecord,

    /** 获取问诊记录 @param {string} patientId @param {string} recordId @returns {Object|null} */
    getRecord: getRecord,

    /** 导出所有数据为 JSON 文件 */
    exportData: exportData,

    /** 导入数据 @param {File} jsonFile @returns {Promise} */
    importData: importData,

    /** 显示患者列表模态框 */
    showPatientList: showPatientList,

    /** 显示新建/编辑患者表单 @param {string|null} patientId - null为新建模式 */
    showPatientForm: showPatientForm,

    /** 显示患者详情模态框 @param {string} id */
    showPatientDetail: showPatientDetail,

    /** 销毁模块 */
    dispose: dispose,
  };

})(window);
