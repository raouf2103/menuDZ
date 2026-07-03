document.addEventListener("DOMContentLoaded", async () => {
    // الداتا الاحتياطية للعرض المستمر
    const sampleData = {
        name: "مطعم الذواقة", name_fr: "Restaurant El Gourmet",
        slogan: "حيث تلتقي الفخامة بالنكهة الأصيلة", slogan_fr: "Où la luxe rencontre la saveur authentique",
        cover: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop",
        plat_du_jour: { 
            available: true, 
            name: "دجاج سوتيه بالخضروات", 
            name_fr: "Poulet Sauté aux Légumes",
            price: 1400,
            description: "قطع دجاج طازجة مع خضروات موسمية وصلصة طماطم",
            description_fr: "Morceaux de poulet frais avec des légumes de saison et sauce tomate",
            image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop"
        },
        categories: [
            { id: "cat1", name: "بيتزا", name_fr: "Pizza" },
            { id: "cat2", name: "برغر", name_fr: "Burger" },
            { id: "cat3", name: "مشروبات", name_fr: "Boissons" }
        ],
        menu: [
            { id: 101, category_id: "cat1", name: "بيتزا مارجريتا", name_fr: "Pizza Margherita", description: "صلصة طماطم طازجة، جبن موزاريلا، ريحان أخضر", description_fr: "Sauce tomate fraîche, mozzarella, basilic frais", price: 750, available: true, badge: "bestseller", image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop", gallery: [] },
            { id: 102, category_id: "cat1", name: "بيتزا بالترافل", name_fr: "Pizza Truffée", description: "صلصة كريمية، جبن موزاريلا، شرائح ترافل أسود", description_fr: "Crème fraîche, mozzarella, truffe noire", price: 1800, available: true, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop", gallery: [] },
            { id: 201, category_id: "cat2", name: "برغر كلاسيك", name_fr: "Burger Classique", description: "لحم بقر 180غ، جبن شيدر، خس، طماطم، خيار مخلل", description_fr: "Bœuf 180g, cheddar, salade, tomate, cornichon", price: 650, available: true, badge: "bestseller", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop", gallery: [] },
            { id: 202, category_id: "cat2", name: "برغر دبل", name_fr: "Double Burger", description: "لحم بقر مزدوج (360غ)، جبن شيدر مزدوج، صلصة خاصة", description_fr: "Double bœuf (360g), double cheddar, sauce spéciale", price: 1100, available: true, image: "https://images.unsplash.com/photo-1553979459-d2229ba7431b?w=400&h=300&fit=crop", gallery: [] },
            { id: 301, category_id: "cat3", name: "عصير برتقال طازج", name_fr: "Jus d'orange frais", description: "عصير برتقال طبيعي 100% بدون إضافات", description_fr: "Jus d'orange 100% naturel sans additifs", price: 250, available: true, image: "https://images.unsplash.com/photo-1621506298145-63b635225041?w=400&h=300&fit=crop", gallery: [] },
            { id: 302, category_id: "cat3", name: "كولا", name_fr: "Coca-Cola", description: "مشروب غازي كلاسيك", description_fr: "Boisson gazeuse classique", price: 150, available: true, image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop", gallery: [] }
        ]
    };

    let currentLang = 'fr'; // French first!
    let currentRestaurant = sampleData;
    let selectedRating = 0;

    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('resto') || 'el-gourmet';

    // 1. جلب البيانات من السيرفر
    async function fetchLiveMenu() {
        try {
            const res = await fetch(`/api/restaurants/slug/${slug}`);
            const result = await res.json();
            if (result.success && result.data) {
                currentRestaurant = result.data;
            }
        } catch (err) {
            console.log("استخدام البيانات الاحتياطية.");
        }
        renderScreen();
    }

    // 2. بناء الصفحة والتأكد من توافر الأطباق
    function renderScreen() {
        document.getElementById('restName').textContent = currentLang === 'ar' ? currentRestaurant.name : (currentRestaurant.name_fr || currentRestaurant.name);
        
        const sloganText = currentLang === 'ar' ? (currentRestaurant.slogan || "تجربة طهي ترتقي لحواسك") : (currentRestaurant.slogan_fr || "Une expérience culinaire d'exception");
        document.getElementById('restSlogan').textContent = sloganText;

        if (currentRestaurant.cover) {
            document.getElementById('coverImg').style.backgroundImage = `url('${currentRestaurant.cover}')`;
        }
        if (currentRestaurant.logo) {
            document.getElementById('logoImg').src = currentRestaurant.logo;
        }

        // 🟥 البانر الترويجي لطبق اليوم (مربوط بالبائع)
        const promoDiv = document.getElementById('promoBanner');
        const pdj = currentRestaurant.plat_du_jour;

        if (pdj && (pdj.available === true || pdj.available === "true") && pdj.name) {
            const bannerText = currentLang === 'ar' 
                ? `🔥 طبق اليوم: ${pdj.name} بـ ${pdj.price} دج` 
                : `🔥 Plat du Jour: ${pdj.name} à ${pdj.price} DA`;
                
            promoDiv.textContent = bannerText;
            promoDiv.classList.add('show');
            
            promoDiv.onclick = () => { openPromoDetailsModal(); };
        } else if (currentRestaurant.promo && currentRestaurant.promo.active) {
            // استخدم العرض الترويجي العام إذا لم يكن طبق اليوم متاح
            const bannerText = currentRestaurant.promo.text;
            promoDiv.textContent = bannerText;
            promoDiv.classList.add('show');
        } else {
            promoDiv.classList.remove('show');
            promoDiv.onclick = null;
        }

        // شريط الأقسام
        const slider = document.getElementById('categorySlider');
        slider.innerHTML = `<span class="cat-chip active" data-category="all">${currentLang === 'ar' ? 'الكل' : 'Tous'}</span>`;

        currentRestaurant.categories.forEach(cat => {
            // التحقق مما إذا كان القسم يحتوي على أطباق متاحة قبل إضافته كزر في الشريط
            const availableItemsInCat = currentRestaurant.menu.filter(i => 
                i.category_id === cat.id && (i.available === true || i.available === "true")
            );
            
            if (availableItemsInCat.length > 0) {
                const chip = document.createElement('span');
                chip.className = 'cat-chip';
                chip.dataset.category = cat.id;
                chip.textContent = currentLang === 'ar' ? cat.name : (cat.name_fr || cat.name);
                slider.appendChild(chip);
            }
        });

        // قائمة الأطباق
        const container = document.getElementById('menuContainer');
        container.innerHTML = '';

        currentRestaurant.categories.forEach((cat, index) => {
            // تصفية الأطباق: جلب المتاح فقط
            const availableItems = currentRestaurant.menu.filter(i => 
                i.category_id === cat.id && (i.available === true || i.available === "true")
            );

            // إذا كان القسم فارغاً، لا ترسمه لتجنب المساحات الفارغة
            if (availableItems.length === 0) return;

            const section = document.createElement('div');
            section.className = 'category-section';
            section.dataset.category = cat.id;
            section.innerHTML = `<h2 class="section-title">${currentLang === 'ar' ? cat.name : (cat.name_fr || cat.name)}</h2>`;
            
            const foodList = document.createElement('div');
            foodList.className = 'food-list';

            // رسم الأطباق المتاحة فقط
            availableItems.forEach((item, itemIdx) => {
                const card = document.createElement('div');
                card.className = 'food-card'; 
                card.style.animationDelay = `${(itemIdx + index) * 0.05}s`;
                
                let badgeHTML = '';
                if (item.badge === 'bestseller') {
                    badgeHTML = `<span class="badge bestseller">${currentLang === 'ar' ? 'الأكثر طلباً' : 'Préféré'}</span>`;
                } else if (item.badge === 'spicy') {
                    badgeHTML = `<span class="badge spicy">🌶️ ${currentLang === 'ar' ? 'حار' : 'Épicé'}</span>`;
                }
                
                // Special highlight for Dish of the Day
                const isDishOfTheDay = currentRestaurant.plat_du_jour && 
                    currentRestaurant.plat_du_jour.name === item.name;
                if (isDishOfTheDay) {
                    card.style.borderColor = '#c5a880';
                    card.style.boxShadow = '0 15px 45px rgba(0,0,0,0.6), 0 0 30px rgba(197, 168, 128, 0.25)';
                    card.style.animation = 'subtlePulse 2.5s infinite ease-in-out';
                    badgeHTML = `<span class="badge bestseller">${currentLang === 'ar' ? '🔥 طبق اليوم' : '🔥 Plat du Jour'}</span>`;
                }

                card.innerHTML = `
                    <div class="food-img">
                        <img src="${item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300'}" alt="${item.name}">
                    </div>
                    <div class="food-details">
                        <div class="food-name">
                            <span>${currentLang === 'ar' ? item.name : (item.name_fr || item.name)}</span>
                            ${badgeHTML}
                        </div>
                        <div class="food-desc">${currentLang === 'ar' ? item.description : (item.description_fr || item.description)}</div>
                        <div class="food-price">${item.price} دج</div>
                    </div>
                `;

                card.addEventListener('click', () => { openDishDetailsModal(item); });
                
                foodList.appendChild(card);
            });

            section.appendChild(foodList);
            container.appendChild(section);
        });

        setupCategoryFilters();
    }

    // 🟥 تفاصيل طبق اليوم
    function openPromoDetailsModal() {
        const pdj = currentRestaurant.plat_du_jour;
        if (!pdj) return;
        
        document.getElementById('modal-dish-img').src = pdj.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400';
        document.getElementById('modal-dish-price').innerText = `${pdj.price} دج`;
        document.getElementById('modal-dish-title').innerText = currentLang === 'ar' ? pdj.name : (pdj.name_fr || pdj.name);
        
        const fallbackDescAr = "استمتع بطبق اليوم المحدود والمتوفر حالياً بالمطعم.";
        const fallbackDescFr = "Profitez de notre plat du jour spécial disponible actuellement.";
        const pdjDesc = currentLang === 'ar' ? pdj.description : (pdj.description_fr || pdj.description);
        document.getElementById('modal-dish-desc').innerText = pdjDesc || (currentLang === 'ar' ? fallbackDescAr : fallbackDescFr);
        
        document.getElementById('galleryWrapper').style.display = 'none';
        document.getElementById('modal-dish-details').classList.add('active');
    }

    // 🌌 تفاصيل الأطباق العادية
    function openDishDetailsModal(item) {
        const dishName = currentLang === 'ar' ? item.name : (item.name_fr || item.name);
        document.getElementById('modal-dish-img').src = item.image;
        document.getElementById('modal-dish-price').innerText = `${item.price} دج`;
        document.getElementById('modal-dish-title').innerText = dishName;
        document.getElementById('modal-dish-desc').innerText = currentLang === 'ar' ? (item.description || '') : (item.description_fr || '');

        const galleryContainer = document.getElementById('modal-dish-gallery');
        galleryContainer.innerHTML = '';

        document.getElementById('galleryWrapper').style.display = 'block';

        const mainThumb = document.createElement('img');
        mainThumb.className = 'gallery-mini-img';
        mainThumb.src = item.image;
        mainThumb.onclick = () => { document.getElementById('modal-dish-img').src = item.image; };
        galleryContainer.appendChild(mainThumb);

        if (item.gallery && item.gallery.length > 0) {
            item.gallery.forEach(imgUrl => {
                const img = document.createElement('img');
                img.className = 'gallery-mini-img';
                img.src = imgUrl;
                img.onclick = () => { document.getElementById('modal-dish-img').src = imgUrl; };
                galleryContainer.appendChild(img);
            });
        } else {
            document.getElementById('galleryWrapper').style.display = 'none';
        }

        document.getElementById('modal-dish-details').classList.add('active');
    }

    function setupCategoryFilters() {
        document.querySelectorAll('.cat-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                
                const catId = chip.dataset.category;
                const sections = document.querySelectorAll('.category-section');
                
                if (catId === 'all') {
                    sections.forEach(s => s.style.display = 'block');
                } else {
                    sections.forEach(s => s.style.display = s.dataset.category === catId ? 'block' : 'none');
                    const target = document.querySelector(`.category-section[data-category="${catId}"]`);
                    if (target) {
                        const offset = 80;
                        const bodyRect = document.body.getBoundingClientRect().top;
                        const targetRect = target.getBoundingClientRect().top;
                        window.scrollTo({ top: targetRect - bodyRect - offset, behavior: 'smooth' });
                    }
                }
            });
        });
    }

    // 3. اللغات
    document.getElementById('btn-ar').addEventListener('click', () => switchLang('ar'));
    document.getElementById('btn-fr').addEventListener('click', () => switchLang('fr'));

    function switchLang(lang) {
        currentLang = lang;
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        
        if (lang === 'ar') {
            document.documentElement.dir = 'rtl';
            document.documentElement.lang = 'ar';
            document.getElementById('btn-ar').classList.add('active');
        } else {
            document.documentElement.dir = 'ltr';
            document.documentElement.lang = 'fr';
            document.getElementById('btn-fr').classList.add('active');
        }
        
        renderScreen();
        
        document.getElementById('feedbackTitle').textContent = lang === 'ar' ? '⭐ شاركنا تقييمك لتجربتك الفاخرة' : '⭐ Évaluez votre expérience gastronomique';
        document.getElementById('feedbackText').placeholder = lang === 'ar' ? 'اكتب انطباعك هنا...' : 'Votre message précieux...';
        document.getElementById('submitFeedbackBtn').textContent = lang === 'ar' ? 'إرسال التقييم' : 'Envoyer';
        document.getElementById('thankYouMsg').textContent = lang === 'ar' ? '✅ يسعدنا جداً رأيك، شكراً لزيارتك وثقتك.' : '✅ Merci pour votre précieuse contribution.';
        document.getElementById('galleryTitle').textContent = lang === 'ar' ? '📸 صور وزوايا أخرى للطلب:' : '📸 Plus de photos du plat:';
        
        updateFeedbackUI();
    }

    // 4. التقييم
    const stars = document.querySelectorAll('#starRating i');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            selectedRating = parseInt(star.dataset.value);
            updateStars();
        });
        star.addEventListener('mouseenter', () => {
            const val = parseInt(star.dataset.value);
            stars.forEach((s, i) => s.classList.toggle('active', i < val));
        });
    });

    document.getElementById('starRating').addEventListener('mouseleave', updateStars);
    
    function updateStars() {
        stars.forEach((s, i) => s.classList.toggle('active', i < selectedRating));
    }

    // Check if user can leave a review
    function canLeaveReview() {
        const lastReview = localStorage.getItem(`lastReview_${slug}`);
        if (!lastReview) return true;
        const now = new Date().getTime();
        const lastReviewTime = parseInt(lastReview);
        const hoursPassed = (now - lastReviewTime) / (1000 * 60 * 60);
        return hoursPassed >= 24;
    }

    function updateFeedbackUI() {
        const canReview = canLeaveReview();
        const btn = document.getElementById('submitFeedbackBtn');
        const text = document.getElementById('feedbackText');
        const stars = document.getElementById('starRating');
        
        if (canReview) {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            text.disabled = false;
            stars.style.pointerEvents = 'auto';
        } else {
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
            text.disabled = true;
            stars.style.pointerEvents = 'none';
            
            // Show message when they can review again
            const lastReview = localStorage.getItem(`lastReview_${slug}`);
            const now = new Date().getTime();
            const lastReviewTime = parseInt(lastReview);
            const hoursLeft = 24 - ((now - lastReviewTime) / (1000 * 60 * 60));
            const hours = Math.floor(hoursLeft);
            const minutes = Math.floor((hoursLeft - hours) * 60);
            
            const feedbackTitle = document.getElementById('feedbackTitle');
            const originalText = currentLang === 'ar' ? '⭐ شاركنا تقييمك لتجربتك الفاخرة' : '⭐ Évaluez votre expérience gastronomique';
            feedbackTitle.innerText = currentLang === 'ar' 
                ? `يمكنك إضافة تقييم جديد بعد ${hours} ساعة و ${minutes} دقيقة` 
                : `Vous pouvez soumettre un nouvel avis dans ${hours}h ${minutes}min`;
        }
    }

    document.getElementById('submitFeedbackBtn').addEventListener('click', async () => {
        if (!canLeaveReview()) return;
        
        const text = document.getElementById('feedbackText').value.trim();
        if (selectedRating === 0 && text === '') return;
        
        // Send feedback to server
        try {
            await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    restaurantSlug: slug,
                    rating: selectedRating,
                    text: text
                })
            });
            
            // Save last review time in localStorage
            localStorage.setItem(`lastReview_${slug}`, new Date().getTime());
        } catch (err) {
            console.error('Error sending feedback:', err);
        }
        
        document.getElementById('thankYouMsg').style.display = 'block';
        document.getElementById('feedbackText').value = '';
        selectedRating = 0;
        updateStars();
        
        setTimeout(() => { document.getElementById('thankYouMsg').style.display = 'none'; }, 4000);
        updateFeedbackUI();
    });
    
    // Call updateFeedbackUI when page loads
    updateFeedbackUI();

    // إضافة مستمع للزر إغلاق
    const closeBtn = document.querySelector('.close-glass-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            const modal = document.getElementById('modal-dish-details');
            if (modal) modal.classList.remove('active');
        });
    }
    
    // إغلاق عند النقر خارج المودال
    const modalOverlay = document.getElementById('modal-dish-details');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove('active');
            }
        });
    }
    
    fetchLiveMenu();
});

// الإغلاق (للتوافق مع أي أوامر قديمة)
window.closeBlurryModal = function() {
    const modal = document.getElementById('modal-dish-details');
    if (modal) {
        modal.classList.remove('active');
    }
};