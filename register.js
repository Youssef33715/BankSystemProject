// Language selector
document.getElementById('languageSelect').addEventListener('change', function () {
    const selectedLang = this.value;
    setLanguage(selectedLang);
    // Reload the page to apply changes fully
    window.location.reload();
});

// Set language selector value
document.getElementById('languageSelect').value = currentLang;

document.getElementById('registerForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorMessage = document.getElementById('errorMessage');
    const registerBtn = document.getElementById('registerBtn');

    // Reset error message
    errorMessage.textContent = '';

    // Disable button and show loading
    registerBtn.disabled = true;
    registerBtn.textContent = getTranslation('common.loading') || 'جاري التحميل...';

    // Validation
    if (password !== confirmPassword) {
        errorMessage.textContent = getTranslation('register.passwordMismatch');
        registerBtn.disabled = false;
        registerBtn.textContent = getTranslation('register.register');
        return;
    }

    if (password.length < 6) {
        errorMessage.textContent = getTranslation('register.passwordTooShort');
        registerBtn.disabled = false;
        registerBtn.textContent = getTranslation('register.register');
        return;
    }

    if (!window.supabaseClient) {
        errorMessage.textContent = getTranslation('common.loadingError');
        registerBtn.disabled = false;
        registerBtn.textContent = getTranslation('register.register');
        return;
    }

    try {
        // 1. إنشاء المستخدم في Supabase Auth
        const { data: authData, error: authError } = await window.supabaseClient.auth.signUp({
            email: email,
            password: password
        });

        if (authError) {
            console.error('Auth Error:', authError);
            if (authError.message.includes('already registered') ||
                authError.message.includes('already exists') ||
                authError.message.includes('User already registered')) {
                errorMessage.textContent = getTranslation('register.emailExists');
            } else {
                errorMessage.textContent = getTranslation('common.error') + ': ' + (authError.message || getTranslation('common.unexpectedError'));
            }
            registerBtn.disabled = false;
            registerBtn.textContent = getTranslation('register.register');
            return;
        }

        if (!authData || !authData.user) {
            console.error('No user data returned:', authData);
            errorMessage.textContent = 'حدث خطأ في إنشاء الحساب - لم يتم إرجاع بيانات المستخدم';
            registerBtn.disabled = false;
            registerBtn.textContent = getTranslation('register.register');
            return;
        }

        // 2. تسجيل دخول المستخدم مباشرة (مهم لـ RLS)
        // هذا يضمن أن auth.uid() متاح عند إنشاء البروفايل
        let session = authData.session;

        if (!session) {
            const { data: sessionData, error: sessionError } = await window.supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (sessionError || !sessionData?.session) {
                console.error('Session Error:', sessionError);
                // إذا كان Email Confirmation مفعل
                if (sessionError?.message?.includes('Email not confirmed') ||
                    sessionError?.message?.includes('email_not_confirmed')) {
                    errorMessage.textContent = getTranslation('register.emailVerification');
                    window.location.href = 'index.html';
                    return;
                }
                errorMessage.textContent = getTranslation('register.loginError');
                window.location.href = 'index.html';
                return;
            }
            session = sessionData.session;
        }

        // التحقق من أن رقم الهاتف فريد إذا تم إدخاله
        if (phone) {
            const { data: existingPhone } = await window.supabaseClient
                .from('profiles')
                .select('phone')
                .eq('phone', phone)
                .maybeSingle();

            if (existingPhone) {
                errorMessage.textContent = getTranslation('register.phoneExists') || 'رقم الهاتف مستخدم بالفعل. يرجى استخدام رقم آخر.';
                registerBtn.disabled = false;
                registerBtn.textContent = getTranslation('register.register');
                return;
            }
        }

        // 3. توليد رقم حساب فريد (14 رقم)
        let accountNumber;
        let accountExists = true;
        let retries = 0;

        while (accountExists && retries < 10) {
            // توليد رقم عشوائي 14 رقم بدون أصفار بادئة
            const min = 10000000000000; // أصغر رقم 14 رقم
            const max = 99999999999999; // أكبر رقم 14 رقم
            accountNumber = (Math.floor(Math.random() * (max - min + 1)) + min).toString();

            const { data: existing } = await window.supabaseClient
                .from('profiles')
                .select('account_number')
                .eq('account_number', accountNumber)
                .maybeSingle();

            if (!existing) {
                accountExists = false;
            } else {
                retries++;
            }
        }

        if (retries >= 10) {
            errorMessage.textContent = 'فشل في توليد رقم حساب فريد. حاول مرة أخرى.';
            registerBtn.disabled = false;
            registerBtn.textContent = getTranslation('register.register');
            return;
        }

        // 4. إنشاء البروفايل في جدول profiles (الآن المستخدم مسجل دخول)
        const { data: profileData, error: profileError } = await window.supabaseClient
            .from('profiles')
            .insert([
                {
                    id: authData.user.id,
                    full_name: fullName,
                    email: email,
                    phone: phone || null,
                    account_number: accountNumber,
                    balance: 0
                }
            ])
            .select()
            .single();

        if (profileError || !profileData) {
            console.error('Error creating profile:', profileError);
            errorMessage.textContent = getTranslation('register.profileError').replace('{error}', profileError?.message || getTranslation('common.unexpectedError'));

            // تسجيل الخروج لأن البروفايل لم يُنشأ
            await window.supabaseClient.auth.signOut();
            registerBtn.disabled = false;
            registerBtn.textContent = getTranslation('register.register');
            return;
        }

        // Success - المستخدم مسجل دخول بالفعل
        alert(getTranslation('register.accountCreated'));
        window.location.href = 'dashboard.html';

    } catch (error) {
        console.error('Registration error:', error);
        errorMessage.textContent = getTranslation('common.unexpectedError') + ': ' + error.message;
        registerBtn.disabled = false;
        registerBtn.textContent = getTranslation('register.register');
    }
});
