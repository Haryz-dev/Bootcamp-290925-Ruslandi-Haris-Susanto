document.addEventListener('DOMContentLoaded', () => {
    // 1. Ambil elemen-elemen DOM
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const dueDateInput = document.getElementById('due-date-input');
    const taskList = document.getElementById('task-list');
    const filterBtn = document.getElementById('filter-btn');
    const deleteAllBtn = document.getElementById('delete-all-btn');

    // 2. Variabel untuk menyimpan tugas
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let isFiltering = false; // Status untuk tombol filter

    // 3. Fungsi untuk menyimpan tugas ke Local Storage
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    // 4. Fungsi untuk merender/menampilkan daftar tugas
    const renderTasks = (currentTasks = tasks) => {
        taskList.innerHTML = ''; // Kosongkan daftar saat ini

        if (currentTasks.length === 0) {
            // Tampilkan "No Task Found!"
            const noTaskRow = `
                <tr>
                    <td colspan="4" class="no-task-found">No Task Found!</td>
                </tr>
            `;
            taskList.innerHTML = noTaskRow;
            return;
        }

        // Buat baris untuk setiap tugas
        currentTasks.forEach((task, index) => {
            const taskRow = document.createElement('tr');
            taskRow.classList.add('task-item');
            if (task.completed) {
                taskRow.classList.add('completed');
            }

            const statusText = task.completed ? 'Completed' : 'Pending';
            const statusClass = task.completed ? 'status-completed' : 'status-pending';
            
            taskRow.innerHTML = `
                <td>${task.text}</td>
                <td>${task.dueDate}</td>
                <td class="${statusClass}">${statusText}</td>
                <td>
                    <button class="action-btn toggle-complete" data-index="${index}" title="${task.completed ? 'Mark as Pending' : 'Mark as Complete'}">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="action-btn delete" data-index="${index}" title="Delete Task">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            taskList.appendChild(taskRow);
        });

        // Tambahkan event listener untuk tombol aksi di setiap baris tugas
        document.querySelectorAll('.toggle-complete').forEach(btn => {
            btn.addEventListener('click', toggleComplete);
        });

        document.querySelectorAll('.delete').forEach(btn => {
            btn.addEventListener('click', deleteTask);
        });
    };

    // 5. Menambah Tugas Baru
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const taskText = taskInput.value.trim();
        const dueDate = dueDateInput.value;

        if (taskText && dueDate) {
            const newTask = {
                text: taskText,
                dueDate: dueDate,
                completed: false,
                id: Date.now() // Tambahkan ID unik
            };
            tasks.push(newTask);
            saveTasks();
            taskInput.value = '';
            dueDateInput.value = '';

            // Render ulang, pastikan filter dimatikan saat menambah tugas baru
            isFiltering = false;
            filterBtn.textContent = 'FILTER';
            renderTasks();
        }
    });

    // 6. Menandai Tugas Selesai/Pending
    const toggleComplete = (e) => {
        // Cari indeks tugas berdasarkan ID yang disimpan
        const indexToToggle = parseInt(e.currentTarget.dataset.index);
        
        // Ambil ID unik tugas dari array saat ini
        const taskId = tasks[indexToToggle].id;

        // Temukan indeks asli tugas dalam array global 'tasks'
        const globalIndex = tasks.findIndex(task => task.id === taskId);

        if (globalIndex !== -1) {
            tasks[globalIndex].completed = !tasks[globalIndex].completed;
            saveTasks();

            // Render ulang, terapkan filter jika sedang aktif
            if (isFiltering) {
                const filteredTasks = tasks.filter(task => !task.completed);
                renderTasks(filteredTasks);
            } else {
                renderTasks();
            }
        }
    };

    // 7. Menghapus Tugas
    const deleteTask = (e) => {
        const indexToDelete = parseInt(e.currentTarget.dataset.index);

        // Ambil ID unik tugas dari array saat ini
        const taskId = tasks[indexToDelete].id;

        // Hapus tugas dari array global 'tasks'
        tasks = tasks.filter(task => task.id !== taskId);
        
        saveTasks();
        
        // Render ulang, terapkan filter jika sedang aktif
        if (isFiltering) {
            const filteredTasks = tasks.filter(task => !task.completed);
            renderTasks(filteredTasks);
        } else {
            renderTasks();
        }
    };

    // 8. Fungsi Filter
    filterBtn.addEventListener('click', () => {
        isFiltering = !isFiltering; // Balikkan status filter

        if (isFiltering) {
            // Aktifkan Filter: Tampilkan hanya tugas 'Pending'
            const filteredTasks = tasks.filter(task => !task.completed);
            renderTasks(filteredTasks);
            filterBtn.textContent = 'SHOW ALL'; // Ubah teks tombol
        } else {
            // Nonaktifkan Filter: Tampilkan semua tugas
            renderTasks();
            filterBtn.textContent = 'FILTER'; // Ubah teks tombol
        }
    });

    // 9. Fungsi Hapus Semua Tugas
    deleteAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all tasks?')) {
            tasks = [];
            saveTasks();
            isFiltering = false; // Nonaktifkan filter
            filterBtn.textContent = 'FILTER';
            renderTasks();
        }
    });

    // 10. Inisialisasi: Tampilkan tugas saat halaman dimuat
    renderTasks();
});