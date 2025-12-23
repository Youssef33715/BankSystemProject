// Set language selector value
document.getElementById('languageSelect').value = currentLang;

// Add event listener for language change
document.getElementById('languageSelect').addEventListener('change', function () {
    const selectedLang = this.value;
    setLanguage(selectedLang);
    // Reload the page to apply changes fully
    window.location.reload();
});

if (window.supabaseClient) {
    window.supabaseClient.auth.getSession().then(({ data: { session } }) => {
        if (session) {
            window.location.href = 'dashboard.html';
        }
    });
}

document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = document.getElementById('loginBtn');

    // Reset error message
    errorMessage.textContent = '';

    // Disable button and show loading
    loginBtn.disabled = true;
    loginBtn.textContent = getTranslation('common.loading') || 'جاري التحميل...';

    if (!window.supabaseClient) {
        errorMessage.textContent = getTranslation('common.loadingError');
        loginBtn.disabled = false;
        loginBtn.textContent = getTranslation('login.login');
        return;
    }

    try {
        // Sign in with Supabase Auth
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            if (error.message.includes('Invalid login credentials')) {
                errorMessage.textContent = getTranslation('login.invalidCredentials');
            } else {
                errorMessage.textContent = getTranslation('common.error') + ': ' + error.message;
            }
            loginBtn.disabled = false;
            loginBtn.textContent = getTranslation('login.login');
            return;
        }

        if (data.user) {
            // Get user profile from profiles table
            const { data: userProfile, error: profileError } = await window.supabaseClient
                .from('profiles')
                .select('*')
                .eq('id', data.user.id)
                .single();

            if (profileError) {
                console.error('Error fetching user profile:', profileError);
                errorMessage.textContent = getTranslation('login.fetchUserError');
                loginBtn.disabled = false;
                loginBtn.textContent = getTranslation('login.login');
                return;
            }

            // Store user session data
            const userData = {
                id: data.user.id,
                email: data.user.email,
                fullName: userProfile.full_name,
                phone: userProfile.phone,
                accountNumber: userProfile.account_number,
                balance: userProfile.balance || 0,
                createdAt: userProfile.created_at
            };

            // Store in sessionStorage for quick access
            sessionStorage.setItem('currentUser', JSON.stringify(userData));

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        }

    } catch (error) {
        console.error('Login error:', error);
        errorMessage.textContent = getTranslation('common.unexpectedError');
        loginBtn.disabled = false;
        loginBtn.textContent = getTranslation('login.login');
    }
});
