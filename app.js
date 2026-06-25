const tabelBarang = document.getElementById("tabel_barang");
const formBarang = document.getElementById("formBarang");
const alertBox = document.getElementById("alert");

const API_URL = "http://localhost/api-toko/";

// Ambil token dari localStorage
function getToken() {
    return localStorage.getItem("token_toko");
}

function tampilAlert(pesan, warna) {
    alertBox.innerHTML = pesan;
    alertBox.className = `mb-6 p-4 rounded-xl font-semibold shadow ${warna}`;
    alertBox.classList.remove("hidden");
}

let currentPage = 1;
let currentSearch = "";

async function getTable(page = 1, cari = "") {
    try {
        const response = await fetch(`${API_URL}get_barang.php?page=${page}&cari=${encodeURIComponent(cari)}&v=${new Date().getTime()}`, {
            method: "GET",
            cache: "no-store"
        });

        const hasil = await response.json();

        tabelBarang.innerHTML = "";

        if (hasil.status === "success") {
            hasil.data.forEach(function (barang, index) {
                let no = (page - 1) * 5 + index + 1;
                tabelBarang.innerHTML += `
                    <tr class="text-center hover:bg-blue-50 transition">
                        <td class="p-4 border">${no}</td>
                        <td class="p-4 border">
                            ${barang.gambar 
                                ? `<img src="${API_URL}uploads/${barang.gambar}" alt="${barang.nama_barang}" class="w-16 h-16 object-cover rounded-lg mx-auto">` 
                                : '<span class="text-gray-400">No Image</span>'}
                        </td>
                        <td class="p-4 border font-semibold">${barang.nama_barang}</td>
                        <td class="p-4 border text-green-600 font-bold">Rp ${barang.harga}</td>
                        <td class="p-4 border">
                            <button onclick="isiFormEdit(${barang.id}, '${barang.nama_barang}', ${barang.harga})"
                                class="bg-yellow-400 text-white px-4 py-2 rounded-lg">
                                Edit
                            </button>
                            <button onclick="hapusBarang(${barang.id})"
                                class="bg-red-500 text-white px-4 py-2 rounded-lg">
                                Hapus
                            </button>
                        </td>
                    </tr>
                `;
            });
            renderPagination(hasil.current_page, hasil.total_pages);
        } else {
            tampilAlert(hasil.message, "bg-red-100 text-red-700");
        }

    } catch (error) {
        tampilAlert("Gagal mengambil data", "bg-red-100 text-red-700");
        console.log(error);
    }
}

function isiFormEdit(id, nama, harga) {
    document.getElementById("id_barang").value = id;
    document.getElementById("nama_barang").value = nama;
    document.getElementById("harga").value = harga;
}

async function editBarang(id, nama_barang, harga, fileGambar) {
    const formData = new FormData();
    formData.append("id", id);
    formData.append("nama_barang", nama_barang);
    formData.append("harga", harga);
    if (fileGambar) {
        formData.append("gambar", fileGambar);
    }

    const response = await fetch(API_URL + "edit_barang.php", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + getToken()
        },
        body: formData
    });

    return await response.json();
}

formBarang.addEventListener("submit", async function (e) {
    e.preventDefault();

    const id = document.getElementById("id_barang").value;
    const nama_barang = document.getElementById("nama_barang").value;
    const harga = document.getElementById("harga").value;

    let hasil;

    try {
        if (id) {
            const fileGambar = document.getElementById("gambar").files[0];
            hasil = await editBarang(id, nama_barang, harga, fileGambar);
        } else {
            const formData = new FormData();
            formData.append("nama_barang", nama_barang);
            formData.append("harga", harga);

            // Append file gambar jika ada
            const fileGambar = document.getElementById("gambar").files[0];
            if (fileGambar) {
                formData.append("gambar", fileGambar);
            }

            const response = await fetch(API_URL + "tambah_barang.php", {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + getToken()
                },
                body: formData
            });

            hasil = await response.json();
        }

        if (hasil.status === "success") {
            formBarang.reset();
            document.getElementById("id_barang").value = "";
            document.getElementById("gambar").value = "";
            tampilAlert(hasil.message, "bg-green-100 text-green-700");
            getTable(currentPage, currentSearch);
        } else {
            tampilAlert(hasil.message, "bg-red-100 text-red-700");
        }

    } catch (error) {
        tampilAlert("Terjadi kesalahan", "bg-red-100 text-red-700");
        console.log(error);
    }
});

async function hapusBarang(id) {
    const yakin = confirm("Yakin ingin menghapus data ini?");
    if (!yakin) return;

    const formData = new FormData();
    formData.append("id", id);

    try {
        const response = await fetch(API_URL + "hapus_barang.php", {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + getToken()
            },
            body: formData
        });

        const hasil = await response.json();

        if (hasil.status === "success") {
            tampilAlert("Data berhasil dihapus", "bg-green-100 text-green-700");
            getTable(currentPage, currentSearch);
        } else {
            tampilAlert(hasil.message, "bg-red-100 text-red-700");
        }

    } catch (error) {
        tampilAlert("Hapus gagal", "bg-red-100 text-red-700");
        console.log(error);
    }
}

function renderPagination(currentPage, totalPages) {
    const paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;

    let html = "";
    
    if (currentPage > 1) {
        html += `<button onclick="changePage(${currentPage - 1})" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold shadow transition">Prev</button>`;
    } else {
        html += `<div></div>`; 
    }

    html += `<span class="font-bold text-gray-700">Halaman ${currentPage} dari ${totalPages}</span>`;

    if (currentPage < totalPages) {
        html += `<button onclick="changePage(${currentPage + 1})" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold shadow transition">Next</button>`;
    } else {
        html += `<div></div>`;
    }

    paginationContainer.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    getTable(currentPage, currentSearch);
}

function cariData() {
    currentSearch = document.getElementById("inputCari").value;
    currentPage = 1; 
    getTable(currentPage, currentSearch);
}

getTable();