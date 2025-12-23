const translations = {
    ar: {
        common: {
            bankSystem: "نظام البنك",
            email: "البريد الإلكتروني",
            password: "كلمة المرور",
            confirmPassword: "تأكيد كلمة المرور",
            fullName: "الاسم الكامل",
            phone: "رقم الهاتف",
            amount: "المبلغ",
            confirm: "تأكيد",
            accountNumber: "رقم الحساب",
            balance: "الرصيد",
            date: "التاريخ",
            description: "الوصف",
            currency: "L.E",
            loadingError: "خطأ في تحميل المكتبة",
            unexpectedError: "حدث خطأ غير متوقع",
            insufficientBalance: "الرصيد غير كافي",
            success: "تمت العملية بنجاح",
            error: "حدث خطأ",
            noTransactions: "لا توجد عمليات حتى الآن",
            loading: "جاري التحميل..."
        },
        login: {
            title: "تسجيل الدخول - نظام البنك",
            heading: "تسجيل الدخول",
            login: "دخول",
            noAccount: "ليس لديك حساب؟ سجل الآن",
            invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
            fetchUserError: "حدث خطأ في جلب بيانات المستخدم"
        },
        register: {
            title: "التسجيل - نظام البنك",
            heading: "إنشاء حساب جديد",
            register: "تسجيل",
            haveAccount: "لديك حساب بالفعل؟ سجل الدخول",
            passwordMismatch: "كلمة المرور غير متطابقة",
            passwordTooShort: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
            emailExists: "البريد الإلكتروني مسجل بالفعل",
            accountCreated: "تم إنشاء الحساب بنجاح!",
            emailVerification: "تم إنشاء الحساب! يرجى التحقق من بريدك الإلكتروني وتفعيل الحساب، ثم تسجيل الدخول.",
            loginError: "تم إنشاء الحساب ولكن حدث خطأ في تسجيل الدخول. يرجى تسجيل الدخول يدوياً.",
            profileError: "تم إنشاء الحساب ولكن حدث خطأ في البروفايل: {error}. يرجى المحاولة مرة أخرى.",
            accountCreationError: "حدث خطأ في إنشاء الحساب - لم يتم إرجاع بيانات المستخدم",
            phoneExists: "رقم الهاتف مستخدم بالفعل. يرجى استخدام رقم آخر."
        },
        dashboard: {
            title: "لوحة التحكم - نظام البنك",
            bankName: "جو بنك",
            systemDescription: "نظام إدارة الحسابات",
            home: "الرئيسية",
            transactions: "العمليات",
            transfer: "تحويل",
            profile: "الملف الشخصي",
            logout: "تسجيل الخروج",
            welcome: "مرحباً،",
            overview: "نظرة عامة على حسابك البنكي",
            currentBalance: "الرصيد الحالي",
            totalDeposits: "إجمالي الإيداعات",
            totalWithdrawals: "إجمالي السحوبات",
            totalTransactions: "عدد العمليات",
            quickActions: "العمليات السريعة",
            deposit: "إيداع",
            withdraw: "سحب",
            recentTransactions: "آخر العمليات",
            allTransactions: "جميع العمليات",
            transactionLog: "سجل كامل لجميع المعاملات المالية",
            transactionHistory: "سجل العمليات",
            moneyTransfer: "تحويل الأموال",
            transferDescription: "قم بتحويل الأموال إلى حساب آخر",
            newTransfer: "تحويل جديد",
            recipientAccount: "رقم حساب المستلم",
            transferAmount: "المبلغ",
            notes: "Notes (Optional)",
            transferNow: "تحويل الآن",
            profileTitle: "الملف الشخصي",
            profileDescription: "معلومات حسابك الشخصية",
            fullNameLabel: "الاسم الكامل:",
            emailLabel: "البريد الإلكتروني:",
            phoneLabel: "رقم الهاتف:",
            accountNumberLabel: "رقم الحساب:",
            creationDate: "تاريخ الإنشاء:",
            depositModal: "إيداع مبلغ",
            withdrawModal: "سحب مبلغ",
            transactionError: "حدث خطأ في تنفيذ العملية",
            transferSuccess: "تم التحويل بنجاح",
            transferError: "حدث خطأ في عملية التحويل",
            sameAccountError: "لا يمكنك التحويل لنفس الحساب",
            accountNotFound: "رقم الحساب غير موجود",
            transferTo: "تحويل إلى {name}",
            transferFrom: "تحويل من {name}",
            transferReceived: "تحويل مستلم",
            clients: "العملاء",
            clientsTitle: "إدارة العملاء",
            clientsDescription: "عرض جميع العملاء وتفاصيل التحويلات",
            totalClients: "إجمالي العملاء",
            totalTransfers: "إجمالي التحويلات",
            totalTransferredAmount: "إجمالي المبالغ المحولة",
            allClients: "جميع العملاء",
            clientName: "اسم العميل",
            clientEmail: "البريد الإلكتروني",
            accountNumber: "رقم الحساب",
            clientBalance: "الرصيد",
            clientTransfers: "عدد التحويلات",
            lastActivity: "آخر نشاط",
            allTransfers: "جميع التحويلات",
            transferDate: "التاريخ",
            fromClient: "من",
            toClient: "إلى",
            transferType: "النوع",
            transferNote: "الملاحظات"
        }
    },
    en: {
        common: {
            bankSystem: "Bank System",
            email: "Email",
            password: "Password",
            confirmPassword: "Confirm Password",
            fullName: "Full Name",
            phone: "Phone Number",
            amount: "Amount",
            confirm: "Confirm",
            accountNumber: "Account Number",
            balance: "Balance",
            date: "Date",
            description: "Description",
            currency: "EGP",
            loadingError: "Library loading error",
            unexpectedError: "An unexpected error occurred",
            insufficientBalance: "Insufficient balance",
            success: "Operation completed successfully",
            error: "An error occurred",
            noTransactions: "No transactions yet",
            loading: "Loading..."
        },
        login: {
            title: "Login - Bank System",
            heading: "Login",
            login: "Login",
            noAccount: "Don't have an account? Register now",
            invalidCredentials: "Invalid email or password",
            fetchUserError: "Error fetching user data"
        },
        register: {
            title: "Registration - Bank System",
            heading: "Create New Account",
            register: "Register",
            haveAccount: "Already have an account? Login",
            passwordMismatch: "Passwords do not match",
            passwordTooShort: "Password must be at least 6 characters",
            emailExists: "Email is already registered",
            accountCreated: "Account created successfully!",
            emailVerification: "Account created! Please check your email and activate your account, then login.",
            loginError: "Account created but login error occurred. Please login manually.",
            profileError: "Account created but profile error: {error}. Please try again.",
            accountCreationError: "Error creating account - no user data returned",
            phoneExists: "Phone number is already in use. Please use a different number."
        },
        dashboard: {
            title: "Dashboard - Bank System",
            bankName: "Jo Bank",
            systemDescription: "Account Management System",
            home: "Home",
            transactions: "Transactions",
            transfer: "Transfer",
            profile: "Profile",
            logout: "Logout",
            welcome: "Welcome,",
            overview: "Overview of your bank account",
            currentBalance: "Current Balance",
            totalDeposits: "Total Deposits",
            totalWithdrawals: "Total Withdrawals",
            totalTransactions: "Number of Transactions",
            quickActions: "Quick Actions",
            deposit: "Deposit",
            withdraw: "Withdraw",
            recentTransactions: "Recent Transactions",
            allTransactions: "All Transactions",
            transactionLog: "Complete log of all financial transactions",
            transactionHistory: "Transaction History",
            moneyTransfer: "Money Transfer",
            transferDescription: "Transfer money to another account",
            newTransfer: "New Transfer",
            recipientAccount: "Recipient Account Number",
            transferAmount: "Amount",
            notes: "Notes (Optional)",
            transferNow: "Transfer Now",
            profileTitle: "Profile",
            profileDescription: "Your personal account information",
            fullNameLabel: "Full Name:",
            emailLabel: "Email:",
            phoneLabel: "Phone Number:",
            accountNumberLabel: "Account Number:",
            creationDate: "Creation Date:",
            depositModal: "Deposit Amount",
            withdrawModal: "Withdraw Amount",
            transactionError: "Error executing transaction",
            transferSuccess: "Transfer completed successfully",
            transferError: "Error in transfer operation",
            sameAccountError: "Cannot transfer to the same account",
            accountNotFound: "Account number not found",
            transferTo: "Transfer to {name}",
            transferFrom: "Transfer from {name}",
            transferReceived: "Received Transfer",
            clients: "Clients",
            clientsTitle: "Client Management",
            clientsDescription: "View all clients and transfer details",
            totalClients: "Total Clients",
            totalTransfers: "Total Transfers",
            totalTransferredAmount: "Total Transferred Amount",
            allClients: "All Clients",
            clientName: "Client Name",
            clientEmail: "Email",
            accountNumber: "Account Number",
            clientBalance: "Balance",
            clientTransfers: "Transfer Count",
            lastActivity: "Last Activity",
            allTransfers: "All Transfers",
            transferDate: "Date",
            fromClient: "From",
            toClient: "To",
            transferType: "Type",
            transferNote: "Notes"
        }
    }
};

// Current language
let currentLang = localStorage.getItem('userLang') || 'ar';

// Function to get translation
function getTranslation(key, lang = currentLang) {
    const keys = key.split('.');
    let value = translations[lang];

    for (const k of keys) {
        if (value && typeof value === 'object') {
            value = value[k];
        } else {
            return key; // Return key if not found
        }
    }

    return value || key;
}

// Function to set language
function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('userLang', lang);

    // Update HTML lang and dir attributes
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('ltr', lang === 'en');

    // Apply translations to elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        element.textContent = getTranslation(key);
    });

    // Update title
    const titleKey = document.querySelector('title')?.getAttribute('data-i18n');
    if (titleKey) {
        document.title = getTranslation(titleKey);
    }
}

// Initialize language on page load
document.addEventListener('DOMContentLoaded', () => {
    setLanguage(currentLang);
});