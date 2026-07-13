// utils/roleSeeder.js
const Role = require("../models/roles"); // Pastikan path ini sesuai dengan lokasi model Anda

const seedRoles = async () => {
  try {
    // Data yang ingin di-generate
    const rolesData = [
      {IDROLE: "ADM", NAMA: "Admin"},
      {IDROLE: "KDES", NAMA: "Kepala Desa"},
      {IDROLE: "KDUS", NAMA: "Kepala Dusun"},
    ];

    // Cek satu per satu apakah role sudah ada
    for (const role of rolesData) {
      const existingRole = await Role.findOne({IDROLE: role.IDROLE});

      // Jika belum ada, buat baru
      if (!existingRole) {
        await Role.create(role);
        console.log(
          `✅ Role ${role.NAMA} (${role.IDROLE}) berhasil dibuat otomatis.`,
        );
      }
    }

    // console.log("--- Pengecekan Auto-Seeding Role Selesai ---");
  } catch (error) {
    console.error("❌ Gagal melakukan seeding role:", error);
  }
};

module.exports = seedRoles;
