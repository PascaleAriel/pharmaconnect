let cart = new Map();

// Product search and filtering
document.getElementById('searchInput').addEventListener('input', filterProducts);
document.getElementById('categorieFilter').addEventListener('change', filterProducts);
document.getElementById('sortProducts').addEventListener('change', sortProducts);

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const categorie = document.getElementById('categorieFilter').value;
    
    document.querySelectorAll('.product-card').forEach(card => {
        const matchSearch = card.dataset.nom.includes(search);
        const matchCategorie = !categorie || card.dataset.categorie === categorie;
        card.style.display = matchSearch && matchCategorie ? '' : 'none';
    });
}

function sortProducts() {
    const sortBy = document.getElementById('sortProducts').value;
    const container = document.getElementById('productsContainer');
    const products = [...container.getElementsByClassName('product-card')];
    
    products.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.dataset.nom.localeCompare(b.dataset.nom);
            case 'price-asc':
                return parseFloat(a.dataset.prix) - parseFloat(b.dataset.prix);
            case 'price-desc':
                return parseFloat(b.dataset.prix) - parseFloat(a.dataset.prix);
        }
    });
    
    products.forEach(product => container.appendChild(product));
}

// Cart management
function incrementQuantity(productId) {
    const input = document.getElementById(`qty_${productId}`);
    const max = parseInt(input.max);
    const currentValue = parseInt(input.value);
    if (currentValue < max) {
        input.value = currentValue + 1;
    }
}

function decrementQuantity(productId) {
    const input = document.getElementById(`qty_${productId}`);
    const currentValue = parseInt(input.value);
    if (currentValue > 1) {
        input.value = currentValue - 1;
    }
}

function addToCart(id, nom, prix) {
    const quantity = parseInt(document.getElementById(`qty_${id}`).value);
    const item = cart.get(id) || { nom, prix, quantity: 0 };
    item.quantity += quantity;
    cart.set(id, item);
    updateCartDisplay();
    showNotification(`${nom} ajouté au panier`, 'success');
}

function removeFromCart(id) {
    cart.delete(id);
    updateCartDisplay();
    showNotification('Produit retiré du panier', 'warning');
}

function updateCartDisplay() {
    let html = '';
    let subtotal = 0;
    
    cart.forEach((item, id) => {
        const itemTotal = item.prix * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <div class="card mb-2">
                <div class="card-body p-2">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="mb-0">${item.nom}</h6>
                            <small class="text-muted">${item.quantity} x ${item.prix} FCFA</small>
                        </div>
                        <div class="d-flex align-items-center">
                            <span class="me-2">${itemTotal} FCFA</span>
                            <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    document.getElementById('cartItems').innerHTML = html;
    document.getElementById('cartCount').textContent = cart.size;
    updateTotal();
}

function updateTotal() {
    let subtotal = 0;
    cart.forEach(item => subtotal += item.prix * item.quantity);
    
    let deliveryFee = 0;
    const seuilLivraisonGratuite = parseFloat(document.querySelector('small.text-muted').textContent.match(/\d+/)[0]);
    
    if(document.getElementById('modeLivraison').value === 'livraison') {
        deliveryFee = subtotal >= seuilLivraisonGratuite ? 0 : parseFloat(document.getElementById('modeLivraison').options[1].text.match(/\d+/)[0]);
    }
    
    document.getElementById('subtotal').textContent = `${subtotal} FCFA`;
    document.getElementById('deliveryFee').textContent = `${deliveryFee} FCFA`;
    document.getElementById('cartTotal').textContent = `${subtotal + deliveryFee} FCFA`;
}

function validateCart() {
    if(cart.size === 0) {
        showNotification('Le panier est vide', 'warning');
        return;
    }

    const formData = new FormData();
    formData.append('action', 'commander');
    formData.append('modelivraison', document.getElementById('modeLivraison').value);
    formData.append('methode_paiement', document.getElementById('methodePaiement').value);
    formData.append('total', document.getElementById('cartTotal').textContent.replace(' FCFA', ''));
    
    const products = [];
    cart.forEach((item, id) => {
        products.push({
            id: id,
            quantity: item.quantity,
            price: item.prix
        });
    });
    formData.append('produits', JSON.stringify(products));
    
    const ordonnanceFile = document.getElementById('ordonnance').files[0];
    if(ordonnanceFile) {
        formData.append('ordonnance', ordonnanceFile);
    }
    
    fetch('commande.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            showNotification('Commande enregistrée avec succès', 'success');
            setTimeout(() => {
                cart.clear();
                updateCartDisplay();
                window.location.href = `confirmation.php?order=${data.orderId}`;
            }, 2000);
        } else {
            showNotification('Erreur: ' + data.message, 'danger');
        }
    })
    .catch(error => {
        showNotification('Erreur système: ' + error, 'danger');
    });
}

function showNotification(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type} border-0 show`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    const container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.appendChild(toast);
    document.body.appendChild(container);
    
    setTimeout(() => container.remove(), 3000);
}
