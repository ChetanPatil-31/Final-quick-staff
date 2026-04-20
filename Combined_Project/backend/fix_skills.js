import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: 'postgresql://postgres:chetan123@localhost:5432/quick_staff_final_DB'
});

async function fixSkills() {
  try {
    // Fix all known typos and case variations
    const fixes = [
      ["Garderen", "Gardener"],
      ["garderen", "Gardener"],
      ["gardener", "Gardener"],
      ["cleaner", "Cleaner"],
      ["CLEANER", "Cleaner"],
      ["electrician", "Electrician"],
      ["plumber", "Plumber"],
      ["painter", "Painter"],
      ["handyman", "Handyman"],
      ["mechanic", "Mechanic"],
      ["mover", "Mover"],
    ];

    for (const [from, to] of fixes) {
      const res = await pool.query(
        `UPDATE worker_profiles SET skills = array_replace(skills, $1, $2) WHERE $1 = ANY(skills)`,
        [from, to]
      );
      if (res.rowCount > 0) {
        console.log(`Fixed "${from}" -> "${to}": ${res.rowCount} row(s)`);
      }
    }

    // Show final unique skills
    const allSkills = await pool.query(
      `SELECT DISTINCT unnest(skills) as skill FROM worker_profiles ORDER BY skill`
    );
    console.log('\nAll current skills:', allSkills.rows.map(r => r.skill));

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

fixSkills();
