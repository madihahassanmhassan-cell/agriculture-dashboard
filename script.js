// ===================================
// AGRIMANAGE DASHBOARD - ALL-IN-ONE JS
// ===================================

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌾 AgriManage Dashboard Loading...');
    
    // Initialize all modules
    initApp();
    initDashboard();
    initCropsManager();
    initCharts();
    
    console.log('✅ AgriManage Dashboard Initialized Successfully!');
});

// ===================================
// APP MODULE - Navigation & Sidebar
// ===================================
function initApp() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    const toggleBtn = document.getElementById('toggleSidebar');
    const closeBtn = document.getElementById('closeSidebar');
    const navLinks = document.querySelectorAll('.nav-link');
    const pageTitle = document.getElementById('pageTitle');
    const logoutBtn = document.getElementById('logoutBtn');
    const notificationBtn = document.getElementById('notificationBtn');
    
    // Sidebar toggle
    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }
    
    // Click outside sidebar on mobile
    mainContent.addEventListener('click', () => {
        if (window.innerWidth < 992 && sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    });
    
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateToPage(page);
        });
    });
    
    function navigateToPage(page) {
        console.log('Navigating to:', page);
        
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-page="${page}"]`);
        if (activeLink) {
            activeLink.closest('.nav-item').classList.add('active');
        }
        
        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            crops: 'Crops Management',
            farmers: 'Farmers',
            reports: 'Reports & Analytics',
            settings: 'Settings'
        };
        pageTitle.textContent = titles[page] || 'Dashboard';
        
        // Show corresponding view
        document.querySelectorAll('.page-view').forEach(view => {
            view.classList.remove('active');
        });
        
        const targetView = document.getElementById(`${page}View`);
        if (targetView) {
            targetView.classList.add('active');
        }
        
        // Close sidebar on mobile
        if (window.innerWidth < 992) {
            sidebar.classList.remove('active');
        }
        
        // Re-initialize charts if navigating to dashboard
        if (page === 'dashboard') {
            setTimeout(() => initCharts(), 100);
        }
    }
    
    // Logout button
    logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            alert('Logout functionality would redirect to login page');
        }
    });
    
    // Notification button
    notificationBtn.addEventListener('click', () => {
        alert('Notifications:\n\n• New crop harvest scheduled\n• Weather alert: Rain expected\n• Farmer registration pending approval');
    });
}

// ===================================
// DASHBOARD MODULE - Statistics Animation
// ===================================
function initDashboard() {
    const statValues = document.querySelectorAll('.stat-value');
    
    statValues.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                stat.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                stat.textContent = target;
            }
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCounter();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(stat);
    });
}

// ===================================
// CROPS MODULE - CRUD Operations
// ===================================
let cropsData = [
    { id: 1, name: 'Wheat', type: 'Cereal', area: 45.5, status: 'Growing', harvestDate: '2024-06-15' },
    { id: 2, name: 'Rice', type: 'Cereal', area: 38.2, status: 'Harvesting', harvestDate: '2024-05-20' },
    { id: 3, name: 'Tomatoes', type: 'Vegetable', area: 12.8, status: 'Growing', harvestDate: '2024-07-10' },
    { id: 4, name: 'Corn', type: 'Cereal', area: 52.3, status: 'Harvested', harvestDate: '2024-04-25' },
    { id: 5, name: 'Soybeans', type: 'Legume', area: 28.7, status: 'Growing', harvestDate: '2024-08-15' },
    { id: 6, name: 'Potatoes', type: 'Vegetable', area: 15.4, status: 'Harvesting', harvestDate: '2024-05-30' },
    { id: 7, name: 'Apples', type: 'Fruit', area: 22.1, status: 'Growing', harvestDate: '2024-09-20' },
    { id: 8, name: 'Lettuce', type: 'Vegetable', area: 8.5, status: 'Harvested', harvestDate: '2024-04-10' }
];

let currentEditId = null;
let deleteTargetId = null;

function initCropsManager() {
    renderCropsTable(cropsData);
    
    // Add crop button
    const addBtn = document.getElementById('addCropBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => openCropModal());
    }
    
    // Save crop button
    const saveBtn = document.getElementById('saveCropBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => saveCrop());
    }
    
    // Search
    const searchInput = document.getElementById('searchCrops');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = cropsData.filter(crop => {
                return crop.name.toLowerCase().includes(searchTerm) ||
                       crop.type.toLowerCase().includes(searchTerm) ||
                       crop.status.toLowerCase().includes(searchTerm);
            });
            renderCropsTable(filtered);
        });
    }
    
    // Confirm delete
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', () => {
            if (deleteTargetId) {
                cropsData = cropsData.filter(c => c.id !== deleteTargetId);
                renderCropsTable(cropsData);
                showNotification('Crop deleted successfully!', 'danger');
                
                const modal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
                modal.hide();
                deleteTargetId = null;
            }
        });
    }
}

function renderCropsTable(data) {
    const tbody = document.getElementById('cropsTableBody');
    if (!tbody) return;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-5">
                    <i class="bi bi-inbox display-4 text-muted d-block mb-3"></i>
                    <p class="text-muted">No crops found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(crop => `
        <tr>
            <td><strong>#${crop.id}</strong></td>
            <td>${crop.name}</td>
            <td>${crop.type}</td>
            <td>${crop.area.toFixed(2)}</td>
            <td><span class="status-badge status-${crop.status.toLowerCase()}">${crop.status}</span></td>
            <td>${formatDate(crop.harvestDate)}</td>
            <td>
                <button class="btn-action btn-edit" onclick="editCrop(${crop.id})" title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn-action btn-delete" onclick="deleteCrop(${crop.id})" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function openCropModal(cropId = null) {
    const modal = new bootstrap.Modal(document.getElementById('cropModal'));
    const form = document.getElementById('cropForm');
    const modalTitle = document.getElementById('cropModalTitle');
    
    form.reset();
    form.classList.remove('was-validated');
    currentEditId = cropId;
    
    if (cropId) {
        modalTitle.textContent = 'Edit Crop';
        const crop = cropsData.find(c => c.id === cropId);
        if (crop) {
            document.getElementById('cropId').value = crop.id;
            document.getElementById('cropName').value = crop.name;
            document.getElementById('cropType').value = crop.type;
            document.getElementById('cropArea').value = crop.area;
            document.getElementById('cropStatus').value = crop.status;
            document.getElementById('harvestDate').value = crop.harvestDate;
        }
    } else {
        modalTitle.textContent = 'Add New Crop';
        document.getElementById('cropId').value = '';
    }
    
    modal.show();
}

function saveCrop() {
    const form = document.getElementById('cropForm');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const cropData = {
        id: currentEditId || (cropsData.length > 0 ? Math.max(...cropsData.map(c => c.id)) + 1 : 1),
        name: document.getElementById('cropName').value.trim(),
        type: document.getElementById('cropType').value,
        area: parseFloat(document.getElementById('cropArea').value),
        status: document.getElementById('cropStatus').value,
        harvestDate: document.getElementById('harvestDate').value
    };
    
    if (!cropData.name) {
        alert('Please enter a crop name');
        return;
    }
    
    if (cropData.area <= 0) {
        alert('Area must be greater than 0');
        return;
    }
    
    if (currentEditId) {
        const index = cropsData.findIndex(c => c.id === currentEditId);
        if (index !== -1) {
            cropsData[index] = cropData;
            showNotification('Crop updated successfully!', 'success');
        }
    } else {
        cropsData.push(cropData);
        showNotification('Crop added successfully!', 'success');
    }
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('cropModal'));
    modal.hide();
    renderCropsTable(cropsData);
}

function editCrop(id) {
    openCropModal(id);
}

function deleteCrop(id) {
    deleteTargetId = id;
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ===================================
// CHARTS MODULE - Canvas Drawing
// ===================================
function initCharts() {
    drawBarChart();
    drawPieChart();
    drawLineChart();
}

function drawBarChart() {
    const canvas = document.getElementById('barChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const data = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        values: [65, 72, 81, 78, 95, 105, 112, 98, 88, 92, 85, 79]
    };
    
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = 300;
    
    const padding = { top: 30, right: 30, bottom: 50, left: 60 };
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;
    
    const maxValue = Math.max(...data.values);
    const roundedMax = Math.ceil(maxValue / 10) * 10 + 20;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Grid
    ctx.strokeStyle = '#e5e4df';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(canvas.width - padding.right, y);
        ctx.stroke();
        
        ctx.fillStyle = '#6b7565';
        ctx.font = '12px IBM Plex Sans';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const value = roundedMax - (roundedMax / 5) * i;
        ctx.fillText(value.toFixed(0), padding.left - 10, y);
    }
    
    // Bars
    const barWidth = chartWidth / data.values.length;
    const barPadding = barWidth * 0.3;
    
    data.values.forEach((value, index) => {
        const barHeight = (value / roundedMax) * chartHeight;
        const x = padding.left + (barWidth * index) + barPadding / 2;
        const y = padding.top + chartHeight - barHeight;
        const width = barWidth - barPadding;
        
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        gradient.addColorStop(0, '#3d6b1f');
        gradient.addColorStop(1, '#2d5016');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, width, barHeight);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(x, y, width * 0.3, barHeight);
        
        ctx.fillStyle = '#6b7565';
        ctx.font = '12px IBM Plex Sans';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(data.labels[index], x + width / 2, canvas.height - padding.bottom + 10);
    });
}

function drawPieChart() {
    const canvas = document.getElementById('pieChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const data = [
        { label: 'Wheat', value: 35, color: '#2d5016' },
        { label: 'Rice', value: 28, color: '#4a7c30' },
        { label: 'Corn', value: 20, color: '#d4af37' },
        { label: 'Vegetables', value: 12, color: '#e67e22' },
        { label: 'Others', value: 5, color: '#8b7355' }
    ];
    
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = 300;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 60;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = -Math.PI / 2;
    
    data.forEach((item) => {
        const sliceAngle = (item.value / total) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelRadius = radius + 30;
        const labelX = centerX + Math.cos(labelAngle) * labelRadius;
        const labelY = centerY + Math.sin(labelAngle) * labelRadius;
        
        ctx.fillStyle = '#2c3e25';
        ctx.font = 'bold 13px IBM Plex Sans';
        ctx.textAlign = labelX > centerX ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${item.label}`, labelX, labelY - 8);
        
        ctx.font = '11px IBM Plex Sans';
        ctx.fillStyle = '#6b7565';
        const percentage = ((item.value / total) * 100).toFixed(1);
        ctx.fillText(`${percentage}%`, labelX, labelY + 8);
        
        currentAngle += sliceAngle;
    });
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.6, 0, 2 * Math.PI);
    ctx.fillStyle = '#fafaf8';
    ctx.fill();
    
    ctx.fillStyle = '#2c3e25';
    ctx.font = 'bold 24px Playfair Display';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('100%', centerX, centerY - 5);
    ctx.font = '12px IBM Plex Sans';
    ctx.fillStyle = '#6b7565';
    ctx.fillText('Total', centerX, centerY + 15);
}

function drawLineChart() {
    const canvas = document.getElementById('lineChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const data = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
            {
                label: '2024',
                values: [12, 15, 18, 22, 28, 32, 38, 42, 48, 52, 58, 62],
                color: '#2d5016',
                fill: 'rgba(45, 80, 22, 0.1)'
            },
            {
                label: '2023',
                values: [10, 12, 14, 18, 20, 24, 28, 30, 34, 38, 42, 45],
                color: '#d4af37',
                fill: 'rgba(212, 175, 55, 0.1)'
            }
        ]
    };
    
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = 300;
    
    const padding = { top: 30, right: 30, bottom: 50, left: 60 };
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;
    
    const maxValue = Math.max(...data.datasets.flatMap(d => d.values));
    const roundedMax = Math.ceil(maxValue / 10) * 10 + 10;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Grid
    ctx.strokeStyle = '#e5e4df';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(canvas.width - padding.right, y);
        ctx.stroke();
        
        ctx.fillStyle = '#6b7565';
        ctx.font = '12px IBM Plex Sans';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const value = roundedMax - (roundedMax / 5) * i;
        ctx.fillText(value.toFixed(0), padding.left - 10, y);
    }
    
    // Draw datasets
    data.datasets.forEach((dataset) => {
        const points = dataset.values.map((value, index) => {
            const x = padding.left + (chartWidth / (dataset.values.length - 1)) * index;
            const y = padding.top + chartHeight - (value / roundedMax) * chartHeight;
            return { x, y, value };
        });
        
        ctx.beginPath();
        ctx.moveTo(points[0].x, canvas.height - padding.bottom);
        points.forEach(point => ctx.lineTo(point.x, point.y));
        ctx.lineTo(points[points.length - 1].x, canvas.height - padding.bottom);
        ctx.closePath();
        ctx.fillStyle = dataset.fill;
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach(point => ctx.lineTo(point.x, point.y));
        ctx.strokeStyle = dataset.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        points.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = dataset.color;
            ctx.lineWidth = 3;
            ctx.stroke();
        });
    });
    
    // X-axis labels
    data.labels.forEach((label, index) => {
        const x = padding.left + (chartWidth / (data.labels.length - 1)) * index;
        ctx.fillStyle = '#6b7565';
        ctx.font = '12px IBM Plex Sans';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(label, x, canvas.height - padding.bottom + 10);
    });
    
    // Update legend
    const legendContainer = document.getElementById('lineLegend');
    if (legendContainer) {
        legendContainer.innerHTML = data.datasets.map(dataset => `
            <div class="legend-item">
                <span class="legend-color" style="background: ${dataset.color}"></span>
                <span>${dataset.label}</span>
            </div>
        `).join('');
    }
}

// Responsive charts
window.addEventListener('resize', () => {
    setTimeout(() => {
        initCharts();
    }, 300);
});