// Gợi ý tên vui khi tạo ghi chú.
const NAME_HINTS = [
    "Hn á Ch à Chill nè",
    "Chào anh chị Chill nè",
    "Alo shipper Chill thôi",
    "Giao lẹ giùm em nha",
    "Nhận hàng vui vẻ nha",
    "Chị ơi nhận hàng nha",
    "Giao hàng mượt mà nha",
    "Shipper ơi Chill nè",
];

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

// Ghép các nhóm chữ số theo cỡ nhóm và dấu phân cách, giữ nguyên thứ tự.
function groupDigits(d, sep, sizes) {
    const out = [];
    let i = 0;
    for (const s of sizes) { out.push(d.slice(i, i + s)); i += s; }
    if (i < d.length) out.push(d.slice(i)); // dư chữ số thì gộp vào nhóm cuối
    return out.join(sep);
}

// Sinh biến thể trình bày SĐT để shipper đối chiếu. Không đổi chữ số.
function generateVariants(raw) {
    const d = (raw || "").replace(/\D/g, "");
    if (!d) return [];

    if (d.length !== 10) {
        return [
            `SĐT người nhận: ${d}`,
            `Số liên hệ: ${groupDigits(d, " ", [3, 3])}`,
            `Gọi khách: ${groupDigits(d, "-", [3, 3])}`,
        ];
    }

    const variants = [];
    const seen = new Set();
    const push = s => { if (!seen.has(s)) { seen.add(s); variants.push(s); } };

    // Nhãn mô tả đa dạng cho dòng "nhãn: số".
    const labels = [
        "SĐT người nhận", "Số liên hệ", "SĐT giao hàng", "Điện thoại người nhận",
        "Số gọi khi giao", "Liên hệ khách nhận hàng", "Người nhận liên hệ", "SĐT nhận hàng",
        "Gọi khách khi giao", "Số liên hệ khi giao", "Shipper gọi khách", "Khách nhận hàng",
        "Người ký nhận", "Liên hệ giao nhận", "Số điện thoại giao hàng", "Gọi vào số",
    ];
    // Dấu phân cách.
    const seps = [" ", "-", ".", "/", "_", ";", "//", " / ", "+", "~", "*", "|", ":", "..", "--", "__", "///", " - ", " . ", " /", "/ "];
    // Cách chia nhóm chữ số (tổng = 10).
    const numGroups = [[3, 3, 4], [4, 3, 3], [3, 4, 3], [3, 2, 2, 3], [2, 2, 2, 2, 2], [4, 4, 2], [3, 3, 2, 2], [2, 3, 3, 2], [5, 5], [4, 2, 4]];

    let li = 0;
    for (const sep of seps) {
        for (const g of numGroups) {
            push(`${labels[li++ % labels.length]}: ${groupDigits(d, sep, g)}`);
        }
    }

    // Tiền tố chữ viết dính liền với số.
    const prefixes = [
        "giaohangsdt", "sdtnhanhang", "goivaosdt", "goikhigiaohang", "sdtnguoinhan",
        "lienhekhach", "sdtgiaohang", "dienthoainguoinhan", "goikhach", "shippergoikhach",
        "sdtnhan", "lienhe", "giaohang", "nhanhang", "dienthoai", "sodienthoai",
    ];
    const glueSeps = ["", "-", ".", "/", "_", ";", "//"];
    for (const p of prefixes) {
        for (const sep of glueSeps) {
            push(`${p}${groupDigits(d, sep, [3, 3, 4])}`);
        }
    }

    return variants;
}

function buildNote() {
    const name = document.getElementById("source_name").value.replace(/\s+/g, " ").trim();
    const rawPhone = document.getElementById("source_phone").value;
    const phone = formatPhone(rawPhone);

    if (!rawPhone.trim()) {
        showToast("Vui lòng nhập số điện thoại!");
        return;
    }

    document.getElementById("res_name").value = name;
    document.getElementById("res_phone").value = phone;

    // Mỗi lần hiện 1 biến thể ngẫu nhiên + gợi ý tên vui.
    const variants = generateVariants(rawPhone);
    const pick = variants[Math.floor(Math.random() * variants.length)];
    const ten = NAME_HINTS[Math.floor(Math.random() * NAME_HINTS.length)];
    document.getElementById("res_full").value = `${pick}\nGợi ý tên: ${ten}`;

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

// Self-check nhanh cho logic định dạng và biến thể.
(function selfCheck() {
    console.assert(formatPhone("0912345678") === "0912 345 678", "formatPhone 10 số");
    console.assert(formatPhone("+84912345678") === "0912 345 678", "formatPhone +84");

    const vs = generateVariants("0325567016");
    console.assert(vs.length >= 10, "nhiều biến thể");
    const digits = s => s.replace(/\D/g, "");
    console.assert(vs.every(v => digits(v) === "0325567016"), "giữ nguyên chữ số & thứ tự");
    console.assert(new Set(vs).size === vs.length, "không trùng biến thể");
})();