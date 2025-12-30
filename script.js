const app = {
    students: [],
    editingId: null,
    deletingId: null,
    searchTerm: '',

    // Initialize app
    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.render();
    },

    // Setup event listeners
    setupEventListeners() {
        document.getElementById('studentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.render();
        });
    },

    // Handle form submission
    handleFormSubmit() {
        if (!this.validateForm()) {
            return;
        }

        const formData = this.getFormData();

        if (this.editingId) {
            this.updateStudent(formData);
        } else {
            this.addStudent(formData);
        }

        this.resetForm();
    },

    // Get form data
    getFormData() {
        return {
            id: this.editingId || Date.now(),
            studentName: document.getElementById('studentName').value.trim(),
            rollNumber: document.getElementById('rollNumber').value.trim().toUpperCase(),
            branch: document.getElementById('branch').value,
            year: document.getElementById('year').value,
            marks: parseFloat(document.getElementById('marks').value),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim()
        };
    },

    // Validate form
    validateForm() {
        let isValid = true;
        this.clearAllErrors();

        const name = document.getElementById('studentName').value.trim();
        const rollNumber = document.getElementById('rollNumber').value.trim();
        const branch = document.getElementById('branch').value;
        const year = document.getElementById('year').value;
        const marks = document.getElementById('marks').value;
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();

        // Validate name
        if (!name) {
            this.showError('nameError', 'Student name is required');
            isValid = false;
        }

        // Validate roll number
        if (!rollNumber) {
            this.showError('rollError', 'Roll number is required');
            isValid = false;
        } else if (this.isRollNumberDuplicate(rollNumber)) {
            this.showError('rollError', 'Roll number already exists');
            isValid = false;
        }

        // Validate branch
        if (!branch) {
            this.showError('branchError', 'Please select a branch');
            isValid = false;
        }

        // Validate year
        if (!year) {
            this.showError('yearError', 'Please select a year');
            isValid = false;
        }

        // Validate marks
        if (!marks) {
            this.showError('marksError', 'Marks are required');
            isValid = false;
        } else if (isNaN(marks) || marks < 0 || marks > 100) {
            this.showError('marksError', 'Marks must be between 0 and 100');
            isValid = false;
        }

        // Validate email
        if (!email) {
            this.showError('emailError', 'Email is required');
            isValid = false;
        } else if (!this.isValidEmail(email)) {
            this.showError('emailError', 'Please enter a valid email');
            isValid = false;
        }

        // Validate phone
        if (!phone) {
            this.showError('phoneError', 'Phone number is required');
            isValid = false;
        } else if (!this.isValidPhone(phone)) {
            this.showError('phoneError', 'Please enter a valid phone number');
            isValid = false;
        }

        return isValid;
    },

    // Check if roll number is duplicate
    isRollNumberDuplicate(rollNumber) {
        return this.students.some(s => 
            s.rollNumber === rollNumber && s.id !== this.editingId
        );
    },

    // Validate email
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    // Validate phone
    isValidPhone(phone) {
        return /^[0-9]{10,}$/.test(phone.replace(/\D/g, ''));
    },

    // Show error message
    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
        errorElement.classList.add('show');
    },

    // Clear all errors
    clearAllErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
            el.classList.remove('show');
        });
    },

    // Add student
    addStudent(data) {
        this.students.push(data);
        this.saveToLocalStorage();
        this.showAlert('Student added successfully!', 'success');
        this.render();
    },

    // Update student
    updateStudent(data) {
        const index = this.students.findIndex(s => s.id === this.editingId);
        if (index !== -1) {
            this.students[index] = data;
            this.saveToLocalStorage();
            this.showAlert('Student updated successfully!', 'success');
            this.editingId = null;
            document.getElementById('submitBtn').textContent = 'Add Student';
            this.render();
        }
    },

    // Edit student
    editStudent(id) {
        const student = this.students.find(s => s.id === id);
        if (student) {
            this.editingId = id;
            document.getElementById('studentName').value = student.studentName;
            document.getElementById('rollNumber').value = student.rollNumber;
            document.getElementById('branch').value = student.branch;
            document.getElementById('year').value = student.year;
            document.getElementById('marks').value = student.marks;
            document.getElementById('email').value = student.email;
            document.getElementById('phone').value = student.phone;
            document.getElementById('submitBtn').textContent = 'Update Student';
            
            // Scroll to form
            document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
        }
    },

    // Open delete modal
    openDeleteModal(id) {
        const student = this.students.find(s => s.id === id);
        if (student) {
            this.deletingId = id;
            document.getElementById('deleteStudentName').textContent = student.studentName;
            document.getElementById('deleteModal').classList.add('show');
        }
    },

    // Close delete modal
    closeDeleteModal() {
        document.getElementById('deleteModal').classList.remove('show');
        this.deletingId = null;
    },

    // Confirm delete
    confirmDelete() {
        if (this.deletingId) {
            this.deleteStudent(this.deletingId);
            this.closeDeleteModal();
        }
    },

    // Delete student
    deleteStudent(id) {
        this.students = this.students.filter(s => s.id !== id);
        this.saveToLocalStorage();
        this.showAlert('Student deleted successfully!', 'success');
        this.render();
    },

    // Search students
    getFilteredStudents() {
        if (!this.searchTerm) {
            return this.students;
        }

        return this.students.filter(student =>
            student.studentName.toLowerCase().includes(this.searchTerm) ||
            student.rollNumber.toLowerCase().includes(this.searchTerm)
        );
    },

    // Clear search
    clearSearch() {
        this.searchTerm = '';
        document.getElementById('searchInput').value = '';
        this.render();
    },

    // Render table
    render() {
        const filteredStudents = this.getFilteredStudents();
        const tableBody = document.getElementById('tableBody');
        const emptyState = document.getElementById('emptyState');

        tableBody.innerHTML = '';

        if (filteredStudents.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        filteredStudents.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.rollNumber}</td>
                <td>${student.studentName}</td>
                <td>${student.branch}</td>
                <td>${student.year}</td>
                <td>${student.marks}</td>
                <td>${student.email}</td>
                <td>${student.phone}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="app.editStudent(${student.id})">Edit</button>
                        <button class="btn-delete" onclick="app.openDeleteModal(${student.id})">Delete</button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    },

    // Reset form
    resetForm() {
        document.getElementById('studentForm').reset();
        this.editingId = null;
        document.getElementById('submitBtn').textContent = 'Add Student';
        this.clearAllErrors();
    },

    // Show alert
    showAlert(message, type) {
        const alertElement = document.getElementById('alert');
        const alertMessage = document.getElementById('alertMessage');
        
        alertElement.className = `alert show alert-${type}`;
        alertMessage.textContent = message;

        setTimeout(() => {
            alertElement.classList.remove('show');
        }, 3000);
    },

    // Save to localStorage
    saveToLocalStorage() {
        localStorage.setItem('students', JSON.stringify(this.students));
    },

    // Load from localStorage
    loadFromLocalStorage() {
        const stored = localStorage.getItem('students');
        this.students = stored ? JSON.parse(stored) : [];
    }
};

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
