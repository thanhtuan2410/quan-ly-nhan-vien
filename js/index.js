document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "https://svcy.myclass.vn/api/QuanLyNhanVienApi";

  const form = document.getElementById("employeeForm");
  const tbody = document.getElementById("employeeTable");

  const maNhanVien = document.getElementById("maNhanVien");
  const tenNhanVien = document.getElementById("tenNhanVien");
  const chucVu = document.getElementById("chucVu");
  const heSoChucVu = document.getElementById("heSoChucVu");
  const luongCoBan = document.getElementById("luongCoBan");
  const soGioLam = document.getElementById("soGioLam");

  let isEdit = false;

  async function getEmployees() {
    try {
      const res = await fetch(`${API_URL}/LayDanhSachNhanVien`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      renderTable(list);
    } catch (err) {
      console.error(err);
      alert("Không thể tải danh sách nhân viên");
    }
  }

  function renderTable(list) {
    tbody.innerHTML = "";

    if (!list.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted">
            Không có nhân viên
          </td>
        </tr>
      `;
      return;
    }

    list.forEach(nv => {
      tbody.innerHTML += `
        <tr>
          <td>${nv.maNhanVien}</td>
          <td>${nv.tenNhanVien}</td>
          <td>${nv.chucVu}</td>
          <td>${nv.heSoChucVu}</td>
          <td>${nv.luongCoBan}</td>
          <td>${nv.soGioLam}</td>
          <td>
            <button class="btn btn-warning btn-sm" onclick="editEmployee('${nv.maNhanVien}')">
              Sửa
            </button>
            <button class="btn btn-danger btn-sm" onclick="deleteEmployee('${nv.maNhanVien}')">
              Xóa
            </button>
          </td>
        </tr>
      `;
    });
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();

    if (soGioLam.value <= 0 || soGioLam.value > 300) {
      alert("Số giờ làm không hợp lệ (1–300)");
      return;
    }

    const employee = {
      maNhanVien: maNhanVien.value || Date.now().toString(),
      tenNhanVien: tenNhanVien.value,
      chucVu: chucVu.value,
      heSoChucVu: Number(heSoChucVu.value),
      luongCoBan: Number(luongCoBan.value),
      soGioLam: Number(soGioLam.value)
    };

    try {
      if (isEdit) {
        await fetch(`${API_URL}/CapNhatNhanVien`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employee)
        });
        alert("Cập nhật thành công");
      } else {
        await fetch(`${API_URL}/ThemNhanVien`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employee)
        });
        alert("Thêm nhân viên thành công");
      }

      resetForm();
      getEmployees();
    } catch (err) {
      console.error(err);
      alert("Thao tác thất bại");
    }
  });

  window.editEmployee = async maNV => {
    try {
      const res = await fetch(`${API_URL}/LayDanhSachNhanVien`);
      const list = await res.json();

      const nv = list.find(x => x.maNhanVien == maNV);
      if (!nv) {
        alert("Không tìm thấy nhân viên");
        return;
      }

      maNhanVien.value = nv.maNhanVien;
      tenNhanVien.value = nv.tenNhanVien;
      chucVu.value = nv.chucVu;
      heSoChucVu.value = nv.heSoChucVu;
      luongCoBan.value = nv.luongCoBan;
      soGioLam.value = nv.soGioLam;

      isEdit = true;
    } catch (err) {
      console.error(err);
      alert("Lỗi khi lấy dữ liệu nhân viên");
    }
  };

  window.deleteEmployee = async maNV => {
    if (!confirm("Bạn có chắc muốn xóa nhân viên này?")) return;
    try {
      await fetch(`${API_URL}/XoaNhanVien?maNhanVien=${maNV}`, {
        method: "DELETE"
      });
      alert("Xóa thành công");
      getEmployees();
    } catch (err) {
      console.error(err);
      alert("Không thể xóa nhân viên");
    }
  };

  function resetForm() {
    form.reset();
    maNhanVien.value = "";
    isEdit = false;
  }
  getEmployees();
});
