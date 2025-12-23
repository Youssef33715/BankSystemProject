// Debug function to list all account numbers (temporary)
async function debugListAccounts() {
    try {
        const { data: accounts, error } = await window.supabaseClient
            .from('profiles')
            .select('account_number, full_name');

        if (error) {
            console.error('Error fetching accounts:', error);
            return;
        }

        console.log('All accounts in database:');
        accounts.forEach(account => {
            console.log(`Name: ${account.full_name}, Account: ${account.account_number}`);
        });
    } catch (error) {
        console.error('Debug error:', error);
    }
}

// Call debug function when page loads
debugListAccounts();

// Initialize dashboard
async function initDashboard() {
    // Set language selector value
    document.getElementById('languageSelect').value = currentLang;

    try {
        // Check session
        const { data: { session }, error: sessionError } = await window.supabaseClient.auth.getSession();

        if (sessionError || !session) {
            window.location.href = 'index.html';
            return;
        }

        // Get user profile from profiles table
        const { data: userProfile, error: profileError } = await window.supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

        if (profileError || !userProfile) {
            console.error('Error fetching user profile:', profileError);
            window.location.href = 'index.html';
            return;
        }

        // Set current user
        currentUser = {
            id: session.user.id,
            email: session.user.email,
            fullName: userProfile.full_name,
            phone: userProfile.phone,
            accountNumber: userProfile.account_number,
            balance: userProfile.balance || 0,
            createdAt: userProfile.created_at
        };

        // Load transactions
        await loadTransactions();

        // Display user information
        displayUserInfo();

        // Calculate statistics
        calculateStats();

        // Display transactions
        displayTransactions();
        displayAllTransactions();

    } catch (error) {
        console.error('Dashboard initialization error:', error);
        window.location.href = 'index.html';
    }
}

// Load transactions from Supabase
async function loadTransactions() {
    try {
        const { data: transactions, error } = await window.supabaseClient
            .from('transactions')
            .select('*')
            .eq('user_id', currentUser.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading transactions:', error);
            currentUser.transactions = [];
            return;
        }

        // Format transactions
        currentUser.transactions = transactions.map(t => ({
            id: t.id,
            type: t.type,
            amount: t.amount,
            date: new Date(t.created_at).toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US'),
            balance: t.balance_after,
            receiverAccount: t.receiver_account_number,
            description: t.description
        }));

    } catch (error) {
        console.error('Error loading transactions:', error);
        currentUser.transactions = [];
    }
}

// Display user information
function displayUserInfo() {
    document.getElementById('welcomeName').textContent = currentUser.fullName.split(' ')[0];
    document.getElementById('userName').textContent = currentUser.fullName;
    document.getElementById('userEmail').textContent = currentUser.email;
    document.getElementById('userPhone').textContent = currentUser.phone;
    document.getElementById('accountNumber').textContent = currentUser.accountNumber;
    document.getElementById('balance').textContent = currentUser.balance.toFixed(2) + ' ' + getTranslation('common.currency');
    document.getElementById('currentBalance').textContent = currentUser.balance.toFixed(2) + ' ' + getTranslation('common.currency');

    // Profile page
    document.getElementById('profileName').textContent = currentUser.fullName;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileAvatar').innerHTML = '<i class="fas fa-user"></i>';
    document.getElementById('accountCreated').textContent = new Date(currentUser.createdAt).toLocaleDateString(currentLang === 'ar' ? 'ar-EG' : 'en-US');
}

// Page Navigation
const menuItems = document.querySelectorAll('.menu-item');
const pages = document.querySelectorAll('.page-section');

menuItems.forEach(item => {
    item.addEventListener('click', function () {
        const pageName = this.getAttribute('data-page');

        // Update active menu item
        menuItems.forEach(mi => mi.classList.remove('active'));
        this.classList.add('active');

        // Show selected page
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(pageName + 'Page').classList.add('active');
    });
});

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', async function () {
    await window.supabaseClient.auth.signOut();
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
});

// Modal functionality
const modal = document.getElementById('transactionModal');
const closeBtn = document.getElementsByClassName('close')[0];
let transactionType = '';

document.getElementById('depositBtn').addEventListener('click', function () {
    transactionType = 'deposit';
    document.getElementById('modalTitle').textContent = getTranslation('dashboard.depositModal');
    modal.style.display = 'block';
});

document.getElementById('withdrawBtn').addEventListener('click', function () {
    transactionType = 'withdraw';
    document.getElementById('modalTitle').textContent = getTranslation('dashboard.withdrawModal');
    modal.style.display = 'block';
});

closeBtn.onclick = function () {
    modal.style.display = 'none';
    document.getElementById('transactionForm').reset();
}

window.onclick = function (event) {
    if (event.target == modal) {
        modal.style.display = 'none';
        document.getElementById('transactionForm').reset();
    }
}

// Handle transaction (Deposit/Withdraw)
document.getElementById('transactionForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('amount').value);

    if (transactionType === 'withdraw' && amount > currentUser.balance) {
        alert(getTranslation('common.insufficientBalance'));
        return;
    }

    try {
        // Calculate new balance
        const newBalance = transactionType === 'deposit'
            ? currentUser.balance + amount
            : currentUser.balance - amount;

        // Update balance in profiles table
        const { error: updateError } = await window.supabaseClient
            .from('profiles')
            .update({ balance: newBalance })
            .eq('id', currentUser.id);

        if (updateError) {
            throw updateError;
        }

        // Create transaction record
        const { error: transactionError } = await window.supabaseClient
            .from('transactions')
            .insert([
                {
                    user_id: currentUser.id,
                    type: transactionType,
                    amount: amount,
                    balance_after: newBalance,
                    created_at: new Date().toISOString()
                }
            ]);

        if (transactionError) {
            throw transactionError;
        }

        // Update current user balance
        currentUser.balance = newBalance;

        // Reload transactions
        await loadTransactions();

        // Update display
        document.getElementById('balance').textContent = currentUser.balance.toFixed(2) + ' ج.م';
        document.getElementById('currentBalance').textContent = currentUser.balance.toFixed(2) + ' ج.م';
        calculateStats();
        displayTransactions();
        displayAllTransactions();

        // Close modal
        modal.style.display = 'none';
        document.getElementById('transactionForm').reset();

        alert(getTranslation('common.success'));

    } catch (error) {
        console.error('Transaction error:', error);
        alert(getTranslation('dashboard.transactionError'));
    }
});

// Transfer functionality
document.getElementById('transferForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    if (!window.supabaseClient) {
        alert('خطأ في الاتصال بقاعدة البيانات');
        return;
    }

    const recipientAccount = document.getElementById('recipientAccount').value.trim();
    const amount = parseFloat(document.getElementById('transferAmount').value);
    const note = document.getElementById('transferNote').value;

    if (!recipientAccount || recipientAccount.length !== 14 || !/^\d{14}$/.test(recipientAccount)) {
        alert('رقم الحساب يجب أن يكون 14 رقم بالضبط');
        return;
    }

    if (isNaN(amount) || amount <= 0) {
        alert('المبلغ يجب أن يكون رقماً موجباً');
        return;
    }

    if (amount > currentUser.balance) {
        alert(getTranslation('common.insufficientBalance'));
        return;
    }

    if (recipientAccount === currentUser.accountNumber.toString()) {
        alert(getTranslation('dashboard.sameAccountError'));
        return;
    }

    try {
        console.log('Starting transfer process...');
        console.log('Recipient account:', recipientAccount);
        console.log('Amount:', amount);
        console.log('Current user balance:', currentUser.balance);

        // Find recipient by account number
        console.log('Searching for recipient...');
        const { data: recipient, error: recipientError } = await window.supabaseClient
            .from('profiles')
            .select('*')
            .or(`account_number.eq.${recipientAccount},account_number.eq.${parseInt(recipientAccount) || 0}`)
            .neq('id', currentUser.id) // Exclude current user
            .single();

        console.log('Recipient search result:', recipient);
        console.log('Recipient search error:', recipientError);

        if (recipientError || !recipient) {
            console.error('Recipient not found:', recipientError);
            alert(getTranslation('dashboard.accountNotFound'));
            return;
        }

        // Calculate new balances
        const senderNewBalance = currentUser.balance - amount;
        const recipientNewBalance = (recipient.balance || 0) + amount;

        console.log('Sender new balance:', senderNewBalance);
        console.log('Recipient new balance:', recipientNewBalance);

        // Update sender balance
        console.log('Updating sender balance...');
        const { error: senderUpdateError } = await window.supabaseClient
            .from('profiles')
            .update({ balance: senderNewBalance })
            .eq('id', currentUser.id);

        if (senderUpdateError) {
            console.error('Sender update error:', senderUpdateError);
            throw senderUpdateError;
        }

        // Note: Due to RLS restrictions, we only create transaction record for sender
        // Recipient balance is updated but they won't see the transaction in their history
        // This is a temporary solution until RLS policies are properly configured
        console.log('Updating recipient balance...');
        const { error: recipientUpdateError } = await window.supabaseClient
            .from('profiles')
            .update({ balance: recipientNewBalance })
            .eq('account_number', recipientAccount);

        if (recipientUpdateError) {
            console.error('Recipient update error:', recipientUpdateError);
            throw recipientUpdateError;
        }

        // Create transaction for sender only
        console.log('Creating sender transaction...');
        const { error: senderTransactionError } = await window.supabaseClient
            .from('transactions')
            .insert([
                {
                    user_id: currentUser.id,
                    type: 'transfer_out',
                    amount: amount,
                    balance_after: senderNewBalance,
                    receiver_account_number: recipient.account_number.toString(),
                    description: note || `تحويل إلى ${recipient.full_name}`
                }
            ]);

        if (senderTransactionError) {
            console.error('Sender transaction error:', senderTransactionError);
            throw senderTransactionError;
        }

        // Update current user balance
        currentUser.balance = senderNewBalance;

        // Reload transactions
        await loadTransactions();

        // Update display
        document.getElementById('balance').textContent = currentUser.balance.toFixed(2) + ' ج.م';
        document.getElementById('currentBalance').textContent = currentUser.balance.toFixed(2) + ' ج.م';
        calculateStats();
        displayTransactions();
        displayAllTransactions();

        // Reset form
        document.getElementById('transferForm').reset();
        alert('تم التحويل بنجاح!');

        console.log('Transfer completed successfully');

        // Reload clients data if on clients page
        if (document.getElementById('clientsPage').classList.contains('active')) {
            loadAllClients();
            loadAllTransfers();
        }

    } catch (error) {
        console.error('Transfer error:', error);
        alert('حدث خطأ في عملية التحويل: ' + (error.message || 'خطأ غير معروف'));
    }
});

function displayTransactions() {
    const transactionsList = document.getElementById('recentTransactionsList');

    if (!currentUser.transactions || currentUser.transactions.length === 0) {
        transactionsList.innerHTML = '<div class="no-transactions">' + getTranslation('common.noTransactions') + '</div>';
        return;
    }

    transactionsList.innerHTML = '';

    currentUser.transactions.slice(0, 5).forEach(transaction => {
        const transactionItem = document.createElement('div');
        transactionItem.className = 'transaction-item';

        let typeText = '';
        let sign = '';
        let typeClass = '';
        let icon = '';

        if (transaction.type === 'deposit') {
            typeText = getTranslation('dashboard.deposit');
            sign = '+';
            typeClass = 'deposit';
            icon = '<i class="fas fa-arrow-down"></i>';
        } else if (transaction.type === 'withdraw') {
            typeText = getTranslation('dashboard.withdraw');
            sign = '-';
            typeClass = 'withdraw';
            icon = '<i class="fas fa-arrow-up"></i>';
        } else if (transaction.type === 'transfer_out') {
            typeText = transaction.description || getTranslation('dashboard.transfer');
            sign = '-';
            typeClass = 'withdraw';
            icon = '<i class="fas fa-paper-plane"></i>';
        } else if (transaction.type === 'transfer_in') {
            typeText = transaction.description || getTranslation('dashboard.transferReceived');
            sign = '+';
            typeClass = 'deposit';
            icon = '<i class="fas fa-inbox"></i>';
        }

        transactionItem.innerHTML = `
            <div>
                <div class="transaction-type ${typeClass}">${icon} ${typeText}</div>
                <div class="transaction-date">${transaction.date}</div>
            </div>
            <div class="transaction-amount">${sign}${transaction.amount.toFixed(2)} ${getTranslation('common.currency')}</div>
        `;

        transactionsList.appendChild(transactionItem);
    });
}

function displayAllTransactions() {
    const transactionsList = document.getElementById('allTransactionsList');

    if (!currentUser.transactions || currentUser.transactions.length === 0) {
        transactionsList.innerHTML = '<div class="no-transactions">' + getTranslation('common.noTransactions') + '</div>';
        return;
    }

    transactionsList.innerHTML = '';

    currentUser.transactions.forEach(transaction => {
        const transactionItem = document.createElement('div');
        transactionItem.className = 'transaction-item';

        let typeText = '';
        let sign = '';
        let typeClass = '';
        let icon = '';

        if (transaction.type === 'deposit') {
            typeText = getTranslation('dashboard.deposit');
            sign = '+';
            typeClass = 'deposit';
            icon = '<i class="fas fa-arrow-down"></i>';
        } else if (transaction.type === 'withdraw') {
            typeText = getTranslation('dashboard.withdraw');
            sign = '-';
            typeClass = 'withdraw';
            icon = '<i class="fas fa-arrow-up"></i>';
        } else if (transaction.type === 'transfer_out') {
            typeText = transaction.description || getTranslation('dashboard.transfer');
            sign = '-';
            typeClass = 'withdraw';
            icon = '<i class="fas fa-paper-plane"></i>';
        } else if (transaction.type === 'transfer_in') {
            typeText = transaction.description || getTranslation('dashboard.transferReceived');
            sign = '+';
            typeClass = 'deposit';
            icon = '<i class="fas fa-inbox"></i>';
        }

        transactionItem.innerHTML = `
            <div>
                <div class="transaction-type ${typeClass}">${icon} ${typeText}</div>
                ${transaction.description ? `<div class="transaction-note">${transaction.description}</div>` : ''}
                <div class="transaction-date">${transaction.date}</div>
            </div>
            <div class="transaction-amount">${sign}${transaction.amount.toFixed(2)} ${getTranslation('common.currency')}</div>
        `;

        transactionsList.appendChild(transactionItem);
    });
}

function calculateStats() {
    let totalDeposits = 0;
    let totalWithdrawals = 0;

    if (currentUser.transactions) {
        currentUser.transactions.forEach(transaction => {
            if (transaction.type === 'deposit' || transaction.type === 'transfer_in') {
                totalDeposits += transaction.amount;
            } else if (transaction.type === 'withdraw' || transaction.type === 'transfer_out') {
                totalWithdrawals += transaction.amount;
            }
        });
    }

    document.getElementById('totalDeposits').textContent = totalDeposits.toFixed(2) + ' ' + getTranslation('common.currency');
    document.getElementById('totalWithdrawals').textContent = totalWithdrawals.toFixed(2) + ' ' + getTranslation('common.currency');
    document.getElementById('totalTransactions').textContent = currentUser.transactions ? currentUser.transactions.length : 0;
}

// Load all clients and their data
async function loadAllClients() {
    if (!window.supabaseClient) {
        console.error('Supabase client not available');
        alert('خطأ في الاتصال بقاعدة البيانات');
        return;
    }

    try {
        console.log('Loading all clients...');
        const { data: clients, error } = await window.supabaseClient
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading clients:', error);
            alert('خطأ في جلب بيانات العملاء: ' + error.message);
            return;
        }

        console.log('Clients loaded:', clients);

        if (!clients || clients.length === 0) {
            console.log('No clients found');
            displayAllClients([]);
            updateClientsStats([]);
            return;
        }

        // Get transaction counts for each client
        const clientsWithStats = await Promise.all(clients.map(async (client) => {
            const { data: transactions, error: txError } = await window.supabaseClient
                .from('transactions')
                .select('*')
                .eq('user_id', client.id);

            if (txError) {
                console.error('Error loading transactions for client:', client.id, txError);
                return { ...client, transactionCount: 0, lastActivity: client.created_at };
            }

            const transferCount = transactions.filter(tx => tx.type === 'transfer_in' || tx.type === 'transfer_out').length;
            const lastActivity = transactions.length > 0
                ? transactions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0].created_at
                : client.created_at;

            return { ...client, transactionCount: transferCount, lastActivity };
        }));

        console.log('Clients with stats:', clientsWithStats);
        displayAllClients(clientsWithStats);
        updateClientsStats(clientsWithStats);

    } catch (error) {
        console.error('Error in loadAllClients:', error);
        alert('حدث خطأ غير متوقع: ' + error.message);
    }
}

// Load all transfers
async function loadAllTransfers() {
    if (!window.supabaseClient) {
        console.error('Supabase client not available');
        return;
    }

    try {
        // First get all transfer transactions
        const { data: transfers, error } = await window.supabaseClient
            .from('transactions')
            .select('*')
            .in('type', ['transfer_in', 'transfer_out'])
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading transfers:', error);
            return;
        }

        // Get all profiles for name lookup
        const { data: profiles, error: profilesError } = await window.supabaseClient
            .from('profiles')
            .select('id, full_name, account_number');

        if (profilesError) {
            console.error('Error loading profiles:', profilesError);
            return;
        }

        // Create profile lookup map
        const profileMap = {};
        profiles.forEach(profile => {
            profileMap[profile.id] = profile;
            profileMap[profile.account_number] = profile;
        });

        // Enrich transfers with sender/receiver names
        const enrichedTransfers = transfers.map(transfer => ({
            ...transfer,
            sender: profileMap[transfer.user_id],
            receiver: profileMap[transfer.receiver_account_number]
        }));

        displayAllTransfers(enrichedTransfers);

    } catch (error) {
        console.error('Error in loadAllTransfers:', error);
    }
}

// Function to mask email for privacy
function maskEmail(email) {
    if (!email) return '';
    const [local, domain] = email.split('@');
    if (!domain) return email; // Invalid email, return as is
    if (local.length <= 2) return `${local}***@${domain}`;
    const first = local[0];
    const last = local[local.length - 1];
    const stars = '*'.repeat(local.length - 2);
    return `${first}${stars}${last}@${domain}`;
}

// Display all clients in table
function displayAllClients(clients) {
    console.log('Displaying clients:', clients);
    const tableBody = document.getElementById('clientsTableBody');

    if (!clients || clients.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="no-data">لا توجد عملاء</td></tr>';
        return;
    }

    tableBody.innerHTML = clients.map(client => `
        <tr>
            <td>${client.full_name}</td>
            <td>${maskEmail(client.email)}</td>
            <td>${client.account_number}</td>
            <td>${(client.balance || 0).toFixed(2)} ج.م</td>
            <td>${client.transactionCount}</td>
            <td>${new Date(client.lastActivity).toLocaleDateString('ar-EG')}</td>
        </tr>
    `).join('');
}

// Display all transfers in table
function displayAllTransfers(transfers) {
    const tableBody = document.getElementById('transfersTableBody');

    if (!transfers || transfers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="no-data">لا توجد تحويلات</td></tr>';
        return;
    }

    // Group transfers by transaction (outgoing and incoming pairs)
    const transferGroups = {};
    transfers.forEach(transfer => {
        const key = `${transfer.amount}_${transfer.created_at}_${transfer.receiver_account_number}`;
        if (!transferGroups[key]) {
            transferGroups[key] = { outgoing: null, incoming: null };
        }
        if (transfer.type === 'transfer_out') {
            transferGroups[key].outgoing = transfer;
        } else if (transfer.type === 'transfer_in') {
            transferGroups[key].incoming = transfer;
        }
    });

    const transferRows = Object.values(transferGroups)
        .filter(group => group.outgoing) // Only show completed transfers
        .map(group => {
            const transfer = group.outgoing;
            const sender = transfer.sender || { full_name: 'غير معروف' };
            const receiver = transfer.receiver || { full_name: 'غير معروف' };

            return `
                <tr>
                    <td>${new Date(transfer.created_at).toLocaleDateString('ar-EG')}</td>
                    <td>${sender.full_name}</td>
                    <td>${receiver.full_name}</td>
                    <td>${transfer.amount.toFixed(2)} ج.م</td>
                    <td>تحويل</td>
                    <td>${transfer.description || '-'}</td>
                </tr>
            `;
        });

    tableBody.innerHTML = transferRows.join('');
}

// Update clients statistics
function updateClientsStats(clients) {
    const totalClients = clients.length;
    const totalTransfers = clients.reduce((sum, client) => sum + client.transactionCount, 0);
    const totalTransferredAmount = clients.reduce((sum, client) => sum + (client.balance || 0), 0);

    document.getElementById('totalClients').textContent = totalClients;
    document.getElementById('totalAllTransfers').textContent = totalTransfers;
    document.getElementById('totalTransferredAmount').textContent = totalTransferredAmount.toFixed(2) + ' ' + getTranslation('common.currency');
}

// Language selector
document.getElementById('languageSelect').addEventListener('change', function () {
    const selectedLang = this.value;
    setLanguage(selectedLang);
    // Reload the page to apply changes fully
    window.location.reload();
});

// Initialize dashboard when page loads
initDashboard();

// Load clients data when clients page is shown
document.addEventListener('DOMContentLoaded', function () {
    // Add event listeners for menu items to load clients data
    const menuItems = document.querySelectorAll('.menu-item[data-page]');
    menuItems.forEach(item => {
        item.addEventListener('click', function () {
            const page = this.getAttribute('data-page');
            if (page === 'clients') {
                loadAllClients();
                loadAllTransfers();
            }
        });
    });
});
