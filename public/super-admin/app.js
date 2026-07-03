
const currentRole = localStorage.getItem('userRole');
if (currentRole !== 'admin') {
    alert('⚠️ Accès interdit ! Veuillez vous connecter.');
    window.location.href = '/login.html';
}

document.addEventListener("DOMContentLoaded", async () => {
    let allRestaurants = [];
    let allUsers = [];
    let activeTargetRestaurant = null;
    let editingDishIndex = null;
    let currentDishImage = null;
    let currentLogoImage = null;
    let currentCoverImage = null;

    const dictionary = {
        ar: {
            super_title: "منصة MENU DZ",
            super_subtitle: "لوحة التحكم المطلقة للمدير العام",
            logout: "تسجيل الخروج",
            stat_revenue: "المدخول الشهري الإجمالي",
            stat_sync: "متجدد تلقائياً",
            stat_restos: "المطاعم النشطة",
            stat_vendors: "الحسابات والمشرفين",
            add_resto_title: "تأسيس مطعم جديد بالكامل",
            lbl_resto_name: "اسم المطعم المطبوع",
            lbl_resto_slug: "رابط المطعم (Slug)",
            lbl_vendor_email: "البريد الإلكتروني لصاحب المطعم",
            lbl_vendor_pass: "كلمة المرور السرية للحساب",
            lbl_sub_fee: "سعر الاشتراك الشهري (دج)",
            btn_generate: "توليد المينو والحساب فوراً",
            active_investments: "قائمة الاستثمارات النشطة حالياً",
            tab_account: "الحساب والاشتراك",
            tab_media: "الهوية والصور",
            tab_menu: "إدارة المينو",
            tab_qr: "رمز QR",
            btn_save_account: "حفظ بيانات الحساب",
            btn_save_media: "حفظ الهوية البصرية",
            add_new_dish: "إضافة طبق جديد",
            btn_save_dish: "حفظ الطبق",
            btn_cancel_dish: "إلغاء",
            current_dishes: "الأطباق الحالية",
            qr_hint: "هذا الكود يوجه الزبون مباشرة للمينو",
            btn_print_qr: "تحميل QR",
            btn_active: "نشط",
            btn_inactive: "موقوف"
        },
        fr: {
            super_title: "Plateforme MENU DZ",
            super_subtitle: "Panneau de Contrôle Absolu du Super Admin",
            logout: "Déconnexion",
            stat_revenue: "Revenu Mensuel Total",
            stat_sync: "Mis à jour auto",
            stat_restos: "Restaurants Actifs",
            stat_vendors: "Comptes & Gérants",
            add_resto_title: "Créer un Nouveau Restaurant",
            lbl_resto_name: "Nom du Restaurant",
            lbl_resto_slug: "Lien Rapide (Slug)",
            lbl_vendor_email: "Email du Gérant",
            lbl_vendor_pass: "Mot de passe",
            lbl_sub_fee: "Frais d'abonnement (DA)",
            btn_generate: "Générer le Menu & Compte",
            active_investments: "Liste des Investissements Actifs",
            tab_account: "Compte & Abonnement",
            tab_media: "Identité & Photos",
            tab_menu: "Gestion du Menu",
            tab_qr: "Code QR",
            btn_save_account: "Enregistrer le Compte",
            btn_save_media: "Enregistrer l'Identité Visuelle",
            add_new_dish: "Ajouter un nouveau plat",
            btn_save_dish: "Enregistrer le Plat",
            btn_cancel_dish: "Annuler",
            current_dishes: "Plats Actuels du Menu",
            qr_hint: "Ce code dirige le client directement vers le menu",
            btn_print_qr: "Télécharger le QR",
            btn_active: "Actif",
            btn_inactive: "Inactif"
        }
    };

    let currentLang = localStorage.getItem('super_lang') || 'fr';

    const langSwitcher = document.getElementById('lang-switcher');
    if (langSwitcher) {
        langSwitcher.value = currentLang;
        langSwitcher.addEventListener('change', (e) => {
            currentLang = e.target.value;
            localStorage.setItem('super_lang', currentLang);
            applyLanguage();
        });
    }

    function applyLanguage() {
        const langData = dictionary[currentLang];
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = currentLang;

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (langData[key]) {
                el.textContent = langData[key];
            }
        });
    }

    applyLanguage();

    async function refreshDashboardData() {
        const restoLoading = document.getElementById('resto-loading');
        if (restoLoading) restoLoading.style.display = 'block';
        const listContainer = document.getElementById('master-restaurants-list');
        if (listContainer && listContainer.querySelector('.loading-state')) {
            listContainer.innerHTML = '';
            listContainer.appendChild(restoLoading);
        }

        try {
            const [restosRes, usersRes] = await Promise.all([
                fetch('/restaurants'),
                fetch('/users')
            ]);
            allRestaurants = await restosRes.json();
            allUsers = await usersRes.json();

            calculateFinancials();
            renderRestaurantsList();
            updateLastUpdated();
        } catch (err) {
            console.error('Error refreshing data:', err);
        }
    }

    function calculateFinancials() {
        let totalRevenue = 0;
        allRestaurants.forEach(resto => {
            if (resto.active) {
                totalRevenue += (resto.subscription?.monthly_fee || 3000);
            }
        });
        const revenueEl = document.getElementById('total-revenue');
        if (revenueEl) revenueEl.innerText = `${totalRevenue.toLocaleString('fr-FR')} DA`;

        const restosEl = document.getElementById('total-restaurants');
        if (restosEl) restosEl.innerText = allRestaurants.length;

        const usersEl = document.getElementById('total-vendors');
        if (usersEl) usersEl.innerText = allUsers.filter(u => u.role === 'vendor').length;
    }

    function updateLastUpdated() {
        const lastUpdatedEl = document.getElementById('last-updated');
        if (lastUpdatedEl) {
            const now = new Date();
            lastUpdatedEl.innerText = now.toLocaleTimeString(currentLang === 'ar' ? 'ar-DZ' : 'fr-FR');
        }
    }

    function renderRestaurantsList() {
        const container = document.getElementById('master-restaurants-list');
        if (!container) return;
        container.innerHTML = '';

        if (allRestaurants.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:40px; color:#94a3b8;">
                    <i class="fa-solid fa-utensils" style="font-size:48px; margin-bottom:10px;"></i>
                    <p>Aucun restaurant pour le moment</p>
                </div>
            `;
            return;
        }

        allRestaurants.forEach(resto => {
            const associatedUser = allUsers.find(u => u.restaurantSlug === resto.slug) || {};
            const monthlyFee = resto.subscription?.monthly_fee || 3000;
            const expiryDate = resto.subscription?.expiry_date || (currentLang === 'ar' ? 'غير محدد' : 'Non défini');
            const isActive = resto.active;

            const div = document.createElement('div');
            div.className = 'restaurant-row';
            div.innerHTML = `
                <div class="row-details" style="display:flex; gap:15px; align-items:center; flex:1;">
                    <img src="${resto.logo || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&h=200&fit=crop'}"
                         style="width:60px; height:60px; border-radius:50%; object-fit:cover; border:2px solid #c5a880;"
                         alt="Logo">
                    <div style="flex:1;">
                        <h4 style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                            ${resto.name}
                            <span class="fee-badge">${monthlyFee} DA</span>
                            <span style="background:${isActive ? '#10b981' : '#ef4444'}; padding:2px 12px; border-radius:20px; font-size:12px;">
                                <i class="fa-solid fa-circle" style="font-size:8px; margin-right:5px;"></i>
                                ${isActive ? (currentLang === 'ar' ? 'نشط' : 'Actif') : (currentLang === 'ar' ? 'موقوف' : 'Inactif')}
                            </span>
                        </h4>
                        <p style="color:#94a3b8; font-size:13px; margin-top:5px;">
                            <i class="fa-solid fa-envelope" style="margin-right:5px;"></i>${associatedUser.email || (currentLang === 'ar' ? 'لا يوجد بريد' : 'Pas d\'email')}
                            <span style="margin:0 10px;">|</span>
                            <i class="fa-solid fa-calendar" style="margin-right:5px;"></i>${currentLang === 'ar' ? 'انتهاء الاشتراك' : 'Expiration'}: ${expiryDate}
                        </p>
                    </div>
                </div>
                <div class="row-actions" style="display:flex; gap:10px;">
                    <button class="btn-gold-action edit-master-btn" data-id="${resto.id}" title="${currentLang === 'ar' ? 'تعديل' : 'Modifier'}">
                        <i class="fa-solid fa-sliders"></i>
                    </button>
                    <button class="btn-danger-action delete-master-btn" data-id="${resto.id}" title="${currentLang === 'ar' ? 'حذف' : 'Supprimer'}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(div);
        });

        document.querySelectorAll('.edit-master-btn').forEach(btn => {
            btn.addEventListener('click', () => openMasterEditModal(btn.dataset.id));
        });

        document.querySelectorAll('.delete-master-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (confirm(currentLang === 'ar' ? 'هل أنت متأكد من مسح هذا المطعم؟' : 'Êtes-vous sûr de vouloir supprimer ce restaurant ?')) {
                    const id = btn.dataset.id;
                    const targetResto = allRestaurants.find(r => r.id === id);
                    await fetch(`/restaurants/${id}`, { method: 'DELETE' });
                    const targetUser = allUsers.find(u => u.restaurantSlug === targetResto.slug);
                    if (targetUser) await fetch(`/users/${targetUser.id}`, { method: 'DELETE' });
                    showToast(currentLang === 'ar' ? 'تم الحذف بنجاح!' : 'Supprimé avec succès !');
                    refreshDashboardData();
                }
            });
        });
    }

    const editModal = document.getElementById('edit-modal');

    function openMasterEditModal(id) {
        activeTargetRestaurant = allRestaurants.find(r => r.id === id);
        const associatedUser = allUsers.find(u => u.restaurantSlug === activeTargetRestaurant.slug) || {};

        const modalTitle = document.getElementById('modal-title');
        if (modalTitle) modalTitle.innerText = (currentLang === 'ar' ? 'تعديل مطعم: ' : 'Modifier le restaurant: ') + activeTargetRestaurant.name;

        document.getElementById('edit-name').value = activeTargetRestaurant.name;
        document.getElementById('edit-vendor-email').value = associatedUser.email || '';
        document.getElementById('edit-vendor-password').value = associatedUser.password || '';
        document.getElementById('edit-fee').value = activeTargetRestaurant.subscription?.monthly_fee || 3000;
        document.getElementById('edit-expiry').value = activeTargetRestaurant.subscription?.expiry_date || '';

        updateToggleActiveBtn();

        document.getElementById('edit-logo-url').value = activeTargetRestaurant.logo || '';
        document.getElementById('edit-cover-url').value = activeTargetRestaurant.cover || '';
        currentLogoImage = activeTargetRestaurant.logo || '';
        currentCoverImage = activeTargetRestaurant.cover || '';

        updateMediaPreviews();
        resetDishForm();
        populateCategories();
        renderModalMenuList();

        const customerUrl = `http://${window.location.host}/customer/index.html?resto=${activeTargetRestaurant.slug}`;
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(customerUrl)}`;
        const qrImg = document.getElementById('generated-qr-img');
        if (qrImg) qrImg.src = qrApiUrl;
        const downloadBtn = document.getElementById('download-qr-btn');
        if (downloadBtn) downloadBtn.href = qrApiUrl;

        if (editModal) editModal.classList.add('active');
    }

    function updateToggleActiveBtn() {
        const btn = document.getElementById('toggle-active-btn');
        if (!btn) return;
        const langData = dictionary[currentLang];

        if (activeTargetRestaurant.active) {
            btn.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${langData.btn_active}</span>`;
            btn.style.background = '#10b981';
        } else {
            btn.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> <span>${langData.btn_inactive}</span>`;
            btn.style.background = '#ef4444';
        }
    }

    function updateMediaPreviews() {
        const previewLogo = document.getElementById('preview-logo');
        const previewCover = document.getElementById('preview-cover');

        if (previewLogo) {
            previewLogo.src = currentLogoImage || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&h=200&fit=crop';
        }
        if (previewCover) {
            previewCover.src = currentCoverImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=300&fit=crop';
        }
    }

    document.getElementById('toggle-active-btn').addEventListener('click', async () => {
        activeTargetRestaurant.active = !activeTargetRestaurant.active;
        updateToggleActiveBtn();
        await saveRestaurantToServer();
        refreshDashboardData();
        showToast(currentLang === 'ar' ? 'تم تحديث الحالة!' : 'État mis à jour !');
    });

    document.getElementById('save-info-btn').addEventListener('click', async () => {
        activeTargetRestaurant.name = document.getElementById('edit-name').value;
        if (!activeTargetRestaurant.subscription) activeTargetRestaurant.subscription = {};
        activeTargetRestaurant.subscription.monthly_fee = parseInt(document.getElementById('edit-fee').value) || 3000;
        activeTargetRestaurant.subscription.expiry_date = document.getElementById('edit-expiry').value || '';
        await saveRestaurantToServer();

        const associatedUser = allUsers.find(u => u.restaurantSlug === activeTargetRestaurant.slug);
        if (associatedUser) {
            associatedUser.email = document.getElementById('edit-vendor-email').value;
            associatedUser.password = document.getElementById('edit-vendor-password').value;
            await fetch(`/users/${associatedUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(associatedUser)
            });
        }

        if (editModal) editModal.classList.remove('active');
        refreshDashboardData();
        showToast(currentLang === 'ar' ? 'تم الحفظ بنجاح!' : 'Enregistré avec succès !');
    });

    document.getElementById('save-media-btn').addEventListener('click', async () => {
        activeTargetRestaurant.logo = currentLogoImage || document.getElementById('edit-logo-url').value.trim();
        activeTargetRestaurant.cover = currentCoverImage || document.getElementById('edit-cover-url').value.trim();

        await saveRestaurantToServer();
        if (editModal) editModal.classList.remove('active');
        refreshDashboardData();
        showToast(currentLang === 'ar' ? 'تم حفظ الهوية البصرية!' : 'Identité visuelle enregistrée !');
    });

    document.getElementById('btn-upload-logo').addEventListener('click', async () => {
        const fileInput = document.getElementById('logo-file-input');
        if (fileInput.files.length === 0) {
            fileInput.click();
            return;
        }
        await uploadImage(fileInput.files[0], 'logo');
    });

    document.getElementById('logo-file-input').addEventListener('change', async (e) => {
        if (e.target.files.length > 0) {
            await uploadImage(e.target.files[0], 'logo');
        }
    });

    document.getElementById('btn-upload-cover').addEventListener('click', async () => {
        const fileInput = document.getElementById('cover-file-input');
        if (fileInput.files.length === 0) {
            fileInput.click();
            return;
        }
        await uploadImage(e.target.files[0], 'cover');
    });

    document.getElementById('cover-file-input').addEventListener('change', async (e) => {
        if (e.target.files.length > 0) {
            await uploadImage(e.target.files[0], 'cover');
        }
    });

    async function uploadImage(file, type) {
        try {
            const formData = new FormData();
            formData.append('image', file);
            const res = await fetch('/api/upload/image', { method: 'POST', body: formData });
            const result = await res.json();
            if (result.success) {
                if (type === 'logo') {
                    currentLogoImage = result.data.path;
                    document.getElementById('edit-logo-url').value = result.data.path;
                } else {
                    currentCoverImage = result.data.path;
                    document.getElementById('edit-cover-url').value = result.data.path;
                }
                updateMediaPreviews();
                showToast(currentLang === 'ar' ? 'تم رفع الصورة!' : 'Image téléchargée !');
            }
        } catch (err) {
            console.error(err);
            alert(currentLang === 'ar' ? 'خطأ في رفع الصورة' : 'Erreur lors du téléchargement');
        }
    }

    document.getElementById('btn-upload-dish-image').addEventListener('click', async function () {
        const fileInput = document.getElementById('dish-image');
        const statusEl = document.getElementById('dish-image-status');
        if (fileInput.files.length === 0) {
            fileInput.click();
            return;
        }

        statusEl.innerText = currentLang === 'ar' ? 'جاري الرفع...' : 'Téléchargement...';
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
                currentDishImage = result.data.path;
                const previewDish = document.getElementById('preview-dish');
                if (previewDish) previewDish.src = currentDishImage;
                statusEl.innerText = currentLang === 'ar' ? 'تم الرفع بنجاح!' : 'Téléchargé avec succès !';
                statusEl.style.color = '#10b981';
            } else {
                statusEl.innerText = currentLang === 'ar' ? 'فشل الرفع' : 'Échec du téléchargement';
                statusEl.style.color = '#ef4444';
            }
        } catch (err) {
            console.error(err);
            statusEl.innerText = currentLang === 'ar' ? 'فشل الرفع' : 'Échec du téléchargement';
            statusEl.style.color = '#ef4444';
        }
    });

    document.getElementById('dish-image').addEventListener('change', async function (e) {
        if (e.target.files.length > 0) {
            document.getElementById('btn-upload-dish-image').click();
        }
    });

    function resetDishForm() {
        editingDishIndex = null;
        currentDishImage = null;
        const dishFormTitle = document.getElementById('dish-form-title');
        if (dishFormTitle) dishFormTitle.innerText = currentLang === 'ar' ? 'إضافة طبق جديد للمينو' : 'Ajouter un nouveau plat au menu';
        document.getElementById('dish-name-ar').value = '';
        document.getElementById('dish-name-fr').value = '';
        document.getElementById('dish-price').value = '';
        document.getElementById('dish-desc-ar').value = '';
        document.getElementById('dish-desc-fr').value = '';
        document.getElementById('dish-available').checked = true;
        document.getElementById('dish-image').value = '';
        document.getElementById('dish-image-status').innerText = '';
        document.getElementById('btn-cancel-dish').style.display = 'none';
        const previewDish = document.getElementById('preview-dish');
        if (previewDish) previewDish.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop';
    }

    function populateCategories() {
        const categorySelect = document.getElementById('dish-category');
        if (!categorySelect) return;
        categorySelect.innerHTML = '';
        activeTargetRestaurant.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.innerText = `${cat.name} / ${cat.name_fr}`;
            categorySelect.appendChild(option);
        });
    }

    function renderModalMenuList() {
        const listContainer = document.getElementById('modal-menu-list');
        if (!listContainer) return;
        listContainer.innerHTML = '';

        if (activeTargetRestaurant.menu.length === 0) {
            listContainer.innerHTML = `
                <div style="text-align:center; padding:40px; color:#94a3b8;">
                    <i class="fa-solid fa-plate-wheat" style="font-size:48px; margin-bottom:10px;"></i>
                    <p>${currentLang === 'ar' ? 'لا يوجد أطباق بعد' : 'Aucun plat pour le moment'}</p>
                </div>
            `;
            return;
        }

        activeTargetRestaurant.menu.forEach((dish, idx) => {
            const div = document.createElement('div');
            div.className = 'menu-item-row';
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.alignItems = 'center';
            div.style.gap = '15px';
            div.style.padding = '12px';
            div.style.background = 'rgba(255,255,255,0.02)';
            div.style.borderRadius = '8px';
            div.style.marginBottom = '10px';
            div.innerHTML = `
                <div style="display:flex; align-items:center; gap:15px; flex:1;">
                    <img src="${dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'}"
                         class="dish-thumbnail"
                         alt="">
                    <div style="flex:1;">
                        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                            <strong style="color:#fff;">${dish.name}</strong>
                            <span style="color:#10b981; font-weight:bold; font-size:16px;">${dish.price} DA</span>
                            <span style="background:${dish.available ? '#10b981' : '#ef4444'}; padding:2px 8px; border-radius:4px; font-size:11px;">
                                ${dish.available ? (currentLang === 'ar' ? 'متاح' : 'Disponible') : (currentLang === 'ar' ? 'غير متاح' : 'Indisponible')}
                            </span>
                        </div>
                        <div style="font-size:12px; color:#94a3b8; margin-top:5px;">${dish.description || ''} / ${dish.description_fr || ''}</div>
                    </div>
                </div>
                <div style="display:flex; gap:8px;">
                    <button class="btn-gold-action edit-dish-btn" data-index="${idx}" style="padding:6px 12px; font-size:14px;" title="${currentLang === 'ar' ? 'تعديل' : 'Modifier'}">
                        <i class="fa-solid fa-edit"></i>
                    </button>
                    <button class="btn-danger-action delete-dish-btn" data-index="${idx}" style="padding:6px 12px; font-size:14px;" title="${currentLang === 'ar' ? 'حذف' : 'Supprimer'}">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
            listContainer.appendChild(div);
        });

        document.querySelectorAll('.delete-dish-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (confirm(currentLang === 'ar' ? 'هل أنت متأكد من حذف هذا الطبق؟' : 'Êtes-vous sûr de vouloir supprimer ce plat ?')) {
                    activeTargetRestaurant.menu.splice(btn.dataset.index, 1);
                    await saveRestaurantToServer();
                    renderModalMenuList();
                    showToast(currentLang === 'ar' ? 'تم الحذف!' : 'Supprimé !');
                }
            });
        });

        document.querySelectorAll('.edit-dish-btn').forEach(btn => {
            btn.addEventListener('click', () => openDishEdit(parseInt(btn.dataset.index)));
        });
    }

    function openDishEdit(idx) {
        editingDishIndex = idx;
        const dish = activeTargetRestaurant.menu[idx];
        const dishFormTitle = document.getElementById('dish-form-title');
        if (dishFormTitle) dishFormTitle.innerText = currentLang === 'ar' ? 'تعديل طبق موجود' : 'Modifier un plat';
        document.getElementById('dish-name-ar').value = dish.name || '';
        document.getElementById('dish-name-fr').value = dish.name_fr || '';
        document.getElementById('dish-price').value = dish.price || 0;
        document.getElementById('dish-desc-ar').value = dish.description || '';
        document.getElementById('dish-desc-fr').value = dish.description_fr || '';
        document.getElementById('dish-available').checked = dish.available;
        document.getElementById('dish-category').value = dish.category_id;
        currentDishImage = dish.image || null;
        const previewDish = document.getElementById('preview-dish');
        if (previewDish) previewDish.src = currentDishImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop';
        document.getElementById('btn-cancel-dish').style.display = 'inline-flex';
    }

    document.getElementById('btn-cancel-dish').addEventListener('click', resetDishForm);

    document.getElementById('btn-save-dish').addEventListener('click', async () => {
        const nameAr = document.getElementById('dish-name-ar').value.trim();
        const nameFr = document.getElementById('dish-name-fr').value.trim();
        const price = parseInt(document.getElementById('dish-price').value);
        const descAr = document.getElementById('dish-desc-ar').value.trim();
        const descFr = document.getElementById('dish-desc-fr').value.trim();
        const available = document.getElementById('dish-available').checked;
        const categoryId = document.getElementById('dish-category').value;
        const image = currentDishImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop';

        if (!nameAr || !price) {
            return alert(currentLang === 'ar' ? 'يرجى ملء الحقول الأساسية!' : 'Veuillez remplir les champs obligatoires !');
        }

        if (editingDishIndex !== null) {
            activeTargetRestaurant.menu[editingDishIndex] = {
                ...activeTargetRestaurant.menu[editingDishIndex],
                name: nameAr,
                name_fr: nameFr,
                price: price,
                description: descAr,
                description_fr: descFr,
                available: available,
                category_id: categoryId,
                image: image
            };
        } else {
            const newDish = {
                id: String(Date.now()),
                category_id: categoryId,
                name: nameAr,
                name_fr: nameFr,
                description: descAr,
                description_fr: descFr,
                price: price,
                image: image,
                available: available
            };
            activeTargetRestaurant.menu.push(newDish);
        }

        await saveRestaurantToServer();
        renderModalMenuList();
        resetDishForm();
        showToast(currentLang === 'ar' ? 'تم الحفظ!' : 'Enregistré !');
    });

    async function saveRestaurantToServer() {
        await fetch(`/restaurants/${activeTargetRestaurant.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(activeTargetRestaurant)
        });
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    const closeModal = document.getElementById('close-modal');
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            if (editModal) editModal.classList.remove('active');
        });
    }

    if (editModal) {
        editModal.addEventListener('click', (e) => {
            if (e.target === editModal) {
                editModal.classList.remove('active');
            }
        });
    }

    function showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = message;
        toast.style.left = currentLang === 'ar' ? 'auto' : '30px';
        toast.style.right = currentLang === 'ar' ? '30px' : 'auto';
        toast.style.display = 'block';
        toast.style.animation = 'none';
        toast.offsetHeight;
        toast.style.animation = 'fadeOut 3s ease-out forwards';
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }

    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            refreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            refreshDashboardData().then(() => {
                setTimeout(() => {
                    refreshBtn.innerHTML = '<i class="fa-solid fa-rotate"></i>';
                }, 500);
            });
        });
    }

    const createForm = document.getElementById('master-add-form');
    if (createForm) {
        createForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const createBtn = document.getElementById('create-resto-btn');
            if (createBtn) {
                createBtn.disabled = true;
                createBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + (currentLang === 'ar' ? 'جاري الإنشاء...' : 'Création en cours...');
            }

            const name = document.getElementById('new-name').value.trim();
            const slug = document.getElementById('new-slug').value.trim().toLowerCase();
            const email = document.getElementById('vendor-email').value.trim();
            const password = document.getElementById('vendor-password').value.trim();
            const fee = parseInt(document.getElementById('subscription-fee').value) || 3000;
            const expiry = document.getElementById('subscription-expiry').value || '';

            if (allRestaurants.some(r => r.slug === slug)) {
                if (createBtn) {
                    createBtn.disabled = false;
                    createBtn.innerHTML = `<i class="fa-solid fa-magic"></i> <span data-i18n="btn_generate">${dictionary[currentLang].btn_generate}</span>`;
                }
                return alert(currentLang === 'ar' ? 'الرابط محجوز!' : 'Ce slug est déjà utilisé !');
            }

            const newResto = {
                id: String(Date.now()),
                slug: slug,
                name: name,
                logo: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&h=200&fit=crop',
                cover: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop',
                active: true,
                slogan: '',
                slogan_fr: '',
                promo: { active: true, text: '' },
                subscription: { status: 'active', monthly_fee: fee, expiry_date: expiry },
                categories: [
                    { id: 'cat1', name: 'أطباق رئيسية', name_fr: 'Plats Principaux' },
                    { id: 'cat2', name: 'مقبلات', name_fr: 'Entrées' },
                    { id: 'cat3', name: 'مشروبات', name_fr: 'Boissons' },
                    { id: 'cat4', name: 'حلويات', name_fr: 'Desserts' }
                ],
                menu: [
                    {
                        id: String(Date.now() + 1),
                        category_id: 'cat1',
                        name: 'وجبة ترحيبية',
                        name_fr: 'Plat de Bienvenue',
                        price: Math.floor(fee / 10) || 500,
                        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
                        available: true,
                        description: 'طبق لذيذ',
                        description_fr: 'Plat délicieux'
                    }
                ],
                plat_du_jour: null
            };

            await fetch('/restaurants', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newResto)
            });

            const newUser = {
                id: String(Date.now() + 100),
                email: email,
                password: password,
                role: 'vendor',
                name: (currentLang === 'ar' ? 'مالك ' : 'Propriétaire ') + name,
                restaurantSlug: slug
            };
            await fetch('/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });

            createForm.reset();
            refreshDashboardData();
            showToast(currentLang === 'ar' ? 'تم إنشاء المطعم بنجاح!' : 'Restaurant créé avec succès !');

            if (createBtn) {
                createBtn.disabled = false;
                createBtn.innerHTML = `<i class="fa-solid fa-magic"></i> <span data-i18n="btn_generate">${dictionary[currentLang].btn_generate}</span>`;
            }
        });
    }

    refreshDashboardData();
});
