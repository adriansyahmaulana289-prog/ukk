function initPetugasData() {
    if (!localStorage.getItem('callbacks')) {
        localStorage.setItem('callbacks', JSON.stringify([
            {id: 'cb1', customer: 'Rudi', phone: '0877-xxx-xxx', reason: 'Tanya stok kaos XL', status: 'pending'},
            {id: 'cb2', customer: 'Sari', phone: '0812-xxx-xxx', reason: 'Konfirmasi ukuran', status: 'pending'}
        ]));
    }
    if (!localStorage.getItem('complaints')) {
        localStorage.setItem('complaints', JSON.stringify([
            {id: 'comp1', orderId: 'ORD001', customer: 'Budi', reason: 'Kaos sobek', status: 'pending'},
            {id: 'comp2', orderId: 'ORD002', customer: 'Ani', reason: 'Warna salah', status: 'pending'}
        ]));
    }
    if (JSON.parse(localStorage.getItem('orders') || '[]').length === 0) {
        // Sample orders for testing
        localStorage.setItem('orders', JSON.stringify([
            {
                id: 'ORD001',
                nama: 'Budi Santoso',
                alamat: 'Jl. Sudirman No.10',
                telepon: '08123456789',
                total: 'Rp 156.000',
                status: 'Menunggu Konfirmasi',
                resi: ''
            },
            {
                id: 'ORD002',
                nama: 'Sari Wijaya',
                alamat: 'Komplek ABC Blk A/5',
                telepon: '08129876543',
                total: 'Rp 89.000',
                status: 'Dalam Perjalanan',
                resi: ''
            }
        ]));
    }
}

function loadPetugasTab(tab) {
    const listId = tab + '-list';
    const list = document.getElementById(listId);

    if (!list) return;
    
    list.innerHTML = '';
    
    if (tab === 'pengiriman') {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const shipments = orders.filter(o => o.status === 'Dalam Perjalanan' || o.status === 'Dikirim');
        
        shipments.forEach(order => {
            const item = createPetugasItem(order.id, order.nama, order.alamat, order.total, order.resi, order.status);
            list.appendChild(item);
        });
        
        if (shipments.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Tidak ada pengiriman hari ini</p>';
        }
    } else if (tab === 'packing') {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const packing = orders.filter(o => o.status === 'Menunggu Konfirmasi');
        
        packing.forEach(order => {
            const item = document.createElement('div');
            item.className = 'petugas-item';
            item.innerHTML = `
                <div class="petugas-row">
                    <span><strong>#${order.id}</strong></span>
                    <span>${order.nama}</span>
                    <span>${order.total}</span>
                </div>
                <div class="petugas-actions">
                    <button onclick="markPackingDone('${order.id}')" class="petugas-btn success">✅ Packing OK</button>
                </div>
            `;
            list.appendChild(item);
        });
        
        if (packing.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Tidak ada pesanan untuk di-packing</p>';
        }
    } else if (tab === 'callback') {
        const callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');
        const pendingCallbacks = callbacks.filter(c => c.status === 'pending');
        
        pendingCallbacks.forEach(cb => {
            const item = document.createElement('div');
            item.className = 'petugas-item';
            item.innerHTML = `
                <div class="petugas-row">
                    <span><strong>${cb.customer} (${cb.phone})</strong></span>
                    <span>${cb.reason}</span>
                </div>
                <div class="petugas-actions">
                    <button onclick="markCallbackDone('${cb.id}')" class="petugas-btn success">✅ Done</button>
                </div>
            `;
            list.appendChild(item);
        });
        
        if (pendingCallbacks.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Tidak ada callback pending</p>';
        }
    } else if (tab === 'komplain') {
        const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
        const pendingComplaints = complaints.filter(c => c.status === 'pending');
        
        pendingComplaints.forEach(comp => {
            const item = document.createElement('div');
            item.className = 'petugas-item error';
            item.innerHTML = `
                <div class="petugas-row">
                    <span><strong>${comp.customer} - #${comp.orderId}</strong></span>
                    <span>${comp.reason}</span>
                </div>
                <div class="petugas-actions">
                    <button onclick="handleComplaint('${comp.id}')" class="petugas-btn warning">⚠️ Proses Refund</button>
                </div>
            `;
            list.appendChild(item);
        });
        
        if (pendingComplaints.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Tidak ada komplain</p>';
        }
    } else if (tab === 'pembayaran') {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const pendingPayments = orders.filter(o => o.status === 'Dikirim' && (o.payment_status === 'Pending' || !o.payment_status));
        
        pendingPayments.forEach(order => {
            const item = document.createElement('div');
            item.className = 'petugas-item payment-pending';
            item.innerHTML = `
                <div class="petugas-row">
                    <span><strong>#${order.id}</strong></span>
                    <span>${order.nama}</span>
                    <span>${order.total}</span>
                    <span class="payment-status pending">${order.payment_status || 'Pending'}</span>
                </div>
                <div class="petugas-actions">
                    <button onclick="konfirmasiPembayaran('${order.id}')" class="petugas-btn success">💰 Konfirmasi Pembayaran Diterima</button>
                </div>
            `;
            list.appendChild(item);
        });
        
        if (pendingPayments.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Tidak ada pembayaran menunggu konfirmasi</p>';
        }
    }
}


function createPetugasItem(id, nama, alamat, total, resi, status) {
    const item = document.createElement('div');
    item.className = 'petugas-item';
    let actionBtn = '';
    
    if (!resi) {
        actionBtn = `<button onclick="generateResi('${id}')" class="petugas-btn info">📝 Buat Resi</button>`;
    } else if (status === 'Dalam Perjalanan') {
        actionBtn = `<button onclick="markDelivered('${id}')" class="petugas-btn success">🚚 Dikirim</button>`;
    } else if (status === 'Dikirim') {
        actionBtn = `<button onclick="markComplete('${id}')" class="petugas-btn success complete-btn">✅ Selesai</button>`;
    }
    
    item.innerHTML = `
        <div class="petugas-row">
            <span><strong>#${id}</strong> <small style="color: #666;">(${status})</small></span>
            <span>${nama}</span>
            <span>${alamat.substring(0,30)}${alamat.length > 30 ? '...' : ''}</span>
            <span>${total}</span>
            ${resi ? `<span class="resi-tag">${resi}</span>` : ''}
        </div>
        <div class="petugas-actions">
            ${actionBtn}
            <button onclick="alert('Detail lengkap: ${alamat}\\nTel: 0812-xxx-xxxx')" class="petugas-btn secondary">ℹ️ Detail</button>
        </div>
    `;
    return item;
}

function markPackingDone(id) {
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
        orders[orderIndex].status = 'Dalam Perjalanan';
        localStorage.setItem('orders', JSON.stringify(orders));
        loadPetugasData();
        loadPetugasTab('packing');
        alert(`✅ #${id} packing selesai, siap dikirim!`);
    }
}

function markCallbackDone(id) {
    let callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');
    const cbIndex = callbacks.findIndex(c => c.id === id);
    if (cbIndex !== -1) {
        callbacks[cbIndex].status = 'done';
        localStorage.setItem('callbacks', JSON.stringify(callbacks));
        loadPetugasData();
        loadPetugasTab('callback');
        alert(`✅ Callback ${id} selesai!`);
    }
    if (id === 'all') {
        callbacks.forEach(cb => cb.status = 'done');
        localStorage.setItem('callbacks', JSON.stringify(callbacks));
        loadPetugasData();
        loadPetugasTab('callback');
        alert('✅ Semua callback selesai!');
    }
}

function handleComplaint(id) {
    let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    const compIndex = complaints.findIndex(c => c.id === id);
    if (compIndex !== -1) {
        complaints[compIndex].status = 'processed';
        localStorage.setItem('complaints', JSON.stringify(complaints));
        loadPetugasData();
        loadPetugasTab('komplain');
        alert(`✅ Komplain ${id} diproses (refund)!`);
    }
}

function konfirmasiPembayaran(id) {
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
        orders[orderIndex].payment_status = 'Paid';
        localStorage.setItem('orders', JSON.stringify(orders));
        loadPetugasData();
        loadPetugasTab('pembayaran');
        alert(`✅ Pembayaran #${id} dikonfirmasi! Status: Paid ✓`);
    }
}

// Export trackingFeature globally for tracking.html pajangan feature
window.trackingFeature = {
  tracking: {
    title: "Lacak Pesanan Anda",
    desc: "Pantau status pesanan secara real-time hingga sampai ke tujuan"
  },
  courier: {
    title: "Petugas Pengiriman",
    desc: "Hubungi petugas untuk mengetahui posisi paket lebih detail",
    actions: {
      call: "Hubungi Petugas",
      chat: "Chat Kurir"
    }
  },
  status: {
    diproses: "Pesanan sedang dikemas",
    dikirim: "Paket dalam perjalanan menuju alamat Anda",
    selesai: "Pesanan telah sampai di tujuan"
  }
};

// ===== MISSING FUNCTIONS FOR PETUGAS WORKFLOW =====
function loadPetugasData() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    
    // Update dashboard stats (called from petugas.html)
    if (document.getElementById('pending-tasks')) {
        document.getElementById('pending-tasks').textContent = orders.filter(o => o.status === 'Menunggu Konfirmasi').length;
        document.getElementById('today-shipments').textContent = orders.filter(o => o.status === 'Dalam Perjalanan' || o.status === 'Dikirim').length;
        document.getElementById('pending-payments').textContent = orders.filter(o => o.payment_status === 'Pending').length || 0;
        document.getElementById('call-back').textContent = callbacks.filter(c => c.status === 'pending').length;
        document.getElementById('complaints').textContent = complaints.filter(c => c.status === 'pending').length;
    }
}

function generateResi(id) {
    const resi = 'SPX' + Date.now().toString().slice(-6);
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
        orders[orderIndex].resi = resi;
        localStorage.setItem('orders', JSON.stringify(orders));
        loadPetugasData();
        loadPetugasTab('pengiriman');
        alert(`✅ Resi ${resi} generated for #${id}! Ready for delivery.`);
    }
}

function markDelivered(id) {
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
        orders[orderIndex].status = 'Dikirim';
        orders[orderIndex].deliveredAt = new Date().toLocaleString('id-ID');
        localStorage.setItem('orders', JSON.stringify(orders));
        loadPetugasData();
        loadPetugasTab('pengiriman');
        alert(`🚚 #${id} marked as Dikirim!`);
    }
}

function markComplete(id) {
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
        orders[orderIndex].status = 'Selesai';
        orders[orderIndex].completedAt = new Date().toLocaleString('id-ID');
        localStorage.setItem('orders', JSON.stringify(orders));
        loadPetugasData();
        loadPetugasTab('pengiriman');
        alert(`🎉 #${id} DELIVERED COMPLETE! Status: Selesai ✅\nCustomer can now see on tracking.html`);
    }
}


