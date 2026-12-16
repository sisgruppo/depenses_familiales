/* === Constantes === */
const CATEGORIES = ['courses', 'transport', 'maison', 'santé', 'loisirs', 'autre']; // "courses", "transport", "maison", "santé", "loisirs", "autre"
// const CATEGORIES_DQ = ["courses", "transport", "maison", "santé", "loisirs", "autre"];
const STORAGE_KEY = 'depenses_familiales_data';

/* === État global === */
let depenses = [];
let editingIndex = -1; // index de la dépense en cours d'édition, -1 si ajout

/* === Sauvegarde / Chargement localStorage === */
function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(depenses));
    } catch (e) {
        console.error("Erreur sauvegarde:", e);
    }
}

function loadFromStorage() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            depenses = JSON.parse(data);
        } else {
            depenses = [];
        }
    } catch (e) {
        console.error("Erreur chargement:", e);
        depenses = [];
    }
}

/* Alias pour compatibilité tests */
function loadData() {
    loadFromStorage();
}

function saveData() {
    saveToStorage();
}

/* Alias pour compatibilité tests */
function addExpense() {
    onAdd();
}

/* Alias deleteExpense pour compatibilité tests */
function deleteExpense() {
    onDelete();
}

function refreshTable() {
    refreshTree();
}

/* === Utilitaires === */
function getTodayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getCurrentMonth() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function showToast(message, duration) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('visible');
    setTimeout(function() {
        toast.classList.remove('visible');
    }, duration || 3000);
}

/* === Résumé === */
function updateSummary() {
    const monthTotalEl = document.getElementById('lbl-month-total');
    const opCountEl = document.getElementById('lbl-op-count');
    const topCatEl = document.getElementById('lbl-top-cat');

    if (!depenses || depenses.length === 0) {
        monthTotalEl.textContent = "Total du mois: 0.00 €";
        opCountEl.textContent = "Opérations: 0";
        topCatEl.textContent = "Catégorie principale: -";
        return;
    }

    // Total du mois en cours
    const currentMonth = getCurrentMonth();
    let monthTotal = 0;
    for (let i = 0; i < depenses.length; i++) {
        if (depenses[i].date && depenses[i].date.startsWith(currentMonth)) {
            monthTotal += depenses[i].amount;
        }
    }
    monthTotalEl.textContent = "Total du mois: " + monthTotal.toFixed(2) + " €";

    // Nombre total d'opérations
    opCountEl.textContent = "Opérations: " + depenses.length;

    // Catégorie principale
    const catTotals = {};
    for (let i = 0; i < depenses.length; i++) {
        const cat = depenses[i].category;
        catTotals[cat] = (catTotals[cat] || 0) + depenses[i].amount;
    }

    let topCat = "-";
    let maxTotal = 0;
    for (const cat in catTotals) {
        if (catTotals[cat] > maxTotal) {
            maxTotal = catTotals[cat];
            topCat = cat;
        }
    }
    topCatEl.textContent = "Catégorie principale: " + topCat;
}

/* === Filtrage === */
function getFilteredExpenses() {
    const monthFilter = document.getElementById('filter-month').value.trim();
    const catFilter = document.getElementById('filter-category').value.trim();

    let filtered = depenses.slice();
    if (monthFilter) {
        filtered = filtered.filter(function(d) { return d.date && d.date.startsWith(monthFilter); });
    }
    if (catFilter) {
        filtered = filtered.filter(function(d) { return d.category === catFilter; });
    }
    return filtered;
}

/* === Tableau === */
function refreshTree() {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    const filtered = getFilteredExpenses();

    for (let i = 0; i < filtered.length; i++) {
        const d = filtered[i];
        const tr = document.createElement('tr');
        tr.setAttribute('data-index', depenses.indexOf(d));
        tr.innerHTML =
            '<td>' + escapeHtml(d.date) + '</td>' +
            '<td>' + escapeHtml(d.category) + '</td>' +
            '<td style="text-align:right;">' + d.amount.toFixed(2) + '</td>' +
            '<td>' + escapeHtml(d.description) + '</td>';

        tr.addEventListener('click', function() {
            // Sélectionner la ligne
            const rows = tbody.querySelectorAll('tr');
            for (let j = 0; j < rows.length; j++) {
                rows[j].classList.remove('selected');
            }
            tr.classList.add('selected');
        });

        tbody.appendChild(tr);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/* === Filtres === */
function clearFilter() {
    document.getElementById('filter-month').value = '';
    document.getElementById('filter-category').value = '';
    refreshTree();
}

/* === Ajouter === */
function onAdd() {
    const dateVal = document.getElementById('txt-date').value.trim();
    const categoryVal = document.getElementById('cmb-category').value.trim();
    const amountStr = document.getElementById('txt-amount').value.trim();
    const descVal = document.getElementById('txt-desc').value.trim();

    // Validation
    if (!descVal) {
        showToast("La description ne peut pas être vide.", 3000);
        return;
    }

    const amount = parseFloat(amountStr);
    if (isNaN(amount)) {
        showToast("Le montant doit être un nombre valide.", 3000);
        return;
    }

    if (amount <= 0) {
        showToast("Le montant doit être un nombre positif.", 3000);
        return;
    }

    if (!dateVal) {
        showToast("La date est requise.", 3000);
        return;
    }

    const depense = {
        date: dateVal,
        category: categoryVal,
        amount: amount,
        description: descVal
    };

    depenses.push(depense);
    saveToStorage();

    // Nettoyer le formulaire
    document.getElementById('txt-amount').value = '';
    document.getElementById('txt-desc').value = '';

    updateSummary();
    refreshTree();
}

/* === Modifier === */
function showEditDialog(values) {
    editingIndex = -1; // mode ajout via double-clic, on cherche l'index par valeurs

    const modal = document.getElementById('edit-modal');
    document.getElementById('edit-date').value = values[0];
    document.getElementById('edit-category').value = values[1];
    document.getElementById('edit-amount').value = values[2];
    document.getElementById('edit-desc').value = values[3];

    // Chercher l'index de la dépense en cours d'édition
    for (let i = 0; i < depenses.length; i++) {
        if (depenses[i].date === values[0] && depenses[i].description === values[3]) {
            editingIndex = i;
            break;
        }
    }

    modal.classList.remove('hidden');
}

function saveEdit() {
    const newDate = document.getElementById('edit-date').value.trim();
    const newCat = document.getElementById('edit-category').value.trim();
    const newAmountStr = document.getElementById('edit-amount').value.trim();
    const newDesc = document.getElementById('edit-desc').value.trim();

    if (!newDesc) {
        showToast("La description ne peut pas être vide.", 3000);
        return;
    }

    const newAmount = parseFloat(newAmountStr);
    if (isNaN(newAmount)) {
        showToast("Le montant doit être un nombre valide.", 3000);
        return;
    }

    if (newAmount <= 0) {
        showToast("Le montant doit être un nombre positif.", 3000);
        return;
    }

    if (editingIndex >= 0 && editingIndex < depenses.length) {
        depenses[editingIndex] = {
            date: newDate,
            category: newCat,
            amount: newAmount,
            description: newDesc
        };
    }

    saveToStorage();
    updateSummary();
    refreshTree();
    closeEditModal();
}

function closeEditModal() {
    document.getElementById('edit-modal').classList.add('hidden');
    editingIndex = -1;
}

/* === Supprimer === */
function showConfirmDialog(message, callback) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('confirm-message').textContent = message;
    modal.classList.remove('hidden');

    // Configurer les boutons
    const btnYes = document.getElementById('btn-confirm-yes');
    const btnNo = document.getElementById('btn-confirm-no');

    // Nettoyer les anciens listeners
    const newYes = btnYes.cloneNode(true);
    const newNo = btnNo.cloneNode(true);
    btnYes.parentNode.replaceChild(newYes, btnYes);
    btnNo.parentNode.replaceChild(newNo, btnNo);

    newYes.addEventListener('click', function() {
        modal.classList.add('hidden');
        callback(true);
    });

    newNo.addEventListener('click', function() {
        modal.classList.add('hidden');
        callback(false);
    });
}

function onModify() {
    const selectedRow = document.querySelector('#table-body tr.selected');
    if (!selectedRow) {
        showToast("Veuillez sélectionner une dépense à modifier.", 3000);
        return;
    }

    const cells = selectedRow.querySelectorAll('td');
    const values = [cells[0].textContent, cells[1].textContent, parseFloat(cells[2].textContent), cells[3].textContent];
    showEditDialog(values);
}

function onDelete() {
    const selectedRow = document.querySelector('#table-body tr.selected');
    if (!selectedRow) {
        showToast("Veuillez sélectionner une dépense à supprimer.", 3000);
        return;
    }

    const cells = selectedRow.querySelectorAll('td');
    const dateVal = cells[0].textContent;
    const amountVal = cells[2].textContent;
    const descVal = cells[3].textContent;

    showConfirmDialog("Supprimer la dépense du " + dateVal + " (" + amountVal + " € - " + descVal + ") ?", function(confirmed) {
        if (confirmed) {
            const idx = parseInt(selectedRow.getAttribute('data-index'));
            if (!isNaN(idx) && idx >= 0 && idx < depenses.length) {
                depenses.splice(idx, 1);
            }
            saveToStorage();
            updateSummary();
            refreshTree();
        }
    });
}

/* === Export CSV === */
function exportCSV() {
    const filtered = getFilteredExpenses();

    if (filtered.length === 0) {
        showToast("Aucune donnée à exporter.", 3000);
        return;
    }

    let csvContent = "Date,Catégorie,Montant,Description\n";
    for (let i = 0; i < filtered.length; i++) {
        const d = filtered[i];
        let desc = d.description.replace(/"/g, '""');
        csvContent += d.date + "," + d.category + "," + d.amount.toFixed(2) + ',"' + desc + '"\n';
    }

    downloadFile(csvContent, "depenses_" + getTodayISO() + ".csv", "text/csv");
    showToast("Fichier CSV exporté !", 3000);
}

/* === Export JSON === */
function exportJSON() {
    if (depenses.length === 0) {
        showToast("Aucune donnée à exporter.", 3000);
        return;
    }

    const jsonContent = JSON.stringify(depenses, null, 2);
    downloadFile(jsonContent, "depenses_" + getTodayISO() + ".json", "application/json");
    showToast("Fichier JSON exporté !", 3000);
}

/* === Import JSON === */
function importJSON(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            if (Array.isArray(data)) {
                depenses = data;
                saveToStorage();
                updateSummary();
                refreshTree();
                showToast("Données importées avec succès !", 3000);
            } else {
                showToast("Format JSON invalide.", 3000);
            }
        } catch (err) {
            showToast("Erreur de lecture du fichier JSON.", 3000);
        }
    };
    reader.readAsText(file);
}

/* === Téléchargement de fichier === */
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/* === Initialisation === */
function init() {
    // Charger les données
    loadFromStorage();

    // Date par défaut : aujourd'hui
    document.getElementById('txt-date').value = getTodayISO();

    // Événements
    document.getElementById('btn-add').addEventListener('click', onAdd);
    document.getElementById('btn-clear-filter').addEventListener('click', clearFilter);
    document.getElementById('filter-category').addEventListener('change', refreshTree);
    document.getElementById('btn-modify').addEventListener('click', onModify);
    document.getElementById('btn-delete').addEventListener('click', onDelete);
    document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
    document.getElementById('btn-export-json').addEventListener('click', exportJSON);
    document.getElementById('btn-save-edit').addEventListener('click', saveEdit);
    document.getElementById('btn-cancel-edit').addEventListener('click', closeEditModal);

    document.getElementById('import-json-input').addEventListener('change', function(e) {
        if (e.target.files && e.target.files[0]) {
            importJSON(e.target.files[0]);
            e.target.value = ''; // reset pour permettre réimport
        }
    });

    // Fermer modal en cliquant à l'extérieur
    document.getElementById('edit-modal').addEventListener('click', function(e) {
        if (e.target === this) closeEditModal();
    });
    document.getElementById('confirm-modal').addEventListener('click', function(e) {
        if (e.target === this) this.classList.add('hidden');
    });

    // Mise à jour initiale
    updateSummary();
    refreshTree();
}

// Démarrer l'application
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}

/* === Dialogues utilitaires (pour compatibilité tests) === */
function info_dialog(message) {
    showToast(message, 3000);
}

function warning_dialog(message) {
    showToast(message, 3000);
}

function confirm_dialog(message, callback) {
    showConfirmDialog(message, callback);
}

/* === Service Worker Registration === */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('service-worker.js')
            .then(function(registration) {
                console.log('ServiceWorker enregistré:', registration.scope);
            })
            .catch(function(error) {
                console.log('Erreur ServiceWorker:', error);
            });
    });
}

/* === PWA Install Prompt === */
let installPrompt = null;
window.addEventListener('beforeinstallprompt', function(e) {
    e.preventDefault();
    installPrompt = e;
});
