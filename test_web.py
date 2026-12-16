"""Tests pour l'application web depenses_familiales_html."""
import os
import json
import re
import unittest


BASE_DIR = os.path.dirname(os.path.abspath(__file__))


class TestFilesExist(unittest.TestCase):
    """Vérifie que tous les fichiers nécessaires existent."""

    def test_index_html_exists(self):
        path = os.path.join(BASE_DIR, 'index.html')
        self.assertTrue(os.path.isfile(path), "index.html n'existe pas")

    def test_style_css_exists(self):
        path = os.path.join(BASE_DIR, 'style.css')
        self.assertTrue(os.path.isfile(path), "style.css n'existe pas")

    def test_script_js_exists(self):
        path = os.path.join(BASE_DIR, 'script.js')
        self.assertTrue(os.path.isfile(path), "script.js n'existe pas")

    def test_manifest_json_exists(self):
        path = os.path.join(BASE_DIR, 'manifest.json')
        self.assertTrue(os.path.isfile(path), "manifest.json n'existe pas")

    def test_service_worker_exists(self):
        path = os.path.join(BASE_DIR, 'service-worker.js')
        self.assertTrue(os.path.isfile(path), "service-worker.js n'existe pas")

    def test_icons_exist(self):
        for icon in ['icon-192.png', 'icon-512.png']:
            path = os.path.join(BASE_DIR, icon)
            self.assertTrue(os.path.isfile(path), f"{icon} n'existe pas")


class TestHTMLStructure(unittest.TestCase):
    """Vérifie la structure du HTML."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'index.html'), 'r', encoding='utf-8') as f:
            self.html = f.read()

    def test_has_css_link(self):
        self.assertIn('style.css', self.html)

    def test_has_js_link(self):
        self.assertIn('script.js', self.html)

    def test_has_manifest_link(self):
        self.assertIn('manifest.json', self.html)

    def test_has_apple_touch_icon(self):
        self.assertIn('apple-touch-icon', self.html)

    def test_has_summary_bar(self):
        self.assertIn('id="lbl-month-total"', self.html)
        self.assertIn('id="lbl-op-count"', self.html)
        self.assertIn('id="lbl-top-cat"', self.html)

    def test_has_form_inputs(self):
        self.assertIn('id="txt-date"', self.html)
        self.assertIn('id="cmb-category"', self.html)
        self.assertIn('id="txt-amount"', self.html)
        self.assertIn('id="txt-desc"', self.html)

    def test_has_add_button(self):
        self.assertIn('id="btn-add"', self.html)

    def test_has_filter_inputs(self):
        self.assertIn('id="filter-month"', self.html)
        self.assertIn('id="filter-category"', self.html)
        self.assertIn('id="btn-clear-filter"', self.html)

    def test_has_table(self):
        self.assertIn('id="table-body"', self.html)

    def test_has_modify_delete_buttons(self):
        self.assertIn('id="btn-modify"', self.html)
        self.assertIn('id="btn-delete"', self.html)

    def test_has_export_buttons(self):
        self.assertIn('id="btn-export-csv"', self.html)
        self.assertIn('id="btn-export-json"', self.html)
        self.assertIn('id="import-json-input"', self.html)

    def test_has_edit_modal(self):
        self.assertIn('id="edit-modal"', self.html)
        self.assertIn('id="edit-date"', self.html)
        self.assertIn('id="edit-category"', self.html)
        self.assertIn('id="edit-amount"', self.html)
        self.assertIn('id="edit-desc"', self.html)

    def test_has_confirm_modal(self):
        self.assertIn('id="confirm-modal"', self.html)


class TestJSFunctions(unittest.TestCase):
    """Vérifie que les fonctions JS nécessaires existent."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'script.js'), 'r', encoding='utf-8') as f:
            self.js = f.read()

    def test_has_loadData_function(self):
        self.assertIn('function loadData()', self.js)

    def test_has_saveData_function(self):
        self.assertIn('function saveData()', self.js)

    def test_has_loadFromStorage_function(self):
        self.assertIn('function loadFromStorage()', self.js)

    def test_has_saveToStorage_function(self):
        self.assertIn('function saveToStorage()', self.js)

    def test_has_onAdd_function(self):
        self.assertIn('function onAdd()', self.js)

    def test_has_refreshTree_function(self):
        self.assertIn('function refreshTree()', self.js)

    def test_has_updateSummary_function(self):
        self.assertIn('function updateSummary()', self.js)

    def test_has_clearFilter_function(self):
        self.assertIn('function clearFilter()', self.js)

    def test_has_onModify_function(self):
        self.assertIn('function onModify()', self.js)

    def test_has_onDelete_function(self):
        self.assertIn('function onDelete()', self.js)

    def test_has_exportCSV_function(self):
        self.assertIn('function exportCSV()', self.js)

    def test_has_exportJSON_function(self):
        self.assertIn('function exportJSON()', self.js)

    def test_has_importJSON_function(self):
        self.assertIn('function importJSON(', self.js)

    def test_has_showEditDialog_function(self):
        self.assertIn('function showEditDialog(', self.js)

    def test_has_saveEdit_function(self):
        self.assertIn('function saveEdit()', self.js)

    def test_has_closeEditModal_function(self):
        self.assertIn('function closeEditModal()', self.js)

    def test_has_showConfirmDialog_function(self):
        self.assertIn('function showConfirmDialog(', self.js)


class TestJSCategories(unittest.TestCase):
    """Vérifie que les catégories JS correspondent à l'app Python."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'script.js'), 'r', encoding='utf-8') as f:
            self.js = f.read()

    def test_categories_match_python(self):
        # Extraire les catégories du JS
        match = re.search(r"const CATEGORIES\s*=\s*\[([^\]]+)\]", self.js)
        self.assertIsNotNone(match, "CATEGORIES non trouvé dans script.js")
        cats_str = match.group(1)
        js_cats = [c.strip().strip('"').strip("'") for c in cats_str.split(',')]

        # Catégories de l'app Python
        py_cats = ["courses", "transport", "maison", "santé", "loisirs", "autre"]

        self.assertEqual(js_cats, py_cats, f"Catégories JS ({js_cats}) != Python ({py_cats})")


class TestManifest(unittest.TestCase):
    """Vérifie le manifest.json."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'manifest.json'), 'r', encoding='utf-8') as f:
            self.manifest = json.load(f)

    def test_has_name(self):
        self.assertIn('name', self.manifest)

    def test_has_short_name(self):
        self.assertIn('short_name', self.manifest)

    def test_has_start_url(self):
        self.assertIn('start_url', self.manifest)

    def test_has_display(self):
        self.assertIn('display', self.manifest)
        self.assertEqual(self.manifest['display'], 'standalone')

    def test_has_icons(self):
        self.assertIn('icons', self.manifest)
        self.assertTrue(len(self.manifest['icons']) > 0)


class TestServiceWorker(unittest.TestCase):
    """Vérifie le service worker."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'service-worker.js'), 'r', encoding='utf-8') as f:
            self.sw = f.read()

    def test_has_install_handler(self):
        self.assertIn('install', self.sw)

    def test_has_activate_handler(self):
        self.assertIn('activate', self.sw)

    def test_has_fetch_handler(self):
        self.assertIn('fetch', self.sw)


class TestLocalStorage(unittest.TestCase):
    """Vérifie que localStorage est utilisé correctement."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'script.js'), 'r', encoding='utf-8') as f:
            self.js = f.read()

    def test_uses_localstorage(self):
        self.assertIn('localStorage', self.js)

    def test_has_storage_key(self):
        self.assertIn('STORAGE_KEY', self.js)


class TestCSS(unittest.TestCase):
    """Vérifie le CSS."""

    def setUp(self):
        with open(os.path.join(BASE_DIR, 'style.css'), 'r', encoding='utf-8') as f:
            self.css = f.read()

    def test_has_summary_bar_style(self):
        self.assertIn('#summary-bar', self.css)

    def test_has_form_style(self):
        self.assertIn('#form-bar', self.css)

    def test_has_table_style(self):
        self.assertIn('#expense-table', self.css)

    def test_has_modal_style(self):
        self.assertIn('.modal', self.css)

    def test_has_button_styles(self):
        self.assertIn('.btn-add', self.css)
        self.assertIn('.btn-delete', self.css)


if __name__ == '__main__':
    unittest.main()
