function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.style.display = "none"; }, 1500);
}

// Chuẩn hoá SĐT VN về dạng dễ đọc 4-3-3, gọi được ngay.
function formatPhone(raw) {
    let d = (raw || "").replace(/\D/g, "");
    if (!d) return "";
    if (d.startsWith("84") && d.length >= 11) d = "0" + d.slice(2);
    if (d.length === 10) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
    if (d.length === 11) return `${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8)}`;
    return d; // độ dài khác: trả về số nguyên, người dùng tự kiểm
}

// Địa chỉ sạch: gộp khoảng trắng, đúng định dạng dấu phẩy.
function cleanAddress(raw) {
    return (raw || "")
        .split(",")
        .map(s => s.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join(", ");
}

function buildNote() {
    const name = document.getElementById("source_name").value.replace(/\s+/g, " ").trim();
    const phone = formatPhone(document.getElementById("source_phone").value);
    const address = cleanAddress(document.getElementById("source_address").value);

    if (!document.getElementById("source_phone").value.trim()) {
        showToast("Vui lòng nhập số điện thoại!");
        return;
    }

    document.getElementById("res_name").value = name;
    document.getElementById("res_phone").value = phone;

    // SĐT luôn ở dòng riêng dưới địa chỉ để shipper thấy ngay.
    const lines = [];
    if (address) lines.push(address);
    lines.push(`SĐT: ${phone}`);
    document.getElementById("res_full").value = lines.join("\n");

    showToast("Đã tạo ghi chú!");
}

function copyText(id) {
    const el = document.getElementById(id);
    const value = el.value;
    if (!value) {
        showToast("Không có nội dung để sao chép!");
        return;
    }
    navigator.clipboard.writeText(value).then(() => {
        showToast("Đã sao chép!");
    }).catch(() => {
        el.select();
        showToast("Hãy copy thủ công (Ctrl+C)!");
    });
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") buildNote();
});

// Self-check nhanh cho logic định dạng.
(function selfCheck() {
    console.assert(formatPhone("0912345678") === "0912 345 678", "formatPhone 10 số");
    console.assert(formatPhone("+84912345678") === "0912 345 678", "formatPhone +84");
    console.assert(cleanAddress("  33/11  Cống Trải , Tân Phú ") === "33/11 Cống Trải, Tân Phú", "cleanAddress");
})();
