const currentRole = localStorage.getItem('userRole');
if (currentRole !== 'vendor' && currentRole !== 'admin') {
    alert('⚠️ يرجى تسجيل الدخول أولاً للوصول إلى لوحة التحكم.');
    window.location.href = '/login.html';
}

document.addEventListener("DOMContentLoaded", async () => {
    const userRole = localStorage.getItem('userRole');
    const userSlug = localStorage.getItem('userRestaurantSlug');

    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('resto') || userSlug;
    let currentRestaurant = null;
    let currentLang = 'fr';
    let feedbacks = [];
    let currentPdjImage = null;
    let activeTab = 'pdj';
    let searchQuery = '';
    let categoryFilter = 'all';
    let feedbackRatingFilter = 'all';

    const dictionary = {
        fr: {
            dir: "ltr",
            badge: "<i class='fa-solid fa-lock'></i> Espace Partenaire (Droits limités)",
            exit: "Déconnexion",
            pdjTitle: "<i class='fa-solid fa-fire-flame-curved'></i> Gestion du Plat du Jour",
            pdjDesc: "Ce plat s'affiche en haut du menu dans un banner rouge accrocheur.",
            lblPdjName: "Nom du Plat du Jour (Arabic)",
            lblPdjNameFr: "Nom du Plat du Jour (French)",
            lblPdjPrice: "Prix du Jour (DA)",
            lblPdjImg: "Photo du plat du jour",
            lblPdjDesc: "Description (Arabic)",
            lblPdjDescFr: "Description (French)",
            btnTextPdj: "Enregistrer le Plat du Jour",
            btnUploadPdj: "Upload image",
            statTotal: "Total des plats au menu",
            statActive: "Plats disponibles actuellement",
            statFeedback: "Avis des clients",
            statAvg: "Note moyenne",
            ctrlTitle: "<i class='fa-solid fa-wand-magic-sparkles'></i> Contrôle Rapide du Menu",
            ctrlDesc: "Modifiez le prix ou gérez la disponibilité instantanément.",
            thDish: "Plat",
            thCat: "Catégorie",
            thPrice: "Prix (DA)",
            thStatus: "Disponibilité",
            feedbackSectionTitle: "<i class='fa-solid fa-comments'></i> Avis des clients",
            feedbackSectionDesc: "Tous les avis récents de vos clients.",
            toast: "✨ Mise à jour réussie!",
            tabPdj: "Plat du Jour",
            tabMenu: "Menu",
            tabFeedback: "Avis",
            filterAll: "Toutes les catégories",
            filterFeedbackAll: "Tous les avis",
            filterFeedback5: "5 étoiles",
            filterFeedback4: "4 étoiles",
            filterFeedback3: "3 étoiles",
            filterFeedback2: "2 étoiles",
            filterFeedback1: "1 étoile",
            searchPlaceholder: "Rechercher un plat..."
        },
        ar: {
            dir: "rtl",
            badge: "<i class='fa-solid fa-lock'></i> لوحة شريك الخدمة (صلاحيات محدودة)",
            exit: "خروج",
            pdjTitle: "<i class='fa-solid fa-fire-flame-curved'></i> إدارة طبق اليوم",
            pdjDesc: "هذا الطبق يظهر في أعلى المينو بلون أحمر مشع لجذب أنظار الزبائن فوراً.",
            lblPdjName: "اسم طبق اليوم (العربية)",
            lblPdjNameFr: "اسم طبق اليوم (الفرنسية)",
            lblPdjPrice: "السعر اليومي (دج)",
            lblPdjImg: "صورة طبق اليوم",
            lblPdjDesc: "الوصف (العربية)",
            lblPdjDescFr: "الوصف (الفرنسية)",
            btnTextPdj: "حفظ وتحديث طبق اليوم",
            btnUploadPdj: "رفع صورة",
            statTotal: "إجمالي الأطباق في المينو",
            statActive: "الأطباق المتاحة للطلب الآن",
            statFeedback: "تقييمات العملاء",
            statAvg: "المعدل العام",
            ctrlTitle: "<i class='fa-solid fa-wand-magic-sparkles'></i> التحكم اليومي السريع",
            ctrlDesc: "تعديل السعر أو إيقاف الطبق يتم تحديثه فوراً.",
            thDish: "الطبق",
            thCat: "الفئة",
            thPrice: "السعر (دج)",
            thStatus: "حالة التوفر",
            feedbackSectionTitle: "<i class='fa-solid fa-comments'></i> تقييمات العملاء",
            feedbackSectionDesc: "جميع التعليقات الأخيرة من زبائنك.",
            toast: "✨ تم التحديث بنجاح!",
            tabPdj: "طبق اليوم",
            tabMenu: "المينو",
            tabFeedback: "التقييمات",
            filterAll: "جميع الفئات",
            filterFeedbackAll: "جميع التقييمات",
            filterFeedback5: "5 نجوم",
            filterFeedback4: "4 نجوم",
            filterFeedback3: "3 نجوم",
            filterFeedback2: "2 نجوم",
            filterFeedback1: "نجمة واحدة",
            searchPlaceholder: "ابحث عن طبق..."
        }
    };

    document.getElementById('vendor-lang-switcher').addEventListener('change', (e) => {
        currentLang = e.target.value;
        applyLanguage();
    });

    document.querySelectorAll('.vendor-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });

    document.getElementById('search-dish').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderVendorTable();
    });

    document.getElementById('category-filter').addEventListener('change', (e) => {
        categoryFilter = e.target.value;
        renderVendorTable();
    });

    document.getElementById('feedback-filter').addEventListener('change', (e) => {
        feedbackRatingFilter = e.target.value;
        renderFeedbackList();
    });

    function switchTab(tabName) {
        activeTab = tabName;
        document.querySelectorAll('.vendor-tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        document.querySelectorAll('.vendor-tab-content').forEach(content => {
            content.style.display = content.id === `tab-content-${tabName}` ? 'block' : 'none';
        });
    }

    function applyLanguage() {
        const langData = dictionary[currentLang];
        document.documentElement.dir = langData.dir;
        document.documentElement.lang = currentLang;

        document.getElementById('vendor-badge').innerHTML = langData.badge;
        document.getElementById('vendor-exit').innerText = langData.exit;
        document.getElementById('pdj-card-title').innerHTML = langData.pdjTitle;
        document.getElementById('pdj-card-desc').innerText = langData.pdjDesc;
        document.getElementById('lbl-pdj-name').innerText = langData.lblPdjName;
        document.getElementById('lbl-pdj-name-fr').innerText = langData.lblPdjNameFr;
        document.getElementById('lbl-pdj-price').innerText = langData.lblPdjPrice;
        document.getElementById('lbl-pdj-image').innerText = langData.lblPdjImg;
        document.getElementById('lbl-pdj-desc').innerText = langData.lblPdjDesc;
        document.getElementById('lbl-pdj-desc-fr').innerText = langData.lblPdjDescFr;
        document.getElementById('btn-text-pdj').innerText = langData.btnTextPdj;
        document.getElementById('btn-upload-pdj-text').innerText = langData.btnUploadPdj;
        document.getElementById('v-stat-total').innerText = langData.statTotal;
        document.getElementById('v-stat-active').innerText = langData.statActive;
        document.getElementById('v-stat-feedback').innerText = langData.statFeedback;
        document.getElementById('v-stat-avg').innerText = langData.statAvg;
        document.getElementById('v-ctrl-title').innerHTML = langData.ctrlTitle;
        document.getElementById('v-ctrl-desc').innerText = langData.ctrlDesc;
        document.getElementById('th-dish').innerText = langData.thDish;
        document.getElementById('th-category').innerText = langData.thCat;
        document.getElementById('th-price').innerText = langData.thPrice;
        document.getElementById('th-status').innerText = langData.thStatus;
        document.getElementById('feedback-section-title').innerHTML = langData.feedbackSectionTitle;
        document.getElementById('feedback-section-desc').innerText = langData.feedbackSectionDesc;
        document.getElementById('tab-pdj').innerText = langData.tabPdj;
        document.getElementById('tab-menu').innerText = langData.tabMenu;
        document.getElementById('tab-feedback').innerText = langData.tabFeedback;
        document.getElementById('filter-all').innerText = langData.filterAll;
        document.getElementById('filter-feedback-all').innerText = langData.filterFeedbackAll;
        document.getElementById('filter-feedback-5').innerText = langData.filterFeedback5;
        document.getElementById('filter-feedback-4').innerText = langData.filterFeedback4;
        document.getElementById('filter-feedback-3').innerText = langData.filterFeedback3;
        document.getElementById('filter-feedback-2').innerText = langData.filterFeedback2;
        document.getElementById('filter-feedback-1').innerText = langData.filterFeedback1;
        document.getElementById('search-dish').placeholder = langData.searchPlaceholder;

        updateCategoryFilterOptions();
        renderVendorTable();
        renderFeedbackList();
    }

    function updateCategoryFilterOptions() {
        const categoryFilterEl = document.getElementById('category-filter');
        if (!categoryFilterEl || !currentRestaurant) return;
        categoryFilterEl.innerHTML = `<option value="all" id="filter-all">${dictionary[currentLang].filterAll}</option>`;
        
        currentRestaurant.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.innerText = currentLang === 'ar' ? cat.name : (cat.name_fr || cat.name);
            categoryFilterEl.appendChild(option);
        });
        categoryFilterEl.value = categoryFilter;
    }

    async function fetchVendorData() {
        try {
            const res = await fetch(`/api/restaurants/slug/${slug}`);
            const result = await res.json();
            if (result.success && result.data) {
                currentRestaurant = result.data;
                
                if (currentRestaurant.plat_du_jour) {
                    document.getElementById('pdj-name').value = currentRestaurant.plat_du_jour.name || '';
                    document.getElementById('pdj-name-fr').value = currentRestaurant.plat_du_jour.name_fr || '';
                    document.getElementById('pdj-price').value = currentRestaurant.plat_du_jour.price || '';
                    document.getElementById('pdj-desc').value = currentRestaurant.plat_du_jour.description || '';
                    document.getElementById('pdj-desc-fr').value = currentRestaurant.plat_du_jour.description_fr || '';
                    document.getElementById('pdj-available').checked = 
                        (currentRestaurant.plat_du_jour.available === true || currentRestaurant.plat_du_jour.available === "true");
                }

                updateStatsCards();
                updateCategoryFilterOptions();
                document.getElementById('vendor-resto-name').innerText = currentRestaurant.name;
                applyLanguage();
            }
        } catch (err) { console.error(err); }
    }

    async function fetchFeedbacks() {
        try {
            const res = await fetch(`/api/feedback/${slug}`);
            const result = await res.json();
            if (result.success) {
                feedbacks = result.data;
                updateStatsCards();
                renderFeedbackList();
            }
        } catch (err) {
            console.error('Error fetching feedbacks:', err);
        }
    }

    const btnUploadPdj = document.getElementById('btn-upload-pdj');
    btnUploadPdj.addEventListener('click', async () => {
        const fileInput = document.getElementById('pdj-image-upload');
        const statusEl = document.getElementById('pdj-image-status');
        if (fileInput.files.length === 0) {
            alert(currentLang === 'ar' ? 'يرجى اختيار صورة' : 'Please select an image');
            return;
        }

        statusEl.innerText = currentLang === 'ar' ? 'جاري الرفع...' : 'Uploading...';
        statusEl.style.color = '#c5a880';
        
        try {
            const formData = new FormData();
            formData.append('image', fileInput.files[0]);
            const res = await fetch('/api/upload/image', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();
            if (result.success) {
                currentPdjImage = result.data.path;
                statusEl.innerText = currentLang === 'ar' ? 'تم الرفع بنجاح!' : 'Uploaded successfully!';
                statusEl.style.color = '#10b981';
            } else {
                statusEl.innerText = currentLang === 'ar' ? 'فشل الرفع' : 'Upload failed';
                statusEl.style.color = '#ef4444';
            }
        } catch (err) {
            console.error(err);
            statusEl.innerText = currentLang === 'ar' ? 'فشل الرفع' : 'Upload failed';
            statusEl.style.color = '#ef4444';
        }
    });

    const savePdjBtn = document.getElementById('save-pdj-btn');
    savePdjBtn.addEventListener('click', async () => {
        if(!currentRestaurant.plat_du_jour) currentRestaurant.plat_du_jour = {};
        
        currentRestaurant.plat_du_jour.name = document.getElementById('pdj-name').value.trim();
        currentRestaurant.plat_du_jour.name_fr = document.getElementById('pdj-name-fr').value.trim();
        currentRestaurant.plat_du_jour.price = parseInt(document.getElementById('pdj-price').value) || 0;
        currentRestaurant.plat_du_jour.image = currentPdjImage || (currentRestaurant.plat_du_jour?.image || '');
        currentRestaurant.plat_du_jour.description = document.getElementById('pdj-desc').value.trim();
        currentRestaurant.plat_du_jour.description_fr = document.getElementById('pdj-desc-fr').value.trim();
        currentRestaurant.plat_du_jour.available = document.getElementById('pdj-available').checked;

        await saveToDatabase();
        document.getElementById('pdj-image-upload').value = '';
        document.getElementById('pdj-image-status').innerText = '';
    });

    function updateStatsCards() {
        if (!currentRestaurant || !currentRestaurant.menu) return;
        document.getElementById('stat-total-dishes').innerText = currentRestaurant.menu.length;
        
        const activeCount = currentRestaurant.menu.filter(item => 
            item.available === true || item.available === "true").length;
        document.getElementById('stat-active-dishes').innerText = activeCount;
        
        document.getElementById('stat-feedback-count').innerText = feedbacks.length;

        if (feedbacks.length > 0) {
            const avgRating = (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1);
            document.getElementById('stat-avg-rating').innerText = `${avgRating}/5`;
        } else {
            document.getElementById('stat-avg-rating').innerText = '0/5';
        }
    }

    function renderVendorTable() {
        const tbody = document.getElementById('vendor-menu-tbody');
        if(!tbody) return;
        tbody.innerHTML = '';

        let filteredMenu = currentRestaurant.menu.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery) || 
                (item.name_fr && item.name_fr.toLowerCase().includes(searchQuery)) ||
                (item.description && item.description.toLowerCase().includes(searchQuery)) ||
                (item.description_fr && item.description_fr.toLowerCase().includes(searchQuery));
            
            const matchesCategory = categoryFilter === 'all' || item.category_id === categoryFilter;
            
            return matchesSearch && matchesCategory;
        });

        filteredMenu.forEach((item, index) => {
            const originalIndex = currentRestaurant.menu.findIndex(m => m.id === item.id);
            const categoryObj = currentRestaurant.categories.find(c => c.id === item.category_id) || 
                { name: "General", name_fr: "General" };
            const categoryName = currentLang === 'ar' ? categoryObj.name : (categoryObj.name_fr || categoryObj.name);
            const itemDisplayName = currentLang === 'ar' ? item.name : (item.name_fr || item.name);

            const isChecked = (item.available === true || item.available === "true") ? 'checked' : '';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="dish-flex-cell">
                        <img src="${item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'}" class="dish-img-mini" alt="">
                        <span>${itemDisplayName}</span>
                    </div>
                </td>
                <td style="color: #94a3b8; font-size: 13px;"><i class="fa-solid fa-tags" style="color: #c5a880;"></i> ${categoryName}</td>
                <td><input type="number" class="premium-price-input" data-index="${originalIndex}" value="${item.price}"></td>
                <td>
                    <label class="switch">
                        <input type="checkbox" class="toggle-availability" data-index="${originalIndex}" ${isChecked}>
                        <span class="slider"></span>
                    </label>
                </td>
            `;
            tbody.appendChild(tr);
        });
        initRealtimeEvents();
    }

    function renderFeedbackList() {
        const container = document.getElementById('feedback-list');
        if (!container) return;
        container.innerHTML = '';

        let filteredFeedbacks = [...feedbacks];
        if (feedbackRatingFilter !== 'all') {
            filteredFeedbacks = feedbacks.filter(f => f.rating === parseInt(feedbackRatingFilter));
        }

        if (filteredFeedbacks.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.style.textAlign = 'center';
            emptyMsg.style.color = '#94a3b8';
            emptyMsg.style.padding = '20px';
            emptyMsg.innerHTML = currentLang === 'ar' ? 'لا توجد تقييمات بعد.' : 'No reviews yet.';
            container.appendChild(emptyMsg);
            return;
        }

        const sortedFeedbacks = [...filteredFeedbacks].sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt));

        sortedFeedbacks.forEach(feedback => {
            const div = document.createElement('div');
            div.style.background = '#0d1527';
            div.style.border = '1px solid #1e293b';
            div.style.borderRadius = '8px';
            div.style.padding = '15px';
            div.style.marginBottom = '10px';

            const date = new Date(feedback.createdAt);
            const dateStr = date.toLocaleDateString(
                currentLang === 'ar' ? 'ar-DZ' : 'fr-FR', 
                { year: 'numeric', month: 'short', day: 'numeric' });

            let stars = '';
            for (let i = 1; i <= 5; i++) {
                stars += `<i class="fa-solid fa-star" style="color: ${i <= feedback.rating ? '#fbbf24' : '#1e293b'}"></i>`;
            }

            div.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div style="background:#c5a880;color:#0d1527;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:bold;">
                            <i class="fa-solid fa-user"></i>
                        </div>
                        <div>
                            <div style="color:#fff;font-weight:700;">${currentLang === 'ar' ? 'عميل' : 'Client'}</div>
                            <div style="color:#94a3b8;font-size:12px;">${dateStr}</div>
                        </div>
                    </div>
                    <div style="font-size:18px;">${stars}</div>
                </div>
                ${feedback.text ? `<div style="color:#e5e7eb;font-size:14px;margin-top:10px;">${feedback.text}</div>` : ''}
            `;
            container.appendChild(div);
        });
    }

    function initRealtimeEvents() {
        document.querySelectorAll('.toggle-availability').forEach(sw => {
            sw.replaceWith(sw.cloneNode(true));
        });
        document.querySelectorAll('.premium-price-input').forEach(input => {
            input.replaceWith(input.cloneNode(true));
        });

        document.querySelectorAll('.toggle-availability').forEach(sw => {
            sw.addEventListener('change', async (e) => {
                currentRestaurant.menu[e.target.dataset.index].available = e.target.checked;
                updateStatsCards();
                await saveToDatabase();
            });
        });
        document.querySelectorAll('.premium-price-input').forEach(input => {
            input.addEventListener('change', async (e) => {
                currentRestaurant.menu[e.target.dataset.index].price = parseInt(e.target.value) || 0;
                await saveToDatabase();
            });
        });
    }

    async function saveToDatabase() {
        try {
            await fetch(`/api/restaurants/${currentRestaurant.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentRestaurant)
            });
            const toast = document.getElementById('vendor-toast');
            toast.innerText = dictionary[currentLang].toast;
            toast.style.display = 'block';
            setTimeout(() => toast.style.display='none', 2000);
        } catch (error) { console.error(error); }
    }

    await fetchVendorData();
    await fetchFeedbacks();
});