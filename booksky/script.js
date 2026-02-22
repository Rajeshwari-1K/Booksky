(function() {
    // ----- DATA & GLOBALS -----
    let books = [];
    let currentEditIndex = null;  // for edit popup

    // load from localStorage
    function loadBooks() {
        const stored = localStorage.getItem('books');
        if (stored) {
            try { 
                books = JSON.parse(stored); 
            } catch(e) { 
                books = []; 
            }
        } else {
            // default book: Rich Dad Poor Dad
            books = [{
                title: 'Rich Dad Poor Dad',
                author: 'Robert',
                description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Accusamus optio incidunt adipisci expedita nisi.',
                category: 'Biography',
                link: '',
                favorite: false
            }];
        }
        // ensure every book has favorite, category, link fields
        books = books.map(b => ({ ...{ favorite: false, category: '', link: '' }, ...b }));
        
        // Assign unique IDs to books that don't have them
        books.forEach((b, i) => {
            if (!b.id) {
                b.id = Date.now() + i + Math.random().toString(36).substr(2, 9);
            }
        });
        
        saveAndRender();
    }

    function saveToLocal() {
        localStorage.setItem('books', JSON.stringify(books));
    }

    function saveAndRender() {
        saveToLocal();
        renderBooks();
    }

    // render with current filters & sort
    let currentFilter = 'all';        // 'all' or 'fav'
    let currentCategory = 'all';
    let searchText = '';
    let sortBy = 'title';

    function renderBooks() {
        let filtered = [...books];

        // filter by global filter (all/fav)
        if (currentFilter === 'fav') {
            filtered = filtered.filter(b => b.favorite === true);
        }

        // filter by category dropdown
        if (currentCategory !== 'all') {
            filtered = filtered.filter(b => (b.category || '') === currentCategory);
        }

        // filter by search text (title)
        if (searchText.trim() !== '') {
            filtered = filtered.filter(b => b.title.toLowerCase().includes(searchText.toLowerCase()));
        }

        // sorting
        if (sortBy === 'title') {
            filtered.sort((a, b) => a.title.localeCompare(b.title));
        } else if (sortBy === 'author') {
            filtered.sort((a, b) => (a.author || '').localeCompare(b.author || ''));
        }

        displayBooks(filtered);
    }

    function displayBooks(booksArray) {
        const container = document.getElementById('book-container-main');
        container.innerHTML = '';
        
        booksArray.forEach((book) => {
            const div = document.createElement('div');
            div.className = 'book-container';
            div.setAttribute('data-id', book.id || '');
            
            // favorite icon (heart)
            const heartActive = book.favorite ? 'fav-active' : '';
            
            // category badge
            const categoryHtml = book.category ? `<div class="book-category">${book.category}</div>` : '';
            
            // online link display
            const linkHtml = book.link ? 
                `<div class="online-link"><a href="${book.link}" target="_blank">🔗 online version</a></div>` : 
                `<div class="online-link" style="opacity:0.6;">🌐 no link provided</div>`;
            
            // three dot menu html
            div.innerHTML = `
                <i class="fa-regular fa-heart fav-icon ${heartActive}" data-id="${book.id}" data-fav></i>
                <div class="three-dots" data-id="${book.id}">⋯</div>
                <div class="dots-menu" data-menu-id="${book.id}">
                    <button class="edit-action" data-id="${book.id}">✎ Edit</button>
                    <button class="online-action" data-id="${book.id}">🔗 Online version</button>
                </div>
                <h2>${book.title}</h2>
                <h5>${book.author || ''}</h5>
                ${categoryHtml}
                <p>${book.description}</p>
                ${linkHtml}
                <div class="card-footer">
                    <button class="delete-btn" data-id="${book.id}">Delete</button>
                </div>
            `;
            container.appendChild(div);
        });

        // attach dynamic events
        attachEventListeners();
    }

    function attachEventListeners() {
        // Favorite icon click
        document.querySelectorAll('.fav-icon').forEach(el => {
            el.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = this.dataset.id;
                const book = books.find(b => b.id == id);
                if (book) {
                    book.favorite = !book.favorite;
                    saveAndRender();
                }
            });
        });

        // Delete button click
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                const id = this.dataset.id;
                books = books.filter(b => b.id != id);
                saveAndRender();
            });
        });

        // Three-dots toggle
        document.querySelectorAll('.three-dots').forEach(dot => {
            dot.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = this.dataset.id;
                const menu = document.querySelector(`.dots-menu[data-menu-id="${id}"]`);
                if (menu) {
                    menu.classList.toggle('show');
                }
            });
        });

        // Close menu when clicking elsewhere
        window.addEventListener('click', function() {
            document.querySelectorAll('.dots-menu').forEach(m => m.classList.remove('show'));
        });

        // Edit action
        document.querySelectorAll('.edit-action').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = this.dataset.id;
                const book = books.find(b => b.id == id);
                if (book) {
                    currentEditIndex = books.findIndex(b => b.id == id);
                    openEditPopup(book);
                }
                document.querySelectorAll('.dots-menu').forEach(m => m.classList.remove('show'));
            });
        });

        // Online action
        document.querySelectorAll('.online-action').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = this.dataset.id;
                const book = books.find(b => b.id == id);
                if (book) {
                    if (book.link) {
                        window.open(book.link, '_blank');
                    } else {
                        alert('Online version not provided :(');
                    }
                }
                document.querySelectorAll('.dots-menu').forEach(m => m.classList.remove('show'));
            });
        });
    }

    // ----- POPUP CONTROLS -----
    const addOverlay = document.getElementById('add-popup-overlay');
    const addPopupBox = document.getElementById('add-popup-box');
    const addPopupBtn = document.getElementById('addpopup');
    const cancelAdd = document.getElementById('cancelbook');
    const addBookBtn = document.getElementById('addbook');

    addPopupBtn.addEventListener('click', () => {
        addOverlay.style.display = 'block';
        addPopupBox.style.display = 'block';
    });

    cancelAdd.addEventListener('click', (e) => {
        e.preventDefault();
        addOverlay.style.display = 'none';
        addPopupBox.style.display = 'none';
        document.getElementById('add-form').reset();
    });

    // ADD new book
    addBookBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const title = document.getElementById('book-title-input').value.trim();
        const author = document.getElementById('book-author-input').value.trim();
        const desc = document.getElementById('book-description').value.trim();
        
        if (!title || !author || !desc) {
            alert('Title, Author and Description are required!');
            return;
        }
        
        const category = document.getElementById('book-category').value;
        const link = document.getElementById('book-link').value.trim();

        const newBook = {
            id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
            title,
            author,
            description: desc,
            category: category || '',
            link: link || '',
            favorite: false
        };
        
        books.push(newBook);
        saveAndRender();

        // reset and close
        document.getElementById('add-form').reset();
        addOverlay.style.display = 'none';
        addPopupBox.style.display = 'none';
    });

    // ----- EDIT POPUP -----
    const editOverlay = document.getElementById('edit-popup-overlay');
    const editBox = document.getElementById('edit-popup-box');
    const cancelEdit = document.getElementById('cancel-edit-btn');
    const saveEdit = document.getElementById('save-edit-btn');

    function openEditPopup(book) {
        document.getElementById('edit-title').value = book.title || '';
        document.getElementById('edit-author').value = book.author || '';
        document.getElementById('edit-description').value = book.description || '';
        document.getElementById('edit-category').value = book.category || '';
        document.getElementById('edit-link').value = book.link || '';
        editOverlay.style.display = 'block';
        editBox.style.display = 'block';
    }

    cancelEdit.addEventListener('click', (e) => {
        e.preventDefault();
        editOverlay.style.display = 'none';
        editBox.style.display = 'none';
        currentEditIndex = null;
    });

    saveEdit.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentEditIndex === null || currentEditIndex < 0) return;
        
        const newTitle = document.getElementById('edit-title').value.trim();
        const newAuthor = document.getElementById('edit-author').value.trim();
        const newDesc = document.getElementById('edit-description').value.trim();
        
        if (!newTitle || !newAuthor || !newDesc) {
            alert('Title, Author, Description are required');
            return;
        }
        
        books[currentEditIndex].title = newTitle;
        books[currentEditIndex].author = newAuthor;
        books[currentEditIndex].description = newDesc;
        books[currentEditIndex].category = document.getElementById('edit-category').value || '';
        books[currentEditIndex].link = document.getElementById('edit-link').value.trim() || '';
        
        saveAndRender();
        
        editOverlay.style.display = 'none';
        editBox.style.display = 'none';
        currentEditIndex = null;
    });

    // ----- FILTER EVENTS -----
    document.getElementById('filter-all').addEventListener('click', function() {
        document.querySelectorAll('.filter-group button').forEach(b => b.classList.remove('active-filter'));
        this.classList.add('active-filter');
        currentFilter = 'all';
        renderBooks();
    });
    
    document.getElementById('filter-fav').addEventListener('click', function() {
        document.querySelectorAll('.filter-group button').forEach(b => b.classList.remove('active-filter'));
        this.classList.add('active-filter');
        currentFilter = 'fav';
        renderBooks();
    });
    
    document.getElementById('category-filter').addEventListener('change', function(e) {
        currentCategory = e.target.value;
        renderBooks();
    });
    
    document.getElementById('search-title').addEventListener('input', function(e) {
        searchText = e.target.value;
        renderBooks();
    });
    
    document.getElementById('sort-select').addEventListener('change', function(e) {
        sortBy = e.target.value;
        renderBooks();
    });

    // initial load
    loadBooks();
})();