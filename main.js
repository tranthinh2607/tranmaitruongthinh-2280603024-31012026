// API endpoint
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// State management
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let sortColumn = null;
let sortDirection = 'asc';
let searchTerm = '';

// DOM elements
const tableBody = document.getElementById('tableBody');
const searchInput = document.getElementById('searchInput');
const pageSizeSelect = document.getElementById('pageSize');
const pagination = document.getElementById('pagination');
const paginationInfo = document.getElementById('paginationInfo');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const tableWrapper = document.getElementById('tableWrapper');

// Hàm getAll để lấy tất cả sản phẩm
async function getAll() {
    try {
        showLoading();
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        allProducts = data;
        filteredProducts = [...allProducts];
        
        hideLoading();
        applyFilters();
    } catch (err) {
        hideLoading();
        showError('Không thể tải dữ liệu: ' + err.message);
        console.error('Error fetching products:', err);
    }
}

// Hiển thị loading
function showLoading() {
    loading.style.display = 'block';
    error.style.display = 'none';
    tableWrapper.style.display = 'none';
}

// Ẩn loading
function hideLoading() {
    loading.style.display = 'none';
    error.style.display = 'none';
    tableWrapper.style.display = 'block';
}

// Hiển thị lỗi
function showError(message) {
    loading.style.display = 'none';
    error.style.display = 'block';
    error.textContent = message;
    tableWrapper.style.display = 'none';
}

// Lọc sản phẩm theo search term
function filterProducts(resetPage = false) {
    if (!searchTerm.trim()) {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    if (resetPage) {
        currentPage = 1; // Chỉ reset về trang đầu khi tìm kiếm thay đổi
    }
}

// Sắp xếp sản phẩm
function sortProducts() {
    if (!sortColumn) {
        return;
    }
    
    filteredProducts.sort((a, b) => {
        let valueA, valueB;
        
        if (sortColumn === 'title') {
            valueA = a.title.toLowerCase();
            valueB = b.title.toLowerCase();
        } else if (sortColumn === 'price') {
            valueA = parseFloat(a.price);
            valueB = parseFloat(b.price);
        } else {
            return 0;
        }
        
        if (valueA < valueB) {
            return sortDirection === 'asc' ? -1 : 1;
        }
        if (valueA > valueB) {
            return sortDirection === 'asc' ? 1 : -1;
        }
        return 0;
    });
}

// Áp dụng tất cả filters và hiển thị
function applyFilters(resetPage = false) {
    filterProducts(resetPage);
    sortProducts();
    renderTable();
    renderPagination();
}

// Render bảng
function renderTable() {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    if (productsToShow.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">Không tìm thấy sản phẩm nào</td>
            </tr>
        `;
        return;
    }
    
    productsToShow.forEach(product => {
        // Dòng sản phẩm chính
        const row = document.createElement('tr');
        row.className = 'product-row';
        row.innerHTML = `
            <td>${escapeHtml(product.title)}</td>
            <td class="image-cell">
                <img 
                    src="${product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/150'}" 
                    alt="${escapeHtml(product.title)}" 
                    class="product-image"
                    onerror="this.src='https://via.placeholder.com/150'"
                >
            </td>
            <td>$${parseFloat(product.price).toFixed(2)}</td>
            <td>${product.category ? escapeHtml(product.category.name) : 'N/A'}</td>
        `;
        tableBody.appendChild(row);
        
        // Dòng description (ẩn, hiển thị khi hover)
        const descriptionRow = document.createElement('tr');
        descriptionRow.className = 'description-row';
        descriptionRow.innerHTML = `
            <td colspan="4" class="description-content">
                <strong>Mô tả:</strong> ${escapeHtml(product.description || 'Không có mô tả')}
            </td>
        `;
        tableBody.appendChild(descriptionRow);
    });
    
    // Cập nhật thông tin phân trang
    const total = filteredProducts.length;
    const start = total > 0 ? startIndex + 1 : 0;
    const end = Math.min(endIndex, total);
    paginationInfo.textContent = `Hiển thị ${start}-${end} trong tổng số ${total} sản phẩm`;
}

// Render phân trang
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    console.log('🎨 Rendering pagination:', {
        totalPages,
        currentPage,
        filteredProductsLength: filteredProducts.length,
        pageSize
    });
    
    pagination.innerHTML = '';
    
    if (totalPages <= 1) {
        console.log('ℹ️ Only 1 page or less, skipping pagination render');
        // Vẫn hiển thị pagination info ngay cả khi chỉ có 1 trang
        return;
    }
    
    // Nút Previous
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" data-page="${currentPage - 1}">Trước</a>`;
    pagination.appendChild(prevLi);
    
    // Các nút số trang
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        const firstLi = document.createElement('li');
        firstLi.className = 'page-item';
        firstLi.innerHTML = `<a class="page-link" href="#" data-page="1">1</a>`;
        pagination.appendChild(firstLi);
        
        if (startPage > 2) {
            const ellipsisLi = document.createElement('li');
            ellipsisLi.className = 'page-item disabled';
            ellipsisLi.innerHTML = `<span class="page-link">...</span>`;
            pagination.appendChild(ellipsisLi);
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
        pagination.appendChild(li);
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const ellipsisLi = document.createElement('li');
            ellipsisLi.className = 'page-item disabled';
            ellipsisLi.innerHTML = `<span class="page-link">...</span>`;
            pagination.appendChild(ellipsisLi);
        }
        
        const lastLi = document.createElement('li');
        lastLi.className = 'page-item';
        lastLi.innerHTML = `<a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a>`;
        pagination.appendChild(lastLi);
    }
    
    // Nút Next
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" data-page="${currentPage + 1}">Sau</a>`;
    pagination.appendChild(nextLi);
    
    console.log('✅ Pagination rendered successfully with', pagination.children.length, 'items');
}

// Xử lý sắp xếp
function handleSort(column) {
    if (sortColumn === column) {
        // Đảo ngược hướng sắp xếp nếu click vào cùng cột
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }
    
    // Cập nhật UI
    document.querySelectorAll('.sortable').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
        if (th.dataset.sort === column) {
            th.classList.add(sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');
        }
    });
    
    applyFilters();
}

// Escape HTML để tránh XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners

// Tìm kiếm khi onChange
searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    applyFilters(true); // Reset về trang 1 khi tìm kiếm
});

// Thay đổi page size
pageSizeSelect.addEventListener('change', (e) => {
    pageSize = parseInt(e.target.value);
    currentPage = 1;
    applyFilters();
});

// Click phân trang
pagination.addEventListener('click', (e) => {
    e.preventDefault();
    console.log('🔍 Pagination click detected:', e.target);
    
    // Tìm phần tử page-link gần nhất (có thể là e.target hoặc parent)
    let pageLink = e.target;
    if (!pageLink.classList.contains('page-link')) {
        pageLink = e.target.closest('.page-link');
        console.log('🔍 Found pageLink via closest:', pageLink);
    }
    
    if (pageLink && pageLink.dataset.page) {
        console.log('✅ PageLink found, data-page:', pageLink.dataset.page);
        
        // Kiểm tra nếu link bị disabled
        const parentLi = pageLink.closest('.page-item');
        if (parentLi && parentLi.classList.contains('disabled')) {
            console.log('❌ Link is disabled, ignoring click');
            return;
        }
        
        const page = parseInt(pageLink.dataset.page);
        console.log('📄 Parsed page number:', page, 'Current page:', currentPage);
        
        if (page && !isNaN(page) && page >= 1 && page !== currentPage) {
            const totalPages = Math.ceil(filteredProducts.length / pageSize);
            console.log('📊 Total pages:', totalPages, 'Filtered products:', filteredProducts.length, 'Page size:', pageSize);
            
            if (page <= totalPages) {
                console.log('✅ Changing page from', currentPage, 'to', page);
                currentPage = page;
                applyFilters();
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                console.log('❌ Page', page, 'exceeds total pages', totalPages);
            }
        } else {
            console.log('❌ Invalid page or same as current:', {
                page,
                currentPage,
                isValid: page && !isNaN(page) && page >= 1,
                isDifferent: page !== currentPage
            });
        }
    } else {
        console.log('❌ No pageLink found or no data-page attribute');
    }
});

// Click sắp xếp
document.querySelectorAll('.sortable').forEach(th => {
    th.addEventListener('click', () => {
        handleSort(th.dataset.sort);
    });
});

// Khởi tạo khi trang load
document.addEventListener('DOMContentLoaded', () => {
    getAll();
});
