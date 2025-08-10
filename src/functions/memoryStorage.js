// 開発環境用のメモリ内ストレージ
class MemoryStorage {
  constructor() {
    this.data = new Map();
  }

  async save(id, document) {
    this.data.set(id, { ...document, id });
    return { resource: this.data.get(id) };
  }

  async load(id) {
    const document = this.data.get(id);
    if (!document) {
      const error = new Error('Document not found');
      error.code = 404;
      throw error;
    }
    return { resource: document };
  }

  async loadAll() {
    const documents = Array.from(this.data.values());
    return { resources: documents };
  }

  clear() {
    this.data.clear();
  }

  size() {
    return this.data.size;
  }
}

// シングルトンインスタンス
const storage = new MemoryStorage();

module.exports = storage;