/**
 * Drop partners module — Partners removed from About Us and admin.
 */
export default {
  async up(queryInterface) {
    const tables = await queryInterface.showAllTables();
    const names = tables.map((t) => (typeof t === 'string' ? t : t.tableName || t.name));
    if (names.includes('partners')) {
      await queryInterface.dropTable('partners');
    }
  },

  async down() {
    // Partners module intentionally removed; no restore.
  },
};
