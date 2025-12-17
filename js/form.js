// contact-form.js - Contact form with country selector

// Global variable to track selected country
let selectedCountry = null;

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    // Check if countries array is loaded
    if (typeof countries === 'undefined' || countries.length === 0) {
        console.error('ERROR: Countries data not loaded. Make sure countries.js is included before contact-form.js');
        return;
    }
    
    initializeCountrySelector();
    initializeFormValidation();
});

// ========================================
// COUNTRY SELECTOR INITIALIZATION
// ========================================
function initializeCountrySelector() {
    const countryList = document.getElementById('countryList');
    const countrySelector = document.getElementById('countrySelector');
    const countrySearch = document.getElementById('countrySearch');
    const selectedFlag = document.getElementById('selectedFlag');
    const selectedCode = document.getElementById('selectedCode');
    const trigger = document.querySelector('#countrySelector .country-selector-trigger');
    
    if (!countryList || !countrySelector || !trigger || !selectedFlag || !selectedCode) {
        console.error('Country selector elements not found');
        return;
    }

    // Set default country to Sri Lanka
    selectedCountry = countries.find(c => c.code === 'LK') || countries[0];
    updateSelectedCountry(selectedCountry);

    // Populate country list
    renderCountryList(countries);

    // Toggle dropdown when clicking trigger
    trigger.addEventListener('click', function(e) {
        e.stopPropagation();
        countrySelector.classList.toggle('active');
        
        if (countrySelector.classList.contains('active')) {
            countrySearch.value = '';
            renderCountryList(countries);
            setTimeout(() => countrySearch.focus(), 100);
        }
    });

    // Prevent dropdown from closing when clicking inside
    const dropdown = document.querySelector('.country-dropdown');
    if (dropdown) {
        dropdown.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }

    // Search functionality
    countrySearch.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filteredCountries = countries.filter(country => 
            country.name.toLowerCase().includes(searchTerm) ||
            country.dialCode.includes(searchTerm) ||
            country.code.toLowerCase().includes(searchTerm)
        );
        renderCountryList(filteredCountries);
    });

    // Render country list
    function renderCountryList(countriesToRender) {
        countryList.innerHTML = '';
        
        if (countriesToRender.length === 0) {
            countryList.innerHTML = '<div class="no-results">No countries found</div>';
            return;
        }
        
        countriesToRender.forEach(country => {
            const option = document.createElement('div');
            option.className = 'country-option';
            if (selectedCountry && country.code === selectedCountry.code) {
                option.classList.add('selected');
            }
            
            option.innerHTML = `
                <span class="flag-icon" style="background-image: url('${country.flagUrl}')"></span>
                <span class="country-name">${country.name}</span>
                <span class="country-dial-code">${country.dialCode}</span>
            `;
            
            option.addEventListener('click', function() {
                selectedCountry = country;
                updateSelectedCountry(country);
                countrySelector.classList.remove('active');
                countrySearch.value = '';
                renderCountryList(countries);
                
                // Clear any existing hints/errors and show new requirement
                const phoneInput = document.getElementById('phoneInput');
                const phoneError = document.getElementById('phoneError');
                const formGroup = phoneInput ? phoneInput.closest('.form-group') : null;
                
                if (phoneInput && phoneError && formGroup) {
                    formGroup.classList.remove('error');
                    
                    // Show the new country's requirements
                    if (phoneInput.value.trim()) {
                        validatePhone();
                    } else {
                        // Show requirement hint for new country
                        const minLength = country.minLength;
                        const maxLength = country.maxLength;
                        phoneError.textContent = `${country.name}: Enter ${minLength === maxLength ? minLength : minLength + '-' + maxLength} digits`;
                        phoneError.style.color = '#94a3b8';
                        phoneError.classList.add('show');
                        
                        // Hide hint after 3 seconds
                        setTimeout(() => {
                            if (!phoneInput.value.trim()) {
                                phoneError.classList.remove('show');
                            }
                        }, 3000);
                    }
                }
            });
            
            countryList.appendChild(option);
        });
    }

    // Update selected country display
    function updateSelectedCountry(country) {
        if (!selectedFlag || !selectedCode) return;
        
        selectedFlag.style.backgroundImage = `url('${country.flagUrl}')`;
        selectedCode.textContent = country.dialCode;
        selectedCountry = country;
    }

    // Expose globally for form reset
    window.updateSelectedCountry = updateSelectedCountry;

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (countrySelector.classList.contains('active') && 
            !countrySelector.contains(e.target)) {
            countrySelector.classList.remove('active');
            countrySearch.value = '';
            renderCountryList(countries);
        }
    });
}

// ========================================
// FORM VALIDATION
// ========================================
function initializeFormValidation() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) return;

    const nameInput = document.getElementById('nameInput');
    const emailInput = document.getElementById('emailInput');
    const phoneInput = document.getElementById('phoneInput');
    const messageInput = document.getElementById('messageInput');

    const nameRegex = /^[a-zA-Z\s]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validation event listeners
    if (nameInput) {
        nameInput.addEventListener('blur', () => 
            validateField(nameInput, nameRegex, 'nameError', 'Please enter a valid name (letters and spaces only)')
        );
        nameInput.addEventListener('input', function() {
            if (this.closest('.form-group').classList.contains('error')) {
                validateField(this, nameRegex, 'nameError', 'Please enter a valid name (letters and spaces only)');
            }
        });
    }

    if (emailInput) {
        emailInput.addEventListener('blur', () => 
            validateField(emailInput, emailRegex, 'emailError', 'Please enter a valid email address')
        );
        emailInput.addEventListener('input', function() {
            if (this.closest('.form-group').classList.contains('error')) {
                validateField(this, emailRegex, 'emailError', 'Please enter a valid email address');
            }
        });
    }

    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            // Keep only digits
            this.value = this.value.replace(/[^\d]/g, '');
            
            // Real-time validation as user types
            if (this.closest('.form-group').classList.contains('error')) {
                validatePhone();
            }
            
            // Show live character count hint
            updatePhoneHint();
        });
        phoneInput.addEventListener('blur', validatePhone);
        phoneInput.addEventListener('focus', updatePhoneHint);
    }

    if (messageInput) {
        messageInput.addEventListener('blur', validateMessage);
        messageInput.addEventListener('input', function() {
            if (this.closest('.form-group').classList.contains('error')) {
                validateMessage();
            }
        });
    }

    // Form submission
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        clearAllErrors();

        const isNameValid = validateField(nameInput, nameRegex, 'nameError', 'Please enter a valid name (letters and spaces only)');
        const isEmailValid = validateField(emailInput, emailRegex, 'emailError', 'Please enter a valid email address');
        const isPhoneValid = validatePhone();
        const isMessageValid = validateMessage();

        if (!isNameValid || !isEmailValid || !isPhoneValid || !isMessageValid) {
            Swal.fire({
                icon: 'error',
                title: 'Validation Error',
                text: 'Please fill in all fields correctly!',
                confirmButtonColor: '#7c3aed',
                background: '#1e293b',
                color: '#f1f5f9'
            });
            return;
        }

        // Show loading
        Swal.fire({
            title: 'Sending...',
            text: 'Please wait while we send your message',
            allowOutsideClick: false,
            allowEscapeKey: false,
            showConfirmButton: false,
            background: '#1e293b',
            color: '#f1f5f9',
            didOpen: () => Swal.showLoading()
        });

        // Prepare form data with full phone number
        const formData = new FormData(this);
        const fullPhoneNumber = selectedCountry.dialCode + phoneInput.value;
        formData.set('Phone', fullPhoneNumber);

        // Submit to Formspree
        fetch(this.action, {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        })
        .then(response => {
            if (response.ok) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success! 🚀',
                    text: 'Your message has been sent successfully! I will get back to you soon.',
                    confirmButtonColor: '#7c3aed',
                    background: '#1e293b',
                    color: '#f1f5f9'
                });
                
                // Reset form
                contactForm.reset();
                clearAllErrors();
                
                // Reset country selector to Sri Lanka
                const sriLanka = countries.find(c => c.code === 'LK');
                if (sriLanka && typeof updateSelectedCountry === 'function') {
                    selectedCountry = sriLanka;
                    updateSelectedCountry(sriLanka);
                }
            } else {
                throw new Error('Form submission failed');
            }
        })
        .catch(error => {
            console.error('Form submission error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Oops... 😔',
                text: 'Something went wrong! Please try again later.',
                confirmButtonColor: '#7c3aed',
                background: '#1e293b',
                color: '#f1f5f9'
            });
        });
    });
}

// ========================================
// VALIDATION HELPER FUNCTIONS
// ========================================
function validateField(input, regex, errorId, errorMsg) {
    const errorElement = document.getElementById(errorId);
    const formGroup = input.closest('.form-group');
    if (!input || !errorElement || !formGroup) return false;
    
    const value = input.value.trim();
    let isValid = true;
    
    if (value === '') {
        errorElement.textContent = 'This field is required';
        isValid = false;
    } else if (!regex.test(value)) {
        errorElement.textContent = errorMsg;
        isValid = false;
    }

    if (!isValid) {
        errorElement.classList.add('show');
        formGroup.classList.add('error');
    } else {
        errorElement.classList.remove('show');
        formGroup.classList.remove('error');
    }
    
    return isValid;
}

function validatePhone() {
    const phoneInput = document.getElementById('phoneInput');
    const phoneError = document.getElementById('phoneError');
    const formGroup = phoneInput ? phoneInput.closest('.form-group') : null;
    
    if (!phoneInput || !phoneError || !formGroup) return false;
    
    const phoneValue = phoneInput.value.trim();
    
    if (!selectedCountry) {
        phoneError.textContent = 'Please select a country code';
        phoneError.classList.add('show');
        formGroup.classList.add('error');
        return false;
    }
    
    const minLength = selectedCountry.minLength;
    const maxLength = selectedCountry.maxLength;
    
    if (!phoneValue) {
        phoneError.textContent = 'Phone number is required';
        phoneError.classList.add('show');
        formGroup.classList.add('error');
        return false;
    }
    
    if (!/^\d+$/.test(phoneValue)) {
        phoneError.textContent = 'Please enter digits only (no spaces or special characters)';
        phoneError.classList.add('show');
        formGroup.classList.add('error');
        return false;
    }
    
    const currentLength = phoneValue.length;
    
    if (currentLength < minLength) {
        if (minLength === maxLength) {
            phoneError.textContent = `${selectedCountry.name} requires exactly ${minLength} digits (you have ${currentLength})`;
        } else {
            phoneError.textContent = `${selectedCountry.name} requires ${minLength}-${maxLength} digits (you have ${currentLength})`;
        }
        phoneError.classList.add('show');
        formGroup.classList.add('error');
        return false;
    }
    
    if (currentLength > maxLength) {
        phoneError.textContent = `Too many digits for ${selectedCountry.name} (maximum ${maxLength} digits)`;
        phoneError.classList.add('show');
        formGroup.classList.add('error');
        return false;
    }
    
    // Valid phone number
    phoneError.classList.remove('show');
    formGroup.classList.remove('error');
    
    // Show success hint
    updatePhoneHint(true);
    return true;
}

// Helper function to show live phone number hint
function updatePhoneHint(isValid = false) {
    const phoneInput = document.getElementById('phoneInput');
    const phoneError = document.getElementById('phoneError');
    const formGroup = phoneInput ? phoneInput.closest('.form-group') : null;
    
    if (!phoneInput || !phoneError || !selectedCountry) return;
    
    const phoneValue = phoneInput.value.trim();
    const currentLength = phoneValue.length;
    const minLength = selectedCountry.minLength;
    const maxLength = selectedCountry.maxLength;
    
    // Don't show hint if there's already an error or if valid
    if (formGroup.classList.contains('error') || isValid) return;
    
    // Show helpful hint while typing
    if (phoneValue.length > 0 && phoneValue.length < minLength) {
        phoneError.textContent = `${selectedCountry.name}: ${currentLength}/${minLength === maxLength ? minLength : minLength + '-' + maxLength} digits`;
        phoneError.style.color = '#94a3b8'; // Use secondary text color for hints
        phoneError.classList.add('show');
    } else if (phoneValue.length === 0) {
        phoneError.classList.remove('show');
    }
}

function validateMessage() {
    const messageInput = document.getElementById('messageInput');
    const messageError = document.getElementById('messageError');
    const formGroup = messageInput ? messageInput.closest('.form-group') : null;
    
    if (!messageInput || !messageError || !formGroup) return false;
    
    const isValid = messageInput.value.trim() !== '';

    if (!isValid) {
        messageError.textContent = 'This field is required';
        messageError.classList.add('show');
        formGroup.classList.add('error');
    } else {
        messageError.classList.remove('show');
        formGroup.classList.remove('error');
    }
    
    return isValid;
}

function clearAllErrors() {
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
        error.style.color = ''; // Reset color
    });
    document.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('error');
    });
}